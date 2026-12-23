import { getTrackingPermissionsAsync, requestTrackingPermissionsAsync } from 'expo-tracking-transparency';
import { useSyncExternalStore } from 'react';
import { AppState, Platform } from 'react-native';
import type { AdsConsentInfo, InterstitialAd } from 'react-native-google-mobile-ads';
import type { AdsState } from './index';
import { createAdPacer } from './frequency';
import { gma } from './sdk';
import { INTERSTITIAL_ID } from './units';

/** Google drops a loaded interstitial after an hour. */
const INTERSTITIAL_TTL_MS = 55 * 60 * 1000;
/** Lets the prank screen finish fading out before an ad covers the home screen. */
const HOME_SETTLE_MS = 400;
/** Never keep the home screen locked longer than this if the consent form is slow to load. */
const CONSENT_LOCK_MS = 8000;

let state: AdsState = { ready: false, consentPending: false, privacyOptionsRequired: false };
const listeners = new Set<() => void>();
const pacer = createAdPacer();
let preparing = false;
let prankOpen = false;
let interstitial: { ad: InterstitialAd; loadedAt: number | null } | null = null;

function setState(patch: Partial<AdsState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function useAds(): AdsState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}

function applyConsent(info: AdsConsentInfo) {
  setState({ privacyOptionsRequired: info.privacyOptionsRequirementStatus === 'REQUIRED' });
  return info;
}

/** Google's consent form (EEA, UK, some US states). Elsewhere this shows nothing. */
async function gatherConsent(): Promise<AdsConsentInfo> {
  const { AdsConsent } = gma!;
  let info: AdsConsentInfo;
  try {
    info = applyConsent(await AdsConsent.requestInfoUpdate());
  } catch {
    // Offline or not configured in AdMob yet: fall back to the previous session's answer.
    return applyConsent(await AdsConsent.getConsentInfo());
  }
  if (info.status !== 'REQUIRED' || prankOpen) return info;

  setState({ consentPending: true });
  const unlock = setTimeout(() => setState({ consentPending: false }), CONSENT_LOCK_MS);
  try {
    return applyConsent(await AdsConsent.loadAndShowConsentFormIfRequired());
  } finally {
    clearTimeout(unlock);
    setState({ consentPending: false });
  }
}

/** iOS only. Refusing is fine: ads still work, just without the advertising ID. */
async function askTracking() {
  if (Platform.OS !== 'ios') return;
  const { AdsConsent } = gma!;
  // Someone who refused storage under GDPR must not be asked again by iOS.
  if ((await AdsConsent.getGdprApplies()) && !(await AdsConsent.getPurposeConsents()).startsWith('1')) return;
  if ((await getTrackingPermissionsAsync()).status !== 'undetermined') return;
  await requestTrackingPermissionsAsync();
}

/** Consent, then tracking permission, then the SDK. Retried on the next home visit if cut short by a prank. */
async function prepare() {
  if (!gma || state.ready || preparing) return;
  preparing = true;
  try {
    const consent = await gatherConsent();
    if (!consent.canRequestAds || prankOpen) return;
    await askTracking().catch(() => {});
    await gma.default().setRequestConfiguration({ maxAdContentRating: gma.MaxAdContentRating.PG });
    await gma.default().initialize();
    setState({ ready: true });
    loadInterstitial();
  } catch {
    // The app must work the same without ads.
  } finally {
    preparing = false;
  }
}

function loadInterstitial() {
  if (!gma || !state.ready) return;
  if (interstitial && (interstitial.loadedAt === null || Date.now() - interstitial.loadedAt < INTERSTITIAL_TTL_MS)) return;

  const { AdEventType, InterstitialAd: Interstitial } = gma;
  const slot: NonNullable<typeof interstitial> = { ad: Interstitial.createForAdRequest(INTERSTITIAL_ID), loadedAt: null };
  const discard = () => {
    slot.ad.destroy();
    if (interstitial === slot) interstitial = null;
  };
  slot.ad.addAdEventListener(AdEventType.LOADED, () => {
    slot.loadedAt = Date.now();
  });
  slot.ad.addAdEventListener(AdEventType.ERROR, discard);
  slot.ad.addAdEventListener(AdEventType.CLOSED, () => {
    discard();
    loadInterstitial();
  });
  interstitial = slot;
  slot.ad.load();
}

function showInterstitial() {
  if (prankOpen || AppState.currentState !== 'active') return;
  const slot = interstitial;
  if (!slot?.loadedAt || Date.now() - slot.loadedAt >= INTERSTITIAL_TTL_MS) {
    loadInterstitial();
    return;
  }
  slot.ad
    .show()
    .then(() => pacer.adShown())
    .catch(() => {
      if (interstitial === slot) interstitial = null;
    });
}

/** Run on every visit to the home screen, the only place where consent or a full-screen ad may appear. */
export function onHomeFocus(): () => void {
  prankOpen = false;
  if (!gma) return () => {};
  void prepare();
  loadInterstitial();
  if (!pacer.takeTurn()) return () => {};
  const timer = setTimeout(showInterstitial, HOME_SETTLE_MS);
  return () => clearTimeout(timer);
}

export function onPrankOpened() {
  prankOpen = true;
}

export function onPrankPlayed() {
  pacer.prankPlayed();
}

/** Lets the user change the consent choice; only offered when `privacyOptionsRequired`. */
export function showPrivacyOptions() {
  gma?.AdsConsent.showPrivacyOptionsForm()
    .then(applyConsent)
    .catch(() => {});
}

// Web has no AdMob. iOS and Android use index.native.ts; keep the exports in sync.

export type AdsState = {
  /** Consent is settled and the ad SDK is running. */
  ready: boolean;
  /** A consent form is about to appear, so a prank must not start underneath it. */
  consentPending: boolean;
  /** The user's region requires a way to change the consent choice later. */
  privacyOptionsRequired: boolean;
};

const OFF: AdsState = { ready: false, consentPending: false, privacyOptionsRequired: false };

export const useAds = (): AdsState => OFF;
export function onHomeFocus(): () => void {
  return () => {};
}
export function onPrankOpened() {}
export function onPrankPlayed() {}
export function showPrivacyOptions() {}

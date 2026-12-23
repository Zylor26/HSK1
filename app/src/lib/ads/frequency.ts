/** An interstitial is allowed at most once per this many finished pranks... */
export const PRANKS_PER_AD = 2;
/** ...and never sooner than this after the previous one. */
export const MIN_GAP_MS = 3 * 60 * 1000;

/** Decides when a full-screen ad may follow a prank. State lives for one app session. */
export function createAdPacer(now: () => number = Date.now) {
  let pranksSinceAd = 0;
  let lastShownAt = -Infinity;
  let justFinished = false;

  return {
    /** The prank effect really ran (leaving during the countdown does not count). */
    prankPlayed() {
      pranksSinceAd += 1;
      justFinished = true;
    },
    /** Call once on returning to the home screen; true if an ad may be shown now. */
    takeTurn() {
      const due = justFinished && pranksSinceAd >= PRANKS_PER_AD && now() - lastShownAt >= MIN_GAP_MS;
      justFinished = false;
      return due;
    },
    adShown() {
      pranksSinceAd = 0;
      lastShownAt = now();
    },
  };
}

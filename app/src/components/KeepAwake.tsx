import { useKeepAwake } from 'expo-keep-awake';

/** Keeps the screen on while a prank runs. Rendered on iOS/Android only (web wake-lock needs a user gesture). */
export function KeepAwake() {
  useKeepAwake();
  return null;
}

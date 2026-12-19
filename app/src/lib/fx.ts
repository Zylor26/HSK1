import { AudioPlayer, setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useState } from 'react';
import { Animated, Platform } from 'react-native';
import { useSettings } from './settings';

export const SOUNDS = {
  glass: require('../../assets/sounds/glass.wav'),
  alarm: require('../../assets/sounds/alarm.wav'),
  beep: require('../../assets/sounds/beep.wav'),
  static: require('../../assets/sounds/static.wav'),
  squish: require('../../assets/sounds/squish.wav'),
  reveal: require('../../assets/sounds/reveal.wav'),
} as const;

export type SoundName = keyof typeof SOUNDS;

/** Kept outside the component: the native player is a mutable shared object. */
function configurePlayer(player: AudioPlayer, loop: boolean, volume: number) {
  player.loop = loop;
  player.volume = volume;
}

let audioModeSet = false;
function ensureAudioMode() {
  if (audioModeSet) return;
  audioModeSet = true;
  // Play even when the iPhone's silent switch is on — that's the whole point of a prank.
  setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false }).catch(() => {});
}

/**
 * A sound effect that respects the user's "sound" setting.
 * `play()` restarts it from the beginning; `stop()` pauses it.
 */
export function useSound(name: SoundName, opts: { loop?: boolean; volume?: number } = {}) {
  const { settings } = useSettings();
  const player = useAudioPlayer(SOUNDS[name]);

  useEffect(() => {
    ensureAudioMode();
    configurePlayer(player, !!opts.loop, opts.volume ?? 1);
  }, [player, opts.loop, opts.volume]);

  const play = useCallback(() => {
    if (!settings.sound) return;
    player.seekTo(0).catch(() => {});
    player.play();
  }, [player, settings.sound]);

  const stop = useCallback(() => {
    try {
      player.pause();
    } catch {
      // player may already be released during unmount
    }
  }, [player]);

  return { play, stop };
}

/** Haptic feedback that respects the user's "vibration" setting. */
export function useHaptics() {
  const { settings } = useSettings();
  const enabled = settings.vibration && Platform.OS !== 'web';

  const heavy = useCallback(() => {
    if (enabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
  }, [enabled]);
  const light = useCallback(() => {
    if (enabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, [enabled]);
  const error = useCallback(() => {
    if (enabled) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  }, [enabled]);
  const success = useCallback(() => {
    if (enabled) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [enabled]);

  return { heavy, light, error, success };
}

/** Small deterministic-free helpers used by several pranks. */
export const rnd = (min: number, max: number) => min + Math.random() * (max - min);
export const pick = <T,>(arr: readonly T[]) => arr[Math.floor(Math.random() * arr.length)];

/** A stable Animated.Value (works on iOS, Android and web; avoids reading refs during render). */
export function useAnimValue(initial: number) {
  const [value] = useState(() => new Animated.Value(initial));
  return value;
}

/** A stable Animated.ValueXY. */
export function useAnimValueXY(initial: { x: number; y: number }) {
  const [value] = useState(() => new Animated.ValueXY(initial));
  return value;
}

import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { pick, rnd, useHaptics, useSound, useAnimValue } from '../lib/fx';
import type { PrankProps } from './types';

const COLORS = ['#ff0040', '#00ffea', '#39ff14', '#ff00ff', '#ffff00', '#ffffff', '#0011ff'];

type Bar = { top: number; h: number; color: string; vertical: boolean; left: number; w: number };
type Pixel = { x: number; y: number; color: string };

export default function GlitchScreen({ onFinish }: PrankProps) {
  const { width, height } = useWindowDimensions();
  const [level, setLevel] = useState(1);
  const [bars, setBars] = useState<Bar[]>([]);
  const [pixels, setPixels] = useState<Pixel[]>([]);
  const [blackout, setBlackout] = useState(false);
  const shake = useAnimValue(0);
  const staticSound = useSound('static', { loop: true, volume: 0.35 });
  const haptics = useHaptics();

  // Re-randomise the glitch every frame-ish; intensity grows with level.
  useEffect(() => {
    const t = setInterval(() => {
      const n = 2 + level * 2;
      setBars(
        Array.from({ length: n }, () => {
          const vertical = Math.random() < 0.3;
          return {
            vertical,
            top: vertical ? 0 : rnd(0, height),
            h: vertical ? height : rnd(2, 8 + level * 6),
            left: vertical ? rnd(0, width) : 0,
            w: vertical ? rnd(1, 3 + level) : width,
            color: pick(COLORS),
          };
        }),
      );
      setBlackout(level > 3 && Math.random() < 0.08 * level);
    }, 120);
    return () => clearInterval(t);
  }, [level, width, height]);

  useEffect(() => {
    if (level >= 3) staticSound.play();
    return () => staticSound.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level >= 3]);

  useEffect(() => {
    if (level >= 10) {
      const t = setTimeout(() => {
        staticSound.stop();
        onFinish();
      }, 2500);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  const onPress = () => {
    haptics.heavy();
    setLevel((l) => l + 1);
    setPixels((p) => [
      ...p,
      ...Array.from({ length: 6 }, () => ({ x: rnd(0, width), y: rnd(0, height), color: pick(COLORS) })),
    ]);
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 40, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: 40, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 1, duration: 40, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 40, useNativeDriver: true }),
    ]).start();
  };

  const tx = shake.interpolate({ inputRange: [-1, 1], outputRange: [-12, 12] });

  return (
    <Pressable style={styles.fill} onPress={onPress}>
      <Animated.View style={[styles.fill, { transform: [{ translateX: tx }] }]}>
        <View style={styles.content} pointerEvents="none">
          <Text style={styles.title}>{level < 6 ? 'Đang tải...' : 'L̷Ỗ̴I̵ ̶M̸À̵N̷ ̶H̵Ì̴N̸H̷'}</Text>
          <Text style={styles.code}>DISPLAY_DRIVER_FAULT 0x{(0xdead + level).toString(16).toUpperCase()}</Text>
        </View>
        {bars.map((b, i) => (
          <View
            key={i}
            pointerEvents="none"
            style={{ position: 'absolute', top: b.top, left: b.left, width: b.w, height: b.h, backgroundColor: b.color, opacity: 0.85 }}
          />
        ))}
        {pixels.map((p, i) => (
          <View
            key={`p${i}`}
            pointerEvents="none"
            style={{ position: 'absolute', left: p.x, top: p.y, width: 3, height: 3, backgroundColor: p.color }}
          />
        ))}
        {blackout && <View style={[StyleSheet.absoluteFill, { backgroundColor: '#000' }]} pointerEvents="none" />}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#111827' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { color: '#e5e7eb', fontSize: 28, fontWeight: '700' },
  code: { color: '#9ca3af', marginTop: 10, fontFamily: 'Courier' },
});

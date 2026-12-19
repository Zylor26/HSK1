import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { rnd, useHaptics, useSound, useAnimValue, useAnimValueXY } from '../lib/fx';
import type { PrankProps } from './types';

type Point = { x: number; y: number };
type Ant = { id: number; size: number; start: Point };
type Splat = { id: number; x: number; y: number };

const MAX_ANTS = 40;

/** A single ant that wanders between random points until it is squashed. */
function AntSprite({ size, start, onSquash }: { size: number; start: Point; onSquash: (x: number, y: number) => void }) {
  const { width, height } = useWindowDimensions();
  const pos = useAnimValueXY(start);
  const angle = useAnimValue(0);
  const wiggle = useAnimValue(0);

  useEffect(() => {
    let alive = true;
    let from = start;
    const wig = Animated.loop(
      Animated.sequence([
        Animated.timing(wiggle, { toValue: 1, duration: 90, useNativeDriver: true }),
        Animated.timing(wiggle, { toValue: -1, duration: 90, useNativeDriver: true }),
      ]),
    );
    wig.start();

    const walk = () => {
      if (!alive) return;
      const to = { x: rnd(10, width - 10), y: rnd(10, height - 10) };
      const dist = Math.hypot(to.x - from.x, to.y - from.y);
      // The emoji faces left; rotate so the head points along the path.
      angle.setValue((Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI + 180);
      Animated.timing(pos, {
        toValue: to,
        duration: (dist / rnd(60, 140)) * 1000,
        easing: Easing.linear,
        useNativeDriver: false,
      }).start(({ finished }) => {
        from = to;
        if (finished) walk();
      });
    };
    walk();
    return () => {
      alive = false;
      wig.stop();
      pos.stopAnimation();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const squash = () => pos.stopAnimation((v) => onSquash(v.x, v.y));
  const rotate = angle.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });
  const wigDeg = wiggle.interpolate({ inputRange: [-1, 1], outputRange: ['-10deg', '10deg'] });

  return (
    <Animated.View
      style={{ position: 'absolute', left: pos.x, top: pos.y, transform: [{ rotate }] }}
      hitSlop={14}
      onStartShouldSetResponder={() => true}
      onResponderGrant={squash}
    >
      <Animated.Text style={{ fontSize: size, transform: [{ rotate: wigDeg }] }}>🐜</Animated.Text>
    </Animated.View>
  );
}

export default function AntsScreen(_: PrankProps) {
  const [ants, setAnts] = useState<Ant[]>([]);
  const [splats, setSplats] = useState<Splat[]>([]);
  const nextId = useRef(0);
  const squish = useSound('squish');
  const haptics = useHaptics();

  const { width, height } = useWindowDimensions();

  const spawn = useCallback((n: number) => {
    setAnts((a) => {
      const add = Array.from({ length: Math.min(n, MAX_ANTS - a.length) }, () => ({
        id: nextId.current++,
        size: rnd(20, 30),
        start: { x: rnd(0, width), y: Math.random() < 0.5 ? -40 : height + 40 },
      }));
      return [...a, ...add];
    });
  }, [width, height]);

  useEffect(() => {
    spawn(6);
    // Slowly more ants keep arriving.
    const t = setInterval(() => spawn(1), 2500);
    return () => clearInterval(t);
  }, [spawn]);

  const squash = (id: number, x: number, y: number) => {
    squish.play();
    haptics.light();
    setAnts((a) => a.filter((ant) => ant.id !== id));
    setSplats((s) => [...s.slice(-25), { id, x, y }]);
    // Kill one, two more come.
    setTimeout(() => spawn(2), 400);
  };

  return (
    <Pressable style={styles.fill}>
      <View style={styles.home} pointerEvents="none">
        {Array.from({ length: 20 }, (_, i) => (
          <View key={i} style={styles.appIcon} />
        ))}
      </View>
      {splats.map((s) => (
        <Text key={`s${s.id}`} style={[styles.splat, { left: s.x, top: s.y }]} pointerEvents="none">
          ✺
        </Text>
      ))}
      {ants.map((a) => (
        <AntSprite key={a.id} size={a.size} start={a.start} onSquash={(x, y) => squash(a.id, x, y)} />
      ))}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#e5e7eb' },
  // A neutral "home screen" of blank app tiles so the ants look like they're on the phone.
  home: {
    position: 'absolute',
    top: 90,
    left: 24,
    right: 24,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 28,
  },
  appIcon: { width: '20%', aspectRatio: 1, borderRadius: 16, backgroundColor: '#cbd5e1' },
  splat: { position: 'absolute', fontSize: 26, color: '#3f2a14', opacity: 0.7 },
});

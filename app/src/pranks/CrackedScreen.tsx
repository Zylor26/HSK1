import { useEffect, useMemo, useRef, useState } from 'react';
import { GestureResponderEvent, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { rnd, useHaptics, useSound } from '../lib/fx';
import type { PrankProps } from './types';

type Crack = { id: number; x: number; y: number; rays: string; rings: string; shards: string[]; blot: number };

const DAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

/** Procedurally builds one realistic-looking impact crack centred on (cx, cy). */
function makeCrack(id: number, cx: number, cy: number, size: number): Crack {
  const rayCount = Math.floor(rnd(11, 18));
  const angles = Array.from({ length: rayCount }, (_, i) => (i / rayCount) * Math.PI * 2 + rnd(-0.18, 0.18));
  const rayPts: { x: number; y: number }[][] = [];
  let rays = '';

  for (const a0 of angles) {
    const len = rnd(size * 0.35, size * 1.1);
    const steps = Math.floor(rnd(6, 12));
    let a = a0;
    let x = cx;
    let y = cy;
    const pts = [{ x, y }];
    rays += `M${x.toFixed(1)} ${y.toFixed(1)}`;
    for (let s = 1; s <= steps; s++) {
      a += rnd(-0.25, 0.25);
      const segment = (len / steps) * rnd(0.6, 1.4);
      x += Math.cos(a) * segment;
      y += Math.sin(a) * segment;
      pts.push({ x, y });
      rays += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
      // Occasional side branch.
      if (s > 1 && Math.random() < 0.35) {
        const ba = a + (Math.random() < 0.5 ? 1 : -1) * rnd(0.4, 1.0);
        let bx = x;
        let by = y;
        let b = `M${bx.toFixed(1)} ${by.toFixed(1)}`;
        const bSteps = Math.floor(rnd(2, 5));
        for (let k = 0; k < bSteps; k++) {
          bx += Math.cos(ba + rnd(-0.3, 0.3)) * rnd(10, 35);
          by += Math.sin(ba + rnd(-0.3, 0.3)) * rnd(10, 35);
          b += ` L${bx.toFixed(1)} ${by.toFixed(1)}`;
        }
        rays += ' ' + b + ` M${x.toFixed(1)} ${y.toFixed(1)}`;
      }
    }
    rayPts.push(pts);
  }

  // Concentric "spider-web" rings joining neighbouring rays.
  let rings = '';
  const ringLevels = [1, 2, 3, 5].filter(() => Math.random() < 0.85);
  for (const lvl of ringLevels) {
    for (let r = 0; r < rayPts.length; r++) {
      const a = rayPts[r][lvl];
      const b = rayPts[(r + 1) % rayPts.length][lvl];
      if (!a || !b || Math.random() < 0.25) continue;
      const mx = (a.x + b.x) / 2 + rnd(-6, 6);
      const my = (a.y + b.y) / 2 + rnd(-6, 6);
      rings += `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)} `;
    }
  }

  // Small pulverised shards around the impact point.
  const shards: string[] = [];
  for (let i = 0; i < 14; i++) {
    const a = rnd(0, Math.PI * 2);
    const d = rnd(4, 26);
    const px = cx + Math.cos(a) * d;
    const py = cy + Math.sin(a) * d;
    const s = rnd(3, 9);
    shards.push(
      `M${px} ${py} L${px + rnd(-s, s)} ${py + rnd(-s, s)} L${px + rnd(-s, s)} ${py + rnd(-s, s)} Z`,
    );
  }

  return { id, x: cx, y: cy, rays, rings, shards, blot: rnd(28, 60) };
}

export default function CrackedScreen({ onFinish }: PrankProps) {
  const { width, height } = useWindowDimensions();
  const [cracks, setCracks] = useState<Crack[]>([]);
  const [now, setNow] = useState(new Date());
  const nextId = useRef(0);
  const glass = useSound('glass');
  const haptics = useHaptics();
  const size = Math.max(width, height);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (cracks.length >= 6) {
      const t = setTimeout(onFinish, 3500);
      return () => clearTimeout(t);
    }
  }, [cracks.length, onFinish]);

  const onPress = (e: GestureResponderEvent) => {
    // The pressable fills the screen from (0,0), so page coordinates are a safe fallback.
    const { locationX, locationY, pageX, pageY } = e.nativeEvent;
    const x = Number.isFinite(locationX) ? locationX : pageX;
    const y = Number.isFinite(locationY) ? locationY : pageY;
    glass.play();
    haptics.heavy();
    setTimeout(haptics.heavy, 90);
    setCracks((c) => [...c, makeCrack(nextId.current++, x, y, size)]);
  };

  const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  const date = `${DAYS[now.getDay()]}, ${now.getDate()} tháng ${now.getMonth() + 1}`;

  const wallpaper = useMemo(
    () => (
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="wp" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#1e3a8a" />
            <Stop offset="0.5" stopColor="#7c3aed" />
            <Stop offset="1" stopColor="#db2777" />
          </LinearGradient>
        </Defs>
        <Rect width={width} height={height} fill="url(#wp)" />
      </Svg>
    ),
    [width, height],
  );

  return (
    <Pressable style={styles.fill} onPress={onPress}>
      {wallpaper}
      <View style={styles.lock} pointerEvents="none">
        <Text style={styles.date}>{date}</Text>
        <Text style={styles.time}>{time}</Text>
      </View>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <RadialGradient id="blot" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#000" stopOpacity="0.95" />
            <Stop offset="0.55" stopColor="#0b0420" stopOpacity="0.75" />
            <Stop offset="0.8" stopColor="#4c1d95" stopOpacity="0.35" />
            <Stop offset="1" stopColor="#000" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        {cracks.map((c) => (
          <G key={c.id}>
            {/* LCD bleed under the impact point. */}
            <Rect x={c.x - c.blot} y={c.y - c.blot} width={c.blot * 2} height={c.blot * 2} fill="url(#blot)" />
            {/* Dark shadow line gives the cracks depth, bright line is the refracting edge. */}
            <Path d={c.rays} stroke="#000" strokeOpacity={0.55} strokeWidth={2.6} fill="none" />
            <Path d={c.rays} stroke="#fff" strokeOpacity={0.9} strokeWidth={1.1} fill="none" />
            <Path d={c.rings} stroke="#000" strokeOpacity={0.4} strokeWidth={2} fill="none" />
            <Path d={c.rings} stroke="#fff" strokeOpacity={0.75} strokeWidth={0.9} fill="none" />
            {c.shards.map((s, i) => (
              <Path key={i} d={s} fill="#fff" fillOpacity={0.55} stroke="#000" strokeOpacity={0.3} />
            ))}
          </G>
        ))}
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  lock: { position: 'absolute', top: 110, left: 0, right: 0, alignItems: 'center' },
  date: { color: '#fff', fontSize: 20, fontWeight: '500', opacity: 0.9 },
  time: { color: '#fff', fontSize: 92, fontWeight: '200', letterSpacing: -2 },
});

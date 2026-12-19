import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useHaptics, useSound, useAnimValue } from '../lib/fx';
import type { PrankProps } from './types';

const THREATS = [
  'Trojan.TrollBot.X',
  'Worm.SelfieLeaker',
  'Spyware.ReadMyChat',
  'Ransom.LockGallery',
  'Adware.PopupMeme',
  'Rootkit.HiddenEye',
  'Virus.BatteryEater',
];

export default function VirusScreen({ onFinish }: PrankProps) {
  const flash = useAnimValue(0);
  const [progress, setProgress] = useState(0);
  const [found, setFound] = useState<string[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const alarm = useSound('alarm', { loop: true });
  const haptics = useHaptics();

  useEffect(() => {
    alarm.play();
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(flash, { toValue: 1, duration: 350, useNativeDriver: false }),
        Animated.timing(flash, { toValue: 0, duration: 350, useNativeDriver: false }),
      ]),
    );
    anim.start();
    return () => {
      anim.stop();
      alarm.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fake scan.
  useEffect(() => {
    let p = 0;
    const t = setInterval(() => {
      p = Math.min(100, p + 2);
      setProgress(p);
      if (p % 14 === 0) {
        setFound((f) => (f.length < THREATS.length ? [...f, THREATS[f.length]] : f));
        haptics.error();
      }
      if (p >= 100) {
        clearInterval(t);
        setCountdown(10);
      }
    }, 110);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // "Self-destruct" countdown.
  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      alarm.stop();
      onFinish();
      return;
    }
    haptics.heavy();
    const t = setTimeout(() => setCountdown((c) => (c ?? 1) - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown]);

  const bg = flash.interpolate({ inputRange: [0, 1], outputRange: ['#450a0a', '#dc2626'] });

  return (
    <Animated.View style={[styles.fill, { backgroundColor: bg }]}>
      <Text style={styles.icon}>☣️</Text>
      <Text style={styles.title}>CẢNH BÁO!</Text>
      <Text style={styles.sub}>Phát hiện {found.length} virus nguy hiểm trên thiết bị</Text>

      <View style={styles.box}>
        {countdown === null ? (
          <>
            <Text style={styles.label}>Đang quét hệ thống... {progress}%</Text>
            <View style={styles.bar}>
              <View style={[styles.barFill, { width: `${progress}%` }]} />
            </View>
          </>
        ) : (
          <>
            <Text style={styles.label}>Không thể diệt virus. Điện thoại sẽ tự hủy sau</Text>
            <Text style={styles.count}>{countdown}</Text>
          </>
        )}
        {found.map((t) => (
          <Text key={t} style={styles.threat}>
            ⚠ {t}
          </Text>
        ))}
      </View>
      <Text style={styles.footer}>KHÔNG ĐƯỢC TẮT MÁY</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, alignItems: 'center', paddingTop: 90, paddingHorizontal: 20 },
  icon: { fontSize: 90 },
  title: { color: '#fff', fontSize: 46, fontWeight: '900', letterSpacing: 2 },
  sub: { color: '#fee2e2', fontSize: 17, textAlign: 'center', marginTop: 4 },
  box: {
    marginTop: 28,
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#fecaca',
  },
  label: { color: '#fff', fontSize: 16, fontWeight: '600', textAlign: 'center' },
  bar: { height: 14, backgroundColor: '#7f1d1d', borderRadius: 7, marginVertical: 12, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: '#fde047' },
  count: { color: '#fde047', fontSize: 80, fontWeight: '900', textAlign: 'center' },
  threat: { color: '#fecaca', fontSize: 15, marginTop: 4, fontFamily: 'Courier' },
  footer: { position: 'absolute', bottom: 50, color: '#fff', fontWeight: '800', letterSpacing: 3 },
});

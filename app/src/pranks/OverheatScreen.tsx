import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useHaptics, useSound, useAnimValue } from '../lib/fx';
import type { PrankProps } from './types';

export default function OverheatScreen({ onFinish }: PrankProps) {
  const [temp, setTemp] = useState(41);
  const [battery, setBattery] = useState(87);
  const pulse = useAnimValue(1);
  const alarm = useSound('alarm', { loop: true, volume: 0.6 });
  const haptics = useHaptics();
  const alarmOn = useRef(false);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.15, duration: 500, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
    ).start();

    let tmp = 41;
    let bat = 87;
    const t = setInterval(() => {
      tmp = Math.min(99, tmp + 1);
      bat = Math.max(1, bat - 2);
      setTemp(tmp);
      setBattery(bat);
      if (tmp >= 70 && !alarmOn.current) {
        alarmOn.current = true;
        alarm.play();
      }
      if (tmp >= 70) haptics.heavy();
      if (tmp >= 99) {
        clearInterval(t);
        setTimeout(() => {
          alarm.stop();
          onFinish();
        }, 2000);
      }
    }, 250);
    return () => {
      clearInterval(t);
      alarm.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hot = temp >= 70;
  const level = (temp - 30) / 70;
  const msg = temp < 55 ? 'Nhiệt độ thiết bị đang tăng' : temp < 80 ? 'Thiết bị quá nóng!' : 'NGUY CƠ PHÁT NỔ PIN!';

  return (
    <View style={[styles.fill, { backgroundColor: hot ? '#7f1d1d' : '#1c1917' }]}>
      <Animated.Text style={[styles.icon, { transform: [{ scale: pulse }] }]}>{hot ? '🔥' : '🌡️'}</Animated.Text>
      <Text style={styles.temp}>{temp}°C</Text>
      <Text style={[styles.msg, hot && styles.msgHot]}>{msg}</Text>

      <View style={styles.thermo}>
        <View style={[styles.thermoFill, { height: `${Math.round(level * 100)}%`, backgroundColor: hot ? '#ef4444' : '#f97316' }]} />
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Pin</Text>
        <View style={styles.battery}>
          <View style={[styles.batteryFill, { width: `${battery}%`, backgroundColor: battery < 20 ? '#ef4444' : '#22c55e' }]} />
        </View>
        <Text style={styles.label}>{battery}%</Text>
      </View>
      <Text style={styles.footer}>
        {temp >= 90 ? 'Đang tắt máy khẩn cấp...' : 'Hãy đặt điện thoại xuống ngay và tránh xa!'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, alignItems: 'center', paddingTop: 90, paddingHorizontal: 24 },
  icon: { fontSize: 100 },
  temp: { color: '#fff', fontSize: 80, fontWeight: '900' },
  msg: { color: '#fdba74', fontSize: 20, fontWeight: '700', textAlign: 'center' },
  msgHot: { color: '#fde047' },
  thermo: {
    marginTop: 20,
    width: 36,
    height: 150,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: '#fff',
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  thermoFill: { width: '100%' },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 30, gap: 10 },
  label: { color: '#fff', fontSize: 16, fontWeight: '600' },
  battery: { width: 160, height: 22, borderWidth: 2, borderColor: '#fff', borderRadius: 5, padding: 2 },
  batteryFill: { height: '100%', borderRadius: 2 },
  footer: { marginTop: 24, color: '#fecaca', fontSize: 15, textAlign: 'center' },
});

import { useEffect } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import { useHaptics, useSound, useAnimValue } from '../lib/fx';

/** The "Bị troll rồi!" reveal shown at the end of a timed prank. */
export function Reveal({ onDone }: { onDone: () => void }) {
  const scale = useAnimValue(0.2);
  const spin = useAnimValue(0);
  const sound = useSound('reveal');
  const haptics = useHaptics();

  useEffect(() => {
    sound.play();
    haptics.success();
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(spin, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(spin, { toValue: -1, duration: 400, useNativeDriver: true }),
        ]),
      ),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rotate = spin.interpolate({ inputRange: [-1, 1], outputRange: ['-8deg', '8deg'] });

  return (
    <Pressable style={styles.wrap} onPress={onDone}>
      <Animated.View style={{ alignItems: 'center', transform: [{ scale }, { rotate }] }}>
        <Text style={styles.emoji}>😜</Text>
        <Text style={styles.title}>BỊ TROLL RỒI!</Text>
        <Text style={styles.sub}>Điện thoại vẫn bình thường nhé 😂</Text>
      </Animated.View>
      <Text style={styles.hint}>Chạm để quay lại</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FACC15',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  emoji: { fontSize: 120 },
  title: { fontSize: 44, fontWeight: '900', color: '#111', marginTop: 12, textAlign: 'center' },
  sub: { fontSize: 18, color: '#333', marginTop: 8, textAlign: 'center' },
  hint: { position: 'absolute', bottom: 60, color: '#555', fontSize: 14 },
});

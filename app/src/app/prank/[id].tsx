import { NavigationBar } from 'expo-navigation-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ComponentType, useCallback, useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { KeepAwake } from '../../components/KeepAwake';
import { Reveal } from '../../components/Reveal';
import { SecretExit } from '../../components/SecretExit';
import { onPrankOpened, onPrankPlayed } from '../../lib/ads';
import { getPrank, PrankId } from '../../lib/pranks';
import { useSettings } from '../../lib/settings';
import AntsScreen from '../../pranks/AntsScreen';
import CrackedScreen from '../../pranks/CrackedScreen';
import GlitchScreen from '../../pranks/GlitchScreen';
import HackerScreen from '../../pranks/HackerScreen';
import OverheatScreen from '../../pranks/OverheatScreen';
import type { PrankProps } from '../../pranks/types';
import VirusScreen from '../../pranks/VirusScreen';

const SCREENS: Record<PrankId, ComponentType<PrankProps>> = {
  crack: CrackedScreen,
  hacker: HackerScreen,
  virus: VirusScreen,
  ants: AntsScreen,
  glitch: GlitchScreen,
  overheat: OverheatScreen,
};

type Phase = 'countdown' | 'running' | 'reveal';

export default function PrankRunner() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const prank = getPrank(id);
  const { settings } = useSettings();
  const [phase, setPhase] = useState<Phase>(settings.delay > 0 ? 'countdown' : 'running');
  const [left, setLeft] = useState(settings.delay);

  const exit = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, []);

  const finish = useCallback(() => {
    if (settings.reveal) setPhase('reveal');
  }, [settings.reveal]);

  useEffect(onPrankOpened, []);
  useEffect(() => {
    if (phase === 'running') onPrankPlayed();
  }, [phase]);

  useEffect(() => {
    if (phase !== 'countdown') return;
    const t = setTimeout(() => {
      if (left <= 1) setPhase('running');
      else setLeft(left - 1);
    }, 1000);
    return () => clearTimeout(t);
  }, [phase, left]);

  if (!prank) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Không tìm thấy trò này.</Text>
        <SecretExit onExit={exit} />
      </View>
    );
  }

  const Screen = SCREENS[prank.id];

  return (
    <View style={styles.fill}>
      <StatusBar hidden />
      {Platform.OS !== 'web' && <KeepAwake />}
      {Platform.OS === 'android' && <NavigationBar hidden />}

      {phase === 'countdown' && (
        <View style={styles.center}>
          <Text style={styles.count}>{left}</Text>
          <Text style={styles.text}>Đưa máy cho “nạn nhân” đi! 🤫</Text>
        </View>
      )}
      {phase === 'running' && <Screen onFinish={finish} />}
      {phase === 'reveal' && <Reveal onDone={exit} />}

      <SecretExit onExit={exit} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#000' },
  count: { color: '#334155', fontSize: 72, fontWeight: '200' },
  text: { color: '#334155', fontSize: 16, marginTop: 8 },
});

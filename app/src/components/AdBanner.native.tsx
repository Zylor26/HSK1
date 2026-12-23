import { useIsFocused } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAds } from '../lib/ads';
import { gma } from '../lib/ads/sdk';
import { BANNER_ID } from '../lib/ads/units';

/** Bottom banner. Unmounted while another screen is on top, so nothing loads during a prank. */
export function AdBanner() {
  const { ready } = useAds();
  const focused = useIsFocused();
  if (!gma || !ready || !focused) return null;
  return <Banner sdk={gma} />;
}

function Banner({ sdk }: { sdk: NonNullable<typeof gma> }) {
  const { bottom } = useSafeAreaInsets();
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <View style={[styles.wrap, { paddingBottom: bottom }]}>
      <sdk.BannerAd
        unitId={BANNER_ID}
        size={sdk.BannerAdSize.LARGE_ANCHORED_ADAPTIVE_BANNER}
        onAdFailedToLoad={() => setFailed(true)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', backgroundColor: '#0f172a' },
});

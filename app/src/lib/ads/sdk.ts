import { TurboModuleRegistry } from 'react-native';

/**
 * The AdMob library, or null when its native code is not in this build (Expo Go).
 * Importing it there would crash the app, so everything else must go through this.
 */
export const gma: typeof import('react-native-google-mobile-ads') | null = TurboModuleRegistry.get(
  'RNGoogleMobileAdsModule',
)
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports -- a static import would run in Expo Go too
    require('react-native-google-mobile-ads')
  : null;

import { Platform } from 'react-native';
import config from '../../../ads.config.json';
import { gma } from './sdk';

const ids = Platform.OS === 'ios' ? config.ios : config.android;

// Clicking your own real ads gets an AdMob account banned, so development always uses Google's test ads.
export const BANNER_ID = __DEV__ && gma ? gma.TestIds.ADAPTIVE_BANNER : ids.banner;
export const INTERSTITIAL_ID = __DEV__ && gma ? gma.TestIds.INTERSTITIAL : ids.interstitial;

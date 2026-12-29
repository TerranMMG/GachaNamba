import type { EraId, LocaleText, WeatherId } from './machines/schema.ts';

export interface EraPalette {
  id: EraId;
  yearRange: string;
  label: LocaleText;
  wallTop: string;
  wallMid: string;
  wallLow: string;
  trim: string;
  signBg: string;
  signBorder: string;
  signText: string;
  signSub: string;
  lampColor: string;
  lampGlow: string;
  floorTop: string;
  floorBot: string;
  accent: string;
  crtTint: string;
  bgmBpm: number;
  synthMode: 'psg' | 'fm' | 'lofi';
}

export interface WeatherPreset {
  id: WeatherId;
  label: LocaleText;
  skyTop: string;
  skyBottom: string;
  ambientAlpha: number;
  ambientTint: string;
  bgWash: string;
  fgWash: string;
  floorGlowColor: string;
  floorGlowSecondary?: string;
  vignetteAlpha: number;
  signGlowAlpha: number;
  rain: boolean;
  neonBoost: number;
  puddleAlpha: number;
}

export const ERA_LIST: EraId[] = ['1992'];

export const ERAS: Record<EraId, EraPalette> = {
  '1992': {
    id: '1992',
    yearRange: '89–94',
    label: { zhTW: '1992 黃金', ja: '1992 黄金' },
    wallTop: '#1f1d45',
    wallMid: '#312c66',
    wallLow: '#201e40',
    trim: '#ff4f9a',
    signBg: '#1b143b',
    signBorder: '#3ef0ff',
    signText: '#ffe866',
    signSub: '#ff6ec7',
    lampColor: '#d9f4ff',
    lampGlow: 'rgba(130, 232, 255, 0.22)',
    floorTop: '#333059',
    floorBot: '#18152e',
    accent: '#3ef0ff',
    crtTint: 'rgba(110, 220, 255, 0.04)',
    bgmBpm: 118,
    synthMode: 'fm',
  },
};

export const WEATHER_LIST: WeatherId[] = [
  'morning',
  'afternoon',
  'sunset',
  'dusk_neon',
  'rain_night',
  'midnight',
];

export const WEATHERS: Record<WeatherId, WeatherPreset> = {
  morning: {
    id: 'morning',
    label: { zhTW: '清晨開店', ja: '朝の開店' },
    skyTop: '#6ec4f2',
    skyBottom: '#dcf4ff',
    ambientAlpha: 0.11,
    ambientTint: '#cdeeff',
    bgWash: 'rgba(205, 238, 255, 0.11)',
    fgWash: 'rgba(205, 238, 255, 0.03)',
    floorGlowColor: '#e2f5ff',
    vignetteAlpha: 0,
    signGlowAlpha: 0,
    rain: false,
    neonBoost: 0.45,
    puddleAlpha: 0.14,
  },
  afternoon: {
    id: 'afternoon',
    label: { zhTW: '晴朗午後', ja: '晴れの午後' },
    skyTop: '#5ca9e6',
    skyBottom: '#bce8ff',
    ambientAlpha: 0.08,
    ambientTint: '#fff5cc',
    bgWash: 'rgba(255, 230, 165, 0.08)',
    fgWash: 'rgba(255, 230, 165, 0.024)',
    floorGlowColor: '#fff2c4',
    vignetteAlpha: 0,
    signGlowAlpha: 0,
    rain: false,
    neonBoost: 0.65,
    puddleAlpha: 0.10,
  },
  sunset: {
    id: 'sunset',
    label: { zhTW: '黃昏夕陽', ja: '夕暮れ' },
    skyTop: '#6b2a6b',
    skyBottom: '#ff8a4c',
    ambientAlpha: 0.17,
    ambientTint: '#ff7638',
    bgWash: 'rgba(255, 118, 56, 0.17)',
    fgWash: 'rgba(255, 118, 56, 0.052)',
    floorGlowColor: '#ff9c63',
    vignetteAlpha: 0.08,
    signGlowAlpha: 0.12,
    rain: false,
    neonBoost: 0.9,
    puddleAlpha: 0.22,
  },
  dusk_neon: {
    id: 'dusk_neon',
    label: { zhTW: '初夜霓虹', ja: '宵のネオン' },
    skyTop: '#2e164f',
    skyBottom: '#9e3882',
    ambientAlpha: 0.18,
    ambientTint: '#742e98',
    bgWash: 'rgba(116, 46, 152, 0.18)',
    fgWash: 'rgba(148, 62, 178, 0.055)',
    floorGlowColor: '#ff73c8',
    floorGlowSecondary: '#4cf0ff',
    vignetteAlpha: 0.14,
    signGlowAlpha: 0.26,
    rain: false,
    neonBoost: 1.0,
    puddleAlpha: 0.34,
  },
  rain_night: {
    id: 'rain_night',
    label: { zhTW: '霓虹雨夜', ja: '雨の夜' },
    skyTop: '#0e1028',
    skyBottom: '#232052',
    ambientAlpha: 0.24,
    ambientTint: '#101a4a',
    bgWash: 'rgba(16, 26, 74, 0.24)',
    fgWash: 'rgba(20, 32, 86, 0.075)',
    floorGlowColor: '#7cf7e4',
    floorGlowSecondary: '#ff6ec7',
    vignetteAlpha: 0.20,
    signGlowAlpha: 0.30,
    rain: true,
    neonBoost: 1.0,
    puddleAlpha: 0.42,
  },
  midnight: {
    id: 'midnight',
    label: { zhTW: '深夜關店前', ja: '深夜・閉店前' },
    skyTop: '#060c1f',
    skyBottom: '#132642',
    ambientAlpha: 0.32,
    ambientTint: '#08102c',
    bgWash: 'rgba(8, 16, 44, 0.32)',
    fgWash: 'rgba(12, 22, 56, 0.095)',
    floorGlowColor: '#62c6e8',
    vignetteAlpha: 0.28,
    signGlowAlpha: 0.34,
    rain: false,
    neonBoost: 0.95,
    puddleAlpha: 0.26,
  },
};

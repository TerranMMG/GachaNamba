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
    bgmBpm: 74,
    synthMode: 'lofi',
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
    ambientAlpha: 0.06,
    ambientTint: '#cdeeff',
    bgWash: 'rgba(205, 238, 255, 0.06)',
    fgWash: 'rgba(205, 238, 255, 0.015)',
    floorGlowColor: '#e2f5ff',
    vignetteAlpha: 0,
    signGlowAlpha: 0,
    rain: false,
    neonBoost: 0.45,
    puddleAlpha: 0.14,
  },
  afternoon: {
    id: 'afternoon',
    label: { zhTW: '晴朗午後', ja: '昼さがり' },
    skyTop: '#5ca9e6',
    skyBottom: '#bce8ff',
    ambientAlpha: 0.05,
    ambientTint: '#fff5cc',
    bgWash: 'rgba(255, 234, 175, 0.05)',
    fgWash: 'rgba(255, 234, 175, 0.012)',
    floorGlowColor: '#fff2c4',
    vignetteAlpha: 0,
    signGlowAlpha: 0,
    rain: false,
    neonBoost: 0.65,
    puddleAlpha: 0.10,
  },
  sunset: {
    id: 'sunset',
    label: { zhTW: '夕陽西下', ja: '夕暮れ' },
    skyTop: '#6b2a6b',
    skyBottom: '#ff8a4c',
    ambientAlpha: 0.10,
    ambientTint: '#ff7638',
    bgWash: 'rgba(255, 132, 72, 0.10)',
    fgWash: 'rgba(255, 132, 72, 0.025)',
    floorGlowColor: '#ff9c63',
    vignetteAlpha: 0.04,
    signGlowAlpha: 0.12,
    rain: false,
    neonBoost: 0.9,
    puddleAlpha: 0.22,
  },
  dusk_neon: {
    id: 'dusk_neon',
    label: { zhTW: '華燈初上', ja: '宵のネオン' },
    skyTop: '#2e164f',
    skyBottom: '#9e3882',
    ambientAlpha: 0.10,
    ambientTint: '#742e98',
    bgWash: 'rgba(124, 58, 164, 0.10)',
    fgWash: 'rgba(148, 72, 186, 0.025)',
    floorGlowColor: '#ff73c8',
    floorGlowSecondary: '#4cf0ff',
    vignetteAlpha: 0.06,
    signGlowAlpha: 0.22,
    rain: false,
    neonBoost: 1.0,
    puddleAlpha: 0.30,
  },
  rain_night: {
    id: 'rain_night',
    label: { zhTW: '霓虹雨夜', ja: '雨の夜' },
    skyTop: '#0e1028',
    skyBottom: '#232052',
    ambientAlpha: 0.11,
    ambientTint: '#101a4a',
    bgWash: 'rgba(24, 40, 96, 0.11)',
    fgWash: 'rgba(28, 44, 100, 0.025)',
    floorGlowColor: '#7cf7e4',
    floorGlowSecondary: '#ff6ec7',
    vignetteAlpha: 0.08,
    signGlowAlpha: 0.24,
    rain: true,
    neonBoost: 1.0,
    puddleAlpha: 0.34,
  },
  midnight: {
    id: 'midnight',
    label: { zhTW: '深夜打烊', ja: '閉店間際' },
    skyTop: '#060c1f',
    skyBottom: '#132642',
    ambientAlpha: 0.15,
    ambientTint: '#08102c',
    bgWash: 'rgba(14, 26, 66, 0.15)',
    fgWash: 'rgba(18, 32, 72, 0.035)',
    floorGlowColor: '#62c6e8',
    vignetteAlpha: 0.11,
    signGlowAlpha: 0.28,
    rain: false,
    neonBoost: 0.95,
    puddleAlpha: 0.24,
  },
};

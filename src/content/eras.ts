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
  rain: boolean;
  neonBoost: number;
  puddleAlpha: number;
}

export const ERA_LIST: EraId[] = ['1985', '1992', '1998'];

export const ERAS: Record<EraId, EraPalette> = {
  '1985': {
    id: '1985',
    yearRange: '82–88',
    label: { zhTW: '1985 昭和', ja: '1985 昭和' },
    wallTop: '#4a3028',
    wallMid: '#684434',
    wallLow: '#3b2824',
    trim: '#d99b43',
    signBg: '#8c2222',
    signBorder: '#f5be4f',
    signText: '#fff3c4',
    signSub: '#ffcf6b',
    lampColor: '#ffe49e',
    lampGlow: 'rgba(255, 224, 130, 0.24)',
    floorTop: '#594238',
    floorBot: '#2e2220',
    accent: '#ff9e3d',
    crtTint: 'rgba(255, 210, 140, 0.06)',
    bgmBpm: 112,
    synthMode: 'psg',
  },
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
  '1998': {
    id: '1998',
    yearRange: '95–99',
    label: { zhTW: '1998 世紀末', ja: '1998 世紀末' },
    wallTop: '#24344d',
    wallMid: '#3c5273',
    wallLow: '#222d42',
    trim: '#7cf7e4',
    signBg: '#10243d',
    signBorder: '#7cf7e4',
    signText: '#f5fbff',
    signSub: '#ffd166',
    lampColor: '#f2fbff',
    lampGlow: 'rgba(180, 252, 240, 0.22)',
    floorTop: '#3b4a61',
    floorBot: '#1d2536',
    accent: '#7cf7e4',
    crtTint: 'rgba(165, 245, 255, 0.03)',
    bgmBpm: 92,
    synthMode: 'lofi',
  },
};

export const WEATHER_LIST: WeatherId[] = ['afternoon', 'sunset', 'rain_night'];

export const WEATHERS: Record<WeatherId, WeatherPreset> = {
  afternoon: {
    id: 'afternoon',
    label: { zhTW: '午後', ja: '午後' },
    skyTop: '#5ca9e6',
    skyBottom: '#bce8ff',
    ambientAlpha: 0.08,
    ambientTint: '#fff5cc',
    rain: false,
    neonBoost: 0.65,
    puddleAlpha: 0.0,
  },
  sunset: {
    id: 'sunset',
    label: { zhTW: '夕陽', ja: '夕暮れ' },
    skyTop: '#6b2a6b',
    skyBottom: '#ff8a4c',
    ambientAlpha: 0.16,
    ambientTint: '#ff7038',
    rain: false,
    neonBoost: 0.9,
    puddleAlpha: 0.18,
  },
  rain_night: {
    id: 'rain_night',
    label: { zhTW: '深夜雨', ja: '雨の夜' },
    skyTop: '#0e1028',
    skyBottom: '#232052',
    ambientAlpha: 0.22,
    ambientTint: '#11163d',
    rain: true,
    neonBoost: 1.0,
    puddleAlpha: 0.42,
  },
};

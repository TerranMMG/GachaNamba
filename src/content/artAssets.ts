export type ArtKey =
  | 'shopBgDesktop'
  | 'shopBgMobile'
  | 'chassis'
  | 'chassisUpper'
  | 'chassisLower'
  | 'chassisUpperSm'
  | 'chassisLowerSm'
  | 'changer'
  | 'recycleBin'
  | 'posterDecor1'
  | 'posterDecor2'
  | 'posterDecor3'
  | 'posterDecor4';

const ART_URLS: Record<ArtKey, string> = {
  shopBgDesktop: './assets/art/shop-bg-desktop.png?v=3',
  shopBgMobile: './assets/art/shop-bg-mobile.png?v=3',
  chassis: './assets/art/capsule-station-chassis.png?v=4',
  chassisUpper: './assets/art/capsule-station-upper.png?v=4',
  chassisLower: './assets/art/capsule-station-lower.png?v=4',
  chassisUpperSm: './assets/art/capsule-station-upper-sm.png?v=4',
  chassisLowerSm: './assets/art/capsule-station-lower-sm.png?v=4',
  changer: './assets/art/changer-unit.png?v=3',
  recycleBin: './assets/art/recycle-bin.png?v=3',
  posterDecor1: './assets/art/poster-decor-1.png',
  posterDecor2: './assets/art/poster-decor-2.png',
  posterDecor3: './assets/art/poster-decor-3.png',
  posterDecor4: './assets/art/poster-decor-4.png',
};

/**
 * Exact normalized anchor coordinates (0..1) aligned to native pixel-art Bandai sprites.
 */
export const BANDAI_ASPECT = 182 / 344;
export const BANDAI_UPPER_ASPECT = 52 / 92;
export const BANDAI_LOWER_ASPECT = 52 / 91;

export const BANDAI_ANCHORS = {
  dome: { x: 0.038, y: 0.082, w: 0.924, h: 0.376 },
  poster: { x: 0.115, y: 0.088, w: 0.77, h: 0.237 },
  blueCoinCircle: { cx: 0.1978, cy: 0.4709, r: 0.038 },
  redCoinCircle: { cx: 0.2802, cy: 0.4709, r: 0.038 },
  meterBox: { x: 0.1648, y: 0.4942, w: 0.1593, h: 0.0378 },
  arrowPill: { x: 0.4066, y: 0.4593, w: 0.1813, h: 0.032 },
  coinSlot: { cx: 0.7005, cy: 0.5073, r: 0.063 },
  returnBtn: { x: 0.7967, y: 0.5029, w: 0.0714, h: 0.0727 },
  crank: { cx: 0.5, cy: 0.6205, outerR: 0.186, innerR: 0.142 },
  leftSticker: { x: 0.105, y: 0.588, w: 0.192, h: 0.078 },
  cautionSticker: { x: 0.6868, y: 0.6831, w: 0.1758, h: 0.0814 },
  chuteHole: { cx: 0.2857, cy: 0.7922, r: 0.142 },
} as const;

/** Transformed anchor ratios for `capsule-station-upper.png` (178×314, cropped x=[2:180], y=[0:314]). */
export const BANDAI_UPPER_ANCHORS = {
  dome: { x: 0.0276, y: 0.0898, w: 0.9448, h: 0.4119 },
  poster: { x: 0.1063, y: 0.0964, w: 0.7873, h: 0.2596 },
  crank: { cx: 0.5, cy: 0.6798, outerR: 0.1902, innerR: 0.1452 },
} as const;

/** Transformed anchor ratios for `capsule-station-lower.png` (178×313, cropped x=[2:180], y=[31:344]). */
export const BANDAI_LOWER_ANCHORS = {
  dome: { x: 0.0276, y: 0.008, w: 0.9448, h: 0.4132 },
  poster: { x: 0.1063, y: 0.025, w: 0.7873, h: 0.2605 },
  crank: { cx: 0.5, cy: 0.5829, outerR: 0.1902, innerR: 0.1452 },
} as const;

/** Measured front-face anchors for harmonized 3/4 `changer-unit.png` (69×176, front face x=0..64). */
export const CHANGER_ANCHORS = {
  frontCenterX: 0.4638,
  marqueeY: 0.114,
  subY: 0.172,
  ledY: 0.3239,
  billY: 0.4403,
} as const;

/** Measured front-face anchors for harmonized 3/4 `recycle-bin.png` (61×146, front face x=4..60). */
export const BIN_ANCHORS = {
  frontCenterX: 0.5246,
  plaqueY: 0.1438,
} as const;

const loadedImages = new Map<ArtKey, HTMLImageElement>();
const posterCache = new Map<string, HTMLImageElement | 'loading' | 'error'>();

export function preloadArtAssets(): void {
  if (typeof Image === 'undefined') return;
  (Object.keys(ART_URLS) as ArtKey[]).forEach((key) => {
    if (loadedImages.has(key)) return;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      loadedImages.set(key, img);
    };
    img.src = ART_URLS[key];
  });
}

export function getArtImage(key: ArtKey): HTMLImageElement | null {
  const img = loadedImages.get(key);
  if (img && img.complete && img.naturalWidth > 0) {
    return img;
  }
  return null;
}

export function getPosterImage(url: string | undefined): HTMLImageElement | null {
  if (!url || typeof Image === 'undefined') return null;
  const cached = posterCache.get(url);
  if (cached === 'loading' || cached === 'error') return null;
  if (cached && cached.complete && cached.naturalWidth > 0) return cached;

  posterCache.set(url, 'loading');
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    posterCache.set(url, img);
  };
  img.onerror = () => {
    posterCache.set(url, 'error');
  };
  img.src = url;
  return null;
}

export function getDecorPosterKey(index: number): ArtKey {
  const keys: ArtKey[] = ['posterDecor1', 'posterDecor2', 'posterDecor3', 'posterDecor4'];
  return keys[((index % keys.length) + keys.length) % keys.length];
}

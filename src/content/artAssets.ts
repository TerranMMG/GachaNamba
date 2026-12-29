export type ArtKey =
  | 'shopBgDesktop'
  | 'shopBgMobile'
  | 'chassis'
  | 'changer'
  | 'recycleBin'
  | 'posterDecor1'
  | 'posterDecor2'
  | 'posterDecor3'
  | 'posterDecor4';

const ART_URLS: Record<ArtKey, string> = {
  shopBgDesktop: './assets/art/shop-bg-desktop.png',
  shopBgMobile: './assets/art/shop-bg-mobile.png',
  chassis: './assets/art/capsule-station-chassis.png',
  changer: './assets/art/changer-unit.png',
  recycleBin: './assets/art/recycle-bin.png',
  posterDecor1: './assets/art/poster-decor-1.png',
  posterDecor2: './assets/art/poster-decor-2.png',
  posterDecor3: './assets/art/poster-decor-3.png',
  posterDecor4: './assets/art/poster-decor-4.png',
};

/**
 * Exact normalized anchor coordinates (0..1) measured directly from `public/assets/art/capsule-station-chassis.png` (182×344).
 */
export const BANDAI_ASPECT = 182 / 344;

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

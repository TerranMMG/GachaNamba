export type ArtKey =
  | 'shopBg'
  | 'chassis'
  | 'chassisUpper'
  | 'chassisMid'
  | 'chassisLower'
  | 'chassisUpperSm'
  | 'chassisMidSm'
  | 'chassisLowerSm'
  | 'changer'
  | 'recycleBin'
  | 'recycleBinSm'
  | 'posterDecor1'
  | 'posterDecor2'
  | 'posterDecor3'
  | 'posterDecor4';

const ART_URLS: Record<ArtKey, string> = {
  shopBg: './assets/art/shop-bg.png?v=3',
  chassis: './assets/art/capsule-station-chassis.png?v=4',
  chassisUpper: './assets/art/capsule-station-upper.png?v=6',
  chassisMid: './assets/art/capsule-station-mid.png?v=6',
  chassisLower: './assets/art/capsule-station-lower.png?v=6',
  chassisUpperSm: './assets/art/capsule-station-upper-sm.png?v=6',
  chassisMidSm: './assets/art/capsule-station-mid-sm.png?v=6',
  chassisLowerSm: './assets/art/capsule-station-lower-sm.png?v=6',
  changer: './assets/art/changer-unit.png?v=3',
  recycleBin: './assets/art/recycle-bin.png?v=5',
  recycleBinSm: './assets/art/recycle-bin-sm.png?v=5',
  posterDecor1: './assets/art/poster-decor-1.png',
  posterDecor2: './assets/art/poster-decor-2.png',
  posterDecor3: './assets/art/poster-decor-3.png',
  posterDecor4: './assets/art/poster-decor-4.png',
};

/**
 * Exact normalized anchor coordinates (0..1) aligned to native pixel-art Bandai sprites.
 */
export const BANDAI_ASPECT = 182 / 344;
export const BANDAI_UPPER_ASPECT = 28 / 58;
export const BANDAI_MID_ASPECT = 28 / 56;
export const BANDAI_LOWER_ASPECT = 28 / 58;

export const BANDAI_ANCHORS = {
  dome: { x: 0.038, y: 0.082, w: 0.924, h: 0.376 },
  poster: { x: 0.115, y: 0.088, w: 0.77, h: 0.237 },
  blueCoinCircle: { cx: 0.1978, cy: 0.4724, r: 0.038 },
  redCoinCircle: { cx: 0.2857, cy: 0.4724, r: 0.038 },
  meterBox: { x: 0.1648, y: 0.4942, w: 0.1593, h: 0.0378 },
  coinLedBar: { x: 0.1593, y: 0.5378, w: 0.1703, h: 0.032 },
  arrowPill: { x: 0.4066, y: 0.4593, w: 0.1813, h: 0.032 },
  coinSlot: { cx: 0.7005, cy: 0.5073, r: 0.063 },
  returnBtn: { x: 0.7967, y: 0.5029, w: 0.0714, h: 0.0727 },
  crank: { cx: 0.5, cy: 0.6205, outerR: 0.186, innerR: 0.142 },
  leftSticker: { x: 0.105, y: 0.588, w: 0.192, h: 0.078 },
  cautionSticker: { x: 0.6868, y: 0.6831, w: 0.1758, h: 0.0814 },
  chuteHole: { cx: 0.2857, cy: 0.7922, r: 0.142 },
} as const;

/** Normalized anchor ratios shared by `capsule-station-upper-sm.png` (56×116) and `capsule-station-upper.png` (64×132). */
export const BANDAI_UPPER_ANCHORS = {
  dome: { x: 0.0469, y: 0.0682, w: 0.9062, h: 0.3561 },
  poster: { x: 0.095, y: 0.086, w: 0.81, h: 0.228 },
  crank: { cx: 0.5085, cy: 0.665, outerR: 0.194, innerR: 0.112 },
} as const;

/** Normalized anchor ratios shared by `capsule-station-mid-sm.png` (56×112) and `capsule-station-mid.png` (64×128). */
export const BANDAI_MID_ANCHORS = {
  dome: { x: 0.0469, y: 0.0357, w: 0.9062, h: 0.3715 },
  poster: { x: 0.095, y: 0.056, w: 0.81, h: 0.236 },
  crank: { cx: 0.5085, cy: 0.654, outerR: 0.194, innerR: 0.112 },
} as const;

/** Normalized anchor ratios shared by `capsule-station-lower-sm.png` (56×116) and `capsule-station-lower.png` (64×132). */
export const BANDAI_LOWER_ANCHORS = {
  dome: { x: 0.0469, y: 0.0345, w: 0.9062, h: 0.3595 },
  poster: { x: 0.095, y: 0.054, w: 0.81, h: 0.228 },
  crank: { cx: 0.5085, cy: 0.633, outerR: 0.194, innerR: 0.112 },
} as const;

/** Measured front-face anchors for harmonized 3/4 `changer-unit.png` (69×176, front face x=0..64). */
export const CHANGER_ANCHORS = {
  frontCenterX: 0.4638,
  marqueeY: 0.114,
  subY: 0.172,
  ledY: 0.3239,
  billY: 0.4403,
} as const;

/** Measured front-face anchors for unified-style 1-point perspective `recycle-bin-sm.png` (80×192) and `recycle-bin.png` (88×212). */
export const BIN_ANCHORS = {
  frontCenterX: 0.55,
  plaqueY: 0.1875,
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

/**
 * Normalized crop rects from the unified 16:9 master `shop-bg.png` (1280×720):
 * - desktop (16:9): full uncropped master (1:1 native backing pixels at 640×360 @ 2x), preserving both
 *   the full left glass camera showcase and full right console/plamo aisle.
 * - mobile (9:16): centered vertical strip (`sw = 81/256`, `sh = 1`) aligned on the shutter center
 *   (`x=187..444.5` on 640 -> center `0.493359`), keeping the draggable 3-tier Bandai gachapon bank
 *   floating/grounded in the foreground (`floorY = 548`).
 */
export const SHOP_BG_ASPECT = 16 / 9;

export const SHOP_BG_CROPS = {
  desktop: { sx: 0, sy: 0, sw: 1, sh: 1 },
  mobile: { sx: 0.33516, sy: 0, sw: 81 / 256, sh: 1 },
} as const;

export function drawShopBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  mobile: boolean,
  pad = 0,
): boolean {
  const img = getArtImage('shopBg');
  if (!img) return false;
  const crop = SHOP_BG_CROPS[mobile ? 'mobile' : 'desktop'];
  const sx = crop.sx * img.naturalWidth;
  const sy = crop.sy * img.naturalHeight;
  const sw = crop.sw * img.naturalWidth;
  const sh = crop.sh * img.naturalHeight;
  const prevSmooth = ctx.imageSmoothingEnabled;
  if (mobile) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
  } else {
    ctx.imageSmoothingEnabled = false;
  }
  ctx.drawImage(img, sx, sy, sw, sh, -pad, -pad, width + pad * 2, height + pad * 2);
  ctx.imageSmoothingEnabled = prevSmooth;
  return true;
}

export function getDecorPosterKey(index: number): ArtKey {
  const keys: ArtKey[] = ['posterDecor1', 'posterDecor2', 'posterDecor3', 'posterDecor4'];
  return keys[((index % keys.length) + keys.length) % keys.length];
}

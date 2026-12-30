export interface McDyeColor {
  index: number;
  id: string;
  hex: string;
  zhTW: string;
  ja: string;
}

export interface McFishPattern {
  id: string;
  size: 0 | 1;
  patternIdx: number;
  zhTW: string;
  ja: string;
}

/** Exact 16 Minecraft dye colors (index 0..15). Black (15) never spawns naturally. */
export const MC_DYE_COLORS: readonly McDyeColor[] = [
  { index: 0, id: 'white', hex: '#F9FFFE', zhTW: '白', ja: '白' },
  { index: 1, id: 'orange', hex: '#F9801D', zhTW: '橘', ja: '橙' },
  { index: 2, id: 'magenta', hex: '#C74EBD', zhTW: '洋紅', ja: '赤紫' },
  { index: 3, id: 'light_blue', hex: '#3AB3DA', zhTW: '淺藍', ja: '空色' },
  { index: 4, id: 'yellow', hex: '#FED83D', zhTW: '黃', ja: '黄' },
  { index: 5, id: 'lime', hex: '#80C71F', zhTW: '淺綠', ja: '黄緑' },
  { index: 6, id: 'pink', hex: '#F38BAA', zhTW: '粉紅', ja: '桃' },
  { index: 7, id: 'gray', hex: '#474F52', zhTW: '灰', ja: '灰' },
  { index: 8, id: 'light_gray', hex: '#9D9D97', zhTW: '淺灰', ja: '薄灰' },
  { index: 9, id: 'cyan', hex: '#169C9C', zhTW: '青', ja: '青緑' },
  { index: 10, id: 'purple', hex: '#8932B8', zhTW: '紫', ja: '紫' },
  { index: 11, id: 'blue', hex: '#3C44AA', zhTW: '藍', ja: '青' },
  { index: 12, id: 'brown', hex: '#835432', zhTW: '棕', ja: '茶' },
  { index: 13, id: 'green', hex: '#5E7C16', zhTW: '綠', ja: '緑' },
  { index: 14, id: 'red', hex: '#B02E26', zhTW: '紅', ja: '赤' },
  { index: 15, id: 'black', hex: '#1D1D21', zhTW: '黑', ja: '黒' },
];

/** Exact 12 Minecraft tropical fish shape+pattern combinations (6 small + 6 large). */
export const MC_FISH_PATTERNS: readonly McFishPattern[] = [
  { id: 'kob', size: 0, patternIdx: 0, zhTW: '赤羚魚', ja: 'コーブ' },
  { id: 'sunstreak', size: 0, patternIdx: 1, zhTW: '日紋魚', ja: 'サンストリーク' },
  { id: 'snooper', size: 0, patternIdx: 2, zhTW: '藏礁魚', ja: 'スヌーパー' },
  { id: 'dasher', size: 0, patternIdx: 3, zhTW: '迅泳魚', ja: 'ダッシャー' },
  { id: 'brinely', size: 0, patternIdx: 4, zhTW: '鹽水魚', ja: 'ブラインリー' },
  { id: 'spotty', size: 0, patternIdx: 5, zhTW: '斑點魚', ja: 'スポッティー' },
  { id: 'flopper', size: 1, patternIdx: 0, zhTW: '翅翼魚', ja: 'フロッパー' },
  { id: 'stripey', size: 1, patternIdx: 1, zhTW: '條紋魚', ja: 'ストライピー' },
  { id: 'glitter', size: 1, patternIdx: 2, zhTW: '閃鱗魚', ja: 'グリッター' },
  { id: 'blockfish', size: 1, patternIdx: 3, zhTW: '方塊魚', ja: 'ブロックフィッシュ' },
  { id: 'betty', size: 1, patternIdx: 4, zhTW: '貝蒂魚', ja: 'ベティー' },
  { id: 'clayfish', size: 1, patternIdx: 5, zhTW: '黏土魚', ja: 'クレイフィッシュ' },
];

const PATTERN_BY_ID = new Map<string, McFishPattern>(
  MC_FISH_PATTERNS.map((p) => [p.id, p]),
);

interface ColorRamp {
  hi: string;
  mid: string;
  shade: string;
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function toHex(r: number, g: number, b: number): string {
  return `#${clampByte(r).toString(16).padStart(2, '0')}${clampByte(g).toString(16).padStart(2, '0')}${clampByte(b).toString(16).padStart(2, '0')}`;
}

function buildColorRamp(color: McDyeColor): ColorRamp {
  if (color.id === 'white') {
    return { hi: '#FFFFFF', mid: '#F2F7F8', shade: '#B9C5CE' };
  }
  if (color.id === 'black') {
    return { hi: '#3E414F', mid: '#22242B', shade: '#121318' };
  }
  const clean = color.hex.slice(1);
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return {
    hi: toHex(r + (255 - r) * 0.34, g + (255 - g) * 0.34, b + (255 - b) * 0.34),
    mid: color.hex,
    shade: toHex(r * 0.68, g * 0.68, b * 0.72),
  };
}

const COLOR_RAMPS: readonly ColorRamp[] = MC_DYE_COLORS.map(buildColorRamp);

/**
 * 24×24 pixel-art silhouettes for Small (size=0) and Large (size=1) tropical fish.
 * Legend:
 *  'o' outline
 *  'B' base highlight / 'b' base mid / 'd' base shadow
 *  'f' fin pixel (pattern on flopper/dasher/betty etc., or base otherwise)
 *  'T' tail highlight / 't' tail mid / 'q' tail shade
 *  'e' eye core (#09090D)
 *  'w' eye glint (#FFFFFF — intentionally omitted on black base fish!)
 *  's' subtle water bubble accent
 */
const SMALL_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '........................',
  '........................',
  '...s....................',
  '........oooooo..........',
  '.......offffffo...ooo...',
  '....oooBBBBBBBBoooTto...',
  '..ooBBBBBBBBBBBBooTto...',
  '.oBBewBBBBBBBBBBbTtto...',
  '.oBBeeBBBBBBBBbbtttto...',
  '.oBBBBBBBBBBBBbbtttto...',
  '.obbbbbfffbbbbbbttqto...',
  '..obbbbdffbbbbbddoqqo...',
  '...odddddddddddddoqqo...',
  '....ooooffffooooo.ooo...',
  '........oooo............',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const LARGE_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '........oooooooo........',
  '.......offfffffBo.......',
  '.....ooBBffffffBBo..oo..',
  '....oBBBBBBBBBBBBooTto..',
  '...oBBBBBBBBBBBBBoTTto..',
  '..oBBBBBBBBBBBBBBbTtto..',
  '.oBBBewBBBBBBBBBBbttto..',
  '.oBBBeeBBBBBBBBbbtttto..',
  '.oBBBBBBBBBBBBbbbtttto..',
  '.obbbbffffbbbbbbbtttto..',
  '.obbbbddddbbbbbbbqqqto..',
  '..obbbbbbbbbbbbbdoqqto..',
  '..odddddddddddddooqqo...',
  '...odddddddddddd..ooo...',
  '....oooffffffooo........',
  '......offffffo..........',
  '.......oooooo...........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

/** Small pattern tweak variants for extra silhouette character. */
const FLOPPER_EXTRA_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '.......ooooooooo........',
  '......offfffffffo...oo..',
  '....ooBBfffffffBBo.oTto.',
  '...oBBBBBBBBBBBBBo.oTto.',
  '..oBBBBBBBBBBBBBBooTTto.',
  '.oBBBewBBBBBBBBBBbtTtto.',
  '.oBBBeeBBBBBBBBbbbtttto.',
  '.oBBBBBBBBBBBBbbbbtttto.',
  '.obbbfffffbbbbbbbbtttto.',
  '.obbbbffffbbbbbbbbqqqto.',
  '..obbbbbbbbbbbbbbdoqqto.',
  '..odddddddddddddooqqto..',
  '...odddddddddddd..ooo...',
  '....ooffffffffoo........',
  '.....offffffffo.........',
  '......oooooooo..........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

function isPatternPixel(
  patternId: string,
  x: number,
  y: number,
  ch: string,
): boolean {
  const isFin = ch === 'f';
  const isTail = ch === 'T' || ch === 't' || ch === 'q';

  switch (patternId) {
    // ── Small patterns ──────────────────────────────────────────────
    case 'kob':
      // Classic clownfish vertical bands + tail edge
      return (
        x === 8 || x === 9 ||
        x === 13 || x === 14 ||
        (isTail && x >= 19) ||
        (isFin && y === 6)
      );
    case 'sunstreak':
      // Sunstreak horizontal top dorsal band, belly strip & tail bars
      return (
        isFin ||
        y === 8 ||
        y === 14 ||
        (isTail && (y === 8 || y === 10 || y === 12 || y === 14))
      );
    case 'snooper':
      // Distinct colored snout mask + eye collar + tail tip
      return (
        x <= 4 ||
        (x === 7 && y >= 8 && y <= 13) ||
        (isTail && x >= 18) ||
        (isFin && y >= 15)
      );
    case 'dasher':
      // Forward diagonal racing chevron + sleek fin/tail tips
      return (
        isTail ||
        (isFin && (x >= 10 || y >= 15)) ||
        Math.abs((x - 10) + (y - 10)) <= 1
      );
    case 'brinely':
      // Thick centered vertical saddle band + dorsal & tail trim
      return (
        (x >= 10 && x <= 13) ||
        (isFin && y <= 6) ||
        (isTail && x >= 18)
      );
    case 'spotty':
      // Scattered blocky spots (like Cotton Candy Betta & Goatfish)
      return (
        (x >= 9 && x <= 10 && y >= 8 && y <= 9) ||
        (x >= 13 && x <= 14 && y >= 10 && y <= 11) ||
        (x >= 7 && x <= 8 && y >= 12 && y <= 13) ||
        (x >= 11 && x <= 12 && y >= 13 && y <= 14) ||
        (x >= 15 && x <= 16 && y >= 8 && y <= 9) ||
        (isTail && (y % 2 === 0)) ||
        (isFin && x % 2 === 0)
      );

    // ── Large patterns ──────────────────────────────────────────────
    case 'flopper':
      // Bold colored swept dorsal, pectoral, anal fins + tail (Blue Tang / Yellow Tang)
      return isFin || isTail || (x >= 10 && x <= 15 && y >= 5 && y <= 6);
    case 'stripey':
      // Tall vertical zebra stripes across large body
      return (
        x === 7 || x === 8 ||
        x === 11 || x === 12 ||
        x === 15 || x === 16 ||
        (isTail && (y >= 8 && y <= 11))
      );
    case 'glitter':
      // Shimmering checkerboard scale flecks (Moorish Idol)
      return (
        (x >= 8 && x <= 16 && y >= 5 && y <= 14 && (x + y) % 2 === 0) ||
        (isFin && x % 2 === 1) ||
        (isTail && (x + y) % 2 === 1)
      );
    case 'blockfish':
      // Bold front/back color-block split across torso (Red Snapper / Dottyback)
      return (
        x >= 11 ||
        isTail ||
        (isFin && x >= 10)
      );
    case 'betty':
      // Swept lower belly + dramatic outer fin/tail trim (Red Cichlid)
      return (
        isFin ||
        isTail ||
        y >= 12 ||
        (x >= 14 && y >= 10)
      );
    case 'clayfish':
      // Curved gill collar + upper/lower diagonal stripes + tail tips (Butterflyfish / Emperor Red Snapper)
      return (
        (x >= 7 && x <= 8 && y >= 6 && y <= 13) ||
        (y >= 5 && y <= 6 && x >= 10 && x <= 14) ||
        (y >= 13 && y <= 14 && x >= 9 && x <= 15) ||
        (isFin && y <= 4) ||
        (isFin && y >= 16) ||
        (isTail && x >= 19)
      );
    default:
      return false;
  }
}

export interface ParsedTropicalFish {
  pattern: McFishPattern;
  baseColor: McDyeColor;
  patternColor: McDyeColor;
}

/**
 * Parses `mc_fish:<patternId>:<baseIdx>:<patIdx>` into validated MC traits.
 */
export function parseTropicalFishSpriteId(spriteId: string): ParsedTropicalFish | null {
  if (!spriteId.startsWith('mc_fish:')) return null;
  const parts = spriteId.split(':');
  if (parts.length !== 4) return null;
  const pattern = PATTERN_BY_ID.get(parts[1]);
  if (!pattern) return null;
  const baseIdx = Number(parts[2]);
  const patIdx = Number(parts[3]);
  if (
    !Number.isInteger(baseIdx) || baseIdx < 0 || baseIdx >= MC_DYE_COLORS.length ||
    !Number.isInteger(patIdx) || patIdx < 0 || patIdx >= MC_DYE_COLORS.length
  ) {
    return null;
  }
  return {
    pattern,
    baseColor: MC_DYE_COLORS[baseIdx],
    patternColor: MC_DYE_COLORS[patIdx],
  };
}

/**
 * Draws a crisp 24×24 procedural Minecraft tropical fish onto the supplied canvas context.
 */
export function drawTropicalFishSprite(
  ctx: CanvasRenderingContext2D,
  spriteId: string,
): boolean {
  const parsed = parseTropicalFishSpriteId(spriteId);
  if (!parsed) return false;

  const { pattern, baseColor, patternColor } = parsed;
  const baseRamp = COLOR_RAMPS[baseColor.index];
  const patRamp = COLOR_RAMPS[patternColor.index];
  const isBlackBase = baseColor.index === 15;
  const outlineColor = isBlackBase ? '#343c52' : '#141824';
  const template =
    pattern.id === 'flopper'
      ? FLOPPER_EXTRA_TEMPLATE
      : pattern.size === 1
        ? LARGE_TEMPLATE
        : SMALL_TEMPLATE;

  for (let y = 0; y < template.length; y += 1) {
    const row = template[y];
    for (let x = 0; x < row.length; x += 1) {
      const ch = row[x];
      if (ch === '.') continue;

      if (ch === 'o') {
        ctx.fillStyle = outlineColor;
      } else if (ch === 'e') {
        ctx.fillStyle = '#09090D';
      } else if (ch === 'w') {
        // Authentic comedy detail: black-base fish lose their crisp white eye glint!
        ctx.fillStyle = isBlackBase ? '#09090D' : '#FFFFFF';
      } else if (ch === 's') {
        ctx.fillStyle = '#C4F8FF';
      } else {
        const usePattern = isPatternPixel(pattern.id, x, y, ch);
        const ramp = usePattern ? patRamp : baseRamp;
        if (ch === 'B' || ch === 'T') {
          ctx.fillStyle = ramp.hi;
        } else if (ch === 'd' || ch === 'q') {
          ctx.fillStyle = ramp.shade;
        } else {
          ctx.fillStyle = ramp.mid;
        }
      }
      ctx.fillRect(x, y, 1, 1);
    }
  }

  // Tiny subtle water-bubble specular dot in upper-right for large fish
  if (pattern.size === 1) {
    ctx.fillStyle = '#C4F8FF';
    ctx.fillRect(20, 2, 1, 1);
  }
  return true;
}

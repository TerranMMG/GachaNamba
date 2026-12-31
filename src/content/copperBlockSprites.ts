export type CopperOxStage = 0 | 1 | 2 | 3;

export type CopperFx =
  | 'none'
  | 'snapshot'
  | 'polished'
  | 'double_wax'
  | 'lightning'
  | 'star_pose'
  | 'ultimate';

export interface CopperRamp {
  hi: string;
  top: string;
  mid: string;
  shade: string;
  dark: string;
}

export interface CopperOxStageInfo {
  index: CopperOxStage;
  id: 'fresh' | 'exposed' | 'weathered' | 'oxidized';
  zhTWPrefix: string;
  jaPrefix: string;
  shellHex: string;
  ramp: CopperRamp;
}

export interface CopperShapeDef {
  id: string;
  zhTW: string;
  ja: string;
}

export const COPPER_OX_STAGES: readonly CopperOxStageInfo[] = [
  {
    index: 0,
    id: 'fresh',
    zhTWPrefix: '',
    jaPrefix: '',
    shellHex: '#E07A4F',
    ramp: {
      hi: '#FBC098',
      top: '#F29A6E',
      mid: '#C7623B',
      shade: '#9A4427',
      dark: '#6D2C18',
    },
  },
  {
    index: 1,
    id: 'exposed',
    zhTWPrefix: '斑駁的',
    jaPrefix: '風化した',
    shellHex: '#B58468',
    ramp: {
      hi: '#D9B193',
      top: '#C49172',
      mid: '#9C6C52',
      shade: '#764E3C',
      dark: '#4F3428',
    },
  },
  {
    index: 2,
    id: 'weathered',
    zhTWPrefix: '鏽蝕的',
    jaPrefix: '錆びた',
    shellHex: '#6CA689',
    ramp: {
      hi: '#9DD4B8',
      top: '#79BA9A',
      mid: '#5B987C',
      shade: '#41715E',
      dark: '#2A4B40',
    },
  },
  {
    index: 3,
    id: 'oxidized',
    zhTWPrefix: '氧化的',
    jaPrefix: '酸化した',
    shellHex: '#4FA78B',
    ramp: {
      hi: '#95E6C8',
      top: '#6AD1AE',
      mid: '#4AA085',
      shade: '#2F7060',
      dark: '#1D4940',
    },
  },
];

export const COPPER_OXIDIZABLE_SHAPES: readonly CopperShapeDef[] = [
  { id: 'block', zhTW: '銅方塊', ja: '銅ブロック' },
  { id: 'cut_block', zhTW: '切製銅方塊', ja: '切り込み入りの銅' },
  { id: 'cut_slab', zhTW: '切製銅半磚', ja: '切り込み入りの銅のハーフブロック' },
  { id: 'cut_stairs', zhTW: '切製銅階梯', ja: '切り込み入りの銅の階段' },
  { id: 'chiseled', zhTW: '雕紋銅方塊', ja: '模様入りの銅' },
  { id: 'grate', zhTW: '銅格柵', ja: '銅の格子' },
  { id: 'bulb_off', zhTW: '銅燈（熄滅）', ja: '銅の電球（消灯）' },
  { id: 'bulb_lit', zhTW: '銅燈（點亮）', ja: '銅の電球（点灯）' },
  { id: 'door', zhTW: '銅門', ja: '銅のドア' },
  { id: 'trapdoor', zhTW: '銅地板門', ja: '銅のトラップドア' },
  { id: 'lightning_rod', zhTW: '避雷針', ja: '避雷針' },
  { id: 'chest', zhTW: '銅儲物箱', ja: '銅のチェスト' },
  { id: 'bars', zhTW: '銅欄杆', ja: '銅格子' },
  { id: 'chain', zhTW: '銅鏈', ja: '銅の鎖' },
  { id: 'lantern', zhTW: '銅燈籠', ja: '銅のランタン' },
  { id: 'golem_statue', zhTW: '銅魔像雕像', ja: 'カッパーゴーレムの像' },
];

export const COPPER_NON_OX_SHAPES: readonly CopperShapeDef[] = [
  { id: 'ingot', zhTW: '銅錠', ja: '銅インゴット' },
  { id: 'raw_block', zhTW: '粗銅方塊', ja: '銅の原石ブロック' },
  { id: 'torch', zhTW: '銅火把', ja: '銅の松明' },
  { id: 'axe', zhTW: '銅斧', ja: '銅の斧' },
  { id: 'ore_stone', zhTW: '銅礦石', ja: '銅鉱石' },
  { id: 'ore_deepslate', zhTW: '深板岩銅礦石', ja: '深層銅鉱石' },
  { id: 'raw_copper', zhTW: '粗銅', ja: '銅の原石' },
  { id: 'nugget', zhTW: '銅粒', ja: '銅塊' },
  { id: 'spyglass', zhTW: '望遠鏡', ja: '望遠鏡' },
  { id: 'brush', zhTW: '刷子', ja: 'ブラシ' },
  { id: 'sword', zhTW: '銅劍', ja: '銅の剣' },
  { id: 'pickaxe', zhTW: '銅鎬', ja: '銅のツルハシ' },
  { id: 'shovel', zhTW: '銅鍬', ja: '銅のシャベル' },
  { id: 'hoe', zhTW: '銅鋤', ja: '銅のクワ' },
  { id: 'helmet', zhTW: '銅頭盔', ja: '銅のヘルメット' },
  { id: 'horse_armor', zhTW: '銅馬鎧', ja: '銅の馬鎧' },
];

const OXIDIZABLE_IDS = new Set(COPPER_OXIDIZABLE_SHAPES.map((s) => s.id));
const NON_OX_IDS = new Set(COPPER_NON_OX_SHAPES.map((s) => s.id));
const VALID_FX = new Set<CopperFx>([
  'none',
  'snapshot',
  'polished',
  'double_wax',
  'lightning',
  'star_pose',
  'ultimate',
]);

export interface ParsedCopperBlock {
  shapeId: string;
  oxStage: CopperOxStage;
  waxed: 0 | 1;
  fx: CopperFx;
  oxidizable: boolean;
}

/**
 * Parses `mc_copper:<shapeId>:<oxStage>:<waxed>:<fx>` into validated copper block traits.
 */
export function parseCopperBlockSpriteId(spriteId: string): ParsedCopperBlock | null {
  if (!spriteId.startsWith('mc_copper:')) return null;
  const parts = spriteId.split(':');
  if (parts.length !== 5) return null;
  const [, shapeId, stageStr, waxStr, fxStr] = parts;
  const isOx = OXIDIZABLE_IDS.has(shapeId);
  const isNonOx = NON_OX_IDS.has(shapeId);
  if (!isOx && !isNonOx) return null;
  if (stageStr !== '0' && stageStr !== '1' && stageStr !== '2' && stageStr !== '3') return null;
  if (waxStr !== '0' && waxStr !== '1') return null;
  if (!VALID_FX.has(fxStr as CopperFx)) return null;
  return {
    shapeId,
    oxStage: Number(stageStr) as CopperOxStage,
    waxed: waxStr === '1' ? 1 : 0,
    fx: fxStr as CopperFx,
    oxidizable: isOx,
  };
}

const OUTLINE_COLOR = '#1A141D';

function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  if (x < 0 || x >= 24 || y < 0 || y >= 24) return;
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 1, 1);
}

/** Deterministic integer hash in [0, 99] for stable mottled oxidation speckles. */
function hashPixel(shapeId: string, x: number, y: number): number {
  let h = 2166136261;
  for (let i = 0; i < shapeId.length; i += 1) {
    h ^= shapeId.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= x * 374761393 + y * 668265263;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) % 100;
}

/**
 * Picks oxidized/unoxidized copper ramp per pixel with deterministic mottled patina growth.
 */
function pickOxRamp(shapeId: string, oxStage: CopperOxStage, x: number, y: number): CopperRamp {
  if (oxStage === 0) return COPPER_OX_STAGES[0].ramp;
  if (oxStage === 3) return COPPER_OX_STAGES[3].ramp;
  const n = hashPixel(shapeId, x, y);
  if (oxStage === 1) {
    // Exposed: muted tan-orange base + ~20% discrete verdigris speckles
    return n < 20 ? COPPER_OX_STAGES[3].ramp : COPPER_OX_STAGES[1].ramp;
  }
  // Weathered: verdigris base + ~28% remaining tan-copper patches
  return n < 28 ? COPPER_OX_STAGES[1].ramp : COPPER_OX_STAGES[2].ramp;
}

function getBulbGlowColors(oxStage: CopperOxStage): { core: string; halo: string; dot: string } {
  switch (oxStage) {
    case 0:
      return { core: '#FFFCE0', halo: '#FFE37A', dot: '#FF4F4F' };
    case 1:
      return { core: '#FFD966', halo: '#E3A43B', dot: '#C9443A' };
    case 2:
      return { core: '#E68F3C', halo: '#A85F2C', dot: '#943B32' };
    case 3:
      return { core: '#8C472E', halo: '#5E3324', dot: '#612B2B' };
  }
}

type IsoFace = 'T' | 'L' | 'R';

/**
 * Crisp 2:1 mathematical isometric voxel rasterizer for 24×24 Minecraft-style blocks.
 */
function drawIsoVoxels(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  size: number,
  isFilled: (ix: number, iy: number, iz: number) => boolean,
  getColor: (face: IsoFace, ix: number, iy: number, iz: number) => string | null,
): void {
  const buf = new Map<string, string>();
  const put = (x: number, y: number, col: string | null): void => {
    if (col === null) return;
    buf.set(`${x},${y}`, col);
  };

  for (let ix = 0; ix < size; ix += 1) {
    for (let iy = 0; iy < size; iy += 1) {
      for (let iz = 0; iz < size; iz += 1) {
        if (!isFilled(ix, iy, iz)) continue;
        const pxX = ix - iy;
        // Top (+iz)
        if (iz === size - 1 || !isFilled(ix, iy, iz + 1)) {
          const pyY = ((ix + iy) >> 1) - iz;
          const col = getColor('T', ix, iy, iz);
          put(pxX, pyY, col);
          put(pxX + 1, pyY, col);
        }
        // Left (+iy)
        if (iy === size - 1 || !isFilled(ix, iy + 1, iz)) {
          const pyY = ((ix + iy + 1) >> 1) - iz;
          const col = getColor('L', ix, iy, iz);
          put(pxX, pyY, col);
          put(pxX, pyY + 1, col);
        }
        // Right (+ix)
        if (ix === size - 1 || !isFilled(ix + 1, iy, iz)) {
          const pyY = ((ix + 1 + iy) >> 1) - iz;
          const col = getColor('R', ix, iy, iz);
          put(pxX + 1, pyY, col);
          put(pxX + 1, pyY + 1, col);
        }
      }
    }
  }

  // Crisp 1-pixel exterior outline around filled pixels
  const outlinePts = new Set<string>();
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ] as const;
  for (const key of buf.keys()) {
    const [bx, by] = key.split(',').map(Number);
    for (const [dx, dy] of dirs) {
      const nk = `${bx + dx},${by + dy}`;
      if (!buf.has(nk)) outlinePts.add(nk);
    }
  }
  for (const key of outlinePts) {
    const [bx, by] = key.split(',').map(Number);
    px(ctx, ox + bx, oy + by, OUTLINE_COLOR);
  }
  for (const [key, col] of buf.entries()) {
    const [bx, by] = key.split(',').map(Number);
    px(ctx, ox + bx, oy + by, col);
  }
}

const ISO_SHAPES = new Set([
  'block',
  'cut_block',
  'cut_slab',
  'cut_stairs',
  'chiseled',
  'grate',
  'bulb_off',
  'bulb_lit',
  'chest',
  'trapdoor',
  'raw_block',
  'ore_stone',
  'ore_deepslate',
]);

function drawIsoBlock(
  ctx: CanvasRenderingContext2D,
  shapeId: string,
  oxStage: CopperOxStage,
): void {
  const s = 10; // Yields ~22×21px crisp isometric cube centered cleanly in 24×24
  const half = s >> 1;
  const bulbGlow = getBulbGlowColors(oxStage);
  const ox = 11;
  const oy =
    shapeId === 'cut_slab' ? 15
    : shapeId === 'trapdoor' ? 13
    : 12;

  const isFilled = (_ix: number, iy: number, iz: number): boolean => {
    if (shapeId === 'cut_slab') return iz < 5;
    if (shapeId === 'trapdoor') return iz < 2;
    if (shapeId === 'cut_stairs') return iz < half || iy < half;
    return true;
  };

  const getColor = (face: IsoFace, ix: number, iy: number, iz: number): string | null => {
    const faceRole = face === 'T' ? 'top' : face === 'L' ? 'mid' : 'shade';
    const u = face === 'R' ? iy : ix;
    const v = face === 'T' ? iy : iz;

    if (shapeId === 'ore_stone' || shapeId === 'ore_deepslate') {
      const deep = shapeId === 'ore_deepslate';
      const n = hashPixel(shapeId, u + (face === 'L' ? 17 : face === 'R' ? 37 : 0), v);
      if (n < 14) {
        return n < 5 ? '#58B58F' : n < 10 ? '#F29A6E' : '#C7623B';
      }
      if (deep) {
        return face === 'T' ? '#5A5E68' : face === 'L' ? '#43464F' : '#31343C';
      }
      return face === 'T' ? '#A4A7AE' : face === 'L' ? '#85888F' : '#6A6D73';
    }

    if (shapeId === 'raw_block') {
      const n = hashPixel('raw_block', u + (face === 'L' ? 13 : face === 'R' ? 29 : 0), v);
      if (n < 18) return '#58B58F';
      if (n < 44) return face === 'T' ? '#FBC098' : '#E07A4F';
      if (n < 72) return face === 'T' ? '#C7623B' : '#9A4427';
      return face === 'T' ? '#E58A5D' : '#B55734';
    }

    const ramp = pickOxRamp(shapeId, oxStage, u + (face === 'L' ? 11 : face === 'R' ? 23 : 0), v);

    if (shapeId === 'block') {
      const isBorder =
        face === 'T'
          ? ix === 0 || iy === 0 || ix === s - 1 || iy === s - 1
          : face === 'L'
            ? ix === 0 || ix === s - 1 || iz === 0 || iz === s - 1
            : iy === 0 || iy === s - 1 || iz === 0 || iz === s - 1;
      if (isBorder) return ramp.dark;
      if (face === 'T' && ix === 2 && iy === 2) return ramp.hi;
      if (face === 'L' && ix === 2 && iz === s - 3) return ramp.hi;
      return ramp[faceRole];
    }

    if (shapeId === 'cut_block' || shapeId === 'cut_slab' || shapeId === 'cut_stairs') {
      const isSeam =
        face === 'T'
          ? ix === half - 1 || iy === half - 1
          : face === 'L'
            ? ix === half - 1 || iz === half - 1
            : iy === half - 1 || iz === half - 1;
      if (isSeam) return ramp.dark;
      const isCornerHi =
        (face === 'T' && (ix === 1 || ix === half + 1) && (iy === 1 || iy === half + 1)) ||
        (face === 'L' && ix === 1 && iz === s - 2);
      return isCornerHi ? ramp.hi : ramp[faceRole];
    }

    if (shapeId === 'chiseled') {
      const maxV = s - 1;
      const onOuter = u === 0 || u === maxV || v === 0 || v === maxV;
      const onInner = u >= 2 && u <= 7 && v >= 2 && v <= 7 && (u === 2 || u === 7 || v === 2 || v === 7);
      if (onOuter || onInner) return ramp.dark;
      if (u >= 4 && u <= 5 && v >= 4 && v <= 5) return ramp.hi;
      return ramp[faceRole];
    }

    if (shapeId === 'grate') {
      const onEdge = u === 0 || u === s - 1 || v === 0 || v === s - 1;
      const onMidBar = u === 4 || u === 5 || v === 4 || v === 5;
      if (!onEdge && !onMidBar) return null; // Authentic hollow see-through lattice!
      if ((u === 0 || v === 0) && face === 'T') return ramp.hi;
      return onEdge ? ramp.dark : ramp[faceRole];
    }

    if (shapeId === 'trapdoor') {
      if (face === 'T') {
        const hole =
          ((ix >= 2 && ix <= 3) || (ix >= 6 && ix <= 7)) &&
          ((iy >= 2 && iy <= 3) || (iy >= 6 && iy <= 7));
        if (hole) return null;
        if (ix === 0 || iy === 0 || ix === s - 1 || iy === s - 1) return ramp.dark;
        if (ix === 1 && iy === 1) return ramp.hi;
        return ramp.top;
      }
      return ramp[faceRole];
    }

    if (shapeId === 'chest') {
      if (face === 'L' && ix >= 4 && ix <= 5 && iz >= 4 && iz <= 6) {
        return iz === 6 ? '#FFF09E' : '#E8B838'; // Golden latch!
      }
      const isRim =
        face === 'T'
          ? ix === 0 || iy === 0 || ix === s - 1 || iy === s - 1
          : iz === 6 || iz === 0 || u === 0 || u === s - 1;
      if (isRim) return ramp.dark;
      if (face === 'T' && ix === 2 && iy === 2) return ramp.hi;
      return ramp[faceRole];
    }

    if (shapeId === 'bulb_off' || shapeId === 'bulb_lit') {
      const lit = shapeId === 'bulb_lit';
      const inLens = u >= 3 && u <= 6 && v >= 3 && v <= 6;
      const inRim = u >= 2 && u <= 7 && v >= 2 && v <= 7;
      if (inLens) {
        if (!lit) return (u + v) % 2 === 0 ? '#504A5E' : '#3A3645';
        const isCore = u >= 4 && u <= 5 && v >= 4 && v <= 5;
        return isCore ? bulbGlow.core : bulbGlow.halo;
      }
      if (inRim) return ramp.dark;
      if (lit && face === 'L' && ix === 1 && iz === 8) return bulbGlow.dot;
      if (u === 0 || v === 0 || u === s - 1 || v === s - 1) return ramp.dark;
      return ramp[faceRole];
    }

    return ramp[faceRole];
  };

  drawIsoVoxels(ctx, ox, oy, s, isFilled, getColor);
}

// ── Non-iso crisp 24×24 pixel-art templates ──────────────────────────

const DOOR_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '.......oooooooooo.......',
  '......oTTTTTTTTTTo......',
  '......oTLHSSSSHLTo......',
  '......oTLSo..oSRTo......',
  '......oTLSo..oSRTo......',
  '......oTLSo..oSRTo......',
  '......oTLSo..oSRTo......',
  '......oTLHSSSSHRTo......',
  '......oTLLLLLLRRTo......',
  '......oTLSSSSSSRTo......',
  '......oTLSLLRRSRTo......',
  '......oTLSLLRRSRHo......',
  '......oTLSLLRRSRHo......',
  '......oTLSLLRRSRTo......',
  '......oTLSSSSSSRTo......',
  '......oTHLLRRRRHTo......',
  '......oSSLLRRRRSSo......',
  '......oHLLRRRRRRHo......',
  '......oSSSSSSSSSSo......',
  '.......oooooooooo.......',
  '........................',
  '........................',
];

const LIGHTNING_ROD_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '..........oooo..........',
  '.........oTHHTo.........',
  '.........oTLHRo.........',
  '.........oTLHRo.........',
  '.........oSSSRo.........',
  '..........oLRo..........',
  '..........oHRo..........',
  '..........oLRo..........',
  '..........oLRo..........',
  '..........oSRo..........',
  '..........oLRo..........',
  '..........oHRo..........',
  '..........oLRo..........',
  '..........oLRo..........',
  '..........oLRo..........',
  '..........oLRo..........',
  '..........oSRo..........',
  '.........oTTTTTo........',
  '.........oLSRSRo........',
  '..........oooo..........',
  '........................',
  '........................',
];

const BARS_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '....oo...oo..oo...oo....',
  '....oHo..oLo.oRo..oHo...',
  '....oLo..oLo.oRo..oRo...',
  '...ooSSooSSooSSooSSoo...',
  '...oTHHTTHHTTHHTTHHTo...',
  '...ooSSooSSooSSooSSoo...',
  '....oLo..oLo.oRo..oRo...',
  '....oLo..oSo.oSo..oRo...',
  '....oHo..oLo.oRo..oHo...',
  '...ooSSooSSooSSooSSoo...',
  '...oLLHLLHLLHLLHLLRRo...',
  '...ooSSooSSooSSooSSoo...',
  '....oLo..oLo.oRo..oRo...',
  '....oLo..oLo.oRo..oRo...',
  '....oHo..oLo.oRo..oHo...',
  '...ooSSooSSooSSooSSoo...',
  '...oSSSSSSSSSSSSSSSRo...',
  '....oo...oo..oo...oo....',
  '........................',
  '........................',
  '........................',
  '........................',
];

const CHAIN_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '..........oooo..........',
  '.........oTHHTo.........',
  '.........oLo.oRo........',
  '.........oLo.oRo........',
  '.........oSS.SSo........',
  '..........oTTo..........',
  '..........oHRo..........',
  '..........oLRo..........',
  '..........oSRo..........',
  '.........oTHHTo.........',
  '.........oLo.oRo........',
  '.........oLo.oRo........',
  '.........oLo.oRo........',
  '.........oSSSSo.........',
  '..........oHTo..........',
  '..........oLRo..........',
  '..........oLRo..........',
  '..........oooo..........',
  '........................',
  '........................',
  '........................',
  '........................',
];

const LANTERN_TEMPLATE: readonly string[] = [
  '........................',
  '..........oooo..........',
  '.........oLo.oRo........',
  '..........oSSo..........',
  '........ooTTTToo........',
  '.......oTTHHHHTTo.......',
  '.......oSSSSSSSSo.......',
  '......ooTTTTTTTToo......',
  '.....oTHHSSSSSSHHTo.....',
  '.....oTLSGGGGGGSRTo.....',
  '.....oTLSGGHHGGSRTo.....',
  '.....oTLSGGHHGGSRTo.....',
  '.....oTLSGGGGGGSRTo.....',
  '.....oTLSGSSSSGSRTo.....',
  '.....oTHHSSSSSSHHTo.....',
  '......ooLLRRRRRRoo......',
  '.......oSSSSSSSSo.......',
  '.......oLLHHHHSRo.......',
  '........ooSSRRoo........',
  '..........oooo..........',
  '........................',
  '........................',
  '........................',
  '........................',
];

const GOLEM_STATUE_TEMPLATE: readonly string[] = [
  '........................',
  '..........oooo..........',
  '.........oTHHTo.........',
  '..........oLRo..........',
  '.......oooTTTTooo.......',
  '......oTTTTTTTTTTo......',
  '......oTLHLLLLHRTo......',
  '......oTLSoSSoSRTo......',
  '......oTLLLHHRRRTo......',
  '......oTLSSRRSSRTo......',
  '....oooSSLLLLRRSSooo....',
  '...oTToLLLLLLRRRRoTTo...',
  '...oLToLLLLLLRRRRoRRo...',
  '...oLToLLSSRRSSLLoRRo...',
  '...oSRoLLLLLLRRRRoSSo...',
  '...ooo.oLLSSRRRRo.ooo...',
  '.......oLLo..oRRo.......',
  '.......oLHo..oHRo.......',
  '.......oSSo..oSSo.......',
  '......ooSSoo.ooSSoo.....',
  '......oLLLRo.oRRRSo.....',
  '.......oooo...oooo......',
  '........................',
  '........................',
];

const GOLEM_STAR_POSE_TEMPLATE: readonly string[] = [
  '........................',
  '..........oooo..........',
  '.........oTHHTo.........',
  '..ooo.....oLRo.....ooo..',
  '.oTTTo.oooTTTTooo.oTTTo.',
  '.oLHRooTTTTTTTTTTooHRRo.',
  '..oLToTLHLLLLHRToRRo....',
  '..oSSoTLSoSSoSRToSSo....',
  '...oLToTLLLHHRRRToLo....',
  '....oo.oTLSSRRSSRTo.oo..',
  '.......oSSLLLLRRSSo.....',
  '.......oLLLLLLRRRRo.....',
  '.......oLLSSRRSSLLo.....',
  '.......oLLLLLLRRRRo.....',
  '.......oLLo..oRRo.......',
  '......oLLo....oRRo......',
  '.....oLLo......oRRo.....',
  '....oLHo........oHRo....',
  '....oSSo........oSSo....',
  '...ooSSoo......ooSSoo...',
  '...oLLLRo......oRRRSo...',
  '....oooo........oooo....',
  '........................',
  '........................',
];

const INGOT_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '..............oooo......',
  '..........ooooTTTTo.....',
  '......ooooTTTTTTTTTo....',
  '....ooTTTTHHHTTTTTTTo...',
  '...oTTTTTTTTTTTTTTRRo...',
  '...oLLLLTTTTTTTTTRRRo...',
  '...oLLLLLLLLTTTTRRRRo...',
  '...oLLLLLLSSSRRRRRRRo...',
  '...oLLSSSRRRRRRRRRoo....',
  '....ooLLLLRRRRRooo......',
  '......ooooRRRoo.........',
  '..........oooo..........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const TORCH_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '...........oo...........',
  '..........oGGo..........',
  '.........oGHHGo.........',
  '.........oGHHGo.........',
  '..........oGGo..........',
  '..........oTTo..........',
  '..........oLRo..........',
  '..........oLRo..........',
  '..........oWWo..........',
  '..........oWWo..........',
  '..........oWWo..........',
  '..........oWWo..........',
  '..........oWWo..........',
  '..........oWWo..........',
  '..........oWWo..........',
  '..........oWWo..........',
  '..........oWWo..........',
  '..........oWWo..........',
  '..........oooo..........',
  '........................',
  '........................',
  '........................',
];

const AXE_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '........ooooo...........',
  '.......oTTTTTo..........',
  '......oTHHHHTTo.........',
  '.....oTHHLLRRWTo........',
  '.....oTLLLRRoWWo........',
  '......oLLSRooWWo........',
  '.......ooo..oWWo........',
  '...........oWWo.........',
  '..........oWWo..........',
  '.........oWWo...........',
  '........oWWo............',
  '.......oWWo.............',
  '......oWWo..............',
  '.....oWWo...............',
  '....oWWo................',
  '...oWWo.................',
  '...oWWo.................',
  '....oo..................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const RAW_COPPER_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '........................',
  '........................',
  '...........ooo..........',
  '.........ooTTToo........',
  '.......ooTTHHToooo......',
  '.....ooTTTTGGTTTTTo.....',
  '....oTTGGTTLLTTHHRRo....',
  '....oTTHHLLGGLLRRRRo....',
  '....oLLLLRRKKRRRRRRo....',
  '.....oLLRRGGRRGGSRo.....',
  '......oLLRRRRRRSSo......',
  '.......ooLLRRSSoo.......',
  '.........ooSSoo.........',
  '...........oo...........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const NUGGET_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '..........oooo..........',
  '........ooTTTToo........',
  '.......oTTHHHHTTo.......',
  '.......oTLLRRRRTo.......',
  '.......oLLSRRRRSo.......',
  '........oLSSSSSo........',
  '.........oooooo.........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const SPYGLASS_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '........................',
  '..............oooo......',
  '.............oTTTTo.....',
  '............oTGGGGTo....',
  '...........oTGGHHGTo....',
  '..........oTLGGGGTRo....',
  '.........oTLLSRRRRRo....',
  '........oTLLSSRRoo......',
  '.......oTLLSSRRoo.......',
  '......oTLSSRRoo.........',
  '.....oTLLSRRoo..........',
  '....oTLSSRRoo...........',
  '...oTLLSRRoo............',
  '...oLSSRRoo.............',
  '...oSSRRoo..............',
  '....oooo................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const BRUSH_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '........................',
  '..............oooo......',
  '.............oKKKKo.....',
  '............oKKKKKoo....',
  '...........oKKKKKKKo....',
  '..........oTTTHHTTo.....',
  '.........oTLLSSRRRo.....',
  '........oWWSSRRooo......',
  '.......oWWoo............',
  '......oWWo..............',
  '.....oWWo...............',
  '....oWWo................',
  '...oWWo.................',
  '...oWWo.................',
  '....oo..................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const SWORD_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '................ooo.....',
  '...............oTHTo....',
  '..............oTHLRo....',
  '.............oTHLRo.....',
  '............oTHLRo......',
  '...........oTHLRo.......',
  '..........oTHLRo........',
  '.........oTHLRo.........',
  '........oTHLRo..........',
  '.....oo.oTHLRo..........',
  '....oTToTHLRo...........',
  '.....oSSSSRooo..........',
  '......oSSLRTo...........',
  '.....oWWooSSo...........',
  '....oWWo..oo............',
  '...oTTo.................',
  '...oLRo.................',
  '....oo..................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const PICKAXE_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '........ooooooooo.......',
  '......ooTTTTTTTTToo.....',
  '.....oTTHHHHTTHHHRTo....',
  '....oTLSSoooWWoSSSRRo...',
  '...oLSo....oWWo..oSRo...',
  '...ooo....oWWo....ooo...',
  '.........oWWo...........',
  '........oWWo............',
  '.......oWWo.............',
  '......oWWo..............',
  '.....oWWo...............',
  '....oWWo................',
  '...oWWo.................',
  '..oWWo..................',
  '..oWWo..................',
  '...oo...................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const SHOVEL_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '.............oooo.......',
  '............oTTTTo......',
  '...........oTTHHRTo.....',
  '...........oTLLRRTo.....',
  '...........oLLRRRSo.....',
  '..........oWWSSooo......',
  '.........oWWoo..........',
  '........oWWo............',
  '.......oWWo.............',
  '......oWWo..............',
  '.....oWWo...............',
  '....oWWo................',
  '...oWWo.................',
  '..oWWo..................',
  '..oWWo..................',
  '...oo...................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const HOE_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '........ooooooooo.......',
  '.......oTTTTTTTTTo......',
  '.......oTTHHHWWSHo......',
  '.......oLLSSoWWooo......',
  '........ooooWWo.........',
  '...........oWWo.........',
  '..........oWWo..........',
  '.........oWWo...........',
  '........oWWo............',
  '.......oWWo.............',
  '......oWWo..............',
  '.....oWWo...............',
  '....oWWo................',
  '...oWWo.................',
  '...oWWo.................',
  '....oo..................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const HELMET_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........oooooooo........',
  '......ooTTTTTTTToo......',
  '.....oTTHHHHHHHHRTo.....',
  '....oTTHLLLLLLRRRRo.....',
  '....oTLLLLLLRRRRRRo.....',
  '....oTLLSSSSSSSRRRo.....',
  '....oTLSoo....ooRRo.....',
  '....oTLSo......oSRo.....',
  '....oTLSo......oSRo.....',
  '....oSSSo......oSSo.....',
  '.....ooo........ooo.....',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const HORSE_ARMOR_TEMPLATE: readonly string[] = [
  '........................',
  '........................',
  '..............oooo......',
  '.............oTTTTo.....',
  '............oTTHHRTo....',
  '...........oTLLoRHRo....',
  '.........ooTLLLRRRRo....',
  '......oooTTLLSSRRRoo....',
  '....ooTTTTLLLRRooo......',
  '...oTTHHLLLLRRRTo.......',
  '...oTLLLLSSRRRRRo.......',
  '...oLLRRSSRRRRRRo.......',
  '...oLSo.oooo.oRRo.......',
  '...oLSo......oRRo.......',
  '...oSSo......oSSo.......',
  '....oo........oo........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const TEMPLATE_BY_SHAPE: Record<string, readonly string[]> = {
  door: DOOR_TEMPLATE,
  lightning_rod: LIGHTNING_ROD_TEMPLATE,
  bars: BARS_TEMPLATE,
  chain: CHAIN_TEMPLATE,
  lantern: LANTERN_TEMPLATE,
  golem_statue: GOLEM_STATUE_TEMPLATE,
  ingot: INGOT_TEMPLATE,
  torch: TORCH_TEMPLATE,
  axe: AXE_TEMPLATE,
  raw_copper: RAW_COPPER_TEMPLATE,
  nugget: NUGGET_TEMPLATE,
  spyglass: SPYGLASS_TEMPLATE,
  brush: BRUSH_TEMPLATE,
  sword: SWORD_TEMPLATE,
  pickaxe: PICKAXE_TEMPLATE,
  shovel: SHOVEL_TEMPLATE,
  hoe: HOE_TEMPLATE,
  helmet: HELMET_TEMPLATE,
  horse_armor: HORSE_ARMOR_TEMPLATE,
};

/**
 * Draws a crisp 24×24 procedural Minecraft-parody copper item/block onto the canvas context.
 */
export function drawCopperBlockSprite(
  ctx: CanvasRenderingContext2D,
  spriteId: string,
): boolean {
  const parsed = parseCopperBlockSpriteId(spriteId);
  if (!parsed) return false;

  const { shapeId, oxStage, waxed, fx, oxidizable } = parsed;

  if (ISO_SHAPES.has(shapeId)) {
    drawIsoBlock(ctx, shapeId, oxStage);
  } else {
    const template =
      fx === 'star_pose'
        ? GOLEM_STAR_POSE_TEMPLATE
        : TEMPLATE_BY_SHAPE[shapeId];
    if (!template) return false;

    for (let y = 0; y < template.length; y += 1) {
      const row = template[y];
      for (let x = 0; x < row.length; x += 1) {
        const ch = row[x];
        if (ch === '.') continue;

        if (ch === 'o') {
          px(ctx, x, y, OUTLINE_COLOR);
          continue;
        }

        if (ch === 'W') {
          px(ctx, x, y, x % 2 === 0 ? '#8E5B32' : '#6F4423');
          continue;
        }

        if (ch === 'K') {
          if (shapeId === 'brush') {
            px(ctx, x, y, (x + y) % 2 === 0 ? '#77B5BA' : '#4E878C');
          } else {
            px(ctx, x, y, '#A35A36');
          }
          continue;
        }

        if (ch === 'G') {
          if (shapeId === 'torch') {
            px(ctx, x, y, y <= 4 ? '#9AF7B8' : '#35C97B');
          } else if (shapeId === 'lantern') {
            px(ctx, x, y, x >= 10 && x <= 13 && y >= 10 && y <= 11 ? '#E8FFF0' : '#58D69B');
          } else if (shapeId === 'spyglass') {
            px(ctx, x, y, (x + y) % 2 === 0 ? '#9C6BF0' : '#6A3EC2');
          } else if (shapeId === 'raw_copper') {
            px(ctx, x, y, '#58B58F');
          } else {
            px(ctx, x, y, '#FFE47A');
          }
          continue;
        }

        const ramp = oxidizable
          ? pickOxRamp(shapeId, oxStage, x, y)
          : COPPER_OX_STAGES[0].ramp;

        if (ch === 'H') {
          px(ctx, x, y, ramp.hi);
        } else if (ch === 'T') {
          px(ctx, x, y, ramp.top);
        } else if (ch === 'R') {
          px(ctx, x, y, ramp.shade);
        } else if (ch === 'S') {
          px(ctx, x, y, ramp.dark);
        } else {
          px(ctx, x, y, ramp.mid);
        }
      }
    }
  }

  // Layer 3: Deliberately subtle 3-pixel honeycomb specular glint for waxed items
  if (waxed === 1) {
    px(ctx, 19, 3, '#FFF2A8');
    px(ctx, 20, 3, '#F7CA48');
    px(ctx, 20, 4, '#E2A82E');
  }

  // Layer 4: SECRET parody overlays
  if (fx === 'snapshot') {
    // Vintage 20w45a amber star shimmer + crisp glint on stair lip
    px(ctx, 4, 4, '#FFD866');
    px(ctx, 5, 5, '#FFF5C2');
    px(ctx, 4, 5, '#E0A12B');
    px(ctx, 11, 6, '#FFF5C2');
    px(ctx, 12, 6, '#FFD866');
  } else if (fx === 'polished') {
    // Diagonal mirror-polish sheen streaks across the copper slab + star sparkle
    px(ctx, 7, 13, '#FFFFFF');
    px(ctx, 8, 12, '#FFF7CC');
    px(ctx, 9, 11, '#FFFFFF');
    px(ctx, 11, 13, '#FFF7CC');
    px(ctx, 12, 12, '#FFFFFF');
    px(ctx, 13, 11, '#FFF7CC');
    px(ctx, 14, 10, '#FFFFFF');
    px(ctx, 5, 6, '#FFFFFF');
    px(ctx, 4, 6, '#FFE885');
    px(ctx, 6, 6, '#FFE885');
    px(ctx, 5, 5, '#FFE885');
    px(ctx, 5, 7, '#FFE885');
    px(ctx, 18, 15, '#FFFFFF');
  } else if (fx === 'double_wax') {
    // Thick dripping golden honey wax beads off stair edges
    px(ctx, 7, 11, '#FFD24A');
    px(ctx, 7, 12, '#FFD24A');
    px(ctx, 7, 13, '#D98C1A');
    px(ctx, 15, 13, '#FFD24A');
    px(ctx, 15, 14, '#FFE88A');
    px(ctx, 15, 15, '#D98C1A');
    px(ctx, 16, 14, '#D98C1A');
  } else if (fx === 'lightning') {
    // Crackling cyan-white pixel lightning bolt striking the freshly-reset block
    const bolt: readonly [number, number, string][] = [
      [13, 1, '#FFFFFF'],
      [12, 2, '#8EF6FF'],
      [11, 3, '#FFFFFF'],
      [10, 4, '#FFFFFF'],
      [11, 4, '#8EF6FF'],
      [12, 4, '#8EF6FF'],
      [11, 5, '#FFFFFF'],
      [10, 6, '#FFFFFF'],
      [9, 7, '#8EF6FF'],
      [10, 7, '#FFFFFF'],
      [9, 8, '#FFFFFF'],
      [8, 9, '#8EF6FF'],
      [14, 6, '#8EF6FF'],
      [15, 5, '#FFFFFF'],
    ];
    for (const [bx, by, bc] of bolt) {
      px(ctx, bx, by, bc);
    }
  } else if (fx === 'ultimate') {
    // Top pressure-plate thin rim
    for (let x = 10; x <= 15; x += 1) {
      px(ctx, x, 3, '#FFE885');
    }
    // Mirror-polish diagonal streak
    px(ctx, 8, 13, '#FFFFFF');
    px(ctx, 9, 12, '#FFF7CC');
    px(ctx, 10, 11, '#FFFFFF');
    // Mossy green speckles
    const moss: readonly [number, number][] = [
      [6, 14], [7, 15], [8, 15], [12, 13], [13, 14], [16, 10], [17, 11], [14, 6],
    ];
    for (const [mx, my] of moss) {
      px(ctx, mx, my, (mx + my) % 2 === 0 ? '#4F8F36' : '#6FBD4D');
    }
    // Dark crack lines
    const cracks: readonly [number, number][] = [
      [10, 13], [11, 14], [11, 15], [15, 11], [16, 12],
    ];
    for (const [cx, cy] of cracks) {
      px(ctx, cx, cy, '#2D2126');
    }
  }

  return true;
}

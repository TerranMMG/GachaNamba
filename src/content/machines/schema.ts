export type LocaleCode = 'zh-TW' | 'ja';

export interface LocaleText {
  zhTW: string;
  ja: string;
}

export type Rarity = 'N' | 'R' | 'SR' | 'SECRET';

export type EraId = '1992';

export type WeatherId =
  | 'morning'
  | 'afternoon'
  | 'sunset'
  | 'dusk_neon'
  | 'rain_night'
  | 'midnight';

export type CrtMode = 'raw' | 'trinitron' | 'astro';

export type ChassisStyle = 'showa_metal' | 'slim_twin' | 'station_99';

export type ShelfBackdrop = 'wood' | 'acrylic' | 'crt_desk';

export const WALL_ROWS = ['A', 'B', 'C'] as const;
export const WALL_COLS = 9;
export const WALL_CAPACITY = WALL_ROWS.length * WALL_COLS;

export type WallRowIndex = 0 | 1 | 2;

export interface WallSlot {
  row: WallRowIndex;
  col: number;
}

export interface WallSlotInfo {
  code: string;
  row: WallRowIndex;
  col: number;
  tier: 'top' | 'mid' | 'bot';
}

export function formatWallSlotCode(row: WallRowIndex, col: number): string {
  return `${WALL_ROWS[row]}${col + 1}`;
}

export function parseWallSlotCode(code: string): WallSlot | null {
  const match = /^([ABC])([1-9])$/.exec(code.trim().toUpperCase());
  if (!match) return null;
  const rowIdx = WALL_ROWS.indexOf(match[1] as (typeof WALL_ROWS)[number]);
  if (rowIdx < 0 || rowIdx > 2) return null;
  return {
    row: rowIdx as WallRowIndex,
    col: Number(match[2]) - 1,
  };
}

export const ALL_WALL_SLOTS: readonly WallSlotInfo[] = ([0, 1, 2] as const).flatMap((row) =>
  Array.from({ length: WALL_COLS }, (_, col) => ({
    code: formatWallSlotCode(row, col),
    row,
    col,
    tier: row === 0 ? 'top' : row === 1 ? 'mid' : 'bot',
  })),
);

export type StockDistributionMode = 'fixed' | 'random';

export interface CapsuleShellStyle {
  topColor: string;
  bottomColor: string;
  translucent?: boolean;
  glitter?: boolean;
}

export interface ItemVisualSpec {
  /** Key matching a procedural 24x24 pixel sprite in src/content/sprites.ts */
  spriteId: string;
  /** Optional relative PNG path under public/ (e.g. './assets/items/my_toy.png') */
  spriteUrl?: string;
  accentColor: string;
}

export interface CapsuleItemDefinition {
  id: string;
  /** Mini-booklet index stamp, e.g. '01'..'06', 'SP' */
  no: string;
  rarity: Rarity;
  name: LocaleText;
  flavor: LocaleText;
  /** Physical number of capsules placed into one fresh drum for 'fixed' mode (0 allowed for 'random' mode) */
  stockCount: number;
  /** Relative sampling weight used when machine.stockMode === 'random' (pure random, no pity/averaging) */
  dropWeight?: number;
  /** Instant recycle/buyback value for duplicates in JPY (0 disables duplicate buyback) */
  sellPriceYen: number;
  shell: CapsuleShellStyle;
  visual: ItemVisualSpec;
}

export interface MachineTheme {
  body: string;
  bodyShade: string;
  bodyHi: string;
  accent: string;
  dpBgTop: string;
  dpBgBottom: string;
  dpBorder: string;
}

export interface MachineDefinition {
  id: string;
  /** Short cabinet code stamp, e.g. 'B4' */
  code: string;
  /** Optional explicit position on the 3x9 storefront Bandai wall (rows A-C, cols 1-9) */
  wallSlot?: WallSlot;
  /** Capsule loading mode: 'fixed' exact counts (default) or 'random' independent weighted draws */
  stockMode?: StockDistributionMode;
  /** Total capsules loaded per fresh drum when stockMode === 'random' (integer 6..60) */
  drumCapacity?: number;
  year?: number;
  priceYen: 100 | 200 | 300;
  chassis: ChassisStyle;
  theme: MachineTheme;
  title: LocaleText;
  subtitle: LocaleText;
  makerStamp: LocaleText;
  /** Optional relative PNG path for the machine's glossy mounted ad poster (台紙) */
  posterUrl?: string;
  items: CapsuleItemDefinition[];
}

export function pickLocaleText(text: LocaleText, locale: LocaleCode): string {
  return locale === 'ja' ? text.ja : text.zhTW;
}

export function getMachineDrumTotal(machine: MachineDefinition): number {
  if (machine.stockMode === 'random') {
    return machine.drumCapacity ?? 0;
  }
  let sum = 0;
  for (const item of machine.items) {
    sum += item.stockCount;
  }
  return sum;
}

export function getMachineTotalWeight(machine: MachineDefinition): number {
  let sum = 0;
  for (const item of machine.items) {
    sum += item.dropWeight ?? item.stockCount;
  }
  return sum;
}

const machineItemMapCache = new WeakMap<MachineDefinition, Map<string, CapsuleItemDefinition>>();

/**
 * Returns a cached O(1) id -> item lookup map for a machine definition.
 */
export function getMachineItemMap(machine: MachineDefinition): Map<string, CapsuleItemDefinition> {
  let map = machineItemMapCache.get(machine);
  if (!map) {
    map = new Map<string, CapsuleItemDefinition>();
    for (const item of machine.items) {
      map.set(item.id, item);
    }
    machineItemMapCache.set(machine, map);
  }
  return map;
}

export function getItemById(
  machine: MachineDefinition,
  itemId: string,
): CapsuleItemDefinition | undefined {
  return getMachineItemMap(machine).get(itemId);
}

export function expandMachineStock(
  machine: MachineDefinition,
  rng: () => number = Math.random,
): string[] {
  if (machine.stockMode === 'random') {
    const capacity = getMachineDrumTotal(machine);
    const totalWeight = getMachineTotalWeight(machine);
    if (capacity <= 0 || totalWeight <= 0 || machine.items.length === 0) {
      return [];
    }
    const pool: string[] = [];
    for (let i = 0; i < capacity; i += 1) {
      let roll = rng() * totalWeight;
      let chosen = machine.items[machine.items.length - 1];
      for (const item of machine.items) {
        const weight = item.dropWeight ?? item.stockCount;
        roll -= weight;
        if (roll < 0) {
          chosen = item;
          break;
        }
      }
      pool.push(chosen.id);
    }
    return pool;
  }

  const pool: string[] = [];
  for (const item of machine.items) {
    for (let i = 0; i < item.stockCount; i += 1) {
      pool.push(item.id);
    }
  }
  // Fisher-Yates shuffle so every refill feels organic and real
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool;
}

export function validateMachineDefinitions(machines: MachineDefinition[]): string[] {
  const errors: string[] = [];
  const seenMachineIds = new Set<string>();
  const seenCodes = new Set<string>();
  const seenWallSlots = new Set<string>();
  const seenItemIds = new Set<string>();

  if (machines.length === 0) {
    errors.push('At least one machine definition is required.');
    return errors;
  }

  for (const machine of machines) {
    const prefix = `Machine(${machine.id || 'unnamed'})`;
    if (!machine.id.trim()) {
      errors.push(`${prefix}: id must be non-empty.`);
    } else if (seenMachineIds.has(machine.id)) {
      errors.push(`${prefix}: duplicate machine id "${machine.id}".`);
    } else {
      seenMachineIds.add(machine.id);
    }

    if (!machine.code.trim()) {
      errors.push(`${prefix}: code must be non-empty.`);
    } else if (seenCodes.has(machine.code)) {
      errors.push(`${prefix}: duplicate machine code "${machine.code}".`);
    } else {
      seenCodes.add(machine.code);
    }

    if (machine.wallSlot !== undefined) {
      const { row, col } = machine.wallSlot;
      const validRow = row === 0 || row === 1 || row === 2;
      const validCol = Number.isInteger(col) && col >= 0 && col < WALL_COLS;
      if (!validRow || !validCol) {
        errors.push(`${prefix}: wallSlot (${row}, ${col}) is out of bounds for 3x${WALL_COLS} wall.`);
      } else {
        const slotKey = `${row}:${col}`;
        if (seenWallSlots.has(slotKey)) {
          errors.push(`${prefix}: duplicate wallSlot "${formatWallSlotCode(row, col)}".`);
        } else {
          seenWallSlots.add(slotKey);
        }
        const expectedCode = formatWallSlotCode(row, col);
        if (machine.code !== expectedCode) {
          errors.push(`${prefix}: code "${machine.code}" does not match wallSlot "${expectedCode}".`);
        }
      }
    }

    const isRandomMode = machine.stockMode === 'random';
    if (isRandomMode) {
      const cap = machine.drumCapacity;
      if (typeof cap !== 'number' || !Number.isInteger(cap) || cap < 6 || cap > 60) {
        errors.push(`${prefix}: drumCapacity ${String(cap)} must be an integer between 6 and 60 for random mode.`);
      }
    }

    if (machine.year !== undefined && (!Number.isInteger(machine.year) || machine.year < 1982 || machine.year > 1999)) {
      errors.push(`${prefix}: year ${machine.year} must be an integer between 1982 and 1999.`);
    }

    if (machine.priceYen !== 100 && machine.priceYen !== 200 && machine.priceYen !== 300) {
      errors.push(`${prefix}: priceYen must be 100, 200, or 300.`);
    }

    if (!machine.title.zhTW.trim() || !machine.title.ja.trim()) {
      errors.push(`${prefix}: title requires both zhTW and ja strings.`);
    }
    if (!machine.subtitle.zhTW.trim() || !machine.subtitle.ja.trim()) {
      errors.push(`${prefix}: subtitle requires both zhTW and ja strings.`);
    }
    if (!machine.makerStamp.zhTW.trim() || !machine.makerStamp.ja.trim()) {
      errors.push(`${prefix}: makerStamp requires both zhTW and ja strings.`);
    }

    if (machine.items.length === 0) {
      errors.push(`${prefix}: items array cannot be empty.`);
      continue;
    }

    let totalStock = 0;
    for (const item of machine.items) {
      const ip = `${prefix}.item(${item.id || 'unnamed'})`;
      if (!item.id.trim()) {
        errors.push(`${ip}: id must be non-empty.`);
      } else if (seenItemIds.has(item.id)) {
        errors.push(`${ip}: duplicate item id "${item.id}".`);
      } else {
        seenItemIds.add(item.id);
      }

      if (!item.no.trim()) {
        errors.push(`${ip}: no stamp must be non-empty.`);
      }
      if (!item.name.zhTW.trim() || !item.name.ja.trim()) {
        errors.push(`${ip}: name requires both zhTW and ja strings.`);
      }
      if (!item.flavor.zhTW.trim() || !item.flavor.ja.trim()) {
        errors.push(`${ip}: flavor requires both zhTW and ja strings.`);
      }
      if (isRandomMode) {
        if (!Number.isInteger(item.stockCount) || item.stockCount < 0) {
          errors.push(`${ip}: stockCount must be an integer >= 0 for random mode.`);
        }
        const w = item.dropWeight ?? item.stockCount;
        if (typeof w !== 'number' || !Number.isFinite(w) || w <= 0) {
          errors.push(`${ip}: dropWeight must be a positive finite number for random mode.`);
        }
      } else if (!Number.isInteger(item.stockCount) || item.stockCount < 1) {
        errors.push(`${ip}: stockCount must be an integer >= 1.`);
      } else {
        totalStock += item.stockCount;
      }
      if (!Number.isInteger(item.sellPriceYen) || item.sellPriceYen < 0) {
        errors.push(`${ip}: sellPriceYen must be a non-negative integer.`);
      }
      if (!item.visual.spriteId.trim()) {
        errors.push(`${ip}: visual.spriteId must be non-empty.`);
      }
    }

    if (!isRandomMode && (totalStock < 6 || totalStock > 60)) {
      errors.push(`${prefix}: total stock ${totalStock} must be between 6 and 60 capsules.`);
    }
  }

  return errors;
}

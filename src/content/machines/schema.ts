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
  /** Physical number of capsules placed into one fresh drum (controls real odds!) */
  stockCount: number;
  /** Instant recycle/buyback value for duplicates (in JPY) */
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
  /** Short cabinet code stamp, e.g. '#05' */
  code: string;
  year: number;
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
  let sum = 0;
  for (const item of machine.items) {
    sum += item.stockCount;
  }
  return sum;
}

export function getItemById(
  machine: MachineDefinition,
  itemId: string,
): CapsuleItemDefinition | undefined {
  return machine.items.find((item) => item.id === itemId);
}

export function expandMachineStock(
  machine: MachineDefinition,
  rng: () => number = Math.random,
): string[] {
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

    if (!Number.isInteger(machine.year) || machine.year < 1982 || machine.year > 1999) {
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
      if (!Number.isInteger(item.stockCount) || item.stockCount < 1) {
        errors.push(`${ip}: stockCount must be an integer >= 1.`);
      } else {
        totalStock += item.stockCount;
      }
      if (!Number.isInteger(item.sellPriceYen) || item.sellPriceYen <= 0) {
        errors.push(`${ip}: sellPriceYen must be a positive integer.`);
      }
      if (!item.visual.spriteId.trim()) {
        errors.push(`${ip}: visual.spriteId must be non-empty.`);
      }
    }

    if (totalStock < 6 || totalStock > 60) {
      errors.push(`${prefix}: total stock ${totalStock} must be between 6 and 60 capsules.`);
    }
  }

  return errors;
}

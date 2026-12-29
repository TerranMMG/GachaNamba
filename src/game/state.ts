import { MACHINES, findItemAcrossMachines, getMachineById } from '../content/machines/index.ts';
import { expandMachineStock } from '../content/machines/schema.ts';
import type {
  CrtMode,
  EraId,
  LocaleCode,
  MachineDefinition,
  ShelfBackdrop,
  WeatherId,
} from '../content/machines/schema.ts';

export const SAVE_STORAGE_KEY = 'gacha_namba_save_v1';
export const SHELF_SLOT_COUNT = 12;

export interface GameState {
  version: 1;
  locale: LocaleCode;
  era: EraId;
  weather: WeatherId;
  crtMode: CrtMode;
  sfxEnabled: boolean;
  bgmEnabled: boolean;
  freePlay: boolean;
  bills1000: number;
  coins100: number;
  totalPulls: number;
  /** Current physical capsule itemIds left in each machine's dome */
  drums: Record<string, string[]>;
  /** Unopened capsule sitting inside a machine's dispense chute (prevents premature spoilers!) */
  pendingCapsules: Record<string, string>;
  /** Current duplicate quantity owned (decremented when recycled via cashback) */
  inventory: Record<string, number>;
  /** Persistent booklet unlock record (never lost even after selling duplicates) */
  everObtained: Record<string, boolean>;
  shelfBackdrop: ShelfBackdrop;
  shelfSlots: (string | null)[];
}

export interface PullOutcome {
  state: GameState;
  isNew: boolean;
  ownedAfter: number;
  ownedBefore: number;
  completedSeries: boolean;
}

export interface MachineProgress {
  collected: number;
  total: number;
  complete: boolean;
}

const memoryFallbackStorage = new Map<string, string>();

function readStorage(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // ignore private-mode storage errors
  }
  return memoryFallbackStorage.get(key) ?? null;
}

function writeStorage(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
      return;
    }
  } catch {
    // ignore private-mode storage errors
  }
  memoryFallbackStorage.set(key, value);
}

export function createInitialState(
  locale: LocaleCode = 'zh-TW',
  machines: MachineDefinition[] = MACHINES,
  rng: () => number = Math.random,
): GameState {
  const drums: Record<string, string[]> = {};
  for (const m of machines) {
    drums[m.id] = expandMachineStock(m, rng);
  }
  return {
    version: 1,
    locale,
    era: '1992',
    weather: 'rain_night',
    crtMode: 'trinitron',
    sfxEnabled: true,
    bgmEnabled: true,
    freePlay: false,
    bills1000: 2,
    coins100: 5,
    totalPulls: 0,
    drums,
    pendingCapsules: {},
    inventory: {},
    everObtained: {},
    shelfBackdrop: 'wood',
    shelfSlots: Array<string | null>(SHELF_SLOT_COUNT).fill(null),
  };
}

/**
 * Reconciles a loaded save against the current MACHINES registry so adding/editing machines never crashes.
 */
export function reconcileState(
  state: GameState,
  machines: MachineDefinition[] = MACHINES,
  rng: () => number = Math.random,
): GameState {
  const nextDrums: Record<string, string[]> = { ...state.drums };
  for (const m of machines) {
    const validIds = new Set(m.items.map((it) => it.id));
    const existing = nextDrums[m.id];
    if (!Array.isArray(existing)) {
      nextDrums[m.id] = expandMachineStock(m, rng);
    } else {
      nextDrums[m.id] = existing.filter((id) => typeof id === 'string' && validIds.has(id));
    }
  }
  const nextPending: Record<string, string> = {};
  for (const m of machines) {
    const pendingId = state.pendingCapsules?.[m.id];
    if (typeof pendingId === 'string' && m.items.some((it) => it.id === pendingId)) {
      nextPending[m.id] = pendingId;
    }
  }
  const slots = Array<string | null>(SHELF_SLOT_COUNT).fill(null);
  for (let i = 0; i < SHELF_SLOT_COUNT; i += 1) {
    const v = state.shelfSlots[i];
    slots[i] = typeof v === 'string' && findItemAcrossMachines(v) ? v : null;
  }
  return {
    ...state,
    drums: nextDrums,
    pendingCapsules: nextPending,
    shelfSlots: slots,
  };
}

export function exchangeBillForCoins(state: GameState): GameState | null {
  if (state.bills1000 <= 0) return null;
  return {
    ...state,
    bills1000: state.bills1000 - 1,
    coins100: state.coins100 + 10,
  };
}

export function topUpBills(state: GameState, billCount = 3): GameState {
  return {
    ...state,
    bills1000: Math.min(99, state.bills1000 + Math.max(1, billCount)),
  };
}

export function insertOneCoin(state: GameState): GameState | null {
  if (state.freePlay) {
    return state;
  }
  if (state.coins100 <= 0) return null;
  return {
    ...state,
    coins100: state.coins100 - 1,
  };
}

/**
 * Refunds inserted ¥100 coins back to the player's pocket.
 * Strict no-op in freePlay mode so coins can never be minted.
 */
export function refundCoins(state: GameState, coinCount: number): GameState {
  if (state.freePlay || coinCount <= 0) {
    return state;
  }
  return {
    ...state,
    coins100: state.coins100 + Math.floor(coinCount),
  };
}

export function getMachineProgress(
  state: GameState,
  machine: MachineDefinition,
): MachineProgress {
  let collected = 0;
  for (const item of machine.items) {
    if (state.everObtained[item.id]) collected += 1;
  }
  return {
    collected,
    total: machine.items.length,
    complete: collected === machine.items.length && machine.items.length > 0,
  };
}

/**
 * Removes a capsule from the machine dome and places it unopened in the dispense chute.
 * Intentionally does NOT unlock booklet entries, inventory, or shelf slots until opened!
 */
export function dispenseCapsuleFromDrum(
  state: GameState,
  machineId: string,
  itemId: string,
): GameState {
  const currentDrum = state.drums[machineId] ? [...state.drums[machineId]] : [];
  const removeIdx = currentDrum.indexOf(itemId);
  if (removeIdx >= 0) {
    currentDrum.splice(removeIdx, 1);
  }
  return {
    ...state,
    drums: {
      ...state.drums,
      [machineId]: currentDrum,
    },
    pendingCapsules: {
      ...state.pendingCapsules,
      [machineId]: itemId,
    },
  };
}

/**
 * Cracks open the pending unopened capsule waiting in a machine's chute, recording the unlock & inventory.
 */
export function openPendingCapsule(
  state: GameState,
  machineId: string,
  machines: MachineDefinition[] = MACHINES,
): { itemId: string; outcome: PullOutcome } | null {
  const itemId = state.pendingCapsules[machineId];
  if (!itemId) return null;

  const machine = machines.find((m) => m.id === machineId) ?? getMachineById(machineId);
  const ownedBefore = state.inventory[itemId] ?? 0;
  const isNew = !state.everObtained[itemId];
  const wasComplete = machine ? getMachineProgress(state, machine).complete : false;

  const nextPending = { ...state.pendingCapsules };
  delete nextPending[machineId];

  const nextInventory = {
    ...state.inventory,
    [itemId]: ownedBefore + 1,
  };
  const nextEver = {
    ...state.everObtained,
    [itemId]: true,
  };

  // Auto-place first discovery onto the first open shelf slot after opening
  const nextSlots = [...state.shelfSlots];
  if (isNew && !nextSlots.includes(itemId)) {
    const openIdx = nextSlots.indexOf(null);
    if (openIdx >= 0) {
      nextSlots[openIdx] = itemId;
    }
  }

  const nextState: GameState = {
    ...state,
    totalPulls: state.totalPulls + 1,
    pendingCapsules: nextPending,
    inventory: nextInventory,
    everObtained: nextEver,
    shelfSlots: nextSlots,
  };

  const completedSeries = machine
    ? !wasComplete && getMachineProgress(nextState, machine).complete
    : false;

  return {
    itemId,
    outcome: {
      state: nextState,
      isNew,
      ownedBefore,
      ownedAfter: ownedBefore + 1,
      completedSeries,
    },
  };
}

/**
 * Convenience helper combining dispense + open in one call.
 */
export function completeCapsulePull(
  state: GameState,
  machineId: string,
  itemId: string,
  machines: MachineDefinition[] = MACHINES,
): PullOutcome {
  const dispensed = dispenseCapsuleFromDrum(state, machineId, itemId);
  const opened = openPendingCapsule(dispensed, machineId, machines);
  return opened!.outcome;
}

export function sellDuplicateItem(
  state: GameState,
  itemId: string,
  sellPriceYen: number,
): GameState | null {
  const owned = state.inventory[itemId] ?? 0;
  if (owned <= 0) return null;
  const coinReward = Math.max(1, Math.round(sellPriceYen / 100));
  const nextInventory = {
    ...state.inventory,
    [itemId]: owned - 1,
  };
  const nextSlots = state.shelfSlots.map((slot) =>
    slot === itemId && owned - 1 === 0 ? null : slot,
  );
  return {
    ...state,
    coins100: state.coins100 + coinReward,
    inventory: nextInventory,
    shelfSlots: nextSlots,
  };
}

export function refillMachineDrum(
  state: GameState,
  machine: MachineDefinition,
  freshIds?: string[],
  rng: () => number = Math.random,
): GameState {
  const nextPool = freshIds ? [...freshIds] : expandMachineStock(machine, rng);
  return {
    ...state,
    drums: {
      ...state.drums,
      [machine.id]: nextPool,
    },
  };
}

export function setShelfSlot(
  state: GameState,
  slotIndex: number,
  itemId: string | null,
): GameState {
  if (slotIndex < 0 || slotIndex >= SHELF_SLOT_COUNT) return state;
  const next = [...state.shelfSlots];
  next[slotIndex] = itemId;
  return {
    ...state,
    shelfSlots: next,
  };
}

export function serializeState(state: GameState): string {
  return JSON.stringify(state, null, 2);
}

export function deserializeState(
  raw: string,
  fallbackLocale: LocaleCode = 'zh-TW',
  machines: MachineDefinition[] = MACHINES,
): GameState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return null;
    }
    const base = createInitialState(fallbackLocale, machines);
    const merged: GameState = {
      version: 1,
      locale: parsed.locale === 'ja' || parsed.locale === 'zh-TW' ? parsed.locale : base.locale,
      era: parsed.era === '1985' || parsed.era === '1992' || parsed.era === '1998' ? parsed.era : base.era,
      weather:
        parsed.weather === 'afternoon' || parsed.weather === 'sunset' || parsed.weather === 'rain_night'
          ? parsed.weather
          : base.weather,
      crtMode:
        parsed.crtMode === 'raw' || parsed.crtMode === 'trinitron' || parsed.crtMode === 'astro'
          ? parsed.crtMode
          : base.crtMode,
      sfxEnabled: typeof parsed.sfxEnabled === 'boolean' ? parsed.sfxEnabled : base.sfxEnabled,
      bgmEnabled: typeof parsed.bgmEnabled === 'boolean' ? parsed.bgmEnabled : base.bgmEnabled,
      freePlay: typeof parsed.freePlay === 'boolean' ? parsed.freePlay : base.freePlay,
      bills1000: typeof parsed.bills1000 === 'number' && parsed.bills1000 >= 0 ? Math.floor(parsed.bills1000) : base.bills1000,
      coins100: typeof parsed.coins100 === 'number' && parsed.coins100 >= 0 ? Math.floor(parsed.coins100) : base.coins100,
      totalPulls: typeof parsed.totalPulls === 'number' && parsed.totalPulls >= 0 ? Math.floor(parsed.totalPulls) : 0,
      drums: parsed.drums && typeof parsed.drums === 'object' ? (parsed.drums as Record<string, string[]>) : base.drums,
      pendingCapsules:
        parsed.pendingCapsules && typeof parsed.pendingCapsules === 'object'
          ? (parsed.pendingCapsules as Record<string, string>)
          : {},
      inventory: parsed.inventory && typeof parsed.inventory === 'object' ? (parsed.inventory as Record<string, number>) : {},
      everObtained: parsed.everObtained && typeof parsed.everObtained === 'object' ? (parsed.everObtained as Record<string, boolean>) : {},
      shelfBackdrop:
        parsed.shelfBackdrop === 'wood' || parsed.shelfBackdrop === 'acrylic' || parsed.shelfBackdrop === 'crt_desk'
          ? parsed.shelfBackdrop
          : 'wood',
      shelfSlots: Array.isArray(parsed.shelfSlots) ? parsed.shelfSlots : base.shelfSlots,
    };
    return reconcileState(merged, machines);
  } catch {
    return null;
  }
}

export function loadState(fallbackLocale: LocaleCode = 'zh-TW'): GameState {
  const raw = readStorage(SAVE_STORAGE_KEY);
  if (raw) {
    const loaded = deserializeState(raw, fallbackLocale);
    if (loaded) return loaded;
  }
  return createInitialState(fallbackLocale);
}

export function saveState(state: GameState): void {
  writeStorage(SAVE_STORAGE_KEY, serializeState(state));
}

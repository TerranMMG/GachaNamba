import { a4EggFighters } from './a4-egg-fighters.ts';
import { b2HeronPoses } from './b2-heron-poses.ts';
import { b3WorldSeals } from './b3-world-seals.ts';
import { b4WorldOwls } from './b4-world-owls.ts';
import { b5WorldHorses } from './b5-world-horses.ts';
import { b7TropicalFish } from './b7-tropical-fish.ts';
import { b8CopperBlocks } from './b8-copper-blocks.ts';
import { m05SkeletonTech } from './m05-skeleton-tech.ts';
import { m06NambaKissaten } from './m06-namba-kissaten.ts';
import { umiusiGtMachine } from './umiusi-gt.ts';
import { getItemById } from './schema.ts';
import type { CapsuleItemDefinition, MachineDefinition } from './schema.ts';

/**
 * Single registry for all playable gachapon machines.
 * To add a new machine:
 * 1. Create a file in src/content/machines/ (e.g. m01-rubber-wrestler.ts)
 * 2. Import and append it to MACHINES below.
 * The street carousel, collection booklet, stock validation, and save migration update automatically.
 */
export const MACHINES: MachineDefinition[] = [
  a4EggFighters,
  b2HeronPoses,
  b3WorldSeals,
  b4WorldOwls,
  b5WorldHorses,
  umiusiGtMachine,
  b7TropicalFish,
  m05SkeletonTech,
  m06NambaKissaten,
  b8CopperBlocks,
];

export function getMachineById(id: string): MachineDefinition | undefined {
  return MACHINES.find((m) => m.id === id);
}

export function findItemAcrossMachines(
  itemId: string,
): { machine: MachineDefinition; item: CapsuleItemDefinition } | undefined {
  for (const machine of MACHINES) {
    const item = getItemById(machine, itemId);
    if (item) {
      return { machine, item };
    }
  }
  return undefined;
}

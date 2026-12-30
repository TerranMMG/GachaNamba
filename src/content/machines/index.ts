import { b3WorldSeals } from './b3-world-seals.ts';
import { m05SkeletonTech } from './m05-skeleton-tech.ts';
import { m06NambaKissaten } from './m06-namba-kissaten.ts';
import { umiusiGtMachine } from './umiusi-gt.ts';
import type { CapsuleItemDefinition, MachineDefinition } from './schema.ts';

/**
 * Single registry for all playable gachapon machines.
 * To add a new machine:
 * 1. Create a file in src/content/machines/ (e.g. m01-rubber-wrestler.ts)
 * 2. Import and append it to MACHINES below.
 * The street carousel, collection booklet, stock validation, and save migration update automatically.
 */
export const MACHINES: MachineDefinition[] = [
  b3WorldSeals,
  m05SkeletonTech,
  m06NambaKissaten,
  umiusiGtMachine,
];

export function getMachineById(id: string): MachineDefinition | undefined {
  return MACHINES.find((m) => m.id === id);
}

export function findItemAcrossMachines(
  itemId: string,
): { machine: MachineDefinition; item: CapsuleItemDefinition } | undefined {
  for (const machine of MACHINES) {
    const item = machine.items.find((entry) => entry.id === itemId);
    if (item) {
      return { machine, item };
    }
  }
  return undefined;
}

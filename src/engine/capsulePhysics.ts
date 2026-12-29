import { expandMachineStock } from '../content/machines/schema.ts';
import type { MachineDefinition } from '../content/machines/schema.ts';

export interface PhysicalCapsule {
  uid: number;
  itemId: string;
  /** Normalized dome coordinates: x in [-1, 1], y in [-1, 1] (y=+1 is bottom chute) */
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  va: number;
}

export interface DrumSimulation {
  machineId: string;
  capsules: PhysicalCapsule[];
  pendingRefillIds: string[];
  refillCooldown: number;
  nextUid: number;
  /** Radius of each capsule in normalized dome space */
  capsuleRadius: number;
  /** True when stack is fully at rest — prevents gravity creep, idle spin, and wasted CPU */
  settled: boolean;
}

export interface DrumStepOptions {
  paddleAngleRad?: number;
  paddleSpeed?: number;
  shakeImpulse?: number;
  onRefillDrop?: (droppedCount: number) => void;
}

const GRAVITY = 2.65;
const LINEAR_DAMPING = 0.92;
const ANGULAR_DAMPING = 0.8;
const RESTITUTION = 0.12;
const BOUNDARY_RADIUS = 0.96;
const SLEEP_LINEAR_X = 0.015;
const SLEEP_LINEAR_Y = 0.02;
const SLEEP_ANGULAR = 0.05;

function seededOffset(idx: number): number {
  const s = Math.sin(idx * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export function createDrumSimulation(
  machine: MachineDefinition,
  remainingItemIds: string[],
): DrumSimulation {
  const count = Math.max(remainingItemIds.length, 1);
  // Dynamically size capsules so 12..36 capsules fill the dome generously
  const capsuleRadius = Math.max(0.145, Math.min(0.22, 0.96 / Math.sqrt(count)));

  const sim: DrumSimulation = {
    machineId: machine.id,
    capsules: [],
    pendingRefillIds: [],
    refillCooldown: 0,
    nextUid: 1,
    capsuleRadius,
    settled: false,
  };

  for (let i = 0; i < remainingItemIds.length; i += 1) {
    const col = i % 5;
    const row = Math.floor(i / 5);
    const jitter = (seededOffset(i + 1) - 0.5) * 0.14;
    const x = (col - 2) * (capsuleRadius * 1.95) + jitter;
    const y = 0.72 - row * (capsuleRadius * 1.75) - seededOffset(i + 31) * 0.08;
    sim.capsules.push({
      uid: sim.nextUid++,
      itemId: remainingItemIds[i],
      x: Math.max(-0.75, Math.min(0.75, x)),
      y: Math.max(-0.82, Math.min(0.8, y)),
      vx: 0,
      vy: 0,
      radius: capsuleRadius,
      angle: seededOffset(i + 17) * Math.PI * 2,
      va: 0,
    });
  }

  // Thorough settle so capsules start completely motionless (zero idle spin or drift)
  for (let s = 0; s < 120; s += 1) {
    stepDrumSimulation(sim, 1 / 60);
  }
  for (const c of sim.capsules) {
    c.vx = 0;
    c.vy = 0;
    c.va = 0;
  }
  sim.settled = true;

  return sim;
}

export function startWaterfallRefill(
  sim: DrumSimulation,
  machine: MachineDefinition,
  rng: () => number = Math.random,
): string[] {
  const freshIds = expandMachineStock(machine, rng);
  sim.capsules = [];
  sim.pendingRefillIds = [...freshIds];
  sim.refillCooldown = 0;
  sim.settled = false;
  sim.capsuleRadius = Math.max(0.145, Math.min(0.22, 0.96 / Math.sqrt(Math.max(freshIds.length, 1))));
  return freshIds;
}

export function stepDrumSimulation(
  sim: DrumSimulation,
  rawDt: number,
  options: DrumStepOptions = {},
): void {
  const paddleAngle = options.paddleAngleRad ?? 0;
  const paddleSpeed = options.paddleSpeed ?? 0;
  const shakeImpulse = options.shakeImpulse ?? 0;

  // Wake resting stack only when actively disturbed or refilling
  if (
    sim.pendingRefillIds.length > 0 ||
    Math.abs(paddleSpeed) > 0.01 ||
    shakeImpulse > 0
  ) {
    sim.settled = false;
  }
  if (sim.settled) {
    return;
  }

  const dt = Math.min(0.05, Math.max(0.001, rawDt));

  // Waterfall refill cascade from top opening
  if (sim.pendingRefillIds.length > 0) {
    sim.refillCooldown -= dt;
    while (sim.refillCooldown <= 0 && sim.pendingRefillIds.length > 0) {
      const nextId = sim.pendingRefillIds.shift()!;
      const idx = sim.nextUid++;
      sim.capsules.push({
        uid: idx,
        itemId: nextId,
        x: (Math.random() - 0.5) * 0.72,
        y: -1.08,
        vx: (Math.random() - 0.5) * 0.75,
        vy: 0.4 + Math.random() * 0.5,
        radius: sim.capsuleRadius,
        angle: Math.random() * Math.PI * 2,
        va: (Math.random() - 0.5) * 5,
      });
      sim.refillCooldown += 0.045;
      if (options.onRefillDrop) {
        options.onRefillDrop(sim.capsules.length);
      }
    }
  }

  const list = sim.capsules;
  const prevPos = list.map((c) => ({ x: c.x, y: c.y, angle: c.angle }));

  // Integrate velocity & gravity
  for (const c of list) {
    c.vy += GRAVITY * dt;

    if (shakeImpulse > 0) {
      c.vx += (Math.random() - 0.5) * shakeImpulse * 1.4;
      c.vy -= Math.random() * shakeImpulse * 0.95;
      c.va += (Math.random() - 0.5) * shakeImpulse * 6;
    }

    // Mechanical lower agitator paddle churns capsules during cranking
    if (Math.abs(paddleSpeed) > 0.01 && c.y > 0.15) {
      const sweep = Math.cos(paddleAngle * 2 + c.x * 1.8);
      const distFactor = Math.max(0, 1 - Math.abs(c.y - 0.68) / 0.55);
      c.vx += paddleSpeed * 0.55 * distFactor * (c.y > 0.55 ? 1 : -0.65);
      c.vy -= Math.abs(paddleSpeed) * 0.28 * distFactor * (0.5 + 0.5 * Math.abs(sweep));
      c.va += paddleSpeed * 1.15 * distFactor;
    }

    c.vx *= LINEAR_DAMPING;
    c.vy *= Math.abs(c.vy) < 0.18 ? 0.92 : 0.95;
    c.va *= ANGULAR_DAMPING;

    if (Math.abs(c.vx) < SLEEP_LINEAR_X) c.vx = 0;
    if (Math.abs(c.vy) < SLEEP_LINEAR_Y) c.vy = 0;
    if (Math.abs(c.va) < SLEEP_ANGULAR) c.va = 0;

    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.angle += c.va * dt;
  }

  // Iterative collision resolution (circle-circle + dome/funnel walls)
  const iterations = 4;
  for (let iter = 0; iter < iterations; iter += 1) {
    for (let i = 0; i < list.length; i += 1) {
      const a = list[i];
      for (let j = i + 1; j < list.length; j += 1) {
        const b = list[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.radius + b.radius;
        const distSq = dx * dx + dy * dy;
        if (distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq) || 0.0001;
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minDist - dist) * 0.5;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;

          if (iter === 0) {
            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const vn = rvx * nx + rvy * ny;
            if (vn < -0.2) {
              const jImp = -(1 + RESTITUTION) * vn * 0.5;
              a.vx -= jImp * nx;
              a.vy -= jImp * ny;
              b.vx += jImp * nx;
              b.vy += jImp * ny;
              const tangentVel = -rvx * ny + rvy * nx;
              a.va -= tangentVel * 0.35;
              b.va += tangentVel * 0.35;
            } else if (vn < 0) {
              const jImp = -vn * 0.5;
              a.vx -= jImp * nx;
              a.vy -= jImp * ny;
              b.vx += jImp * nx;
              b.vy += jImp * ny;
            }
          }
        }
      }
    }

    // Dome box & angled funnel constraints
    for (const c of list) {
      const maxX = BOUNDARY_RADIUS - c.radius;
      if (c.x < -maxX) {
        c.x = -maxX;
        c.vx = Math.abs(c.vx) * RESTITUTION;
      } else if (c.x > maxX) {
        c.x = maxX;
        c.vx = -Math.abs(c.vx) * RESTITUTION;
      }

      // Gently allow capsules entering from waterfall above y=-1
      if (c.y < -BOUNDARY_RADIUS + c.radius && c.y > -1.02 && sim.pendingRefillIds.length === 0) {
        c.y = -BOUNDARY_RADIUS + c.radius;
        c.vy = Math.abs(c.vy) * RESTITUTION;
      }

      // Angled bottom chute funnel: slopes downward toward center (0, 0.94)
      const funnelFloor = 0.94 - c.radius - Math.abs(c.x) * 0.24;
      if (c.y > funnelFloor) {
        c.y = funnelFloor;
        if (c.vy > 0.2) {
          c.vy = -c.vy * RESTITUTION;
        } else {
          c.vy = 0;
        }
        // Only slide gently toward chute mouth while actively moving or being churned
        if (Math.abs(c.vx) >= 0.05 || Math.abs(paddleSpeed) > 0.01) {
          c.vx -= Math.sign(c.x) * 0.03;
          c.vx *= 0.88;
        } else {
          c.vx *= 0.78;
          if (Math.abs(c.vx) < SLEEP_LINEAR_X) c.vx = 0;
          c.va = 0;
        }
      }

      // Rounded top corners of dome
      if (c.y < -0.15) {
        const dyTop = c.y + 0.15;
        const maxTopR = 0.95 - c.radius;
        const distTop = Math.sqrt(c.x * c.x + dyTop * dyTop);
        if (distTop > maxTopR && sim.pendingRefillIds.length === 0) {
          const nx = c.x / distTop;
          const ny = dyTop / distTop;
          c.x = nx * maxTopR;
          c.y = -0.15 + ny * maxTopR;
          const vn = c.vx * nx + c.vy * ny;
          if (vn > 0) {
            c.vx -= (1 + RESTITUTION) * vn * nx;
            c.vy -= (1 + RESTITUTION) * vn * ny;
          }
        }
      }
    }
  }

  // Final post-collision sleep snap + whole-stack sleep check so settled stacks remain dead still
  let allSleeping = sim.pendingRefillIds.length === 0 && Math.abs(paddleSpeed) <= 0.01 && shakeImpulse <= 0;
  for (let i = 0; i < list.length; i += 1) {
    const c = list[i];
    const moved = Math.hypot(c.x - prevPos[i].x, c.y - prevPos[i].y);
    const turned = Math.abs(c.angle - prevPos[i].angle);
    if (moved < 0.001 && turned < 0.002 && Math.abs(c.vx) < 0.06 && Math.abs(c.vy) < 0.08 && Math.abs(c.va) < 0.08) {
      c.vx = 0;
      c.vy = 0;
      c.va = 0;
    } else {
      allSleeping = false;
    }
  }
  if (allSleeping && list.length > 0) {
    sim.settled = true;
  }
}

/**
 * Removes and returns the physical capsule currently resting closest to the bottom chute mouth.
 * Ensures the transparent dome visual stock always matches actual dispensed drops 1:1.
 */
export function dispenseBottomCapsule(sim: DrumSimulation): PhysicalCapsule | null {
  if (sim.capsules.length === 0) return null;
  let bestIdx = 0;
  let bestScore = Infinity;
  for (let i = 0; i < sim.capsules.length; i += 1) {
    const c = sim.capsules[i];
    const dist = Math.hypot(c.x * 1.15, c.y - 0.9);
    if (dist < bestScore) {
      bestScore = dist;
      bestIdx = i;
    }
  }
  const [removed] = sim.capsules.splice(bestIdx, 1);
  sim.settled = false;
  return removed;
}

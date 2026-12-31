import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { MACHINES, findItemAcrossMachines, getMachineById } from '../src/content/machines/index.ts';
import {
  ALL_WALL_SLOTS,
  expandMachineStock,
  getItemById,
  getMachineDrumTotal,
  getMachineItemMap,
  getMachineTotalWeight,
  parseWallSlotCode,
  validateMachineDefinitions,
} from '../src/content/machines/schema.ts';
import {
  COPPER_OXIDIZABLE_SHAPES,
  COPPER_OX_STAGES,
  drawCopperBlockSprite,
  parseCopperBlockSpriteId,
} from '../src/content/copperBlockSprites.ts';
import { parseTropicalFishSpriteId } from '../src/content/tropicalFishSprites.ts';
import type { MachineDefinition } from '../src/content/machines/schema.ts';

function makeSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('3x9 wall numbering defines 27 unique slots A1-C9 with roundtrip parsing', () => {
  assert.equal(ALL_WALL_SLOTS.length, 27);
  const codes = ALL_WALL_SLOTS.map((s) => s.code);
  assert.equal(new Set(codes).size, 27);
  assert.equal(codes[0], 'A1');
  assert.equal(codes[8], 'A9');
  assert.equal(codes[9], 'B1');
  assert.equal(codes[17], 'B9');
  assert.equal(codes[18], 'C1');
  assert.equal(codes[26], 'C9');

  for (const slot of ALL_WALL_SLOTS) {
    const parsed = parseWallSlotCode(slot.code);
    assert.deepEqual(parsed, { row: slot.row, col: slot.col });
  }
  assert.equal(parseWallSlotCode('D1'), null);
  assert.equal(parseWallSlotCode('B0'), null);
  assert.equal(parseWallSlotCode('A10'), null);
});

test('registered MACHINES pass full schema validation', () => {
  const errors = validateMachineDefinitions(MACHINES);
  assert.deepEqual(errors, []);
  assert.deepEqual(
    MACHINES.map((m) => m.code),
    ['A4', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'C4', 'C5', 'C6'],
  );
});

test('A4 Modern Egg Fighters machine uses 7 jets + 1 SECRET J-20 with 30 fixed guaranteed capsules', () => {
  const a4 = getMachineById('a4-egg-fighters');
  assert.ok(a4, 'expected A4 Modern Egg Fighters machine');
  assert.equal(a4.code, 'A4');
  assert.deepEqual(a4.wallSlot, { row: 0, col: 3 });
  assert.equal(a4.year, undefined);
  assert.equal(a4.priceYen, 200);
  assert.equal(a4.stockMode, 'fixed');
  assert.equal(a4.posterUrl, './assets/art/poster-a4-fighters.png');
  assert.ok(fs.existsSync(path.resolve('public', a4.posterUrl.slice(2))), 'poster-a4-fighters.png must exist');
  assert.equal(a4.items.length, 8);
  assert.equal(getMachineDrumTotal(a4), 30);

  const secrets = a4.items.filter((i) => i.rarity === 'SECRET');
  assert.equal(secrets.length, 1);
  assert.equal(secrets[0].id, 'a4_j20');
  assert.equal(secrets[0].stockCount, 1);

  for (const item of a4.items) {
    assert.ok(item.name.zhTW.length > 0);
    assert.ok(item.name.ja.length > 0);
    assert.ok(item.flavor.zhTW.length > 0);
    assert.ok(item.flavor.ja.length > 0);
    assert.ok(item.visual.spriteUrl?.startsWith('./assets/items/a4-'), `expected relative a4 spriteUrl for ${item.id}`);
    assert.ok(fs.existsSync(path.resolve('public', item.visual.spriteUrl!.slice(2))), `missing ${item.visual.spriteUrl}`);
  }

  for (const seed of [0.0, 0.25, 0.5, 0.99]) {
    const expanded = expandMachineStock(a4, () => seed);
    assert.equal(expanded.length, 30);
    for (const item of a4.items) {
      assert.equal(expanded.filter((id) => id === item.id).length, item.stockCount);
    }
  }
});

test('B2 Heron Poses machine uses 7 Ardeidae poses + 1 SECRET Black Heron at ¥300 with pure-random no-pity distribution', () => {
  const b2 = getMachineById('b2-heron-poses');
  assert.ok(b2, 'expected B2 Heron Poses machine');
  assert.equal(b2.code, 'B2');
  assert.deepEqual(b2.wallSlot, { row: 1, col: 1 });
  assert.equal(b2.year, 1995);
  assert.equal(b2.priceYen, 300);
  assert.equal(b2.stockMode, 'random');
  assert.equal(b2.drumCapacity, 30);
  assert.equal(getMachineDrumTotal(b2), 30);
  assert.equal(b2.posterUrl, './assets/art/poster-b2-herons.png');
  assert.ok(fs.existsSync(path.resolve('public', b2.posterUrl.slice(2))), 'poster-b2-herons.png must exist');
  assert.equal(b2.items.length, 8);
  assert.equal(getMachineTotalWeight(b2), 100);

  const secrets = b2.items.filter((i) => i.rarity === 'SECRET');
  assert.equal(secrets.length, 1);
  assert.equal(secrets[0].id, 'b2_black_heron');
  assert.equal(secrets[0].dropWeight, 5);

  for (const item of b2.items) {
    assert.equal(item.stockCount, 0);
    assert.ok((item.dropWeight ?? 0) > 0);
    assert.ok(item.name.zhTW.length > 0);
    assert.ok(item.name.ja.length > 0);
    assert.ok(item.flavor.zhTW.length > 0);
    assert.ok(item.flavor.ja.length > 0);
    assert.ok(item.visual.spriteUrl?.startsWith('./assets/items/b2-'), `expected relative b2 spriteUrl for ${item.id}`);
    assert.ok(fs.existsSync(path.resolve('public', item.visual.spriteUrl!.slice(2))), `missing ${item.visual.spriteUrl}`);
  }

  // Extreme RNG proves ZERO pity and ZERO forced averaging/caps
  const allFirst = expandMachineStock(b2, () => 0.0);
  assert.equal(allFirst.length, 30);
  assert.ok(allFirst.every((id) => id === 'b2_little_egret'));

  const allLast = expandMachineStock(b2, () => 0.999999);
  assert.equal(allLast.length, 30);
  assert.ok(allLast.every((id) => id === 'b2_black_heron'));

  // Across 200 seeded drums, composition varies organically (can contain 0 or >=2 secrets)
  const rng = makeSeededRng(19950621);
  const signatures = new Set<string>();
  let sawZeroSecretDrum = false;
  let sawMultiSecretDrum = false;
  let totalSecrets = 0;
  const trials = 200;

  for (let i = 0; i < trials; i += 1) {
    const drum = expandMachineStock(b2, rng);
    assert.equal(drum.length, 30);
    const counts = new Map<string, number>();
    let sCount = 0;
    for (const id of drum) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
      if (id === 'b2_black_heron') sCount += 1;
    }
    if (sCount === 0) sawZeroSecretDrum = true;
    if (sCount >= 2) sawMultiSecretDrum = true;
    totalSecrets += sCount;
    if (i < 30) {
      const sig = b2.items.map((it) => counts.get(it.id) ?? 0).join(',');
      signatures.add(sig);
    }
  }

  assert.ok(signatures.size >= 25, `expected varied random compositions, got ${signatures.size}`);
  assert.equal(sawZeroSecretDrum, true, 'pure random must allow drums with 0 secrets (no pity)');
  assert.equal(sawMultiSecretDrum, true, 'pure random must allow drums with 2+ secrets (no cap)');
  const secretRate = totalSecrets / (trials * 30);
  assert.ok(secretRate >= 0.02 && secretRate <= 0.09, `secret rate out of range: ${secretRate}`);
});

test('B3 World Seals machine uses 7 seals + 1 SECRET orca with 30 fixed guaranteed capsules', () => {
  const b3 = getMachineById('b3-world-seals');
  assert.ok(b3, 'expected B3 World Seals machine');
  assert.equal(b3.code, 'B3');
  assert.deepEqual(b3.wallSlot, { row: 1, col: 2 });
  assert.equal(b3.year, 1994);
  assert.equal(b3.priceYen, 200);
  assert.equal(b3.stockMode, 'fixed');
  assert.equal(b3.posterUrl, './assets/art/poster-b3-seals.png');
  assert.ok(fs.existsSync(path.resolve('public', b3.posterUrl.slice(2))), 'poster-b3-seals.png must exist');
  assert.equal(b3.items.length, 8);
  assert.equal(getMachineDrumTotal(b3), 30);

  const secrets = b3.items.filter((i) => i.rarity === 'SECRET');
  assert.equal(secrets.length, 1);
  assert.equal(secrets[0].id, 'b3_orca');
  assert.equal(secrets[0].stockCount, 1);

  for (const item of b3.items) {
    assert.ok(item.name.zhTW.length > 0);
    assert.ok(item.name.ja.length > 0);
    assert.ok(item.flavor.zhTW.length > 0);
    assert.ok(item.flavor.ja.length > 0);
    assert.ok(item.visual.spriteUrl?.startsWith('./assets/items/b3-'), `expected relative b3 spriteUrl for ${item.id}`);
    assert.ok(fs.existsSync(path.resolve('public', item.visual.spriteUrl!.slice(2))), `missing ${item.visual.spriteUrl}`);
  }

  for (const seed of [0.0, 0.25, 0.5, 0.99]) {
    const expanded = expandMachineStock(b3, () => seed);
    assert.equal(expanded.length, 30);
    for (const item of b3.items) {
      assert.equal(expanded.filter((id) => id === item.id).length, item.stockCount);
    }
  }
});

test("B4 World Owls machine uses 7 owl puffballs + 1 SECRET Blakiston's Fish Owl at ¥300 with pure-random no-pity distribution", () => {
  const b4 = getMachineById('b4-world-owls');
  assert.ok(b4, 'expected B4 World Owls machine');
  assert.equal(b4.code, 'B4');
  assert.deepEqual(b4.wallSlot, { row: 1, col: 3 });
  assert.equal(b4.year, 1996);
  assert.equal(b4.priceYen, 300);
  assert.equal(b4.stockMode, 'random');
  assert.equal(b4.drumCapacity, 30);
  assert.equal(getMachineDrumTotal(b4), 30);
  assert.equal(b4.posterUrl, './assets/art/poster-b4-owls.png');
  assert.ok(fs.existsSync(path.resolve('public', b4.posterUrl.slice(2))), 'poster-b4-owls.png must exist');
  assert.equal(b4.items.length, 8);
  assert.equal(getMachineTotalWeight(b4), 100);

  const secrets = b4.items.filter((i) => i.rarity === 'SECRET');
  assert.equal(secrets.length, 1);
  assert.equal(secrets[0].id, 'b4_fish_owl');
  assert.equal(secrets[0].dropWeight, 5);

  for (const item of b4.items) {
    assert.equal(item.stockCount, 0);
    assert.ok((item.dropWeight ?? 0) > 0);
    assert.ok(item.name.zhTW.length > 0);
    assert.ok(item.name.ja.length > 0);
    assert.ok(item.flavor.zhTW.length > 0);
    assert.ok(item.flavor.ja.length > 0);
    assert.ok(item.visual.spriteUrl?.startsWith('./assets/items/b4-'), `expected relative b4 spriteUrl for ${item.id}`);
    assert.ok(fs.existsSync(path.resolve('public', item.visual.spriteUrl!.slice(2))), `missing ${item.visual.spriteUrl}`);
  }

  // Extreme RNG proves ZERO pity and ZERO forced averaging/caps
  const allFirst = expandMachineStock(b4, () => 0.0);
  assert.equal(allFirst.length, 30);
  assert.ok(allFirst.every((id) => id === 'b4_snowy_owl'));

  const allLast = expandMachineStock(b4, () => 0.999999);
  assert.equal(allLast.length, 30);
  assert.ok(allLast.every((id) => id === 'b4_fish_owl'));

  // Across 200 seeded drums, composition varies organically (can contain 0 or >=2 secrets)
  const rng = makeSeededRng(19961128);
  const signatures = new Set<string>();
  let sawZeroSecretDrum = false;
  let sawMultiSecretDrum = false;
  let totalSecrets = 0;
  const trials = 200;

  for (let i = 0; i < trials; i += 1) {
    const drum = expandMachineStock(b4, rng);
    assert.equal(drum.length, 30);
    const counts = new Map<string, number>();
    let sCount = 0;
    for (const id of drum) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
      if (id === 'b4_fish_owl') sCount += 1;
    }
    if (sCount === 0) sawZeroSecretDrum = true;
    if (sCount >= 2) sawMultiSecretDrum = true;
    totalSecrets += sCount;
    if (i < 30) {
      const sig = b4.items.map((it) => counts.get(it.id) ?? 0).join(',');
      signatures.add(sig);
    }
  }

  assert.ok(signatures.size >= 25, `expected varied random compositions, got ${signatures.size}`);
  assert.equal(sawZeroSecretDrum, true, 'pure random must allow drums with 0 secrets (no pity)');
  assert.equal(sawMultiSecretDrum, true, 'pure random must allow drums with 2+ secrets (no cap)');
  const secretRate = totalSecrets / (trials * 30);
  assert.ok(secretRate >= 0.02 && secretRate <= 0.09, `secret rate out of range: ${secretRate}`);
});

test('B5 World Horses machine uses 9 famous breeds + 1 SECRET Akhal-Teke at ¥300 with pure-random no-pity distribution', () => {
  const b5 = getMachineById('b5-world-horses');
  assert.ok(b5, 'expected B5 World Horses machine');
  assert.equal(b5.code, 'B5');
  assert.deepEqual(b5.wallSlot, { row: 1, col: 4 });
  assert.equal(b5.year, 1997);
  assert.equal(b5.priceYen, 300);
  assert.equal(b5.stockMode, 'random');
  assert.equal(b5.drumCapacity, 30);
  assert.equal(getMachineDrumTotal(b5), 30);
  assert.equal(b5.posterUrl, './assets/art/poster-b5-horses.png');
  assert.ok(fs.existsSync(path.resolve('public', b5.posterUrl.slice(2))), 'poster-b5-horses.png must exist');
  assert.equal(b5.items.length, 10);
  assert.equal(getMachineTotalWeight(b5), 100);

  const secrets = b5.items.filter((i) => i.rarity === 'SECRET');
  assert.equal(secrets.length, 1);
  assert.equal(secrets[0].id, 'b5_akhal_teke');
  assert.equal(secrets[0].dropWeight, 5);

  for (const item of b5.items) {
    assert.equal(item.stockCount, 0);
    assert.ok((item.dropWeight ?? 0) > 0);
    assert.ok(item.name.zhTW.length > 0);
    assert.ok(item.name.ja.length > 0);
    assert.ok(item.flavor.zhTW.length > 0);
    assert.ok(item.flavor.ja.length > 0);
    assert.ok(item.visual.spriteUrl?.startsWith('./assets/items/b5-'), `expected relative b5 spriteUrl for ${item.id}`);
    assert.ok(fs.existsSync(path.resolve('public', item.visual.spriteUrl!.slice(2))), `missing ${item.visual.spriteUrl}`);
  }

  // Extreme RNG proves ZERO pity and ZERO forced averaging/caps
  const allFirst = expandMachineStock(b5, () => 0.0);
  assert.equal(allFirst.length, 30);
  assert.ok(allFirst.every((id) => id === 'b5_thoroughbred_bay'));

  const allLast = expandMachineStock(b5, () => 0.999999);
  assert.equal(allLast.length, 30);
  assert.ok(allLast.every((id) => id === 'b5_akhal_teke'));

  // Across 200 seeded drums, composition varies organically (can contain 0 or >=2 secrets)
  const rng = makeSeededRng(19971019);
  const signatures = new Set<string>();
  let sawZeroSecretDrum = false;
  let sawMultiSecretDrum = false;
  let totalSecrets = 0;
  const trials = 200;

  for (let i = 0; i < trials; i += 1) {
    const drum = expandMachineStock(b5, rng);
    assert.equal(drum.length, 30);
    const counts = new Map<string, number>();
    let sCount = 0;
    for (const id of drum) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
      if (id === 'b5_akhal_teke') sCount += 1;
    }
    if (sCount === 0) sawZeroSecretDrum = true;
    if (sCount >= 2) sawMultiSecretDrum = true;
    totalSecrets += sCount;
    if (i < 30) {
      const sig = b5.items.map((it) => counts.get(it.id) ?? 0).join(',');
      signatures.add(sig);
    }
  }

  assert.ok(signatures.size >= 25, `expected varied random compositions, got ${signatures.size}`);
  assert.equal(sawZeroSecretDrum, true, 'pure random must allow drums with 0 secrets (no pity)');
  assert.equal(sawMultiSecretDrum, true, 'pure random must allow drums with 2+ secrets (no cap)');
  const secretRate = totalSecrets / (trials * 30);
  assert.ok(secretRate >= 0.02 && secretRate <= 0.09, `secret rate out of range: ${secretRate}`);
});

test('existing machines C4 and C5 keep 7 items and 24 fixed capsules each', () => {
  const c4 = getMachineById('m05-skeleton-tech');
  const c5 = getMachineById('m06-namba-kissaten');
  assert.ok(c4, 'expected C4 machine');
  assert.ok(c5, 'expected C5 machine');
  assert.equal(c4.code, 'C4');
  assert.deepEqual(c4.wallSlot, { row: 2, col: 3 });
  assert.equal(c5.code, 'C5');
  assert.deepEqual(c5.wallSlot, { row: 2, col: 4 });

  for (const m of [c4, c5]) {
    assert.equal(m.items.length, 7);
    assert.equal(getMachineDrumTotal(m), 24);
    assert.equal(m.items.filter((i) => i.rarity === 'SECRET').length, 1);
    const expanded = expandMachineStock(m, () => 0.42);
    assert.equal(expanded.length, 24);
    for (const item of m.items) {
      assert.ok(item.name.zhTW.length > 0);
      assert.ok(item.name.ja.length > 0);
      assert.ok(item.flavor.zhTW.length > 0);
      assert.ok(item.flavor.ja.length > 0);
      const count = expanded.filter((id) => id === item.id).length;
      assert.equal(count, item.stockCount);
    }
  }
});

test('B6 UmiusiGT machine uses 8 allies (N) + 2 villains (SECRET) with pure-random no-pity distribution', () => {
  const b6 = getMachineById('umiusi-gt');
  assert.ok(b6, 'expected B6 UmiusiGT machine');
  assert.equal(b6.code, 'B6');
  assert.deepEqual(b6.wallSlot, { row: 1, col: 5 });
  assert.equal(b6.stockMode, 'random');
  assert.equal(b6.drumCapacity, 30);
  assert.equal(getMachineDrumTotal(b6), 30);
  assert.equal(b6.items.length, 10);

  const normals = b6.items.filter((it) => it.rarity === 'N');
  const secrets = b6.items.filter((it) => it.rarity === 'SECRET');
  assert.equal(normals.length, 8);
  assert.equal(secrets.length, 2);
  assert.deepEqual(
    secrets.map((it) => it.id),
    ['umiusi_emperor', 'umiusi_chairman'],
  );
  assert.equal(getMachineTotalWeight(b6), 100);

  // Extreme RNG proves ZERO pity and ZERO forced averaging/caps
  const allFirst = expandMachineStock(b6, () => 0.0);
  assert.equal(allFirst.length, 30);
  assert.ok(allFirst.every((id) => id === 'umiusi_captain'));

  const allLast = expandMachineStock(b6, () => 0.99);
  assert.equal(allLast.length, 30);
  assert.ok(allLast.every((id) => id === 'umiusi_chairman'));

  // Across many seeded drums, composition varies organically (can contain 0 or >=2 secrets)
  const rng = makeSeededRng(19920518);
  const secretIds = new Set(secrets.map((s) => s.id));
  const signatures = new Set<string>();
  let sawZeroSecretDrum = false;
  let sawMultiSecretDrum = false;
  let totalNormals = 0;
  let totalSecrets = 0;
  const trials = 200;

  for (let i = 0; i < trials; i += 1) {
    const drum = expandMachineStock(b6, rng);
    assert.equal(drum.length, 30);
    const counts = new Map<string, number>();
    let sCount = 0;
    for (const id of drum) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
      if (secretIds.has(id)) sCount += 1;
    }
    if (sCount === 0) sawZeroSecretDrum = true;
    if (sCount >= 2) sawMultiSecretDrum = true;
    totalSecrets += sCount;
    totalNormals += drum.length - sCount;
    if (i < 30) {
      const sig = b6.items.map((it) => counts.get(it.id) ?? 0).join(',');
      signatures.add(sig);
    }
  }

  assert.ok(signatures.size >= 25, `expected varied random compositions, got ${signatures.size}`);
  assert.equal(sawZeroSecretDrum, true, 'pure random must allow drums with 0 secrets (no pity)');
  assert.equal(sawMultiSecretDrum, true, 'pure random must allow drums with 2+ secrets (no cap)');

  const totalCapsules = totalNormals + totalSecrets;
  const normalRate = totalNormals / totalCapsules;
  const secretRate = totalSecrets / totalCapsules;
  assert.ok(normalRate >= 0.93 && normalRate <= 0.99, `normal rate out of range: ${normalRate}`);
  assert.ok(secretRate >= 0.01 && secretRate <= 0.07, `secret rate out of range: ${secretRate}`);
});

test('B7 Tropical Fish includes all 3,072 MC variants with verified rarities, O(1) lookup, and pure-random draws', () => {
  const b7 = getMachineById('b7-tropical-fish');
  assert.ok(b7, 'expected B7 Tropical Fish machine');
  assert.equal(b7.code, 'B7');
  assert.deepEqual(b7.wallSlot, { row: 1, col: 6 });
  assert.equal(b7.year, 1992);
  assert.equal(b7.priceYen, 100);
  assert.equal(b7.stockMode, 'random');
  assert.equal(b7.drumCapacity, 30);
  assert.equal(getMachineDrumTotal(b7), 30);
  assert.equal(b7.posterUrl, './assets/art/poster-b7-fish.png');
  assert.ok(fs.existsSync(path.resolve('public', b7.posterUrl.slice(2))), 'poster-b7-fish.png must exist');
  assert.equal(b7.items.length, 3072);

  const counts = { N: 0, R: 0, SR: 0, SECRET: 0 };
  const spriteIds = new Set<string>();
  const itemMap = getMachineItemMap(b7);
  assert.equal(itemMap.size, 3072);

  for (const item of b7.items) {
    counts[item.rarity] += 1;
    assert.equal(item.sellPriceYen, 0, `expected zero buyback for ${item.id}`);
    assert.ok(item.name.zhTW.length > 0);
    assert.ok(item.name.ja.length > 0);
    assert.ok(item.flavor.zhTW.length > 0);
    assert.ok(item.flavor.ja.length > 0);
    const parsed = parseTropicalFishSpriteId(item.visual.spriteId);
    assert.ok(parsed, `invalid tropical fish spriteId: ${item.visual.spriteId}`);
    assert.equal(spriteIds.has(item.visual.spriteId), false, `duplicate spriteId ${item.visual.spriteId}`);
    spriteIds.add(item.visual.spriteId);
  }

  assert.deepEqual(counts, { N: 22, R: 2500, SR: 178, SECRET: 372 });
  assert.equal(spriteIds.size, 3072);

  // Spot-check O(1) lookups & key MC jokes
  const clown = getItemById(b7, 'b7_fish_kob_1_0');
  assert.ok(clown);
  assert.equal(clown.rarity, 'N');
  assert.equal(findItemAcrossMachines(clown.id)?.machine.id, b7.id);

  const blackTang = getItemById(b7, 'b7_fish_flopper_7_7');
  assert.ok(blackTang);
  assert.equal(blackTang.rarity, 'N');

  const pureBlack = getItemById(b7, 'b7_fish_kob_15_15');
  assert.ok(pureBlack);
  assert.equal(pureBlack.rarity, 'SECRET');

  // Extreme RNG proves pure weighted random with zero pity
  const allFirst = expandMachineStock(b7, () => 0.0);
  assert.equal(allFirst.length, 30);
  assert.ok(allFirst.every((id) => id === b7.items[0].id));

  const allLast = expandMachineStock(b7, () => 0.999999);
  assert.equal(allLast.length, 30);
  assert.ok(allLast.every((id) => id === b7.items[b7.items.length - 1].id));

  const rng = makeSeededRng(19920707);
  let nHits = 0;
  let rHits = 0;
  let srHits = 0;
  let secretHits = 0;
  const signatures = new Set<string>();
  const trials = 120;
  for (let i = 0; i < trials; i += 1) {
    const drum = expandMachineStock(b7, rng);
    assert.equal(drum.length, 30);
    if (i < 20) signatures.add(drum.slice(0, 6).join(','));
    for (const id of drum) {
      const it = itemMap.get(id)!;
      if (it.rarity === 'N') nHits += 1;
      else if (it.rarity === 'R') rHits += 1;
      else if (it.rarity === 'SR') srHits += 1;
      else secretHits += 1;
    }
  }
  assert.ok(signatures.size >= 18, `expected varied drums, got ${signatures.size}`);
  const total = trials * 30;
  assert.ok(nHits / total >= 0.54 && nHits / total <= 0.66, `N rate out of range: ${nHits / total}`);
  assert.ok(rHits / total >= 0.29 && rHits / total <= 0.41, `R rate out of range: ${rHits / total}`);
  assert.ok(srHits > 0, 'expected SR same-color hits across 3,600 draws');
  assert.ok(secretHits > 0, 'expected SECRET black-fish hits across 3,600 draws');
});

test('C6 Copper Blocks includes 150 MC parody variants, zero buyback, subtle wax glint diffs, and pure-random draws', () => {
  const b8 = getMachineById('b8-copper-blocks');
  assert.ok(b8, 'expected C6 Copper Blocks machine');
  assert.equal(b8.code, 'C6');
  assert.deepEqual(b8.wallSlot, { row: 2, col: 5 });
  assert.equal(b8.year, 1992);
  assert.equal(b8.priceYen, 100);
  assert.equal(b8.stockMode, 'random');
  assert.equal(b8.drumCapacity, 30);
  assert.equal(getMachineDrumTotal(b8), 30);
  assert.equal(getMachineTotalWeight(b8), 10000);
  assert.equal(b8.posterUrl, './assets/art/poster-b8-copper.png');
  assert.ok(fs.existsSync(path.resolve('public', b8.posterUrl.slice(2))), 'poster-b8-copper.png must exist');
  assert.equal(b8.items.length, 150);

  const counts = { N: 0, R: 0, SR: 0, SECRET: 0 };
  const spriteIds = new Set<string>();
  const itemMap = getMachineItemMap(b8);
  assert.equal(itemMap.size, 150);

  const renderPixels = (spriteId: string): Map<string, string> => {
    const pixels = new Map<string, string>();
    const mockCtx = {
      fillStyle: '',
      fillRect(x: number, y: number, w: number, h: number) {
        for (let dy = 0; dy < h; dy += 1) {
          for (let dx = 0; dx < w; dx += 1) {
            pixels.set(`${x + dx},${y + dy}`, this.fillStyle);
          }
        }
      },
    } as unknown as CanvasRenderingContext2D;
    const drew = drawCopperBlockSprite(mockCtx, spriteId);
    assert.equal(drew, true, `expected drawCopperBlockSprite to render ${spriteId}`);
    return pixels;
  };

  for (const item of b8.items) {
    counts[item.rarity] += 1;
    assert.equal(item.stockCount, 0);
    assert.equal(item.sellPriceYen, 0, `expected zero buyback for ${item.id}`);
    assert.ok(item.name.zhTW.length > 0);
    assert.ok(item.name.ja.length > 0);
    assert.ok(item.flavor.zhTW.length > 0);
    assert.ok(item.flavor.ja.length > 0);
    const parsed = parseCopperBlockSpriteId(item.visual.spriteId);
    assert.ok(parsed, `invalid copper spriteId: ${item.visual.spriteId}`);
    assert.equal(spriteIds.has(item.visual.spriteId), false, `duplicate spriteId ${item.visual.spriteId}`);
    spriteIds.add(item.visual.spriteId);
    const rendered = renderPixels(item.visual.spriteId);
    assert.ok(rendered.size >= 20, `expected non-empty pixel sprite for ${item.id}, got ${rendered.size}`);
  }

  assert.deepEqual(counts, { N: 16, R: 64, SR: 64, SECRET: 6 });
  assert.equal(spriteIds.size, 150);

  // Every (shape, oxStage) waxed SR sprite keeps the unwaxed R base and adds only a subtle 1..6 px wax glint
  for (const shape of COPPER_OXIDIZABLE_SHAPES) {
    for (const stage of COPPER_OX_STAGES) {
      const unwaxed = renderPixels(`mc_copper:${shape.id}:${stage.index}:0:none`);
      const waxed = renderPixels(`mc_copper:${shape.id}:${stage.index}:1:none`);
      const diffKeys = new Set<string>();
      for (const [k, v] of unwaxed) {
        if (waxed.get(k) !== v) diffKeys.add(k);
      }
      for (const [k, v] of waxed) {
        if (unwaxed.get(k) !== v) diffKeys.add(k);
      }
      assert.ok(
        diffKeys.size >= 1 && diffKeys.size <= 6,
        `expected subtle wax diff (1..6 px) for ${shape.id}:${stage.index}, got ${diffKeys.size}`,
      );
    }
  }

  // Spot-check iconic items & O(1) lookups
  const axe = getItemById(b8, 'b8_copper_axe');
  assert.ok(axe);
  assert.equal(axe.rarity, 'N');
  assert.equal(findItemAcrossMachines(axe.id)?.machine.id, b8.id);

  const wlwccs = getItemById(b8, 'b8_secret_wlwccs');
  assert.ok(wlwccs);
  assert.equal(wlwccs.rarity, 'SECRET');

  const polished = getItemById(b8, 'b8_secret_polished_waxed_slab');
  assert.ok(polished);
  assert.equal(polished.rarity, 'SECRET');

  const ultimate = getItemById(b8, 'b8_secret_ultimate_buff');
  assert.ok(ultimate);
  assert.equal(ultimate.rarity, 'SECRET');

  const exposedWaxedStairs = getItemById(b8, 'b8_sr_cut_stairs_exposed_waxed');
  assert.ok(exposedWaxedStairs);
  assert.equal(exposedWaxedStairs.name.zhTW, '塗蠟的斑駁切製銅階梯');
  assert.equal(exposedWaxedStairs.name.ja, '錆止めされた風化した切り込み入りの銅の階段');

  // Extreme RNG proves pure weighted random with zero pity
  const allFirst = expandMachineStock(b8, () => 0.0);
  assert.equal(allFirst.length, 30);
  assert.ok(allFirst.every((id) => id === b8.items[0].id));

  const allLast = expandMachineStock(b8, () => 0.999999);
  assert.equal(allLast.length, 30);
  assert.ok(allLast.every((id) => id === b8.items[b8.items.length - 1].id));

  const rng = makeSeededRng(19920808);
  let nHits = 0;
  let rHits = 0;
  let srHits = 0;
  let secretHits = 0;
  const signatures = new Set<string>();
  const trials = 150;
  for (let i = 0; i < trials; i += 1) {
    const drum = expandMachineStock(b8, rng);
    assert.equal(drum.length, 30);
    if (i < 20) signatures.add(drum.slice(0, 6).join(','));
    for (const id of drum) {
      const it = itemMap.get(id)!;
      if (it.rarity === 'N') nHits += 1;
      else if (it.rarity === 'R') rHits += 1;
      else if (it.rarity === 'SR') srHits += 1;
      else secretHits += 1;
    }
  }
  assert.ok(signatures.size >= 18, `expected varied drums, got ${signatures.size}`);
  const total = trials * 30;
  assert.ok(nHits / total >= 0.46 && nHits / total <= 0.58, `N rate out of range: ${nHits / total}`);
  assert.ok(rHits / total >= 0.27 && rHits / total <= 0.39, `R rate out of range: ${rHits / total}`);
  assert.ok(srHits / total >= 0.09 && srHits / total <= 0.17, `SR rate out of range: ${srHits / total}`);
  assert.ok(secretHits > 0, 'expected SECRET copper hits across 4,500 draws');
});

test('validateMachineDefinitions catches duplicate ids, wallSlot mismatch, bad random config, bad years, missing ja/zhTW, and invalid stock', () => {
  const bad: MachineDefinition[] = [
    {
      id: 'dup-id',
      code: '#99',
      wallSlot: { row: 0, col: 0 },
      year: 2005,
      priceYen: 200,
      chassis: 'station_99',
      theme: {
        body: '#fff',
        bodyShade: '#ccc',
        bodyHi: '#fff',
        accent: '#000',
        dpBgTop: '#000',
        dpBgBottom: '#111',
        dpBorder: '#fff',
      },
      title: { zhTW: '測試', ja: '' },
      subtitle: { zhTW: '副標', ja: 'サブ' },
      makerStamp: { zhTW: '廠牌', ja: 'メーカー' },
      items: [
        {
          id: 'item-1',
          no: '01',
          rarity: 'N',
          name: { zhTW: '玩具', ja: 'おもちゃ' },
          flavor: { zhTW: '說明', ja: '説明' },
          stockCount: 2,
          sellPriceYen: 100,
          shell: { topColor: '#fff', bottomColor: '#000' },
          visual: { spriteId: 'item-1', accentColor: '#fff' },
        },
      ],
    },
    {
      id: 'dup-id',
      code: '#99',
      wallSlot: { row: 0, col: 0 },
      stockMode: 'random',
      drumCapacity: 3,
      year: 1995,
      priceYen: 100,
      chassis: 'showa_metal',
      theme: {
        body: '#fff',
        bodyShade: '#ccc',
        bodyHi: '#fff',
        accent: '#000',
        dpBgTop: '#000',
        dpBgBottom: '#111',
        dpBorder: '#fff',
      },
      title: { zhTW: '測試2', ja: 'テスト2' },
      subtitle: { zhTW: '副標', ja: 'サブ' },
      makerStamp: { zhTW: '廠牌', ja: 'メーカー' },
      items: [
        {
          id: 'item-1',
          no: '01',
          rarity: 'N',
          name: { zhTW: '玩具', ja: 'おもちゃ' },
          flavor: { zhTW: '說明', ja: '説明' },
          stockCount: 0,
          dropWeight: 0,
          sellPriceYen: -100,
          shell: { topColor: '#fff', bottomColor: '#000' },
          visual: { spriteId: 'item-1', accentColor: '#fff' },
        },
      ],
    },
  ];

  const errors = validateMachineDefinitions(bad);
  assert.ok(errors.some((e) => e.includes('duplicate machine id')));
  assert.ok(errors.some((e) => e.includes('duplicate machine code')));
  assert.ok(errors.some((e) => e.includes('duplicate wallSlot')));
  assert.ok(errors.some((e) => e.includes('does not match wallSlot')));
  assert.ok(errors.some((e) => e.includes('drumCapacity')));
  assert.ok(errors.some((e) => e.includes('dropWeight')));
  assert.ok(errors.some((e) => e.includes('duplicate item id')));
  assert.ok(errors.some((e) => e.includes('year 2005')));
  assert.ok(errors.some((e) => e.includes('title requires both zhTW and ja')));
  assert.ok(errors.some((e) => e.includes('total stock 2')));
  assert.ok(errors.some((e) => e.includes('sellPriceYen')));
});

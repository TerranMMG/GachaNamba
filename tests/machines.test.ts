import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { MACHINES, getMachineById } from '../src/content/machines/index.ts';
import {
  ALL_WALL_SLOTS,
  expandMachineStock,
  getMachineDrumTotal,
  getMachineTotalWeight,
  parseWallSlotCode,
  validateMachineDefinitions,
} from '../src/content/machines/schema.ts';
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
    ['B3', 'B4', 'B5', 'B6'],
  );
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

test('existing machines B4 and B5 keep 7 items and 24 fixed capsules each', () => {
  const b4 = getMachineById('m05-skeleton-tech');
  const b5 = getMachineById('m06-namba-kissaten');
  assert.ok(b4, 'expected B4 machine');
  assert.ok(b5, 'expected B5 machine');
  assert.equal(b4.code, 'B4');
  assert.deepEqual(b4.wallSlot, { row: 1, col: 3 });
  assert.equal(b5.code, 'B5');
  assert.deepEqual(b5.wallSlot, { row: 1, col: 4 });

  for (const m of [b4, b5]) {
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
          sellPriceYen: 0,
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

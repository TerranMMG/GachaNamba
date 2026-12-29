import assert from 'node:assert/strict';
import test from 'node:test';
import { MACHINES, getMachineById } from '../src/content/machines/index.ts';
import {
  expandMachineStock,
  getMachineDrumTotal,
  validateMachineDefinitions,
} from '../src/content/machines/schema.ts';
import type { MachineDefinition } from '../src/content/machines/schema.ts';

test('registered MACHINES pass full schema validation', () => {
  const errors = validateMachineDefinitions(MACHINES);
  assert.deepEqual(errors, []);
});

test('initial test lineup contains #05 and #06 with 7 items and 24 capsules each', () => {
  const m05 = getMachineById('m05-skeleton-tech');
  const m06 = getMachineById('m06-namba-kissaten');
  assert.ok(m05, 'expected #05 machine');
  assert.ok(m06, 'expected #06 machine');

  for (const m of [m05, m06]) {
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

test('validateMachineDefinitions catches duplicate ids, bad years, missing ja/zhTW, and invalid stock', () => {
  const bad: MachineDefinition[] = [
    {
      id: 'dup-id',
      code: '#99',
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
          stockCount: 6,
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
  assert.ok(errors.some((e) => e.includes('duplicate item id')));
  assert.ok(errors.some((e) => e.includes('year 2005')));
  assert.ok(errors.some((e) => e.includes('title requires both zhTW and ja')));
  assert.ok(errors.some((e) => e.includes('total stock 2')));
  assert.ok(errors.some((e) => e.includes('sellPriceYen')));
});

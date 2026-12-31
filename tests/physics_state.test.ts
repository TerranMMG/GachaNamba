import assert from 'node:assert/strict';
import test from 'node:test';
import { WEATHER_LIST } from '../src/content/eras.ts';
import { MACHINES, getMachineById } from '../src/content/machines/index.ts';
import { getMachineDrumTotal } from '../src/content/machines/schema.ts';
import {
  createDrumSimulation,
  dispenseBottomCapsule,
  startWaterfallRefill,
  stepDrumSimulation,
} from '../src/engine/capsulePhysics.ts';
import {
  completeCapsulePull,
  createInitialState,
  deserializeState,
  dispenseCapsuleFromDrum,
  exchangeBillForCoins,
  getMachineProgress,
  insertOneCoin,
  openPendingCapsule,
  refillMachineDrum,
  refundCoins,
  sellDuplicateItem,
  serializeState,
  topUpBills,
} from '../src/game/state.ts';

test('capsule physics spawns exact stock, keeps capsules in dome bounds, dispenses to 0, and refills', () => {
  const m = getMachineById('m05-skeleton-tech')!;
  const initialIds = m.items.flatMap((it) => Array<string>(it.stockCount).fill(it.id));
  const sim = createDrumSimulation(m, initialIds);
  assert.equal(sim.capsules.length, 24);

  for (let i = 0; i < 40; i += 1) {
    stepDrumSimulation(sim, 1 / 60, { paddleAngleRad: i * 0.12, paddleSpeed: 2.0 });
  }
  for (const c of sim.capsules) {
    assert.ok(c.x >= -1 && c.x <= 1, `x out of bounds: ${c.x}`);
    assert.ok(c.y >= -1.1 && c.y <= 1.05, `y out of bounds: ${c.y}`);
  }

  let pulled = 0;
  while (sim.capsules.length > 0) {
    const cap = dispenseBottomCapsule(sim);
    assert.ok(cap);
    pulled += 1;
  }
  assert.equal(pulled, 24);
  assert.equal(dispenseBottomCapsule(sim), null);

  const freshIds = startWaterfallRefill(sim, m, () => 0.5);
  assert.equal(freshIds.length, getMachineDrumTotal(m));
  for (let i = 0; i < 120; i += 1) {
    stepDrumSimulation(sim, 1 / 60);
  }
  assert.equal(sim.capsules.length, 24);
  assert.equal(sim.pendingRefillIds.length, 0);
});

test('economy, pull outcome, cashback, refill, and save roundtrip work cleanly', () => {
  let state = createInitialState('zh-TW', MACHINES, () => 0.5);
  assert.equal(state.bills1000, 2);
  assert.equal(state.coins100, 5);

  const afterExchange = exchangeBillForCoins(state);
  assert.ok(afterExchange);
  assert.equal(afterExchange.bills1000, 1);
  assert.equal(afterExchange.coins100, 15);
  state = afterExchange;

  state = topUpBills(state);
  assert.equal(state.bills1000, 2);

  state = topUpBills(state, 2);
  assert.equal(state.bills1000, 4);

  const afterCoin = insertOneCoin(state);
  assert.ok(afterCoin);
  assert.equal(afterCoin.coins100, 14);
  state = afterCoin;

  // Free play never consumes coins
  const fpState = insertOneCoin({ ...state, freePlay: true, coins100: 0 });
  assert.ok(fpState);
  assert.equal(fpState.coins100, 0);

  // Pull first NEW item
  const m0 = getMachineById('m05-skeleton-tech')!;
  const m1 = getMachineById('m06-namba-kissaten')!;
  const targetItem = m0.items[0];
  const p1 = completeCapsulePull(state, m0.id, targetItem.id, MACHINES);
  assert.equal(p1.isNew, true);
  assert.equal(p1.ownedBefore, 0);
  assert.equal(p1.ownedAfter, 1);
  assert.equal(p1.state.shelfSlots[0], targetItem.id);
  state = p1.state;

  // Pull duplicate
  const p2 = completeCapsulePull(state, m0.id, targetItem.id, MACHINES);
  assert.equal(p2.isNew, false);
  assert.equal(p2.ownedBefore, 1);
  assert.equal(p2.ownedAfter, 2);
  state = p2.state;

  // Instant duplicate cashback yields coins while preserving booklet unlock
  const coinsBeforeSell = state.coins100;
  const sold = sellDuplicateItem(state, targetItem.id, targetItem.sellPriceYen);
  assert.ok(sold);
  assert.equal(sold.coins100, coinsBeforeSell + Math.round(targetItem.sellPriceYen / 100));
  assert.equal(sold.everObtained[targetItem.id], true);
  state = sold;

  // Complete series check
  for (const it of m0.items) {
    state = completeCapsulePull(state, m0.id, it.id, MACHINES).state;
  }
  const prog = getMachineProgress(state, m0);
  assert.equal(prog.complete, true);
  assert.equal(prog.collected, m0.items.length);

  // Refill restores exact drum count
  state = refillMachineDrum(state, m0, undefined, () => 0.5);
  assert.equal(state.drums[m0.id].length, 24);

  // Serialize / deserialize roundtrip + graceful forward compatibility when removing a machine from save
  const raw = serializeState(state);
  const parsed = deserializeState(raw, 'ja', MACHINES);
  assert.ok(parsed);
  assert.equal(parsed.totalPulls, state.totalPulls);
  assert.equal(parsed.everObtained[targetItem.id], true);

  const partialRaw = JSON.parse(raw);
  delete partialRaw.drums[m1.id];
  const migrated = deserializeState(JSON.stringify(partialRaw), 'zh-TW', MACHINES);
  assert.ok(migrated);
  assert.equal(migrated.drums[m1.id].length, 24);
});

test('settled capsules stay completely motionless with zero idle spin', () => {
  const m = getMachineById('m05-skeleton-tech')!;
  const initialIds = m.items.flatMap((it) => Array<string>(it.stockCount).fill(it.id));
  const sim = createDrumSimulation(m, initialIds);
  const snapshot = sim.capsules.map((c) => ({ x: c.x, y: c.y, angle: c.angle }));

  for (let i = 0; i < 120; i += 1) {
    stepDrumSimulation(sim, 1 / 60);
  }

  for (let i = 0; i < sim.capsules.length; i += 1) {
    assert.equal(sim.capsules[i].angle, snapshot[i].angle, `capsule ${i} rotated while idle`);
    assert.equal(sim.capsules[i].x, snapshot[i].x, `capsule ${i} drifted in x while idle`);
    assert.equal(sim.capsules[i].y, snapshot[i].y, `capsule ${i} drifted in y while idle`);
  }
});

test('dispensing does NOT spoil booklet or inventory until pending capsule is explicitly opened', () => {
  const m = getMachineById('m05-skeleton-tech')!;
  const item = m.items[6]; // SECRET
  let state = createInitialState('zh-TW', MACHINES, () => 0.5);
  const stockBefore = state.drums[m.id].length;

  state = dispenseCapsuleFromDrum(state, m.id, item.id);
  assert.equal(state.drums[m.id].length, stockBefore - 1);
  assert.equal(state.pendingCapsules[m.id], item.id);
  assert.equal(state.everObtained[item.id], undefined);
  assert.equal(state.inventory[item.id], undefined);
  assert.equal(state.totalPulls, 0);
  assert.equal(state.shelfSlots[0], null);

  // Pending unopened capsule survives save/load roundtrip
  const reloaded = deserializeState(serializeState(state), 'ja', MACHINES);
  assert.ok(reloaded);
  assert.equal(reloaded.pendingCapsules[m.id], item.id);
  assert.equal(reloaded.everObtained[item.id], undefined);

  const opened = openPendingCapsule(reloaded, m.id, MACHINES);
  assert.ok(opened);
  assert.equal(opened.itemId, item.id);
  assert.equal(opened.outcome.isNew, true);
  assert.equal(opened.outcome.state.pendingCapsules[m.id], undefined);
  assert.equal(opened.outcome.state.everObtained[item.id], true);
  assert.equal(opened.outcome.state.inventory[item.id], 1);
  assert.equal(opened.outcome.state.totalPulls, 1);
  assert.equal(opened.outcome.state.shelfSlots[0], item.id);
});

test('refundCoins restores exact inserted coins in normal mode and never mints coins in freePlay', () => {
  const initial = createInitialState('zh-TW', MACHINES, () => 0.5);
  assert.equal(initial.coins100, 5);

  const after1 = insertOneCoin(initial)!;
  const after2 = insertOneCoin(after1)!;
  assert.equal(after2.coins100, 3);

  const refunded = refundCoins(after2, 2);
  assert.equal(refunded.coins100, 5);

  // Zero or negative count is a safe no-op
  assert.equal(refundCoins(refunded, 0).coins100, 5);
  assert.equal(refundCoins(refunded, -3).coins100, 5);

  // freePlay mode must NEVER mint coins on refund
  const fp = { ...initial, freePlay: true, coins100: 0 };
  const afterFpRefund = refundCoins(fp, 2);
  assert.equal(afterFpRefund.coins100, 0);
});

test('legacy era saves migrate cleanly to 1992 and all 6 time-of-day presets roundtrip', () => {
  const base = createInitialState('zh-TW', MACHINES, () => 0.5);

  for (const legacyEra of ['1985', '1998']) {
    const raw = JSON.parse(serializeState(base));
    raw.era = legacyEra;
    const migrated = deserializeState(JSON.stringify(raw), 'zh-TW', MACHINES);
    assert.ok(migrated);
    assert.equal(migrated.era, '1992');
    assert.equal(migrated.coins100, base.coins100);
  }

  assert.equal(WEATHER_LIST.length, 6);
  for (const w of WEATHER_LIST) {
    const saved = serializeState({ ...base, weather: w });
    const loaded = deserializeState(saved, 'ja', MACHINES);
    assert.ok(loaded);
    assert.equal(loaded.weather, w);
  }

  // Unknown legacy weather falls back cleanly to default preset
  const badWeatherRaw = JSON.parse(serializeState(base));
  badWeatherRaw.weather = 'typhoon';
  const safeLoaded = deserializeState(JSON.stringify(badWeatherRaw), 'zh-TW', MACHINES);
  assert.ok(safeLoaded);
  assert.equal(safeLoaded.weather, base.weather);
});

test('fresh saves default to crisp raw mode and all 3 CRT modes roundtrip cleanly', () => {
  const base = createInitialState('zh-TW', MACHINES, () => 0.5);
  assert.equal(base.crtMode, 'raw');

  for (const mode of ['raw', 'trinitron', 'astro'] as const) {
    const loaded = deserializeState(serializeState({ ...base, crtMode: mode }), 'ja', MACHINES);
    assert.ok(loaded);
    assert.equal(loaded.crtMode, mode);
  }
});

test('B6 UmiusiGT random-stock drum spawns 30 capsules, dispenses to 0, refills randomly, and migrates older saves', () => {
  const b6 = MACHINES.find((m) => m.id === 'umiusi-gt')!;
  assert.ok(b6, 'expected umiusi-gt machine');
  const initialState = createInitialState('zh-TW', MACHINES, () => 0.42);
  assert.equal(initialState.drums[b6.id].length, 30);

  const sim = createDrumSimulation(b6, initialState.drums[b6.id]);
  assert.equal(sim.capsules.length, 30);

  for (let i = 0; i < 40; i += 1) {
    stepDrumSimulation(sim, 1 / 60, { paddleAngleRad: i * 0.12, paddleSpeed: 2.0 });
  }
  for (const c of sim.capsules) {
    assert.ok(c.x >= -1 && c.x <= 1, `x out of bounds: ${c.x}`);
    assert.ok(c.y >= -1.1 && c.y <= 1.05, `y out of bounds: ${c.y}`);
  }

  let pulled = 0;
  while (sim.capsules.length > 0) {
    const cap = dispenseBottomCapsule(sim);
    assert.ok(cap);
    pulled += 1;
  }
  assert.equal(pulled, 30);
  assert.equal(dispenseBottomCapsule(sim), null);

  const freshIds = startWaterfallRefill(sim, b6, () => 0.99);
  assert.equal(freshIds.length, 30);
  assert.ok(freshIds.every((id) => id === 'umiusi_chairman'));
  for (let i = 0; i < 160; i += 1) {
    stepDrumSimulation(sim, 1 / 60);
  }
  assert.equal(sim.capsules.length, 30);
  assert.equal(sim.pendingRefillIds.length, 0);

  // Older save missing drums['umiusi-gt'] migrates gracefully with a 30-capsule random drum
  const legacyRaw = JSON.parse(serializeState(initialState));
  delete legacyRaw.drums[b6.id];
  const migrated = deserializeState(JSON.stringify(legacyRaw), 'zh-TW', MACHINES);
  assert.ok(migrated);
  assert.equal(migrated.drums[b6.id].length, 30);
});

test('B3 World Seals fixed-stock drum spawns 30 guaranteed capsules, dispenses to 0, refills with 1 secret orca, and migrates older saves', () => {
  const b3 = getMachineById('b3-world-seals')!;
  assert.ok(b3, 'expected b3-world-seals machine');
  const initialState = createInitialState('zh-TW', MACHINES, () => 0.42);
  assert.equal(initialState.drums[b3.id].length, 30);
  assert.equal(initialState.drums[b3.id].filter((id) => id === 'b3_orca').length, 1);

  const sim = createDrumSimulation(b3, initialState.drums[b3.id]);
  assert.equal(sim.capsules.length, 30);

  for (let i = 0; i < 40; i += 1) {
    stepDrumSimulation(sim, 1 / 60, { paddleAngleRad: i * 0.12, paddleSpeed: 2.0 });
  }
  for (const c of sim.capsules) {
    assert.ok(c.x >= -1 && c.x <= 1, `x out of bounds: ${c.x}`);
    assert.ok(c.y >= -1.1 && c.y <= 1.05, `y out of bounds: ${c.y}`);
  }

  let pulled = 0;
  let orcaCount = 0;
  while (sim.capsules.length > 0) {
    const cap = dispenseBottomCapsule(sim);
    assert.ok(cap);
    if (cap.itemId === 'b3_orca') orcaCount += 1;
    pulled += 1;
  }
  assert.equal(pulled, 30);
  assert.equal(orcaCount, 1);
  assert.equal(dispenseBottomCapsule(sim), null);

  const freshIds = startWaterfallRefill(sim, b3, () => 0.77);
  assert.equal(freshIds.length, 30);
  assert.equal(freshIds.filter((id) => id === 'b3_orca').length, 1);
  for (let i = 0; i < 160; i += 1) {
    stepDrumSimulation(sim, 1 / 60);
  }
  assert.equal(sim.capsules.length, 30);
  assert.equal(sim.pendingRefillIds.length, 0);

  // Older save missing drums['b3-world-seals'] migrates gracefully with a 30-capsule guaranteed drum
  const legacyRaw = JSON.parse(serializeState(initialState));
  delete legacyRaw.drums[b3.id];
  const migrated = deserializeState(JSON.stringify(legacyRaw), 'zh-TW', MACHINES);
  assert.ok(migrated);
  assert.equal(migrated.drums[b3.id].length, 30);
  assert.equal(migrated.drums[b3.id].filter((id) => id === 'b3_orca').length, 1);
});

test('B7 Tropical Fish random-stock drum spawns 30 capsules, keeps save JSON small, and migrates older saves', () => {
  const b7 = getMachineById('b7-tropical-fish')!;
  assert.ok(b7, 'expected b7-tropical-fish machine');
  const initialState = createInitialState('zh-TW', MACHINES, () => 0.42);
  assert.equal(initialState.drums[b7.id].length, 30);

  // Unobtained 3,072 variants are never persisted into everObtained/inventory
  assert.equal(Object.keys(initialState.everObtained).length, 0);
  assert.equal(Object.keys(initialState.inventory).length, 0);
  const raw = serializeState(initialState);
  assert.ok(raw.length < 8192, `expected compact save JSON, got ${raw.length} bytes`);

  // Duplicate pull cannot be sold for cash when sellPriceYen === 0
  const fish = b7.items[0];
  assert.equal(fish.sellPriceYen, 0);
  let dupState = completeCapsulePull(initialState, b7.id, fish.id, MACHINES).state;
  dupState = completeCapsulePull(dupState, b7.id, fish.id, MACHINES).state;
  assert.equal(dupState.inventory[fish.id], 2);
  assert.equal(sellDuplicateItem(dupState, fish.id, fish.sellPriceYen), null);
  assert.equal(dupState.coins100, initialState.coins100);
  assert.equal(dupState.inventory[fish.id], 2);

  const sim = createDrumSimulation(b7, initialState.drums[b7.id]);
  assert.equal(sim.capsules.length, 30);

  for (let i = 0; i < 40; i += 1) {
    stepDrumSimulation(sim, 1 / 60, { paddleAngleRad: i * 0.12, paddleSpeed: 2.0 });
  }
  for (const c of sim.capsules) {
    assert.ok(c.x >= -1 && c.x <= 1, `x out of bounds: ${c.x}`);
    assert.ok(c.y >= -1.1 && c.y <= 1.05, `y out of bounds: ${c.y}`);
  }

  let pulled = 0;
  while (sim.capsules.length > 0) {
    const cap = dispenseBottomCapsule(sim);
    assert.ok(cap);
    pulled += 1;
  }
  assert.equal(pulled, 30);
  assert.equal(dispenseBottomCapsule(sim), null);

  const freshIds = startWaterfallRefill(sim, b7, () => 0.999999);
  assert.equal(freshIds.length, 30);
  for (let i = 0; i < 160; i += 1) {
    stepDrumSimulation(sim, 1 / 60);
  }
  assert.equal(sim.capsules.length, 30);
  assert.equal(sim.pendingRefillIds.length, 0);

  // Older save missing drums['b7-tropical-fish'] migrates gracefully with a 30-capsule random drum
  const legacyRaw = JSON.parse(raw);
  delete legacyRaw.drums[b7.id];
  const migrated = deserializeState(JSON.stringify(legacyRaw), 'zh-TW', MACHINES);
  assert.ok(migrated);
  assert.equal(migrated.drums[b7.id].length, 30);
});

test('A4 Modern Egg Fighters fixed-stock drum spawns 30 guaranteed capsules, dispenses to 0, refills with 1 secret J-20, and migrates older saves', () => {
  const a4 = getMachineById('a4-egg-fighters')!;
  assert.ok(a4, 'expected a4-egg-fighters machine');
  const initialState = createInitialState('zh-TW', MACHINES, () => 0.42);
  assert.equal(initialState.drums[a4.id].length, 30);
  assert.equal(initialState.drums[a4.id].filter((id) => id === 'a4_j20').length, 1);

  const sim = createDrumSimulation(a4, initialState.drums[a4.id]);
  assert.equal(sim.capsules.length, 30);

  for (let i = 0; i < 40; i += 1) {
    stepDrumSimulation(sim, 1 / 60, { paddleAngleRad: i * 0.12, paddleSpeed: 2.0 });
  }
  for (const c of sim.capsules) {
    assert.ok(c.x >= -1 && c.x <= 1, `x out of bounds: ${c.x}`);
    assert.ok(c.y >= -1.1 && c.y <= 1.05, `y out of bounds: ${c.y}`);
  }

  let pulled = 0;
  let j20Count = 0;
  while (sim.capsules.length > 0) {
    const cap = dispenseBottomCapsule(sim);
    assert.ok(cap);
    if (cap.itemId === 'a4_j20') j20Count += 1;
    pulled += 1;
  }
  assert.equal(pulled, 30);
  assert.equal(j20Count, 1);
  assert.equal(dispenseBottomCapsule(sim), null);

  const freshIds = startWaterfallRefill(sim, a4, () => 0.77);
  assert.equal(freshIds.length, 30);
  assert.equal(freshIds.filter((id) => id === 'a4_j20').length, 1);
  for (let i = 0; i < 160; i += 1) {
    stepDrumSimulation(sim, 1 / 60);
  }
  assert.equal(sim.capsules.length, 30);
  assert.equal(sim.pendingRefillIds.length, 0);

  // Older save missing drums['a4-egg-fighters'] migrates gracefully with a 30-capsule guaranteed drum
  const legacyRaw = JSON.parse(serializeState(initialState));
  delete legacyRaw.drums[a4.id];
  const migrated = deserializeState(JSON.stringify(legacyRaw), 'zh-TW', MACHINES);
  assert.ok(migrated);
  assert.equal(migrated.drums[a4.id].length, 30);
  assert.equal(migrated.drums[a4.id].filter((id) => id === 'a4_j20').length, 1);
});

test('B2 Heron Poses random-stock ¥300 drum spawns 30 capsules, handles 3 coins & ¥300 buyback, refills, and migrates older saves', () => {
  const b2 = getMachineById('b2-heron-poses')!;
  assert.ok(b2, 'expected b2-heron-poses machine');
  let state = createInitialState('zh-TW', MACHINES, () => 0.42);
  assert.equal(state.drums[b2.id].length, 30);

  // Inserting 3 × ¥100 coins matches ¥300 price
  for (let i = 0; i < 3; i += 1) {
    const next = insertOneCoin(state);
    assert.ok(next);
    state = next;
  }
  assert.equal(state.coins100, 2);

  // SR item buyback at ¥300 grants 3 coins
  const srItem = b2.items.find((it) => it.id === 'b2_cattle_egret')!;
  assert.equal(srItem.sellPriceYen, 300);
  state = completeCapsulePull(state, b2.id, srItem.id, MACHINES).state;
  const sold = sellDuplicateItem(state, srItem.id, srItem.sellPriceYen);
  assert.ok(sold);
  assert.equal(sold.coins100, 5);
  state = sold;

  const sim = createDrumSimulation(b2, state.drums[b2.id]);
  assert.equal(sim.capsules.length, 30);

  for (let i = 0; i < 40; i += 1) {
    stepDrumSimulation(sim, 1 / 60, { paddleAngleRad: i * 0.12, paddleSpeed: 2.0 });
  }
  for (const c of sim.capsules) {
    assert.ok(c.x >= -1 && c.x <= 1, `x out of bounds: ${c.x}`);
    assert.ok(c.y >= -1.1 && c.y <= 1.05, `y out of bounds: ${c.y}`);
  }

  let pulled = 0;
  while (sim.capsules.length > 0) {
    const cap = dispenseBottomCapsule(sim);
    assert.ok(cap);
    pulled += 1;
  }
  assert.equal(pulled, 30);
  assert.equal(dispenseBottomCapsule(sim), null);

  const freshIds = startWaterfallRefill(sim, b2, () => 0.999999);
  assert.equal(freshIds.length, 30);
  assert.ok(freshIds.every((id) => id === 'b2_black_heron'));
  for (let i = 0; i < 160; i += 1) {
    stepDrumSimulation(sim, 1 / 60);
  }
  assert.equal(sim.capsules.length, 30);
  assert.equal(sim.pendingRefillIds.length, 0);

  // Older save missing drums['b2-heron-poses'] migrates gracefully with a 30-capsule random drum
  const legacyRaw = JSON.parse(serializeState(state));
  delete legacyRaw.drums[b2.id];
  const migrated = deserializeState(JSON.stringify(legacyRaw), 'zh-TW', MACHINES);
  assert.ok(migrated);
  assert.equal(migrated.drums[b2.id].length, 30);
});

test('B4 World Owls random-stock ¥300 drum spawns 30 capsules, handles 3 coins & ¥300 buyback, refills, and migrates older saves', () => {
  const b4 = getMachineById('b4-world-owls')!;
  assert.ok(b4, 'expected b4-world-owls machine');
  let state = createInitialState('zh-TW', MACHINES, () => 0.42);
  assert.equal(state.drums[b4.id].length, 30);

  // Inserting 3 × ¥100 coins matches ¥300 price
  for (let i = 0; i < 3; i += 1) {
    const next = insertOneCoin(state);
    assert.ok(next);
    state = next;
  }
  assert.equal(state.coins100, 2);

  // SR item buyback at ¥300 grants 3 coins
  const srItem = b4.items.find((it) => it.id === 'b4_great_grey_owl')!;
  assert.equal(srItem.sellPriceYen, 300);
  state = completeCapsulePull(state, b4.id, srItem.id, MACHINES).state;
  const sold = sellDuplicateItem(state, srItem.id, srItem.sellPriceYen);
  assert.ok(sold);
  assert.equal(sold.coins100, 5);
  state = sold;

  const sim = createDrumSimulation(b4, state.drums[b4.id]);
  assert.equal(sim.capsules.length, 30);

  for (let i = 0; i < 40; i += 1) {
    stepDrumSimulation(sim, 1 / 60, { paddleAngleRad: i * 0.12, paddleSpeed: 2.0 });
  }
  for (const c of sim.capsules) {
    assert.ok(c.x >= -1 && c.x <= 1, `x out of bounds: ${c.x}`);
    assert.ok(c.y >= -1.1 && c.y <= 1.05, `y out of bounds: ${c.y}`);
  }

  let pulled = 0;
  while (sim.capsules.length > 0) {
    const cap = dispenseBottomCapsule(sim);
    assert.ok(cap);
    pulled += 1;
  }
  assert.equal(pulled, 30);
  assert.equal(dispenseBottomCapsule(sim), null);

  const freshIds = startWaterfallRefill(sim, b4, () => 0.999999);
  assert.equal(freshIds.length, 30);
  assert.ok(freshIds.every((id) => id === 'b4_fish_owl'));
  for (let i = 0; i < 160; i += 1) {
    stepDrumSimulation(sim, 1 / 60);
  }
  assert.equal(sim.capsules.length, 30);
  assert.equal(sim.pendingRefillIds.length, 0);

  // Older save missing drums['b4-world-owls'] migrates gracefully with a 30-capsule random drum
  const legacyRaw = JSON.parse(serializeState(state));
  delete legacyRaw.drums[b4.id];
  const migrated = deserializeState(JSON.stringify(legacyRaw), 'zh-TW', MACHINES);
  assert.ok(migrated);
  assert.equal(migrated.drums[b4.id].length, 30);
});

test('B5 World Horses random-stock ¥300 drum spawns 30 capsules, handles 3 coins & ¥300 buyback, refills, and migrates older saves', () => {
  const b5 = getMachineById('b5-world-horses')!;
  assert.ok(b5, 'expected b5-world-horses machine');
  let state = createInitialState('zh-TW', MACHINES, () => 0.42);
  assert.equal(state.drums[b5.id].length, 30);

  // Inserting 3 × ¥100 coins matches ¥300 price
  for (let i = 0; i < 3; i += 1) {
    const next = insertOneCoin(state);
    assert.ok(next);
    state = next;
  }
  assert.equal(state.coins100, 2);

  // SR item buyback at ¥300 grants 3 coins
  const srItem = b5.items.find((it) => it.id === 'b5_friesian')!;
  assert.equal(srItem.sellPriceYen, 300);
  state = completeCapsulePull(state, b5.id, srItem.id, MACHINES).state;
  const sold = sellDuplicateItem(state, srItem.id, srItem.sellPriceYen);
  assert.ok(sold);
  assert.equal(sold.coins100, 5);
  state = sold;

  const sim = createDrumSimulation(b5, state.drums[b5.id]);
  assert.equal(sim.capsules.length, 30);

  for (let i = 0; i < 40; i += 1) {
    stepDrumSimulation(sim, 1 / 60, { paddleAngleRad: i * 0.12, paddleSpeed: 2.0 });
  }
  for (const c of sim.capsules) {
    assert.ok(c.x >= -1 && c.x <= 1, `x out of bounds: ${c.x}`);
    assert.ok(c.y >= -1.1 && c.y <= 1.05, `y out of bounds: ${c.y}`);
  }

  let pulled = 0;
  while (sim.capsules.length > 0) {
    const cap = dispenseBottomCapsule(sim);
    assert.ok(cap);
    pulled += 1;
  }
  assert.equal(pulled, 30);
  assert.equal(dispenseBottomCapsule(sim), null);

  const freshIds = startWaterfallRefill(sim, b5, () => 0.999999);
  assert.equal(freshIds.length, 30);
  assert.ok(freshIds.every((id) => id === 'b5_akhal_teke'));
  for (let i = 0; i < 160; i += 1) {
    stepDrumSimulation(sim, 1 / 60);
  }
  assert.equal(sim.capsules.length, 30);
  assert.equal(sim.pendingRefillIds.length, 0);

  // Older save missing drums['b5-world-horses'] migrates gracefully with a 30-capsule random drum
  const legacyRaw = JSON.parse(serializeState(state));
  delete legacyRaw.drums[b5.id];
  const migrated = deserializeState(JSON.stringify(legacyRaw), 'zh-TW', MACHINES);
  assert.ok(migrated);
  assert.equal(migrated.drums[b5.id].length, 30);
});

test('C6 Copper Blocks random-stock ¥100 drum blocks duplicate buyback, runs physics, refills, and migrates older saves', () => {
  const b8 = getMachineById('b8-copper-blocks')!;
  assert.ok(b8, 'expected b8-copper-blocks machine');
  let state = createInitialState('zh-TW', MACHINES, () => 0.42);
  assert.equal(state.drums[b8.id].length, 30);

  // Compact save JSON (unobtained 150 variants never pollute everObtained/inventory)
  assert.equal(Object.keys(state.everObtained).length, 0);
  assert.equal(Object.keys(state.inventory).length, 0);
  const raw = serializeState(state);
  assert.ok(raw.length < 8192, `expected compact save JSON, got ${raw.length} bytes`);

  // Single ¥100 coin insertion matches ¥100 price
  const afterCoin = insertOneCoin(state);
  assert.ok(afterCoin);
  assert.equal(afterCoin.coins100, 4);
  state = afterCoin;

  // Duplicate pull cannot be sold for cash when sellPriceYen === 0
  const item = b8.items[0];
  assert.equal(item.sellPriceYen, 0);
  state = completeCapsulePull(state, b8.id, item.id, MACHINES).state;
  state = completeCapsulePull(state, b8.id, item.id, MACHINES).state;
  assert.equal(state.inventory[item.id], 2);
  const sold = sellDuplicateItem(state, item.id, item.sellPriceYen);
  assert.equal(sold, null);
  assert.equal(state.coins100, 4);
  assert.equal(state.inventory[item.id], 2);

  // Drum physics, dispense-to-0, and waterfall refill
  const sim = createDrumSimulation(b8, state.drums[b8.id]);
  assert.equal(sim.capsules.length, 30);

  for (let i = 0; i < 40; i += 1) {
    stepDrumSimulation(sim, 1 / 60, { paddleAngleRad: i * 0.12, paddleSpeed: 2.0 });
  }
  for (const c of sim.capsules) {
    assert.ok(c.x >= -1 && c.x <= 1, `x out of bounds: ${c.x}`);
    assert.ok(c.y >= -1.1 && c.y <= 1.05, `y out of bounds: ${c.y}`);
  }

  let pulled = 0;
  while (sim.capsules.length > 0) {
    const cap = dispenseBottomCapsule(sim);
    assert.ok(cap);
    pulled += 1;
  }
  assert.equal(pulled, 30);
  assert.equal(dispenseBottomCapsule(sim), null);

  const freshIds = startWaterfallRefill(sim, b8, () => 0.999999);
  assert.equal(freshIds.length, 30);
  assert.ok(freshIds.every((id) => id === 'b8_secret_ultimate_buff'));
  for (let i = 0; i < 160; i += 1) {
    stepDrumSimulation(sim, 1 / 60);
  }
  assert.equal(sim.capsules.length, 30);
  assert.equal(sim.pendingRefillIds.length, 0);

  // Older save missing drums['b8-copper-blocks'] migrates gracefully with a 30-capsule random drum
  const legacyRaw = JSON.parse(raw);
  delete legacyRaw.drums[b8.id];
  const migrated = deserializeState(JSON.stringify(legacyRaw), 'zh-TW', MACHINES);
  assert.ok(migrated);
  assert.equal(migrated.drums[b8.id].length, 30);
});

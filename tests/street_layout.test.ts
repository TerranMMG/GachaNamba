import assert from 'node:assert/strict';
import test from 'node:test';
import { SHOP_BG_ASPECT, SHOP_BG_CROPS } from '../src/content/artAssets.ts';
import { MACHINES } from '../src/content/machines/index.ts';
import type { MachineDefinition } from '../src/content/machines/schema.ts';
import { createDrumSimulation } from '../src/engine/capsulePhysics.ts';
import type { DrumSimulation } from '../src/engine/capsulePhysics.ts';
import type { LabelLayer } from '../src/engine/labelLayer.ts';
import { createInitialState } from '../src/game/state.ts';
import {
  STREET_LAYOUT,
  StreetViewRenderer,
  computeStreetStations,
  computeTooltipBox,
  getMobileSnapOffsetForCount,
} from '../src/game/streetView.ts';

function makeMockMachine(index: number): MachineDefinition {
  const base = MACHINES[0];
  return {
    ...base,
    id: `mock-${index}`,
    code: `#${String(index).padStart(2, '0')}`,
    wallSlot: undefined,
  };
}

test('desktop 3-tier street layout fits 9x3 bank inside shutter with centered Row 1 machines', () => {
  const d = STREET_LAYOUT.desktop;
  const stations = computeStreetStations(640, 360, false, 0, MACHINES);

  const bankW = d.colW * d.numCols;
  const totalH = d.topH + d.midH + d.botH;
  const topY = d.floorY - totalH;
  const botY = d.floorY - d.botH;
  const midY = botY - d.midH;

  assert.equal(d.numCols, 9);
  assert.equal(bankW, 252);
  assert.ok(d.bankX >= 186 && d.bankX + bankW <= 444, 'bank must fit inside shutter opening');
  assert.equal(totalH, 172);
  assert.ok(topY >= 124, 'bank top must stay beneath shutter lintel (y=114)');

  const a4 = stations.find((st) => st.id === 'a4-egg-fighters');
  const b2 = stations.find((st) => st.id === 'b2-heron-poses');
  const b3 = stations.find((st) => st.id === 'b3-world-seals');
  const b4 = stations.find((st) => st.id === 'b4-world-owls');
  const b5 = stations.find((st) => st.id === 'b5-world-horses');
  const b6 = stations.find((st) => st.id === 'umiusi-gt');
  const b7 = stations.find((st) => st.id === 'b7-tropical-fish');
  const c4 = stations.find((st) => st.id === 'm05-skeleton-tech');
  const c5 = stations.find((st) => st.id === 'm06-namba-kissaten');
  const c6 = stations.find((st) => st.id === 'b8-copper-blocks');
  const soon = stations.find((st) => st.id === 'soon');
  const changer = stations.find((st) => st.id === 'changer');
  const bin = stations.find((st) => st.id === 'bin');

  assert.ok(a4 && b2 && b3 && b4 && b5 && b6 && b7 && c4 && c5 && c6 && soon && changer && bin);

  // Explicit Row 0 placement: A4 directly above B4
  assert.equal(a4.row, 0);
  assert.equal(a4.col, 3);
  assert.equal(a4.slotCode, 'A4');
  assert.equal(a4.y, topY);
  assert.equal(a4.h, d.topH);
  assert.equal(a4.w, 28);

  // Explicit Row 1 (middle tier) placement: B2, B3, B4 (owls), B5 (horses), B6, B7
  assert.equal(b2.row, 1);
  assert.equal(b2.col, 1);
  assert.equal(b2.slotCode, 'B2');
  assert.equal(b2.y, midY);
  assert.equal(b2.h, d.midH);
  assert.equal(b2.w, 28);
  assert.equal(b3.row, 1);
  assert.equal(b3.col, 2);
  assert.equal(b3.slotCode, 'B3');
  assert.equal(b3.y, midY);
  assert.equal(b3.h, d.midH);
  assert.equal(b3.w, 28);
  assert.equal(b4.row, 1);
  assert.equal(b4.col, 3);
  assert.equal(b4.slotCode, 'B4');
  assert.equal(b4.y, midY);
  assert.equal(b4.h, d.midH);
  assert.equal(b4.w, 28);
  assert.equal(b5.row, 1);
  assert.equal(b5.col, 4);
  assert.equal(b5.slotCode, 'B5');
  assert.equal(b5.y, midY);
  assert.equal(b5.h, d.midH);
  assert.equal(b5.w, 28);
  assert.equal(b6.row, 1);
  assert.equal(b6.col, 5);
  assert.equal(b6.slotCode, 'B6');
  assert.equal(b7.row, 1);
  assert.equal(b7.col, 6);
  assert.equal(b7.slotCode, 'B7');

  // Explicit Row 2 (bottom tier) placement: C4 (skeleton tech), C5 (kissaten), C6 (copper blocks), followed by C7 (soon)
  assert.equal(c4.row, 2);
  assert.equal(c4.col, 3);
  assert.equal(c4.slotCode, 'C4');
  assert.equal(c4.y, botY);
  assert.equal(c4.h, d.botH);
  assert.equal(c4.w, 28);
  assert.equal(c5.row, 2);
  assert.equal(c5.col, 4);
  assert.equal(c5.slotCode, 'C5');
  assert.equal(c5.y, botY);
  assert.equal(c5.h, d.botH);
  assert.equal(c5.w, 28);
  assert.equal(c6.row, 2);
  assert.equal(c6.col, 5);
  assert.equal(c6.slotCode, 'C6');
  assert.equal(c6.y, botY);
  assert.equal(c6.h, d.botH);
  assert.equal(c6.w, 28);
  assert.equal(soon.row, 2);
  assert.equal(soon.col, 6);
  assert.equal(soon.slotCode, 'C7');
  assert.equal(soon.y, botY);
  assert.equal(soon.h, d.botH);
  assert.equal(soon.w, 28);

  // Changer & recycle bin clearances (no overlap with showcase 0..96, bank 189..441, wall poster y<=180, aisle 494..640)
  assert.ok(changer.x >= 96 && changer.x + changer.w < d.bankX);
  assert.equal(changer.h, 122);
  assert.equal(changer.y + changer.h, d.floorY);

  assert.ok(bin.x > d.bankX + bankW && bin.x + bin.w <= 494);
  assert.equal(bin.h, 96);
  assert.ok(bin.y > 180, 'recycle bin must clear right-pillar poster (y<=180)');
  assert.equal(bin.y + bin.h, d.floorY);
});

test('desktop hitTest matches middle-row interactive slots and ignores decorative cells', () => {
  const renderer = new StreetViewRenderer();
  // Populate internal station cache via a direct call to layoutStations through a minimal render-free path
  const stations = computeStreetStations(640, 360, false, 0, MACHINES);
  // Verify hitTest behavior using renderer's stations field (kept synced by layoutStations)
  (renderer as unknown as { stations: typeof stations }).stations = stations;

  const changer = stations.find((s) => s.id === 'changer')!;
  const a4 = stations.find((s) => s.id === 'a4-egg-fighters')!;
  const b2 = stations.find((s) => s.id === 'b2-heron-poses')!;
  const b3 = stations.find((s) => s.id === 'b3-world-seals')!;
  const b4 = stations.find((s) => s.id === 'b4-world-owls')!;
  const b5 = stations.find((s) => s.id === 'b5-world-horses')!;
  const b6 = stations.find((s) => s.id === 'umiusi-gt')!;
  const b7 = stations.find((s) => s.id === 'b7-tropical-fish')!;
  const c4 = stations.find((s) => s.id === 'm05-skeleton-tech')!;
  const c5 = stations.find((s) => s.id === 'm06-namba-kissaten')!;
  const c6 = stations.find((s) => s.id === 'b8-copper-blocks')!;
  const soon = stations.find((s) => s.id === 'soon')!;
  const bin = stations.find((s) => s.id === 'bin')!;

  assert.equal(renderer.hitTest(changer.x + 10, changer.y + 20)?.id, 'changer');
  assert.equal(renderer.hitTest(a4.x + 14, a4.y + 28)?.id, a4.id);
  assert.equal(renderer.hitTest(b2.x + 14, b2.y + 28)?.id, b2.id);
  assert.equal(renderer.hitTest(b3.x + 14, b3.y + 28)?.id, b3.id);
  assert.equal(renderer.hitTest(b4.x + 14, b4.y + 28)?.id, b4.id);
  assert.equal(renderer.hitTest(b5.x + 14, b5.y + 28)?.id, b5.id);
  assert.equal(renderer.hitTest(b6.x + 14, b6.y + 28)?.id, b6.id);
  assert.equal(renderer.hitTest(b7.x + 14, b7.y + 28)?.id, b7.id);
  assert.equal(renderer.hitTest(c4.x + 14, c4.y + 28)?.id, c4.id);
  assert.equal(renderer.hitTest(c5.x + 14, c5.y + 28)?.id, c5.id);
  assert.equal(renderer.hitTest(c6.x + 14, c6.y + 28)?.id, c6.id);
  assert.equal(renderer.hitTest(soon.x + 14, soon.y + 28)?.id, 'soon');
  assert.equal(renderer.hitTest(bin.x + 10, bin.y + 20)?.id, 'bin');

  // Unoccupied decorative top-row cells (A3, A5), vacated B8, bottom row C3 (y=240..298), and reserved Row 1 columns (B1, B9) return null
  assert.equal(renderer.hitTest(b3.x + 14, 150), null);
  assert.equal(renderer.hitTest(b4.x + 28 + 14, 150), null);
  assert.equal(renderer.hitTest(STREET_LAYOUT.desktop.bankX + 7 * 28 + 14, b4.y + 28), null);
  assert.equal(renderer.hitTest(b3.x + 14, 260), null);
  assert.equal(renderer.hitTest(STREET_LAYOUT.desktop.bankX + 14, b4.y + 28), null);
  assert.equal(renderer.hitTest(STREET_LAYOUT.desktop.bankX + 8 * 28 + 14, b4.y + 28), null);
});

test('desktop layout spills over cleanly from Row 1 (9) into centered Row 2 with zero overlap', () => {
  const d = STREET_LAYOUT.desktop;
  const botY = d.floorY - d.botH;
  const midY = botY - d.midH;
  const twelve = Array.from({ length: 12 }, (_, i) => makeMockMachine(i + 1));
  const stations = computeStreetStations(640, 360, false, 0, twelve);

  const slots = stations.filter((s) => s.kind === 'machine' || s.kind === 'soon');
  assert.equal(slots.length, 13);

  const row1 = slots.filter((s) => s.row === 1);
  const row2 = slots.filter((s) => s.row === 2);
  assert.equal(row1.length, 9);
  assert.equal(row2.length, 4);

  for (const s of row1) assert.equal(s.y, midY);
  for (const s of row2) assert.equal(s.y, botY);

  // 4 slots centered in 9 columns -> cols 2, 3, 4, 5
  assert.deepEqual(
    row2.map((s) => s.col),
    [2, 3, 4, 5],
  );

  // Confirm zero overlap among all stations
  for (let i = 0; i < stations.length; i += 1) {
    for (let j = i + 1; j < stations.length; j += 1) {
      const a = stations[i];
      const b = stations[j];
      const overlap = a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
      assert.equal(overlap, false, `unexpected overlap between ${a.id} and ${b.id}`);
    }
  }
});

test('mobile 3-tier street layout centers snapped stations and clears wallet ribbon', () => {
  const m = STREET_LAYOUT.mobile;
  const width = 360;
  const height = 640;
  const floorY = height - m.floorOffsetFromBottom;
  const topY = floorY - (m.topH + m.midH + m.botH);
  const midY = floorY - m.botH - m.midH;

  assert.equal(floorY, 548);
  assert.equal(topY, 156);
  assert.ok(topY > 80, 'mobile 3-tier top must clear wallet ribbon (y<=80)');

  const expectedIds = ['changer', ...MACHINES.map((m) => m.id), 'soon'];
  expectedIds.forEach((id, idx) => {
    const camX = getMobileSnapOffsetForCount(idx, MACHINES.length);
    const stations = computeStreetStations(width, height, true, camX, MACHINES);
    const target = stations.find((st) => st.id === id);
    assert.ok(target, `expected station ${id}`);
    assert.equal(target.x + target.w / 2, width / 2, `station ${id} should be centered`);
    if (target.kind === 'machine' || target.kind === 'soon') {
      assert.equal(target.row, 1);
      assert.equal(target.y, midY);
      assert.equal(target.w, 64);
      assert.equal(target.h, 128);
    }
  });
});

test('computeTooltipBox places upper-right by default, flips near edges, and clamps inside viewport', () => {
  const bw = 94;
  const bh = 30;
  const vw = 640;
  const vh = 360;

  // Normal center position: upper-right of cursor
  assert.deepEqual(computeTooltipBox(300, 200, bw, bh, vw, vh), { x: 310, y: 162 });

  // Near right edge: flips left of cursor
  const nearRight = computeTooltipBox(610, 200, bw, bh, vw, vh);
  assert.equal(nearRight.x, 506);
  assert.equal(nearRight.y, 162);

  // Near top edge: flips below cursor
  const nearTop = computeTooltipBox(300, 10, bw, bh, vw, vh);
  assert.equal(nearTop.x, 310);
  assert.equal(nearTop.y, 22);

  // Extreme bottom-right corner clamps strictly inside [6, vw - bw - 6] x [6, vh - bh - 6]
  const corner = computeTooltipBox(639, 359, bw, bh, vw, vh);
  assert.ok(corner.x >= 6 && corner.x <= vw - bw - 6);
  assert.ok(corner.y >= 6 && corner.y <= vh - bh - 6);
  assert.equal(corner.y, 321);

  // Extreme top-left corner clamps cleanly inside margins
  const topLeft = computeTooltipBox(0, 0, bw, bh, vw, vh);
  assert.ok(topLeft.x >= 6 && topLeft.x <= vw - bw - 6);
  assert.ok(topLeft.y >= 6 && topLeft.y <= vh - bh - 6);
});

test('unified SHOP_BG_CROPS match exact 16:9 desktop and 9:16 mobile ratios within [0, 1]', () => {
  const { desktop, mobile } = SHOP_BG_CROPS;
  for (const crop of [desktop, mobile]) {
    assert.ok(crop.sx >= 0 && crop.sy >= 0);
    assert.ok(crop.sw > 0 && crop.sh > 0);
    assert.ok(crop.sx + crop.sw <= 1.000001);
    assert.ok(crop.sy + crop.sh <= 1.000001);
  }
  assert.deepEqual(desktop, { sx: 0, sy: 0, sw: 1, sh: 1 });
  assert.ok(Math.abs((desktop.sw * SHOP_BG_ASPECT) / desktop.sh - 16 / 9) < 1e-6);
  assert.ok(Math.abs((mobile.sw * SHOP_BG_ASPECT) / mobile.sh - 9 / 16) < 1e-6);
});

test('desktop hover price tooltip renders on top-most LabelLayer after all station codes and soon text', () => {
  const renderer = new StreetViewRenderer();
  const state = createInitialState('zh-TW', MACHINES);
  const sims: Record<string, DrumSimulation> = {};
  for (const m of MACHINES) {
    sims[m.id] = createDrumSimulation(m, state.drums[m.id]);
  }

  const stations = computeStreetStations(640, 360, false, 0, MACHINES);
  const b6Machine = MACHINES.find((m) => m.id === 'umiusi-gt')!;
  const b6 = stations.find((st) => st.id === b6Machine.id);
  assert.ok(b6, 'expected B6 station');
  renderer.setPointer(b6.x + b6.w - 2, b6.y + 8);
  renderer.setHover(b6.id);

  const noop = () => {};
  const grad = { addColorStop: noop };
  const mockCtx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    imageSmoothingEnabled: false,
    imageSmoothingQuality: 'high',
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    beginPath: noop,
    rect: noop,
    arc: noop,
    clip: noop,
    moveTo: noop,
    lineTo: noop,
    closePath: noop,
    fill: noop,
    stroke: noop,
    fillRect: noop,
    drawImage: noop,
    scale: noop,
    createLinearGradient: () => grad,
  } as unknown as CanvasRenderingContext2D;

  const ops: Array<{ kind: 'text' | 'badge' | 'logical'; text?: string }> = [];
  const tooltipFillRects: number[][] = [];
  const mockTooltipCtx = {
    fillStyle: '',
    fillRect: (x: number, y: number, w: number, h: number) => {
      tooltipFillRects.push([x, y, w, h]);
    },
  } as unknown as CanvasRenderingContext2D;

  const mockLabels = {
    drawText: (text: string) => {
      ops.push({ kind: 'text', text });
    },
    drawBadge: (text: string) => {
      ops.push({ kind: 'badge', text });
    },
    drawLogical: (fn: (ctx: CanvasRenderingContext2D) => void) => {
      ops.push({ kind: 'logical' });
      fn(mockTooltipCtx);
    },
  } as unknown as LabelLayer;

  renderer.render(mockCtx, mockLabels, 640, 360, false, state, sims, 0);

  const logicalIndices = ops
    .map((op, idx) => (op.kind === 'logical' ? idx : -1))
    .filter((idx) => idx >= 0);
  assert.equal(logicalIndices.length, 1, 'expected exactly one tooltip frame drawLogical call');
  assert.ok(tooltipFillRects.length > 0, 'tooltip frame must paint opaque rectangles on LabelLayer');

  const frameIdx = logicalIndices[0];
  const before = ops.slice(0, frameIdx);
  const after = ops.slice(frameIdx + 1);

  const badgesBefore = before.filter((op) => op.kind === 'badge').map((op) => op.text);
  assert.equal(badgesBefore.length, 27, 'expected all 27 station code badges drawn before tooltip frame');
  for (const code of ['A6', 'A7', 'B6', 'B7', 'C4', 'C5', 'C6', 'C7']) {
    assert.ok(badgesBefore.includes(code), `expected ${code} badge before tooltip frame`);
  }
  assert.ok(
    before.some((op) => op.kind === 'text' && op.text === '調整中'),
    'expected 調整中 text drawn before tooltip frame',
  );

  assert.ok(after.length >= 3, 'expected tooltip text entries drawn after tooltip frame');
  assert.ok(
    after.every((op) => op.kind === 'text'),
    'every LabelLayer op after tooltip frame must be tooltip text',
  );
  const afterTexts = after.map((op) => op.text);
  assert.ok(afterTexts.includes(b6Machine.code));
  assert.ok(afterTexts.includes(`¥${b6Machine.priceYen}`));
  assert.ok(afterTexts.includes(b6Machine.title.zhTW));
  assert.equal(afterTexts.includes('調整中'), false);
});

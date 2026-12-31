import assert from 'node:assert/strict';
import test from 'node:test';
import { BANDAI_ANCHORS } from '../src/content/artAssets.ts';
import { MACHINES } from '../src/content/machines/index.ts';
import type { LocaleCode } from '../src/content/machines/schema.ts';
import { createDrumSimulation } from '../src/engine/capsulePhysics.ts';
import { CrankController } from '../src/engine/crankInput.ts';
import type { LabelLayer, LabelTextOptions } from '../src/engine/labelLayer.ts';
import {
  MachineViewRenderer,
  computeCoinMeterLayout,
  computeCrankProgressArc,
} from '../src/game/machineView.ts';
import type { PullPhase } from '../src/game/machineView.ts';
import { createInitialState } from '../src/game/state.ts';

interface TextCall {
  text: string;
  x: number;
  y: number;
  options: LabelTextOptions;
}

interface FillRectCall {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
}

function createMockCtx() {
  const fillRects: FillRectCall[] = [];
  const noop = () => {};
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    imageSmoothingEnabled: false,
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    beginPath: noop,
    rect: noop,
    arc: noop,
    ellipse: noop,
    clip: noop,
    moveTo: noop,
    lineTo: noop,
    quadraticCurveTo: noop,
    closePath: noop,
    fill: noop,
    stroke: noop,
    strokeRect: noop,
    drawImage: noop,
    fillRect: (x: number, y: number, w: number, h: number) => {
      fillRects.push({ x, y, w, h, color: String(ctx.fillStyle) });
    },
  } as unknown as CanvasRenderingContext2D;
  return { ctx, fillRects };
}

function createMockLabels() {
  const texts: TextCall[] = [];
  const labels = {
    drawText: (text: string, x: number, y: number, options: LabelTextOptions) => {
      texts.push({ text, x, y, options });
    },
    drawBadge: () => {},
  } as unknown as LabelLayer;
  return { labels, texts };
}

const VIEWPORTS = [
  { name: 'desktop', mobile: false, cab: { x: 64, y: 8, w: 182, h: 344 } },
  { name: 'mobile', mobile: true, cab: { x: 24, y: 36, w: 313, h: 592 } },
] as const;

test('computeCoinMeterLayout separates denomination tiles, coin count text, and LED pips with full clearance', () => {
  const a = BANDAI_ANCHORS;
  for (const vp of VIEWPORTS) {
    const leftStickerY = vp.cab.y + a.leftSticker.y * vp.cab.h;
    const crankCx = vp.cab.x + a.crank.cx * vp.cab.w;
    const crankCy = vp.cab.y + a.crank.cy * vp.cab.h;
    const crankOuterR = a.crank.outerR * vp.cab.w;

    for (const totalCoins of [1, 2, 3]) {
      const m = computeCoinMeterLayout(vp.cab, vp.mobile, totalCoins);
      const label = `${vp.name} (${totalCoins} coins)`;

      // Strict vertical separation: LED housing sits cleanly below grey countBox and above leftSticker
      assert.ok(m.ledBar.y > m.countBox.y + m.countBox.h, `${label}: ledBar must sit below countBox`);
      assert.ok(m.ledBar.y + m.ledBar.h < leftStickerY, `${label}: ledBar must clear leftSticker`);

      // Horizontal + diagonal clearance against the rotary crank ring
      const cornerDist = Math.hypot(
        m.ledBar.x + m.ledBar.w - crankCx,
        m.ledBar.y + m.ledBar.h - crankCy,
      );
      assert.ok(cornerDist > crankOuterR, `${label}: ledBar bottom-right corner must clear crank ring`);

      // Denomination tiles stay separated and inside their respective rectangles
      assert.ok(
        m.blueLabel.x + m.blueLabel.maxWidth / 2 < m.redLabel.x - m.redLabel.maxWidth / 2,
        `${label}: blue and red labels must not horizontally overlap`,
      );
      const blueLeft = vp.cab.x + (a.blueCoinCircle.cx - a.blueCoinCircle.r) * vp.cab.w;
      const blueRight = vp.cab.x + (a.blueCoinCircle.cx + a.blueCoinCircle.r) * vp.cab.w;
      const redLeft = vp.cab.x + (a.redCoinCircle.cx - a.redCoinCircle.r) * vp.cab.w;
      const redRight = vp.cab.x + (a.redCoinCircle.cx + a.redCoinCircle.r) * vp.cab.w;
      assert.ok(m.blueLabel.x - m.blueLabel.maxWidth / 2 >= blueLeft, `${label}: blueLabel left bound`);
      assert.ok(m.blueLabel.x + m.blueLabel.maxWidth / 2 <= blueRight, `${label}: blueLabel right bound`);
      assert.ok(m.redLabel.x - m.redLabel.maxWidth / 2 >= redLeft, `${label}: redLabel left bound`);
      assert.ok(m.redLabel.x + m.redLabel.maxWidth / 2 <= redRight, `${label}: redLabel right bound`);

      // countLabel fits both zh-TW (3枚 ~1.7em) and ja (3まい ~2.7em) comfortably inside countBox
      assert.ok(m.countLabel.maxWidth < m.countBox.w, `${label}: countLabel maxWidth inside countBox`);
      assert.ok(
        m.countLabel.size * 2.75 < m.countLabel.maxWidth,
        `${label}: countLabel must fit Japanese 3まい without horizontal squeezing`,
      );
      assert.ok(
        m.countLabel.y > m.countBox.y && m.countLabel.y < m.countBox.y + m.countBox.h,
        `${label}: countLabel y inside countBox`,
      );

      // All LED pips stay strictly inside ledBar inner cavity and never overlap each other
      assert.equal(m.pips.length, totalCoins);
      const innerLeft = m.ledBar.x + 2;
      const innerRight = m.ledBar.x + m.ledBar.w - 3;
      const innerTop = m.ledBar.y + 2;
      const innerBottom = m.ledBar.y + m.ledBar.h - 3;

      for (let i = 0; i < m.pips.length; i += 1) {
        const pip = m.pips[i];
        assert.ok(pip.cx - pip.outerR >= innerLeft, `${label}: pip ${i} left bound`);
        assert.ok(pip.cx + pip.outerR <= innerRight, `${label}: pip ${i} right bound`);
        assert.ok(pip.cy - pip.outerR >= innerTop, `${label}: pip ${i} top bound`);
        assert.ok(pip.cy + pip.outerR <= innerBottom, `${label}: pip ${i} bottom bound`);
        if (i > 0) {
          const prev = m.pips[i - 1];
          assert.ok(
            pip.cx - prev.cx > prev.outerR + pip.outerR,
            `${label}: pip ${i - 1} and ${i} must not overlap`,
          );
        }
      }
    }
  }
});

test('MachineViewRenderer renders localized stacked coin meter text and accurate lit LED pip states', () => {
  const m200 = MACHINES.find((m) => m.priceYen === 200);
  const m300 = MACHINES.find((m) => m.priceYen === 300);
  assert.ok(m200 && m300, 'expected ¥200 and ¥300 machines');

  const cases: Array<{
    locale: LocaleCode;
    machine: typeof m200;
    expectedYen: string;
    expectedCount: string;
    mobile: boolean;
    cab: { x: number; y: number; w: number; h: number };
  }> = [
    { locale: 'zh-TW', machine: m200, expectedYen: '圓', expectedCount: '2枚', mobile: false, cab: { x: 64, y: 8, w: 182, h: 344 } },
    { locale: 'zh-TW', machine: m300, expectedYen: '圓', expectedCount: '3枚', mobile: false, cab: { x: 64, y: 8, w: 182, h: 344 } },
    { locale: 'ja', machine: m200, expectedYen: '円', expectedCount: '2まい', mobile: false, cab: { x: 64, y: 8, w: 182, h: 344 } },
    { locale: 'ja', machine: m300, expectedYen: '円', expectedCount: '3まい', mobile: false, cab: { x: 64, y: 8, w: 182, h: 344 } },
    { locale: 'zh-TW', machine: m300, expectedYen: '圓', expectedCount: '3枚', mobile: true, cab: { x: 24, y: 36, w: 313, h: 592 } },
    { locale: 'ja', machine: m300, expectedYen: '円', expectedCount: '3まい', mobile: true, cab: { x: 24, y: 36, w: 313, h: 592 } },
  ];

  const prevDocument = (globalThis as { document?: unknown }).document;
  (globalThis as { document?: unknown }).document = {
    createElement: () => ({
      width: 24,
      height: 24,
      getContext: () => null,
    }),
  };

  try {
    for (const tc of cases) {
      const totalCoins = Math.round(tc.machine.priceYen / 100);
      const states: Array<{ phase: PullPhase; insertedYen: number; expectedLit: number }> = [
        { phase: 'ready', insertedYen: 0, expectedLit: 0 },
        { phase: 'ready', insertedYen: 100, expectedLit: 1 },
        { phase: 'ready', insertedYen: 200, expectedLit: Math.min(2, totalCoins) },
        { phase: 'cranking', insertedYen: tc.machine.priceYen, expectedLit: totalCoins },
      ];
      if (totalCoins === 3) {
        states.push({ phase: 'ready', insertedYen: 300, expectedLit: 3 });
      }

      for (const st of states) {
        const renderer = new MachineViewRenderer();
        const state = createInitialState(tc.locale, MACHINES);
        const sim = createDrumSimulation(tc.machine, state.drums[tc.machine.id]);
        const crank = new CrankController();
        const { ctx, fillRects } = createMockCtx();
        const { labels, texts } = createMockLabels();
        const width = tc.mobile ? 360 : 640;
        const height = tc.mobile ? 640 : 360;

        renderer.render(
          ctx,
          labels,
          width,
          height,
          tc.mobile,
          tc.machine,
          state,
          sim,
          crank,
          st.phase,
          st.insertedYen,
          null,
          0,
        );

        const expectedMeter = computeCoinMeterLayout(renderer.hitAreas.cabinet, tc.mobile, totalCoins);

        const hundred = texts.find((t) => t.text === '100');
        const yen = texts.find((t) => t.text === tc.expectedYen);
        const count = texts.find((t) => t.text === tc.expectedCount);

        assert.ok(hundred, `${tc.locale} ${tc.expectedCount}: missing '100' label`);
        assert.ok(yen, `${tc.locale} ${tc.expectedCount}: missing '${tc.expectedYen}' label`);
        assert.ok(count, `${tc.locale} ${tc.expectedCount}: missing '${tc.expectedCount}' label`);

        assert.equal(hundred.options.align, 'center');
        assert.equal(yen.options.align, 'center');
        assert.equal(count.options.align, 'center');
        assert.ok(typeof hundred.options.maxWidth === 'number' && hundred.options.maxWidth > 0);
        assert.ok(typeof yen.options.maxWidth === 'number' && yen.options.maxWidth > 0);
        assert.ok(typeof count.options.maxWidth === 'number' && count.options.maxWidth > 0);
        assert.ok(
          count.y > expectedMeter.countBox.y && count.y < expectedMeter.countBox.y + expectedMeter.countBox.h,
          'count text must be vertically inside countBox',
        );
        assert.ok(count.y < expectedMeter.ledBar.y, 'count text must sit above ledBar');

        // Check lit vs unlit pip center colors inside ledBar
        let litCount = 0;
        let unlitCount = 0;
        for (const pip of expectedMeter.pips) {
          const hitAtCenter = fillRects.filter(
            (r) =>
              (r.color === '#49e67c' || r.color === '#58647c') &&
              pip.cx >= r.x &&
              pip.cx < r.x + r.w &&
              pip.cy >= r.y &&
              pip.cy < r.y + r.h,
          );
          const topColor = hitAtCenter[hitAtCenter.length - 1]?.color;
          if (topColor === '#49e67c') litCount += 1;
          else if (topColor === '#58647c') unlitCount += 1;
          else assert.fail(`expected LED pip core color at (${pip.cx}, ${pip.cy}), got ${String(topColor)}`);
        }
        assert.equal(
          litCount,
          st.expectedLit,
          `${tc.locale} ${tc.expectedCount} mobile=${tc.mobile} phase=${st.phase} yen=${st.insertedYen}: lit pip mismatch`,
        );
        assert.equal(unlitCount, totalCoins - st.expectedLit);
      }
    }
  } finally {
    if (prevDocument === undefined) delete (globalThis as { document?: unknown }).document;
    else (globalThis as { document?: unknown }).document = prevDocument;
  }
});

function distPointToRect(
  px: number,
  py: number,
  rect: { x: number; y: number; w: number; h: number },
): number {
  const nx = Math.max(rect.x, Math.min(px, rect.x + rect.w));
  const ny = Math.max(rect.y, Math.min(py, rect.y + rect.h));
  return Math.hypot(nx - px, ny - py);
}

test('computeCrankProgressArc stays clear of leftSticker, coinLedBar, cautionSticker, and yellow arrows', () => {
  const a = BANDAI_ANCHORS;
  for (const vp of VIEWPORTS) {
    const arc = computeCrankProgressArc(vp.cab, vp.mobile);
    const meter = computeCoinMeterLayout(vp.cab, vp.mobile, 3);
    const leftStickerAnchor = {
      x: vp.cab.x + a.leftSticker.x * vp.cab.w,
      y: vp.cab.y + a.leftSticker.y * vp.cab.h,
      w: a.leftSticker.w * vp.cab.w,
      h: a.leftSticker.h * vp.cab.h,
    };
    // Exact painted border from capsule-station-chassis.png (x=19..55, y=202..230 on 182x344)
    const leftStickerSprite = {
      x: vp.cab.x + (19 / 182) * vp.cab.w,
      y: vp.cab.y + (202 / 344) * vp.cab.h,
      w: (36 / 182) * vp.cab.w,
      h: (28 / 344) * vp.cab.h,
    };
    const cautionRect = {
      x: vp.cab.x + a.cautionSticker.x * vp.cab.w,
      y: vp.cab.y + a.cautionSticker.y * vp.cab.h,
      w: a.cautionSticker.w * vp.cab.w,
      h: a.cautionSticker.h * vp.cab.h,
    };

    const minLeftGap = vp.mobile ? 2.5 : 1.5;
    const minLedGap = vp.mobile ? 2.2 : 1.2;

    assert.ok(
      distPointToRect(arc.cx, arc.cy, leftStickerAnchor) - arc.outerEdgeRadius >= minLeftGap,
      `${vp.name}: crank arc must clear leftSticker anchor rect`,
    );
    assert.ok(
      distPointToRect(arc.cx, arc.cy, leftStickerSprite) - arc.outerEdgeRadius >= minLeftGap,
      `${vp.name}: crank arc must clear leftSticker sprite border`,
    );
    assert.ok(
      distPointToRect(arc.cx, arc.cy, meter.ledBar) - arc.outerEdgeRadius >= minLedGap,
      `${vp.name}: crank arc must clear coinLedBar`,
    );
    assert.ok(
      distPointToRect(arc.cx, arc.cy, cautionRect) - arc.outerEdgeRadius >= minLeftGap,
      `${vp.name}: crank arc must clear cautionSticker`,
    );
    assert.ok(
      arc.innerEdgeRadius >= (32.4 / 182) * vp.cab.w,
      `${vp.name}: crank arc inner edge must stay outside yellow arrow zone`,
    );
  }

  // Verify MachineViewRenderer.render strokes the crank arc with the exact helper geometry
  const machine = MACHINES.find((m) => m.priceYen === 100)!;
  const prevDocument = (globalThis as { document?: unknown }).document;
  (globalThis as { document?: unknown }).document = {
    createElement: () => ({ width: 24, height: 24, getContext: () => null }),
  };

  try {
    for (const vp of VIEWPORTS) {
      const renderer = new MachineViewRenderer();
      const state = createInitialState('zh-TW', MACHINES);
      const sim = createDrumSimulation(machine, state.drums[machine.id]);
      const crank = new CrankController();
      crank.angleDeg = 300;
      const arcCalls: Array<{ cx: number; cy: number; r: number; lineWidth: number; strokeStyle: string }> = [];
      const noop = () => {};
      const ctx = {
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
        globalAlpha: 1,
        imageSmoothingEnabled: false,
        save: noop,
        restore: noop,
        translate: noop,
        rotate: noop,
        beginPath: noop,
        rect: noop,
        arc: (cx: number, cy: number, r: number) => {
          arcCalls.push({
            cx,
            cy,
            r,
            lineWidth: Number(ctx.lineWidth),
            strokeStyle: String(ctx.strokeStyle),
          });
        },
        ellipse: noop,
        clip: noop,
        moveTo: noop,
        lineTo: noop,
        quadraticCurveTo: noop,
        closePath: noop,
        fill: noop,
        stroke: noop,
        strokeRect: noop,
        drawImage: noop,
        fillRect: noop,
      } as unknown as CanvasRenderingContext2D;
      const { labels } = createMockLabels();

      renderer.render(
        ctx,
        labels,
        vp.mobile ? 360 : 640,
        vp.mobile ? 640 : 360,
        vp.mobile,
        machine,
        state,
        sim,
        crank,
        'cranking',
        100,
        null,
        0,
      );

      const expected = computeCrankProgressArc(renderer.hitAreas.cabinet, vp.mobile);
      const match = arcCalls.find(
        (c) =>
          c.strokeStyle === '#49e67c' &&
          Math.abs(c.cx - expected.cx) < 1e-6 &&
          Math.abs(c.cy - expected.cy) < 1e-6 &&
          Math.abs(c.r - expected.radius) < 1e-6 &&
          Math.abs(c.lineWidth - expected.lineWidth) < 1e-6,
      );
      assert.ok(match, `${vp.name}: expected green crank progress arc matching computeCrankProgressArc`);
    }
  } finally {
    if (prevDocument === undefined) delete (globalThis as { document?: unknown }).document;
    else (globalThis as { document?: unknown }).document = prevDocument;
  }
});

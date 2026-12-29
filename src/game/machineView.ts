import { WEATHERS } from '../content/eras.ts';
import { getMachineDrumTotal, pickLocaleText } from '../content/machines/schema.ts';
import type { CapsuleItemDefinition, MachineDefinition } from '../content/machines/schema.ts';
import { drawItemSprite } from '../content/sprites.ts';
import type { DrumSimulation } from '../engine/capsulePhysics.ts';
import type { CrankController } from '../engine/crankInput.ts';
import type { LabelLayer } from '../engine/labelLayer.ts';
import {
  drawBevelBox,
  drawCornerBrackets,
  drawDitherRect,
  drawPixelAscii,
  drawPixelCapsule,
  drawPixelCircle,
  drawPixelCoin,
  drawPixelSparkle,
  fillPx,
} from '../engine/pixelRenderer.ts';
import { getStrings } from '../i18n/locales.ts';
import { getMachineProgress } from './state.ts';
import type { GameState } from './state.ts';

export type PullPhase =
  | 'ready'
  | 'coin_rejected'
  | 'cranking'
  | 'dispensed'
  | 'opening'
  | 'revealed';

export interface MachineHitAreas {
  coinSlot: { x: number; y: number; w: number; h: number };
  returnBtn: { x: number; y: number; w: number; h: number };
  crankCenter: { x: number; y: number; r: number };
  flap: { x: number; y: number; w: number; h: number };
  cabinet: { x: number; y: number; w: number; h: number };
  openingCapsule: { x: number; y: number; r: number };
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
  lineWidth = 1.5,
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function fillQuad(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
  x4: number,
  y4: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.lineTo(x4, y4);
  ctx.closePath();
  ctx.fill();
}

export class MachineViewRenderer {
  hitAreas: MachineHitAreas = {
    coinSlot: { x: 0, y: 0, w: 0, h: 0 },
    returnBtn: { x: 0, y: 0, w: 0, h: 0 },
    crankCenter: { x: 0, y: 0, r: 28 },
    flap: { x: 0, y: 0, w: 0, h: 0 },
    cabinet: { x: 0, y: 0, w: 0, h: 0 },
    openingCapsule: { x: 0, y: 0, r: 30 },
  };

  shakeTime = 0;
  shakeMag = 0;
  coinDropAnim = 0;
  flashAlpha = 0;
  flashColor = '#ffffff';
  confetti: ConfettiParticle[] = [];

  triggerShake(mag: number, duration = 0.1): void {
    this.shakeMag = Math.min(2.0, Math.max(this.shakeMag, mag));
    this.shakeTime = Math.min(0.24, Math.max(this.shakeTime, duration));
  }

  triggerCoinDrop(): void {
    this.coinDropAnim = 0.38;
  }

  triggerRevealBurst(rarity: CapsuleItemDefinition['rarity'], cx: number, cy: number): void {
    if (rarity === 'N') {
      this.spawnConfetti(cx, cy, 14, ['#ffffff', '#ffe866', '#47f0ff']);
      return;
    }
    if (rarity === 'R' || rarity === 'SR') {
      this.flashAlpha = rarity === 'SR' ? 0.38 : 0.24;
      this.flashColor = '#fff0a6';
      this.triggerShake(rarity === 'SR' ? 1.4 : 1.0, 0.14);
      this.spawnConfetti(cx, cy, rarity === 'SR' ? 28 : 18, ['#ffe866', '#ff70a6', '#47f0ff', '#ffffff']);
      return;
    }
    this.flashAlpha = 0.56;
    this.flashColor = '#7cf7e4';
    this.triggerShake(1.8, 0.22);
    this.spawnConfetti(cx, cy, 52, [
      '#ffe866',
      '#7cf7e4',
      '#ff6ec7',
      '#a2ff96',
      '#ffffff',
      '#a6a8ff',
    ]);
  }

  private spawnConfetti(cx: number, cy: number, count: number, palette: string[]): void {
    for (let i = 0; i < count; i += 1) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = 42 + Math.random() * 110;
      this.confetti.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        color: palette[i % palette.length],
        size: Math.random() > 0.5 ? 3 : 2,
        life: 0.72 + Math.random() * 0.5,
      });
    }
  }

  update(dt: number): void {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeMag = 0;
    }
    if (this.coinDropAnim > 0) this.coinDropAnim = Math.max(0, this.coinDropAnim - dt);
    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.1);

    for (let i = this.confetti.length - 1; i >= 0; i -= 1) {
      const p = this.confetti[i];
      p.vy += 175 * dt;
      p.vx *= 0.985;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.confetti.splice(i, 1);
    }
  }

  render(
    ctx: CanvasRenderingContext2D,
    labels: LabelLayer,
    width: number,
    height: number,
    mobile: boolean,
    machine: MachineDefinition,
    state: GameState,
    sim: DrumSimulation,
    crank: CrankController,
    phase: PullPhase,
    coinsInsertedYen: number,
    activeItem: CapsuleItemDefinition | null,
    timeSec: number,
  ): void {
    const weather = WEATHERS[state.weather];
    const s = getStrings(state.locale);
    const isSoldOut = sim.capsules.length === 0 && sim.pendingRefillIds.length === 0;

    const shakeX = this.shakeTime > 0 ? Math.round((Math.random() - 0.5) * this.shakeMag * 2) : 0;
    const shakeY = this.shakeTime > 0 ? Math.round((Math.random() - 0.5) * this.shakeMag * 2) : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // ── 1. Backdrop + Flush Neighbor Bandai Capsule Station Edges ─────
    const bgTop = state.era === '1985' ? '#3d3027' : state.era === '1992' ? '#242140' : '#253347';
    const bgBot = state.era === '1985' ? '#241b16' : weather.skyTop;
    drawDitherRect(ctx, -4, -4, width + 8, height + 8, bgTop, bgBot, 2);

    const cab = mobile
      ? { x: 14, y: 12, w: 242, h: 456 }
      : { x: 24, y: 6, w: 192, h: 256 };
    this.hitAreas.cabinet = cab;

    const hood = mobile
      ? { x: 16, y: 14, w: 238, h: 206 }
      : { x: 26, y: 8, w: 188, h: 112 };

    const plate = mobile
      ? { x: 16, y: 221, w: 238, h: 247 }
      : { x: 26, y: 121, w: 188, h: 141 };

    // Draw flush dimmed neighboring units directly touching left/right edges (Photo 1 wall feel!)
    this.drawNeighborSlice(ctx, 0, cab.y, cab.x, cab.h, hood.h, '#ff9ebb', '#ffd966');
    this.drawNeighborSlice(ctx, cab.x + cab.w, cab.y, 16, cab.h, hood.h, '#7cf0c7', '#6da8ff');

    // Outer tight dark housing frame (clean flush modular contour)
    const bodyBase = state.era === '1985' ? '#efe8dc' : '#f4f5f7';
    const bodyShade = state.era === '1985' ? '#c9bfb0' : '#cfd5e0';
    drawRoundedRect(ctx, cab.x, cab.y, cab.w, cab.h, 6, bodyBase, '#1e2236', 2);

    // ── 2. Upper Curved-Front Crystal-Clear Acrylic Hood ──────────────
    // Bulging acrylic outer shell
    drawRoundedRect(ctx, hood.x, hood.y, hood.w, hood.h, mobile ? 14 : 10, '#cfd8e6', '#252a3d', 1.5);
    // Deep transparent chamber inside the hood
    const innerPad = 3;
    const ix = hood.x + innerPad;
    const iy = hood.y + innerPad;
    const iw = hood.w - innerPad * 2;
    const ih = hood.h - innerPad * 2;
    drawRoundedRect(ctx, ix, iy, iw, ih, mobile ? 11 : 8, '#262f47', '#ffffff', 1);

    ctx.save();
    ctx.beginPath();
    ctx.rect(ix + 1, iy + 1, iw - 2, ih - 2);
    ctx.clip();

    drawDitherRect(ctx, ix, iy, iw, ih, '#435175', '#1d2438', 2);

    // Subtle interior curved side-wall depth ribs (left & right clear polycarbonate thickness)
    fillPx(ctx, ix, iy, mobile ? 8 : 6, ih, 'rgba(220, 238, 255, 0.14)');
    fillPx(ctx, ix + iw - (mobile ? 8 : 6), iy, mobile ? 8 : 6, ih, 'rgba(180, 204, 240, 0.16)');

    // Dimmed background capsule volume peeking around left, right & beneath the ad poster
    const itemMap = new Map(machine.items.map((it) => [it.id, it]));
    const bgCaps = machine.items.map((it) => it.shell);
    if (sim.capsules.length > 0) {
      const sideRows = mobile ? 7 : 5;
      for (let r = 0; r < sideRows; r += 1) {
        const sy = iy + 16 + r * (mobile ? 26 : 19);
        ctx.globalAlpha = 0.72;
        drawPixelCapsule(ctx, ix + (mobile ? 11 : 9), sy, mobile ? 9 : 7, bgCaps[(r * 2) % bgCaps.length], 0.35, timeSec);
        drawPixelCapsule(ctx, ix + iw - (mobile ? 11 : 9), sy, mobile ? 9 : 7, bgCaps[(r * 2 + 1) % bgCaps.length], -0.4, timeSec);
        ctx.globalAlpha = 1;
      }
      // Subtle deeper back-layer capsules behind lower tray
      const backCols = mobile ? 8 : 7;
      for (let c = 0; c < backCols; c += 1) {
        ctx.globalAlpha = 0.32;
        const bx = ix + 18 + c * ((iw - 36) / (backCols - 1));
        drawPixelCapsule(ctx, bx, iy + ih - (mobile ? 28 : 16), mobile ? 10 : 7, bgCaps[c % bgCaps.length], c * 0.5, timeSec);
        ctx.globalAlpha = 1;
      }
    }

    // Foreground LIVE resting 2D physical capsules (completely motionless when idle!)
    const chamTop = mobile ? iy + 104 : iy + 68;
    const chamH = iy + ih - chamTop - 4;
    const capsuleR = mobile ? 11 : 8;
    for (const c of sim.capsules) {
      const item = itemMap.get(c.itemId);
      if (!item) continue;
      const px = ix + iw / 2 + c.x * ((iw - 18) * 0.46);
      const py = chamTop + chamH / 2 + c.y * (chamH * 0.46);
      drawPixelCapsule(ctx, px, py, capsuleR, item.shell, c.angle, timeSec);
    }

    // Mounted Full-Color Glossy Ad Poster ("台紙") centered across upper hood (leaves clear wings!)
    const poster = mobile
      ? { x: 36, y: 20, w: 198, h: 102 }
      : { x: 42, y: 12, w: 156, h: 64 };
    this.drawAdPoster(ctx, labels, poster.x, poster.y, poster.w, poster.h, machine, state, mobile);

    // Glossy bulging curved acrylic highlight bands sweeping across entire hood & poster
    fillQuad(
      ctx,
      ix + 8,
      iy,
      ix + 28,
      iy,
      ix + 8,
      iy + ih,
      ix - 6,
      iy + ih,
      'rgba(255, 255, 255, 0.16)',
    );
    fillPx(ctx, ix + 4, iy + 2, iw - 8, mobile ? 5 : 3, 'rgba(255, 255, 255, 0.24)');
    fillPx(ctx, ix + 4, iy + ih - (mobile ? 8 : 5), iw - 8, mobile ? 4 : 3, 'rgba(200, 224, 255, 0.18)');
    ctx.restore();

    // Sold-out overlay banner inside lower clear window
    if (isSoldOut) {
      const sy = iy + Math.round(ih * 0.78);
      drawBevelBox(ctx, ix + 24, sy - 11, iw - 48, 22, '#d12640', '#ff8099', '#610c1b');
      labels.drawText(s.canvasSoldOut, ix + iw / 2, sy, {
        size: mobile ? 11 : 9.5,
        color: '#ffffff',
        align: 'center',
        baseline: 'middle',
        bold: true,
        outline: '#4f0b19',
      });
    }

    // ── 3. Lower Iconic White Molded Bandai Faceplate (Photo 1 Exact Layout!) ──
    drawRoundedRect(ctx, plate.x, plate.y, plate.w, plate.h, 6, bodyBase, '#252a3d', 1.2);
    // Subtle top molding seam shadow beneath clear hood
    fillPx(ctx, plate.x + 2, plate.y + 1, plate.w - 4, 3, 'rgba(35, 42, 66, 0.12)');
    // Slight right/bottom resin shading
    fillPx(ctx, plate.x + plate.w - 4, plate.y + 4, 3, plate.h - 8, bodyShade);
    fillPx(ctx, plate.x + 4, plate.y + plate.h - 4, plate.w - 8, 3, bodyShade);

    const blink = Math.floor(timeSec * 3.5) % 2 === 0;
    const unlocked = phase === 'cranking';
    const totalCoinsNeeded = Math.round(machine.priceYen / 100);
    const paidCoins = Math.round(coinsInsertedYen / 100);

    // 3A. TOP-LEFT: Iconic Blue "100円" Pill + Red Mini Pill + Coin-Count Indicator
    const pillBox = mobile
      ? { x: 24, y: 229, w: 58, h: 34 }
      : { x: 32, y: 126, w: 46, h: 24 };
    drawRoundedRect(ctx, pillBox.x, pillBox.y, mobile ? 32 : 26, mobile ? 15 : 11, 5, '#1e56cc', '#0f2f78', 1);
    labels.drawText('100円', pillBox.x + (mobile ? 16 : 13), pillBox.y + (mobile ? 7.5 : 5.5), {
      size: mobile ? 6.8 : 5.4,
      color: '#ffffff',
      align: 'center',
      baseline: 'middle',
      bold: true,
    });
    // Classic red accent pill beside 100円 badge
    drawRoundedRect(
      ctx,
      pillBox.x + (mobile ? 34 : 28),
      pillBox.y,
      mobile ? 22 : 16,
      mobile ? 15 : 11,
      5,
      '#d93242',
      '#7a1520',
      1,
    );
    drawPixelCircle(
      ctx,
      pillBox.x + (mobile ? 45 : 36),
      pillBox.y + (mobile ? 7.5 : 5.5),
      mobile ? 3 : 2,
      '#ffd6dc',
    );
    // White coin counter box below ("2枚" / "3まい" + glowing green paid pips)
    const countY = pillBox.y + (mobile ? 17 : 12);
    const countH = mobile ? 16 : 12;
    drawRoundedRect(ctx, pillBox.x, countY, pillBox.w, countH, 3, '#e2e6ed', '#5b667d', 1);
    labels.drawText(`${totalCoinsNeeded}${s.canvasCoinUnit}`, pillBox.x + 4, countY + countH / 2, {
      size: mobile ? 7.2 : 5.6,
      color: '#1e2438',
      baseline: 'middle',
      bold: true,
    });
    for (let i = 0; i < totalCoinsNeeded; i += 1) {
      const lit = i < paidCoins || unlocked;
      const pxPip = pillBox.x + pillBox.w - 6 - (totalCoinsNeeded - 1 - i) * (mobile ? 9 : 7);
      drawPixelCircle(ctx, pxPip, countY + countH / 2, mobile ? 3 : 2, '#1e2438');
      drawPixelCircle(ctx, pxPip, countY + countH / 2, mobile ? 2 : 1.5, lit ? '#49e67c' : '#808aa1');
    }

    // 3B. TOP-CENTER: Signature Royal-Blue Arrow Pill ("投幣口→" / "コイン投入口→")
    const arrowPill = mobile
      ? { x: 88, y: 236, w: 84, h: 20 }
      : { x: 81, y: 129, w: 69, h: 16 };
    drawRoundedRect(
      ctx,
      arrowPill.x,
      arrowPill.y,
      arrowPill.w,
      arrowPill.h,
      mobile ? 10 : 8,
      '#1e56cc',
      '#113580',
      1,
    );
    labels.drawText(s.canvasCoinSlotArrow, arrowPill.x + arrowPill.w / 2, arrowPill.y + arrowPill.h / 2, {
      size: mobile ? 7.6 : 6.0,
      color: '#ffe45e',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: arrowPill.w - 8,
    });

    // 3C. TOP-RIGHT: Circular Dark Metallic Coin Slot (with Red Sold-Out Shutter!)
    const coinCx = mobile ? 194 : 168;
    const coinCy = mobile ? 247 : 138;
    const coinR = mobile ? 16 : 11;
    this.hitAreas.coinSlot = {
      x: coinCx - coinR - 4,
      y: coinCy - coinR - 4,
      w: (coinR + 4) * 2,
      h: (coinR + 4) * 2,
    };

    drawPixelCircle(ctx, coinCx, coinCy, coinR + 2, '#2d3347');
    drawPixelCircle(ctx, coinCx, coinCy, coinR, isSoldOut ? '#d12640' : '#414961');
    if (isSoldOut) {
      drawPixelCircle(ctx, coinCx, coinCy, coinR - 2, '#b81d37');
      labels.drawText(s.canvasSoldOut, coinCx, coinCy, {
        size: mobile ? 6.6 : 5.4,
        color: '#ffffff',
        align: 'center',
        baseline: 'middle',
        bold: true,
        maxWidth: coinR * 2 - 4,
      });
    } else {
      // Slanted metallic coin mouth inside circular dish
      drawPixelCircle(ctx, coinCx, coinCy, coinR - 3, '#1e2230');
      ctx.save();
      ctx.translate(coinCx, coinCy);
      ctx.rotate(-0.18);
      fillPx(ctx, -2, -coinR + 5, 4, (coinR - 5) * 2, '#0b0c12');
      fillPx(ctx, -1, -coinR + 6, 1, (coinR - 6) * 2, '#99a8c4');
      ctx.restore();
      // Small LED indicator beside upper-left rim
      const ledCol = unlocked ? '#49e67c' : phase === 'coin_rejected' ? '#ff4f6e' : blink ? '#ffe45e' : '#8a7322';
      drawPixelCircle(ctx, coinCx - coinR + 1, coinCy - coinR + 2, 2.5, '#1d2236');
      drawPixelCircle(ctx, coinCx - coinR + 1, coinCy - coinR + 2, 1.5, ledCol);
    }

    if (this.coinDropAnim > 0) {
      const dropY = coinCy - 8 + (1 - this.coinDropAnim / 0.38) * 14;
      drawPixelCoin(ctx, coinCx, dropY, 5);
    }

    // 3D. FAR-RIGHT: Iconic Royal-Blue Oval "返却" Button + Service Keyhole
    const ret = mobile
      ? { x: 218, y: 248, w: 28, h: 32 }
      : { x: 185, y: 138, w: 22, h: 22 };
    this.hitAreas.returnBtn = { x: ret.x - 3, y: ret.y - 3, w: ret.w + 6, h: ret.h + 6 };
    drawRoundedRect(
      ctx,
      ret.x,
      ret.y,
      ret.w,
      ret.h,
      mobile ? 10 : 7,
      phase === 'coin_rejected' ? '#e8384f' : '#1e56cc',
      phase === 'coin_rejected' ? '#7a0f20' : '#0f2f78',
      1.2,
    );
    labels.drawText(s.canvasReturnBtn, ret.x + ret.w / 2, ret.y + ret.h / 2, {
      size: mobile ? 7.2 : 5.6,
      color: '#ffffff',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: ret.w - 4,
    });
    // Small round chrome service keyhole right under the return button
    const khX = mobile ? 232 : 196;
    const khY = mobile ? 290 : 168;
    drawPixelCircle(ctx, khX, khY, mobile ? 5 : 4, '#9ba5ba');
    drawPixelCircle(ctx, khX, khY, mobile ? 2 : 1.5, '#25293b');

    // 3E. LEFT INSTRUCTION DECAL ("投幣後右轉" / "右へ回す")
    const guideBox = mobile
      ? { x: 22, y: 298, w: 60, h: 38 }
      : { x: 32, y: 164, w: 54, h: 28 };
    drawRoundedRect(ctx, guideBox.x, guideBox.y, guideBox.w, guideBox.h, 3, '#fffdf5', '#4b556e', 1);
    labels.drawText(s.canvasTurnGuide, guideBox.x + guideBox.w / 2, guideBox.y + guideBox.h * 0.36, {
      size: mobile ? 7.6 : 6.0,
      color: '#1b2238',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: guideBox.w - 6,
    });
    // Tiny clockwise blue mini-icon arrow inside instruction box
    ctx.strokeStyle = '#1e56cc';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(guideBox.x + guideBox.w / 2, guideBox.y + guideBox.h * 0.72, mobile ? 6 : 4, -Math.PI * 0.8, Math.PI * 0.5);
    ctx.stroke();

    // 3F. DEAD CENTER: SIGNATURE ROYAL-BLUE RING + YELLOW CLOCKWISE ARROWS + WHITE TURN-KNOB!
    const crankCx = mobile ? 138 : 122;
    const crankCy = mobile ? 324 : 181;
    const outerRingR = mobile ? 45 : 28;
    const innerDishR = mobile ? 34 : 21;
    this.hitAreas.crankCenter = { x: crankCx, y: crankCy, r: outerRingR + 7 };

    // Outer white bevel & thick royal-blue Bandai ring
    drawPixelCircle(ctx, crankCx, crankCy, outerRingR + 2, '#2d354d');
    drawPixelCircle(ctx, crankCx, crankCy, outerRingR, '#1e56cc');

    // Two golden-yellow curved clockwise arrows inlaid on the blue ring (exact Photo 1 detail!)
    ctx.save();
    ctx.strokeStyle = unlocked ? '#ffe866' : '#f2c735';
    ctx.fillStyle = unlocked ? '#ffe866' : '#f2c735';
    ctx.lineWidth = mobile ? 4 : 2.8;
    const arcR = (outerRingR + innerDishR) / 2;
    // Top-right clockwise arc + arrowhead
    ctx.beginPath();
    ctx.arc(crankCx, crankCy, arcR, -Math.PI * 0.42, Math.PI * 0.14);
    ctx.stroke();
    this.drawArrowHead(ctx, crankCx + Math.cos(Math.PI * 0.14) * arcR, crankCy + Math.sin(Math.PI * 0.14) * arcR, Math.PI * 0.64, mobile ? 5.5 : 4);
    // Bottom-left clockwise arc + arrowhead
    ctx.beginPath();
    ctx.arc(crankCx, crankCy, arcR, Math.PI * 0.58, Math.PI * 1.14);
    ctx.stroke();
    this.drawArrowHead(ctx, crankCx + Math.cos(Math.PI * 1.14) * arcR, crankCy + Math.sin(Math.PI * 1.14) * arcR, Math.PI * 1.64, mobile ? 5.5 : 4);
    ctx.restore();

    // Recessed circular cream-white dish inside the blue ring
    drawPixelCircle(ctx, crankCx, crankCy, innerDishR + 1, '#122c66');
    drawPixelCircle(ctx, crankCx, crankCy, innerDishR, '#e3e7ee');
    drawPixelCircle(ctx, crankCx + 1, crankCy + 1, innerDishR - 2, '#f8fafc');

    // Live unlock & crank progress arc
    if (unlocked && crank.angleDeg > 0) {
      ctx.strokeStyle = crank.jammed ? '#ff4f6e' : '#49e67c';
      ctx.lineWidth = mobile ? 4 : 3;
      ctx.beginPath();
      ctx.arc(
        crankCx,
        crankCy,
        outerRingR + 3,
        -Math.PI / 2,
        -Math.PI / 2 + (crank.angleDeg * Math.PI) / 180,
      );
      ctx.stroke();
    }

    // Chunky White Molded Rotary Turn-Knob with Cast Shadow (Photo 1 silhouette!)
    const rad = (crank.angleDeg * Math.PI) / 180;
    const knobHalfLen = innerDishR - 2;
    const knobHalfW = mobile ? 10 : 7;
    ctx.save();
    ctx.translate(crankCx + 2, crankCy + 3);
    ctx.rotate(rad);
    drawRoundedRect(ctx, -knobHalfLen, -knobHalfW, knobHalfLen * 2, knobHalfW * 2, knobHalfW, 'rgba(30, 36, 58, 0.25)');
    ctx.restore();

    ctx.save();
    ctx.translate(crankCx, crankCy);
    ctx.rotate(rad);
    drawRoundedRect(ctx, -knobHalfLen, -knobHalfW, knobHalfLen * 2, knobHalfW * 2, knobHalfW, '#ffffff', '#6d778f', 1.2);
    // Lower shaded edge along knob ridge
    fillPx(ctx, -knobHalfLen + 4, 2, knobHalfLen * 2 - 8, knobHalfW - 4, '#d3d9e6');
    // Subtle recessed center dimple & directional notch
    drawPixelCircle(ctx, 0, 0, mobile ? 5 : 3.5, '#cbd3e3');
    drawPixelCircle(ctx, 0, 0, mobile ? 2.5 : 1.5, '#929eb5');
    fillPx(ctx, knobHalfLen - 11, -2, 3, 4, unlocked ? '#1e56cc' : '#b2bccf');
    ctx.restore();

    // 3G. Yellow Caution Sticker beside right side of blue ring (Photo 1 detail!)
    const caut = mobile
      ? { x: 196, y: 344, w: 38, h: 16 }
      : { x: 162, y: 204, w: 34, h: 13 };
    drawRoundedRect(ctx, caut.x, caut.y, caut.w, caut.h, 2, '#ffe052', '#8f6b0d', 1);
    labels.drawText(s.canvasCaution, caut.x + caut.w / 2, caut.y + caut.h / 2, {
      size: mobile ? 7 : 5.6,
      color: '#2b1e08',
      align: 'center',
      baseline: 'middle',
      bold: true,
    });

    // 3H. BOTTOM-LEFT: Iconic Round Circular Tunnel Dispense Hole ("取出口")!
    const chuteCx = mobile ? 78 : 72;
    const chuteCy = mobile ? 414 : 232;
    const chuteR = mobile ? 36 : 22;
    this.hitAreas.flap = {
      x: chuteCx - chuteR - 4,
      y: chuteCy - chuteR - 4,
      w: (chuteR + 4) * 2,
      h: (chuteR + 4) * 2,
    };

    // Contoured molded white tunnel collar
    drawPixelCircle(ctx, chuteCx, chuteCy, chuteR + 4, '#cfd5e0');
    drawPixelCircle(ctx, chuteCx, chuteCy, chuteR + 2, '#2d344a');
    // Deep recessed charcoal tunnel interior
    drawPixelCircle(ctx, chuteCx, chuteCy, chuteR, '#181c29');
    drawPixelCircle(ctx, chuteCx, chuteCy + 3, chuteR - 4, '#252a3d');
    drawPixelCircle(ctx, chuteCx, chuteCy + 7, chuteR - 8, '#0f121c');

    // Curved smoky translucent drop-flap inside the round hole
    ctx.save();
    ctx.beginPath();
    ctx.arc(chuteCx, chuteCy, chuteR - 1, 0, Math.PI * 2);
    ctx.clip();
    fillPx(ctx, chuteCx - chuteR, chuteCy - chuteR, chuteR * 2, Math.round(chuteR * 1.1), 'rgba(205, 224, 255, 0.16)');
    fillPx(ctx, chuteCx - chuteR + 6, chuteCy - 4, chuteR * 2 - 12, 2, 'rgba(255, 255, 255, 0.22)');
    if (phase === 'dispensed' && activeItem) {
      const bounce = Math.abs(Math.sin(timeSec * 6)) * 2.5;
      drawPixelCapsule(ctx, chuteCx, chuteCy + 4 - bounce, mobile ? 16 : 11, activeItem.shell, 0.18, timeSec);
    }
    ctx.restore();

    if (phase === 'dispensed' && activeItem) {
      labels.drawBadge(s.canvasTake, chuteCx, chuteCy - chuteR - 8, {
        size: mobile ? 9 : 7.5,
        color: '#1a1129',
        bg: '#ffe45e',
        border: '#1a1129',
        padX: 4.5,
        padY: 1.5,
      });
    } else {
      labels.drawText(s.canvasPush, chuteCx, chuteCy + 2, {
        size: mobile ? 9.5 : 7.5,
        color: '#cfd8ed',
        align: 'center',
        baseline: 'middle',
        bold: true,
      });
    }

    // Bottom-right clean molded vault panel + service keyhole
    const vaultX = mobile ? 136 : 114;
    const vaultY = mobile ? 394 : 224;
    const vaultW = mobile ? 104 : 84;
    const vaultH = mobile ? 56 : 26;
    drawRoundedRect(ctx, vaultX, vaultY, vaultW, vaultH, 4, '#eaedf2', '#b8c1d4', 1);
    drawPixelCircle(ctx, vaultX + vaultW - 14, vaultY + Math.round(vaultH / 2), mobile ? 5 : 3.5, '#9ea8bd');
    drawPixelCircle(ctx, vaultX + vaultW - 14, vaultY + Math.round(vaultH / 2), 1.5, '#25293b');

    // ── 4. Diegetic Active-Part Highlight ─────────────────────────────
    if (blink) {
      if (phase === 'ready' && !isSoldOut) {
        drawCornerBrackets(
          ctx,
          coinCx - coinR - 3,
          coinCy - coinR - 3,
          (coinR + 3) * 2,
          (coinR + 3) * 2,
          '#ffe45e',
          5,
          2,
        );
      } else if (phase === 'coin_rejected') {
        drawCornerBrackets(ctx, ret.x - 3, ret.y - 3, ret.w + 6, ret.h + 6, '#ff4f6e', 5, 2);
      } else if (phase === 'cranking' && !crank.jammed) {
        labels.drawBadge(s.canvasTurn, crankCx, crankCy + outerRingR + 10, {
          size: mobile ? 8.5 : 7,
          color: '#1a1129',
          bg: '#ffe45e',
          border: '#1a1129',
          padX: 4,
          padY: 1,
        });
      } else if (phase === 'dispensed') {
        drawCornerBrackets(
          ctx,
          chuteCx - chuteR - 4,
          chuteCy - chuteR - 4,
          (chuteR + 4) * 2,
          (chuteR + 4) * 2,
          '#ffe45e',
          7,
          2,
        );
      }
    }

    // ── 5. PC Right-Side Spoiler-Free Lineup Stand ────────────────────
    if (!mobile) {
      this.renderPcLineupStand(ctx, labels, machine, state, sim, timeSec);
    }

    // ── 6. Opening Closed Capsule Centerpiece (zero spoilers!) ────────
    if (phase === 'opening' && activeItem) {
      fillPx(ctx, -4, -4, width + 8, height + 8, 'rgba(10, 7, 24, 0.72)');
      const cx = Math.round(width / 2);
      const cy = Math.round(height / 2) - 8;
      const r = mobile ? 42 : 34;
      this.hitAreas.openingCapsule = { x: cx, y: cy, r: r + 18 };
      const wobble = Math.sin(timeSec * 14) * 1.5;
      drawPixelSparkle(ctx, cx - r - 8, cy - r + 10, 5, '#ffe45e');
      drawPixelSparkle(ctx, cx + r + 8, cy + r - 10, 5, '#47f0ff');
      drawPixelCapsule(ctx, cx + wobble, cy, r, activeItem.shell, 0, timeSec);
      fillPx(ctx, cx - r + 4, cy, r * 2 - 8, 2, blink ? '#ffe45e' : '#ffffff');
      labels.drawText(s.canvasPop, cx, cy + r + 16, {
        size: 11,
        color: '#ffe45e',
        align: 'center',
        baseline: 'middle',
        outline: '#120a24',
        bold: true,
      });
    }

    for (const p of this.confetti) {
      fillPx(ctx, p.x, p.y, p.size, p.size, p.color);
    }

    if (this.flashAlpha > 0) {
      ctx.globalAlpha = this.flashAlpha;
      fillPx(ctx, -4, -4, width + 8, height + 8, this.flashColor);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  private drawArrowHead(
    ctx: CanvasRenderingContext2D,
    tipX: number,
    tipY: number,
    angleRad: number,
    size: number,
  ): void {
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(angleRad);
    ctx.beginPath();
    ctx.moveTo(size, 0);
    ctx.lineTo(-size * 0.7, -size * 0.75);
    ctx.lineTo(-size * 0.7, size * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawNeighborSlice(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    hoodH: number,
    capA: string,
    capB: string,
  ): void {
    if (w <= 0) return;
    fillPx(ctx, x, y, w, h, '#cfd5de');
    fillPx(ctx, x, y, w, hoodH, '#36415c');
    drawPixelCircle(ctx, x + w * 0.5, y + hoodH * 0.45, 7, capA);
    drawPixelCircle(ctx, x + w * 0.5, y + hoodH * 0.72, 7, capB);
    // Faint blue ring rim peeking from neighboring unit
    drawPixelCircle(ctx, x + (x === 0 ? -10 : w + 10), y + hoodH + 62, 22, '#1e56cc');
    fillPx(ctx, x, y, w, h, 'rgba(18, 16, 36, 0.36)');
  }

  private drawAdPoster(
    ctx: CanvasRenderingContext2D,
    labels: LabelLayer,
    x: number,
    y: number,
    w: number,
    h: number,
    machine: MachineDefinition,
    state: GameState,
    mobile: boolean,
  ): void {
    const s = getStrings(state.locale);
    const t = machine.theme;

    fillPx(ctx, x + 2, y + 2, w, h, 'rgba(10, 12, 26, 0.4)');
    drawRoundedRect(ctx, x, y, w, h, 4, t.dpBgTop, '#ffffff', 1.4);
    drawDitherRect(ctx, x + 2, y + 2, w - 4, h - 4, t.dpBgTop, t.dpBgBottom, 1);

    // Rich diagonal pop-art ribbon behind featured toys
    fillQuad(
      ctx,
      x + 2,
      y + Math.round(h * 0.5),
      x + w - 2,
      y + Math.round(h * 0.28),
      x + w - 2,
      y + h - 2,
      x + 2,
      y + h - 2,
      t.accent,
    );
    fillQuad(
      ctx,
      x + 2,
      y + Math.round(h * 0.5),
      x + w - 2,
      y + Math.round(h * 0.28),
      x + w - 2,
      y + Math.round(h * 0.32),
      x + 2,
      y + Math.round(h * 0.54),
      '#ffffff',
    );

    // 5 pixel-art miniature toy illustrations arranged like a real gachapon display insert!
    const showcaseIndices = [0, 1, 2, 3, 5];
    const iconSize = mobile ? 24 : 18;
    const startX = x + (mobile ? 8 : 6);
    const stepX = mobile ? 30 : 22;
    const iconY = y + h - iconSize - (mobile ? 10 : 6);
    showcaseIndices.forEach((itemIdx, pos) => {
      const it = machine.items[itemIdx];
      if (!it) return;
      drawItemSprite(ctx, it.visual, startX + pos * stepX, iconY - (pos === 2 ? 3 : 0), iconSize, false);
    });

    // Clear corner retainer clips
    fillPx(ctx, x - 1, y + 4, 3, 3, '#eef4ff');
    fillPx(ctx, x + w - 2, y + 4, 3, 3, '#eef4ff');
    fillPx(ctx, x - 1, y + h - 7, 3, 3, '#eef4ff');
    fillPx(ctx, x + w - 2, y + h - 7, 3, 3, '#eef4ff');

    // Crisp Hi-DPI title + "全7種" pill + bright circular red/yellow price badge!
    labels.drawText(pickLocaleText(machine.title, state.locale), x + 6, y + (mobile ? 7 : 5), {
      size: mobile ? 10.5 : 8.5,
      color: '#ffffff',
      outline: '#160d29',
      outlineWidth: 0.9,
      bold: true,
      maxWidth: w - (mobile ? 46 : 38),
    });
    labels.drawBadge(s.canvasAllSeries(machine.items.length), x + (mobile ? 28 : 22), y + (mobile ? 32 : 24), {
      size: mobile ? 8 : 6.6,
      color: '#1b1129',
      bg: '#ffe45e',
      border: '#1b1129',
      padX: 3.5,
      padY: 1,
    });

    const sealR = mobile ? 18 : 14;
    const sealCx = x + w - sealR - 4;
    const sealCy = y + h - sealR - 5;
    drawPixelCircle(ctx, sealCx, sealCy, sealR + 2, '#1a0c1e');
    drawPixelCircle(ctx, sealCx, sealCy, sealR + 1, '#ffe45e');
    drawPixelCircle(ctx, sealCx, sealCy, sealR - 1, '#e02b46');
    labels.drawText(`¥${machine.priceYen}`, sealCx, sealCy, {
      size: mobile ? 9.5 : 7.8,
      color: '#fff9d6',
      align: 'center',
      baseline: 'middle',
      bold: true,
      outline: '#690b1d',
      outlineWidth: 0.6,
    });
  }

  private renderPcLineupStand(
    ctx: CanvasRenderingContext2D,
    labels: LabelLayer,
    machine: MachineDefinition,
    state: GameState,
    sim: DrumSimulation,
    timeSec: number,
  ): void {
    const s = getStrings(state.locale);
    const px = 238;
    const py = 12;
    const pw = 228;
    const ph = 246;
    const t = machine.theme;
    const total = getMachineDrumTotal(machine);
    const progress = getMachineProgress(state, machine);

    drawBevelBox(ctx, px, py, pw, ph, t.dpBgTop, t.dpBorder, '#120b24', '#0b0717');
    drawDitherRect(ctx, px + 4, py + 4, pw - 8, ph - 8, t.dpBgTop, t.dpBgBottom, 2);

    labels.drawText(`${machine.code} ${s.canvasLineupTitle}`, px + 11, py + 9, {
      size: 11,
      color: '#ffe45e',
      shadow: '#120b24',
      bold: true,
      maxWidth: 155,
    });
    drawPixelAscii(ctx, `¥${machine.priceYen}`, px + pw - 12, py + 11, '#47f0ff', 2, 'right', '#120b24');
    labels.drawText(pickLocaleText(machine.title, state.locale), px + 11, py + 26, {
      size: 8.5,
      color: '#f2f7ff',
      maxWidth: pw - 24,
    });
    fillPx(ctx, px + 10, py + 42, pw - 20, 2, t.dpBorder);

    const cols = 4;
    const cellW = 51;
    const cellH = 64;
    const gridX = px + 14;
    const gridY = py + 52;

    machine.items.forEach((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = gridX + col * cellW;
      const cy = gridY + row * cellH;
      const unlocked = Boolean(state.everObtained[item.id]);

      drawBevelBox(
        ctx,
        cx,
        cy,
        45,
        56,
        unlocked ? 'rgba(255,255,255,0.16)' : 'rgba(10,8,24,0.42)',
        item.rarity === 'SECRET' ? '#ffd84d' : unlocked ? t.dpBorder : '#4d5375',
        '#140e29',
      );
      const bob = unlocked && item.rarity === 'SECRET' ? Math.round(Math.sin(timeSec * 3.5) * 1) : 0;
      drawItemSprite(ctx, item.visual, cx + 10, cy + 8 + bob, 24, !unlocked);
      drawPixelAscii(
        ctx,
        item.no,
        cx + 22,
        cy + 40,
        item.rarity === 'SECRET' ? '#ffd84d' : unlocked ? '#ffffff' : '#858db0',
        1,
        'center',
      );
    });

    const barY = py + ph - 34;
    drawBevelBox(ctx, px + 10, barY, pw - 20, 24, '#100c22', '#4d5a80', '#06040d');
    labels.drawText(`${s.canvasStockWord} ${sim.capsules.length}/${total}`, px + 18, barY + 12, {
      size: 9,
      color: '#7cf7e4',
      baseline: 'middle',
      bold: true,
    });
    labels.drawText(
      progress.complete ? s.canvasAllDone : `${s.canvasSetWord} ${progress.collected}/${progress.total}`,
      px + pw - 18,
      barY + 12,
      {
        size: 9,
        color: progress.complete ? '#ffd84d' : '#ffe45e',
        align: 'right',
        baseline: 'middle',
        bold: true,
      },
    );
  }
}

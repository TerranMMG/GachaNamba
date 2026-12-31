import { BANDAI_ANCHORS, BANDAI_ASPECT, drawShopBackground, getArtImage, getPosterImage } from '../content/artAssets.ts';
import { WEATHERS } from '../content/eras.ts';
import { getMachineDrumTotal, getMachineItemMap, pickLocaleText } from '../content/machines/schema.ts';
import type { CapsuleItemDefinition, MachineDefinition, Rarity } from '../content/machines/schema.ts';
import { drawItemSprite } from '../content/sprites.ts';
import type { DrumSimulation } from '../engine/capsulePhysics.ts';
import type { CrankController } from '../engine/crankInput.ts';
import type { LabelLayer } from '../engine/labelLayer.ts';
import {
  drawBevelBox,
  drawCornerBrackets,
  drawDitherRect,
  drawPixelAscii,
  drawPixelBill,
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
  | 'dispensing'
  | 'dispensed'
  | 'opening'
  | 'revealed';

interface CapsuleDropState {
  item: CapsuleItemDefinition;
  elapsed: number;
  domeStartX: number;
  domeStartY: number;
  domeAngle: number;
  chuteX: number;
  chuteY: number;
  chuteVx: number;
  chuteVy: number;
  chuteAngle: number;
  chuteVa: number;
  bounces: number;
  rattlePlayed: boolean;
  settled: boolean;
}

export interface MachineHitAreas {
  coinSlot: { x: number; y: number; w: number; h: number };
  returnBtn: { x: number; y: number; w: number; h: number };
  crankCenter: { x: number; y: number; r: number };
  flap: { x: number; y: number; w: number; h: number };
  cabinet: { x: number; y: number; w: number; h: number };
  openingCapsule: { x: number; y: number; r: number };
  quickExchangeBtn: { x: number; y: number; w: number; h: number };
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

const machineRarityCountsCache = new WeakMap<MachineDefinition, Record<Rarity, number>>();
const RARITY_PRIORITY: Record<Rarity, number> = { SECRET: 3, SR: 2, R: 1, N: 0 };

function getMachineRarityCounts(machine: MachineDefinition): Record<Rarity, number> {
  let counts = machineRarityCountsCache.get(machine);
  if (!counts) {
    counts = { N: 0, R: 0, SR: 0, SECRET: 0 };
    for (const item of machine.items) {
      counts[item.rarity] += 1;
    }
    machineRarityCountsCache.set(machine, counts);
  }
  return counts;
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

export interface CoinMeterPip {
  cx: number;
  cy: number;
  outerR: number;
  innerR: number;
}

export interface CoinMeterLayout {
  blueLabel: { x: number; y: number; size: number; maxWidth: number };
  redLabel: { x: number; y: number; size: number; maxWidth: number };
  countBox: { x: number; y: number; w: number; h: number };
  countLabel: { x: number; y: number; size: number; maxWidth: number };
  ledBar: { x: number; y: number; w: number; h: number };
  pips: CoinMeterPip[];
}

export function computeCoinMeterLayout(
  cab: { x: number; y: number; w: number; h: number },
  mobile: boolean,
  totalCoinsNeeded: number,
): CoinMeterLayout {
  const a = BANDAI_ANCHORS;
  const tileMaxW = Math.max(8, a.blueCoinCircle.r * 2 * cab.w - (mobile ? 3 : 2));
  const tileSize = mobile ? 8.2 : 5.2;
  const countBox = {
    x: cab.x + a.meterBox.x * cab.w,
    y: cab.y + a.meterBox.y * cab.h,
    w: a.meterBox.w * cab.w,
    h: a.meterBox.h * cab.h,
  };
  const ledBar = {
    x: Math.round(cab.x + a.coinLedBar.x * cab.w),
    y: Math.round(cab.y + a.coinLedBar.y * cab.h),
    w: Math.round(a.coinLedBar.w * cab.w),
    h: Math.round(a.coinLedBar.h * cab.h),
  };
  const count = Math.max(1, Math.round(totalCoinsNeeded));
  const outerR = mobile ? 4 : 2;
  const innerR = mobile ? 3 : 1;
  const preferredPitch = mobile ? 14 : 8;
  const innerPad = (mobile ? 4 : 2) + outerR;
  const usableSpan = Math.max(0, ledBar.w - innerPad * 2);
  const pitch = count > 1 ? Math.min(preferredPitch, usableSpan / (count - 1)) : 0;
  const centerX = ledBar.x + (ledBar.w - 1) / 2;
  const centerY = ledBar.y + (ledBar.h - 1) / 2;
  const startX = centerX - ((count - 1) * pitch) / 2;
  const pips: CoinMeterPip[] = [];
  for (let i = 0; i < count; i += 1) {
    pips.push({
      cx: Math.round(startX + i * pitch),
      cy: Math.round(centerY),
      outerR,
      innerR,
    });
  }
  return {
    blueLabel: {
      x: cab.x + a.blueCoinCircle.cx * cab.w,
      y: cab.y + a.blueCoinCircle.cy * cab.h,
      size: tileSize,
      maxWidth: tileMaxW,
    },
    redLabel: {
      x: cab.x + a.redCoinCircle.cx * cab.w,
      y: cab.y + a.redCoinCircle.cy * cab.h,
      size: tileSize,
      maxWidth: tileMaxW,
    },
    countBox,
    countLabel: {
      x: countBox.x + countBox.w / 2,
      y: countBox.y + countBox.h * 0.54,
      size: mobile ? 8.8 : 5.8,
      maxWidth: countBox.w - (mobile ? 6 : 4),
    },
    ledBar,
    pips,
  };
}

export interface CrankProgressArc {
  cx: number;
  cy: number;
  radius: number;
  lineWidth: number;
  innerEdgeRadius: number;
  outerEdgeRadius: number;
}

export function computeCrankProgressArc(
  cab: { x: number; y: number; w: number; h: number },
  mobile: boolean,
): CrankProgressArc {
  const a = BANDAI_ANCHORS;
  const cx = cab.x + a.crank.cx * cab.w;
  const cy = cab.y + a.crank.cy * cab.h;
  const crankOuterR = a.crank.outerR * cab.w;
  // Embed cleanly on the outer rim of the blue crank bezel (inside its dark outline,
  // outside the yellow directional arrows) so it never encroaches on leftSticker or coinLedBar.
  const radius = crankOuterR - (mobile ? 0.8 : 0.45);
  const lineWidth = mobile ? 3.0 : 1.8;
  return {
    cx,
    cy,
    radius,
    lineWidth,
    innerEdgeRadius: radius - lineWidth / 2,
    outerEdgeRadius: radius + lineWidth / 2,
  };
}

export class MachineViewRenderer {
  hitAreas: MachineHitAreas = {
    coinSlot: { x: 0, y: 0, w: 0, h: 0 },
    returnBtn: { x: 0, y: 0, w: 0, h: 0 },
    crankCenter: { x: 0, y: 0, r: 36 },
    flap: { x: 0, y: 0, w: 0, h: 0 },
    cabinet: { x: 0, y: 0, w: 0, h: 0 },
    openingCapsule: { x: 0, y: 0, r: 42 },
    quickExchangeBtn: { x: 0, y: 0, w: 0, h: 0 },
  };

  shakeTime = 0;
  shakeMag = 0;
  coinDropAnim = 0;
  returnBtnAnim = 0;
  returnCoinAnim = 0;
  returnCoinCount = 0;
  flashAlpha = 0;
  flashColor = '#ffffff';
  confetti: ConfettiParticle[] = [];
  private activeDrop: CapsuleDropState | null = null;

  startCapsuleDrop(
    item: CapsuleItemDefinition,
    startDomeX: number,
    startDomeY: number,
    startAngle: number,
  ): void {
    this.activeDrop = {
      item,
      elapsed: 0,
      domeStartX: startDomeX,
      domeStartY: startDomeY,
      domeAngle: startAngle,
      chuteX: 0.24,
      chuteY: -1.55,
      chuteVx: -0.68,
      chuteVy: 2.2,
      chuteAngle: startAngle + 1.4,
      chuteVa: -8.5,
      bounces: 0,
      rattlePlayed: false,
      settled: false,
    };
  }

  clearCapsuleDrop(): void {
    this.activeDrop = null;
  }

  isCapsuleDropping(): boolean {
    return Boolean(this.activeDrop && !this.activeDrop.settled);
  }

  triggerShake(mag: number, duration = 0.1): void {
    this.shakeMag = Math.min(2.0, Math.max(this.shakeMag, mag));
    this.shakeTime = Math.min(0.24, Math.max(this.shakeTime, duration));
  }

  triggerCoinDrop(): void {
    this.coinDropAnim = 0.38;
  }

  triggerCoinReturn(coinCount: number): void {
    this.returnBtnAnim = 0.18;
    if (coinCount > 0) {
      this.returnCoinCount = Math.min(3, Math.floor(coinCount));
      this.returnCoinAnim = 0.48;
    }
  }

  triggerRevealBurst(rarity: CapsuleItemDefinition['rarity'], cx: number, cy: number): void {
    if (rarity === 'N') {
      this.spawnConfetti(cx, cy, 18, ['#ffffff', '#ffe866', '#47f0ff']);
      return;
    }
    if (rarity === 'R' || rarity === 'SR') {
      this.flashAlpha = rarity === 'SR' ? 0.38 : 0.24;
      this.flashColor = '#fff0a6';
      this.triggerShake(rarity === 'SR' ? 1.4 : 1.0, 0.14);
      this.spawnConfetti(cx, cy, rarity === 'SR' ? 34 : 24, ['#ffe866', '#ff70a6', '#47f0ff', '#ffffff']);
      return;
    }
    this.flashAlpha = 0.56;
    this.flashColor = '#7cf7e4';
    this.triggerShake(1.8, 0.22);
    this.spawnConfetti(cx, cy, 60, [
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
      const spd = 65 + Math.random() * 145;
      this.confetti.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        color: palette[i % palette.length],
        size: Math.random() > 0.5 ? 4 : 3,
        life: 0.72 + Math.random() * 0.5,
      });
    }
  }

  update(dt: number, callbacks?: { onChuteBounce?: (intensity: number) => void }): void {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeMag = 0;
    }
    if (this.coinDropAnim > 0) this.coinDropAnim = Math.max(0, this.coinDropAnim - dt);
    if (this.returnBtnAnim > 0) this.returnBtnAnim = Math.max(0, this.returnBtnAnim - dt);
    if (this.returnCoinAnim > 0) this.returnCoinAnim = Math.max(0, this.returnCoinAnim - dt);
    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.1);

    // 3-stage physical capsule drop & multi-bounce chute simulation
    if (this.activeDrop && !this.activeDrop.settled) {
      const drop = this.activeDrop;
      drop.elapsed += dt;

      if (drop.elapsed >= 0.36 && !drop.rattlePlayed) {
        drop.rattlePlayed = true;
        callbacks?.onChuteBounce?.(0.32);
      }

      if (drop.elapsed >= 0.44) {
        drop.chuteVy += 26.0 * dt;
        drop.chuteY += drop.chuteVy * dt;
        drop.chuteX += drop.chuteVx * dt;
        drop.chuteAngle += drop.chuteVa * dt;

        // Gently guide toward center of curved bottom pocket
        drop.chuteX *= Math.max(0, 1 - dt * 2.2);
        drop.chuteVx *= Math.max(0, 1 - dt * 1.4);

        if (drop.chuteY >= 0.26) {
          drop.chuteY = 0.26;
          if (drop.bounces === 0) {
            drop.chuteVy = -Math.abs(drop.chuteVy) * 0.42;
            drop.chuteVx *= 0.62;
            drop.chuteVa *= 0.58;
            drop.bounces = 1;
            callbacks?.onChuteBounce?.(0.95);
            this.triggerShake(0.55, 0.07);
          } else if (drop.bounces === 1) {
            drop.chuteVy = -Math.abs(drop.chuteVy) * 0.34;
            drop.chuteVx *= 0.45;
            drop.chuteVa *= 0.45;
            drop.bounces = 2;
            callbacks?.onChuteBounce?.(0.48);
          } else {
            drop.chuteVy = 0;
            drop.chuteVx = 0;
            drop.chuteVa = 0;
            drop.chuteX = 0;
            drop.settled = true;
          }
        }
      }

      // Safety cap so phase can never stall on backgrounded/slow tabs
      if (drop.elapsed >= 1.15) {
        drop.chuteX = 0;
        drop.chuteY = 0.26;
        drop.chuteVx = 0;
        drop.chuteVy = 0;
        drop.chuteVa = 0;
        drop.settled = true;
      }
    }

    for (let i = this.confetti.length - 1; i >= 0; i -= 1) {
      const p = this.confetti[i];
      p.vy += 220 * dt;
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
    const chassisImg = getArtImage('chassis');

    const shakeX = this.shakeTime > 0 ? Math.round((Math.random() - 0.5) * this.shakeMag * 2) : 0;
    const shakeY = this.shakeTime > 0 ? Math.round((Math.random() - 0.5) * this.shakeMag * 2) : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // ── 1. Blurred/Dimmed Indoor Electronics Store Background ─────────
    if (drawShopBackground(ctx, width, height, mobile, 4)) {
      fillPx(ctx, -4, -4, width + 8, height + 8, 'rgba(18, 16, 36, 0.58)');
    } else {
      drawDitherRect(ctx, -4, -4, width + 8, height + 8, '#2b2645', weather.skyTop, 2);
    }

    // Native exact-aspect hero Bandai Capsule Station placement
    const cabH = mobile ? 592 : 344;
    const cabW = Math.round(cabH * BANDAI_ASPECT); // 182 on PC (1:1 native!), 313 on Mobile
    const cab = mobile
      ? { x: Math.round((width - cabW) / 2), y: 36, w: cabW, h: cabH }
      : { x: 64, y: 8, w: cabW, h: cabH };
    this.hitAreas.cabinet = cab;
    this.hitAreas.quickExchangeBtn = { x: 0, y: 0, w: 0, h: 0 };

    // ── 2. Flush Neighboring Bandai Capsule Station Slices ────────────
    if (chassisImg) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, mobile ? width : 308, height);
      ctx.clip();
      const leftX = cab.x - cab.w;
      const rightX = cab.x + cab.w;
      this.drawDimNeighbor(ctx, chassisImg, leftX, cab.y, cab.w, cab.h, 'posterDecor1', state, timeSec);
      this.drawDimNeighbor(ctx, chassisImg, rightX, cab.y, cab.w, cab.h, 'posterDecor2', state, timeSec);
      ctx.restore();
    }

    // ── 3. Compute Exact Anchor Rects from Measured Chassis Coordinates ─
    const a = BANDAI_ANCHORS;
    const dome = {
      x: cab.x + a.dome.x * cab.w,
      y: cab.y + a.dome.y * cab.h,
      w: a.dome.w * cab.w,
      h: a.dome.h * cab.h,
    };
    const posterRect = {
      x: cab.x + a.poster.x * cab.w,
      y: cab.y + a.poster.y * cab.h,
      w: a.poster.w * cab.w,
      h: a.poster.h * cab.h,
    };
    const crankCx = cab.x + a.crank.cx * cab.w;
    const crankCy = cab.y + a.crank.cy * cab.h;
    const crankOuterR = a.crank.outerR * cab.w;
    const crankInnerR = a.crank.innerR * cab.w;
    const coinCx = cab.x + a.coinSlot.cx * cab.w;
    const coinCy = cab.y + a.coinSlot.cy * cab.h;
    const coinR = a.coinSlot.r * cab.w;
    const retRect = {
      x: cab.x + a.returnBtn.x * cab.w,
      y: cab.y + a.returnBtn.y * cab.h,
      w: a.returnBtn.w * cab.w,
      h: a.returnBtn.h * cab.h,
    };
    const chuteCx = cab.x + a.chuteHole.cx * cab.w;
    const chuteCy = cab.y + a.chuteHole.cy * cab.h;
    const chuteR = a.chuteHole.r * cab.w;

    this.hitAreas.coinSlot = {
      x: coinCx - coinR - 6,
      y: coinCy - coinR - 6,
      w: (coinR + 6) * 2,
      h: (coinR + 6) * 2,
    };
    this.hitAreas.returnBtn = {
      x: retRect.x - 5,
      y: retRect.y - 4,
      w: retRect.w + 10,
      h: retRect.h + 8,
    };
    this.hitAreas.crankCenter = { x: crankCx, y: crankCy, r: crankOuterR + 10 };
    this.hitAreas.flap = {
      x: chuteCx - chuteR - 6,
      y: chuteCy - chuteR - 6,
      w: (chuteR + 6) * 2,
      h: (chuteR + 6) * 2,
    };

    // ── 4. Layer 1: Live 2D Capsules + Ad Poster BEHIND Alpha-Cut Dome ─
    ctx.save();
    ctx.beginPath();
    ctx.rect(dome.x, dome.y, dome.w, dome.h);
    ctx.clip();

    drawDitherRect(ctx, dome.x, dome.y, dome.w, dome.h, '#48567a', '#1f263b', 2);

    // Subtle dimmed back-wall capsules peeking behind poster sides & lower tray
    const itemMap = getMachineItemMap(machine);
    const shells = (machine.items.length > 16 ? machine.items.slice(0, 16) : machine.items).map((it) => it.shell);
    if (sim.capsules.length > 0) {
      const sideRows = mobile ? 7 : 5;
      for (let r = 0; r < sideRows; r += 1) {
        const sy = dome.y + 18 + r * (mobile ? 30 : 21);
        ctx.globalAlpha = 0.65;
        drawPixelCapsule(ctx, dome.x + (mobile ? 18 : 11), sy, mobile ? 12 : 7, shells[(r * 2) % shells.length], 0.3, timeSec);
        drawPixelCapsule(ctx, dome.x + dome.w - (mobile ? 18 : 11), sy, mobile ? 12 : 7, shells[(r * 2 + 1) % shells.length], -0.4, timeSec);
        ctx.globalAlpha = 1;
      }
      for (let c = 0; c < 6; c += 1) {
        ctx.globalAlpha = 0.32;
        const bx = dome.x + 20 + c * ((dome.w - 40) / 5);
        drawPixelCapsule(ctx, bx, dome.y + dome.h - (mobile ? 28 : 16), mobile ? 12 : 8, shells[c % shells.length], c * 0.4, timeSec);
        ctx.globalAlpha = 1;
      }
    }

    // Foreground LIVE resting 2D physical capsules (completely still when idle!)
    const chamTop = posterRect.y + posterRect.h - (mobile ? 4 : 2);
    const chamH = dome.y + dome.h - chamTop - 4;
    const capsuleR = mobile ? 14 : 9;
    for (const c of sim.capsules) {
      const item = itemMap.get(c.itemId);
      if (!item) continue;
      const px = dome.x + dome.w / 2 + c.x * ((dome.w - 22) * 0.46);
      const py = chamTop + chamH / 2 + c.y * (chamH * 0.45);
      drawPixelCapsule(ctx, px, py, capsuleR, item.shell, c.angle, timeSec);
    }

    // Stage 1: Dropping capsule accelerates smoothly down out of the dome funnel opening
    if (this.activeDrop && this.activeDrop.elapsed < 0.30) {
      const t = Math.min(1, this.activeDrop.elapsed / 0.28);
      const easeIn = t * t;
      const normX = this.activeDrop.domeStartX * (1 - 0.75 * easeIn);
      const normY = this.activeDrop.domeStartY + (1.55 - this.activeDrop.domeStartY) * easeIn;
      const dx = dome.x + dome.w / 2 + normX * ((dome.w - 22) * 0.46);
      const dy = chamTop + chamH / 2 + normY * (chamH * 0.45);
      drawPixelCapsule(
        ctx,
        dx,
        dy,
        capsuleR,
        this.activeDrop.item.shell,
        this.activeDrop.domeAngle + t * 2.8,
        timeSec,
      );
    }

    // Glossy mounted Product Ad Poster (uses Nano Banana artwork PNG when ready!)
    this.drawAdPoster(ctx, labels, posterRect.x, posterRect.y, posterRect.w, posterRect.h, machine, state, mobile);

    // Subtle specular reflection sweeping over dome interior
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.moveTo(dome.x + 12, dome.y);
    ctx.lineTo(dome.x + (mobile ? 38 : 24), dome.y);
    ctx.lineTo(dome.x + 6, dome.y + dome.h);
    ctx.lineTo(dome.x - 14, dome.y + dome.h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // ── 5. Layer 2: Stamp Nano Banana Bandai Capsule Station Chassis ───
    if (chassisImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(chassisImg, cab.x, cab.y, cab.w, cab.h);
    } else {
      drawRoundedRect(ctx, cab.x, cab.y, cab.w, cab.h, 8, '#f4f5f7', '#1e2236', 2);
    }

    // Sold-out banner across lower dome window
    if (isSoldOut) {
      const sy = dome.y + dome.h * 0.78;
      drawBevelBox(ctx, dome.x + 16, sy - 13, dome.w - 32, 26, '#d12640', '#ff8099', '#610c1b');
      labels.drawText(s.canvasSoldOut, dome.x + dome.w / 2, sy, {
        size: mobile ? 14 : 11,
        color: '#ffffff',
        align: 'center',
        baseline: 'middle',
        bold: true,
        outline: '#4f0b19',
      });
    }

    // ── 6. Layer 3: Dynamic Interactive Controls & Crisp Hi-DPI Labels ─
    const blink = Math.floor(timeSec * 3.5) % 2 === 0;
    const unlocked = phase === 'cranking';
    const totalCoinsNeeded = Math.round(machine.priceYen / 100);
    const paidCoins = Math.round(coinsInsertedYen / 100);

    // Top-left stacked coin indicator: [100 | 圓/円] -> [N枚 / Nまい] -> [recessed LED bar]
    const meter = computeCoinMeterLayout(cab, mobile, totalCoinsNeeded);
    labels.drawText('100', meter.blueLabel.x, meter.blueLabel.y, {
      size: meter.blueLabel.size,
      color: '#ffffff',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: meter.blueLabel.maxWidth,
    });
    labels.drawText(s.canvasYenUnit, meter.redLabel.x, meter.redLabel.y, {
      size: meter.redLabel.size,
      color: '#ffffff',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: meter.redLabel.maxWidth,
    });
    labels.drawText(`${totalCoinsNeeded}${s.canvasCoinUnit}`, meter.countLabel.x, meter.countLabel.y, {
      size: meter.countLabel.size,
      color: '#182038',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: meter.countLabel.maxWidth,
    });
    drawBevelBox(
      ctx,
      meter.ledBar.x,
      meter.ledBar.y,
      meter.ledBar.w,
      meter.ledBar.h,
      '#222838',
      '#151924',
      '#4b556b',
      '#4f4a45',
    );
    meter.pips.forEach((pip, i) => {
      const lit = i < paidCoins || unlocked;
      drawPixelCircle(ctx, pip.cx, pip.cy, pip.outerR, '#111521');
      drawPixelCircle(ctx, pip.cx, pip.cy, pip.innerR, lit ? '#49e67c' : '#58647c');
      if (lit) {
        fillPx(
          ctx,
          pip.cx - (mobile ? 1 : 0),
          pip.cy - 1,
          mobile ? 2 : 1,
          mobile ? 2 : 1,
          '#c9ffdc',
        );
      }
    });

    // Top-center blue arrow pill ("投幣口" / "投入")
    labels.drawText(
      s.canvasCoinSlotArrow.replace('→', ''),
      cab.x + (a.arrowPill.x + a.arrowPill.w * 0.42) * cab.w,
      cab.y + (a.arrowPill.y + a.arrowPill.h / 2) * cab.h,
      {
        size: mobile ? 7.6 : 5.0,
        color: '#ffe45e',
        align: 'center',
        baseline: 'middle',
        bold: true,
        maxWidth: a.arrowPill.w * cab.w * 0.78,
      },
    );

    // Automatic red sold-out shutter covering circular coin slot!
    if (isSoldOut) {
      drawPixelCircle(ctx, coinCx, coinCy, coinR + 1, '#d12640');
      drawPixelCircle(ctx, coinCx, coinCy, coinR - 1, '#b81d37');
      labels.drawText(s.canvasSoldOut, coinCx, coinCy, {
        size: mobile ? 7.5 : 5.2,
        color: '#ffffff',
        align: 'center',
        baseline: 'middle',
        bold: true,
        maxWidth: coinR * 2 - 4,
      });
    } else if (this.coinDropAnim > 0) {
      const dropY = coinCy - 10 + (1 - this.coinDropAnim / 0.38) * 16;
      drawPixelCoin(ctx, coinCx, dropY, mobile ? 7 : 5);
    }

    // Blue oval "返却" button label (highlights bright cyan when refundable, red on reject!)
    const canReturnCoins =
      phase === 'coin_rejected' ||
      (coinsInsertedYen > 0 && (phase === 'ready' || (phase === 'cranking' && crank.angleDeg < 15)));
    const pressOff = this.returnBtnAnim > 0 ? 1.2 : 0;
    if (phase === 'coin_rejected') {
      drawRoundedRect(ctx, retRect.x - 1, retRect.y - 1 + pressOff, retRect.w + 2, retRect.h + 2, retRect.w / 2, '#e8384f', '#ffd2d9', 1.2);
    } else if (canReturnCoins) {
      drawRoundedRect(ctx, retRect.x - 1, retRect.y - 1 + pressOff, retRect.w + 2, retRect.h + 2, retRect.w / 2, '#3b63a3', '#7ec8ff', 1.4);
    }
    labels.drawText(s.canvasReturnBtn, retRect.x + retRect.w / 2, retRect.y + retRect.h / 2 + pressOff, {
      size: mobile ? 7.8 : 5.2,
      color: '#ffffff',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: retRect.w - 2,
    });

    // Refunded coins clinking down into the lower-right return pocket (返却口)
    if (this.returnCoinAnim > 0) {
      const pX = cab.x + 0.715 * cab.w;
      const pY = cab.y + 0.835 * cab.h;
      const progress = 1 - this.returnCoinAnim / 0.48;
      for (let i = 0; i < this.returnCoinCount; i += 1) {
        const localT = Math.max(0, Math.min(1, (progress - i * 0.14) / 0.68));
        if (localT <= 0) continue;
        const dropY = pY - 12 + localT * 14 - Math.sin(localT * Math.PI) * 5;
        const spreadX = (i - (this.returnCoinCount - 1) / 2) * (mobile ? 8 : 5);
        drawPixelCoin(ctx, pX + spreadX, dropY, mobile ? 6 : 4);
      }
    }

    // Left white instruction decal ("投幣後右轉" / "右へ回す")
    const lBox = {
      x: cab.x + a.leftSticker.x * cab.w,
      y: cab.y + a.leftSticker.y * cab.h,
      w: a.leftSticker.w * cab.w,
      h: a.leftSticker.h * cab.h,
    };
    labels.drawText(s.canvasTurnGuide, lBox.x + lBox.w / 2, lBox.y + lBox.h / 2, {
      size: mobile ? 8.2 : 5.2,
      color: '#1b2238',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: lBox.w - 4,
    });

    // Right yellow caution sticker ("注意")
    const cBox = {
      x: cab.x + a.cautionSticker.x * cab.w,
      y: cab.y + a.cautionSticker.y * cab.h,
      w: a.cautionSticker.w * cab.w,
      h: a.cautionSticker.h * cab.h,
    };
    labels.drawText(s.canvasCaution, cBox.x + cBox.w / 2, cBox.y + cBox.h * 0.56, {
      size: mobile ? 9.5 : 6.2,
      color: '#2b1e08',
      align: 'center',
      baseline: 'middle',
      bold: true,
    });

    // ── 7. 360° Rotating Sculpted White Bandai Turn-Knob inside Blue Ring ──
    if (unlocked && crank.angleDeg > 0) {
      const progressArc = computeCrankProgressArc(cab, mobile);
      ctx.save();
      ctx.strokeStyle = crank.jammed ? '#ff4f6e' : '#49e67c';
      ctx.lineWidth = progressArc.lineWidth;
      ctx.beginPath();
      ctx.arc(
        progressArc.cx,
        progressArc.cy,
        progressArc.radius,
        -Math.PI / 2,
        -Math.PI / 2 + (crank.angleDeg * Math.PI) / 180,
      );
      ctx.stroke();
      ctx.restore();
    }

    const rad = (crank.angleDeg * Math.PI) / 180;
    const knobHalfLen = crankInnerR - (mobile ? 3 : 2);
    const knobHalfW = mobile ? 14 : 8.5;
    // Soft cast shadow rotating inside the cream dish
    ctx.save();
    ctx.translate(crankCx + 2, crankCy + 4);
    ctx.rotate(rad);
    drawRoundedRect(ctx, -knobHalfLen, -knobHalfW, knobHalfLen * 2, knobHalfW * 2, knobHalfW, 'rgba(30, 36, 58, 0.28)');
    ctx.restore();
    // Molded pure-white Bandai rotary wing bar
    ctx.save();
    ctx.translate(crankCx, crankCy);
    ctx.rotate(rad);
    drawRoundedRect(ctx, -knobHalfLen, -knobHalfW, knobHalfLen * 2, knobHalfW * 2, knobHalfW, '#fafbfe', '#6d778f', 1.4);
    fillPx(ctx, -knobHalfLen + 6, 2, knobHalfLen * 2 - 12, knobHalfW - 4, '#d1d8e6');
    fillPx(ctx, -knobHalfLen + 6, -knobHalfW + 2, knobHalfLen * 2 - 12, 2, '#ffffff');
    drawPixelCircle(ctx, 0, 0, mobile ? 6 : 4, '#ccd4e3');
    drawPixelCircle(ctx, 0, 0, mobile ? 3 : 2, '#929eb5');
    fillPx(ctx, knobHalfLen - (mobile ? 16 : 10), -2, mobile ? 4 : 3, 4, unlocked ? '#1e56cc' : '#b2bccf');
    ctx.restore();

    // ── 8. Bottom-Left Circular Tunnel Dispense Hole + Unopened Capsule ─
    const pocketCapR = mobile ? 19 : 11;
    const drawPocketShadow = (sx: number, distToFloorNorm: number): void => {
      const proximity = Math.max(0.18, Math.min(1, 1 - distToFloorNorm * 0.65));
      ctx.save();
      ctx.fillStyle = `rgba(6, 7, 16, ${0.52 * proximity})`;
      ctx.beginPath();
      ctx.ellipse(
        sx,
        chuteCy + chuteR * 0.26 + pocketCapR * 0.78,
        pocketCapR * (0.55 + 0.45 * proximity),
        Math.max(2, pocketCapR * 0.28 * proximity),
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();
    };

    const showDroppingInChute = Boolean(this.activeDrop && this.activeDrop.elapsed >= 0.44);
    const showRestingInChute = !showDroppingInChute && phase === 'dispensed' && Boolean(activeItem);

    if (showDroppingInChute || showRestingInChute) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(chuteCx, chuteCy, chuteR * 0.96, 0, Math.PI * 2);
      ctx.clip();

      if (showDroppingInChute && this.activeDrop) {
        const cx = chuteCx + this.activeDrop.chuteX * chuteR;
        const cy = chuteCy + this.activeDrop.chuteY * chuteR;
        drawPocketShadow(cx, Math.max(0, 0.26 - this.activeDrop.chuteY));
        drawPixelCapsule(
          ctx,
          cx,
          cy,
          pocketCapR,
          this.activeDrop.item.shell,
          this.activeDrop.chuteAngle,
          timeSec,
        );
      } else if (activeItem) {
        // Calmly resting capsule nestled in the pocket floor (zero perpetual floating!)
        const restAngle = this.activeDrop ? this.activeDrop.chuteAngle : 0.18;
        drawPocketShadow(chuteCx, 0);
        drawPixelCapsule(ctx, chuteCx, chuteCy + chuteR * 0.26, pocketCapR, activeItem.shell, restAngle, timeSec);
        if (Math.floor(timeSec * 2.5) % 4 === 0) {
          drawPixelSparkle(ctx, chuteCx - pocketCapR * 0.45, chuteCy + chuteR * 0.26 - pocketCapR * 0.52, 2.5, '#fff4b8');
        }
      }

      // Upper dark tunnel hood overhang shadow so capsule visibly drops out from beneath the chute roof
      fillPx(ctx, chuteCx - chuteR, chuteCy - chuteR, chuteR * 2, chuteR * 0.48, 'rgba(8, 10, 20, 0.52)');
      ctx.restore();

      if (phase === 'dispensed') {
        labels.drawBadge(s.canvasTake, chuteCx, chuteCy - chuteR - 9, {
          size: mobile ? 10.5 : 8.5,
          color: '#211608',
          bg: '#ecc259',
          border: '#2c2e38',
          padX: 5,
          padY: 1.5,
          minWidth: mobile ? 56 : 44,
        });
      }
    } else {
      labels.drawText(s.canvasPush, chuteCx, chuteCy + 4, {
        size: mobile ? 11.5 : 8.5,
        color: '#d4ddf0',
        align: 'center',
        baseline: 'middle',
        bold: true,
        outline: '#121624',
      });
    }

    // ── 9. Diegetic Active-Part Highlights ────────────────────────────
    if (blink) {
      if (phase === 'ready' && !isSoldOut) {
        drawCornerBrackets(ctx, coinCx - coinR - 4, coinCy - coinR - 4, (coinR + 4) * 2, (coinR + 4) * 2, '#ffe45e', 6, 2);
      } else if (phase === 'coin_rejected') {
        drawCornerBrackets(ctx, retRect.x - 4, retRect.y - 3, retRect.w + 8, retRect.h + 6, '#ff4f6e', 5, 2);
      } else if (phase === 'cranking' && !crank.jammed) {
        labels.drawBadge(s.canvasTurn, crankCx, crankCy + crankOuterR + (mobile ? 15 : 11), {
          size: mobile ? 10.5 : 8,
          color: '#1a1129',
          bg: '#ffe45e',
          border: '#1a1129',
          padX: 5,
          padY: 1.2,
        });
      } else if (phase === 'dispensed') {
        drawCornerBrackets(ctx, chuteCx - chuteR - 5, chuteCy - chuteR - 5, (chuteR + 5) * 2, (chuteR + 5) * 2, '#ffe45e', 8, 2);
      }
    }

    // ── 10. Diegetic In-Canvas Wallet & Inserted-Coin Tray ────────────
    if (!mobile) {
      this.renderPcLineupStand(ctx, labels, machine, state, sim, coinsInsertedYen, timeSec);
    } else {
      const wx = 16;
      const wy = 6;
      const ww = 328;
      const wh = 24;
      drawBevelBox(ctx, wx, wy, ww, wh, '#21242b', '#b8a582', '#13151a', '#383f45');
      if (state.freePlay) {
        drawPixelSparkle(ctx, wx + 16, wy + 12, 4, '#ecc259');
        labels.drawText(s.freePlayChip, wx + 26, wy + 12, {
          size: 10,
          color: '#ecc259',
          baseline: 'middle',
          bold: true,
        });
      } else {
        drawPixelCoin(ctx, wx + 14, wy + 12, 5);
        labels.drawText(`×${state.coins100}`, wx + 24, wy + 12, {
          size: 10.5,
          color: state.coins100 === 0 ? '#e87872' : '#ecc259',
          baseline: 'middle',
          bold: true,
        });
        drawPixelBill(ctx, wx + 76, wy + 8, 16, 8);
        labels.drawText(`×${state.bills1000}`, wx + 96, wy + 12, {
          size: 10,
          color: '#8fd9bf',
          baseline: 'middle',
          bold: true,
        });
      }
      if (coinsInsertedYen > 0) {
        labels.drawBadge(s.walletInsertedLabel(paidCoins, totalCoinsNeeded), wx + ww - 48, wy + 12, {
          size: 8.8,
          color: '#102621',
          bg: '#68c9a8',
          border: '#234a3d',
          padX: 4,
          padY: 1,
          minWidth: 66,
        });
      } else if (!state.freePlay && state.coins100 === 0) {
        const bx = wx + ww - 76;
        const by = wy + 3;
        const bw = 72;
        const bh = 18;
        this.hitAreas.quickExchangeBtn = { x: bx, y: by, w: bw, h: bh };
        drawBevelBox(ctx, bx, by, bw, bh, state.bills1000 > 0 ? '#328c6e' : '#574e3d', '#d8c28e', '#1c2420', '#2b2418');
        labels.drawText(state.bills1000 > 0 ? s.walletQuickExchange : s.topUpShortBtn, bx + bw / 2, by + bh / 2, {
          size: 8.8,
          color: '#f5efe0',
          align: 'center',
          baseline: 'middle',
          bold: true,
        });
      }
    }

    // ── 11. Opening Closed Capsule Centerpiece (zero spoilers!) ───────
    if (phase === 'opening' && activeItem) {
      fillPx(ctx, -4, -4, width + 8, height + 8, 'rgba(10, 7, 24, 0.72)');
      const cx = Math.round(width / 2);
      const cy = Math.round(height / 2) - 10;
      const r = mobile ? 54 : 46;
      this.hitAreas.openingCapsule = { x: cx, y: cy, r: r + 22 };
      const wobble = Math.sin(timeSec * 14) * 1.8;
      drawPixelSparkle(ctx, cx - r - 12, cy - r + 12, 7, '#ffe45e');
      drawPixelSparkle(ctx, cx + r + 12, cy + r - 12, 7, '#47f0ff');
      drawPixelCapsule(ctx, cx + wobble, cy, r, activeItem.shell, 0, timeSec);
      fillPx(ctx, cx - r + 6, cy, r * 2 - 12, 3, blink ? '#ffe45e' : '#ffffff');
      labels.drawText(s.canvasPop, cx, cy + r + 22, {
        size: 14,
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

  private drawDimNeighbor(
    ctx: CanvasRenderingContext2D,
    chassisImg: HTMLImageElement,
    x: number,
    y: number,
    w: number,
    h: number,
    posterKey: 'posterDecor1' | 'posterDecor2',
    state: GameState,
    timeSec: number,
  ): void {
    const a = BANDAI_ANCHORS;
    const dx = x + a.dome.x * w;
    const dy = y + a.dome.y * h;
    const dw = a.dome.w * w;
    const dh = a.dome.h * h;
    fillPx(ctx, dx, dy, dw, dh, '#2c3650');
    const poster = getArtImage(posterKey);
    if (poster) {
      ctx.drawImage(poster, x + a.poster.x * w, y + a.poster.y * h, a.poster.w * w, a.poster.h * h);
    }
    drawPixelCapsule(ctx, dx + 14, dy + dh - 14, 9, { topColor: '#ffd866', bottomColor: '#ff70a6' }, 0, timeSec);
    drawPixelCapsule(ctx, dx + dw - 14, dy + dh - 14, 9, { topColor: '#7cf0c7', bottomColor: '#47a3ff' }, 0, timeSec);
    ctx.drawImage(chassisImg, x, y, w, h);
    fillPx(ctx, x, y, w, h, 'rgba(18, 16, 38, 0.42)');
    fillPx(ctx, x, y, w, h, WEATHERS[state.weather].fgWash);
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
    const posterImg = getPosterImage(machine.posterUrl);

    fillPx(ctx, x + 2, y + 2, w, h, 'rgba(10, 12, 26, 0.35)');
    if (posterImg) {
      ctx.drawImage(posterImg, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w) - 1, Math.round(h) - 1);
    } else {
      // Fallback procedural poster for custom machines without posterUrl yet
      drawBevelBox(ctx, x, y, w, h, t.dpBgTop, '#ffffff', t.dpBgBottom, '#171329');
      [0, 1, 2, 3].forEach((idx, pos) => {
        const it = machine.items[idx];
        if (it) drawItemSprite(ctx, it.visual, x + 10 + pos * 34, y + h - 32, 24, false);
      });
    }

    // Crisp Hi-DPI overlay title + 全7種 + red/yellow ¥ price seal
    labels.drawText(pickLocaleText(machine.title, state.locale), x + 7, y + (mobile ? 9 : 6), {
      size: mobile ? 14 : 9.8,
      color: '#ffffff',
      outline: '#140b24',
      outlineWidth: 1.1,
      bold: true,
      maxWidth: w - (mobile ? 56 : 38),
    });
    const badgeCx = machine.items.length >= 100 ? x + (mobile ? 48 : 34) : x + (mobile ? 34 : 23);
    labels.drawBadge(s.canvasAllSeries(machine.items.length), badgeCx, y + (mobile ? 34 : 23), {
      size: mobile ? 9.5 : 6.8,
      color: '#1b1129',
      bg: '#ffe45e',
      border: '#1b1129',
      padX: 4,
      padY: 1,
    });

    const sealR = mobile ? 23 : 16;
    const sealCx = x + w - sealR - 4;
    const sealCy = y + h - sealR - 4;
    drawPixelCircle(ctx, sealCx, sealCy, sealR + 2, '#1a0c1e');
    drawPixelCircle(ctx, sealCx, sealCy, sealR + 1, '#ffe45e');
    drawPixelCircle(ctx, sealCx, sealCy, sealR - 1, '#e02b46');
    labels.drawText(`¥${machine.priceYen}`, sealCx, sealCy, {
      size: mobile ? 12.5 : 9,
      color: '#fff9d6',
      align: 'center',
      baseline: 'middle',
      bold: true,
      outline: '#690b1d',
      outlineWidth: 0.7,
    });
  }

  private renderPcLineupStand(
    ctx: CanvasRenderingContext2D,
    labels: LabelLayer,
    machine: MachineDefinition,
    state: GameState,
    sim: DrumSimulation,
    coinsInsertedYen: number,
    timeSec: number,
  ): void {
    const s = getStrings(state.locale);
    const px = 316;
    const py = 14;
    const pw = 308;
    const ph = 332;
    const t = machine.theme;
    const total = getMachineDrumTotal(machine);
    const progress = getMachineProgress(state, machine);

    drawBevelBox(ctx, px, py, pw, ph, '#262a34', '#c9b68c', '#14171d', '#1c1f26');
    drawDitherRect(ctx, px + 4, py + 4, pw - 8, ph - 8, '#202634', '#171c28', 2);

    labels.drawText(`${machine.code} ${s.canvasLineupTitle}`, px + 16, py + 12, {
      size: 14,
      color: '#ecc259',
      shadow: '#12151c',
      bold: true,
      maxWidth: 210,
    });
    drawPixelAscii(ctx, `¥${machine.priceYen}`, px + pw - 16, py + 16, '#8fd9bf', 2, 'right', '#12151c');
    labels.drawText(pickLocaleText(machine.title, state.locale), px + 16, py + 34, {
      size: 11,
      color: '#f3ede0',
      maxWidth: pw - 32,
    });
    fillPx(ctx, px + 14, py + 56, pw - 28, 2, '#b8a582');

    const itemCount = machine.items.length;
    if (itemCount > 15) {
      const itemMap = getMachineItemMap(machine);
      const unlocked: CapsuleItemDefinition[] = [];
      for (const itemId of Object.keys(state.everObtained)) {
        if (!state.everObtained[itemId]) continue;
        const found = itemMap.get(itemId);
        if (found) unlocked.push(found);
      }
      unlocked.sort(
        (a, b) => RARITY_PRIORITY[b.rarity] - RARITY_PRIORITY[a.rarity] || a.no.localeCompare(b.no),
      );
      const showcase: CapsuleItemDefinition[] = [];
      const pickedIds = new Set<string>();
      for (const entry of unlocked) {
        if (showcase.length >= 4) break;
        showcase.push(entry);
        pickedIds.add(entry.id);
      }
      for (let i = 0; i < machine.items.length && showcase.length < 4; i += 1) {
        const candidate = machine.items[i];
        if (!pickedIds.has(candidate.id)) {
          showcase.push(candidate);
          pickedIds.add(candidate.id);
        }
      }

      showcase.forEach((item, idx) => {
        const cx = px + 18 + idx * 70;
        const cy = py + 68;
        const isUnlocked = Boolean(state.everObtained[item.id]);
        drawBevelBox(
          ctx,
          cx,
          cy,
          62,
          76,
          isUnlocked ? 'rgba(255,255,255,0.16)' : 'rgba(10,8,24,0.42)',
          item.rarity === 'SECRET' ? '#ffd84d' : isUnlocked ? t.dpBorder : '#4d5375',
          '#140e29',
        );
        const bob = isUnlocked && item.rarity === 'SECRET' ? Math.round(Math.sin(timeSec * 3.5) * 1.5) : 0;
        drawItemSprite(ctx, item.visual, cx + 11, cy + 12 + bob, 40, !isUnlocked);
        drawPixelAscii(
          ctx,
          item.no,
          cx + 31,
          cy + 58,
          item.rarity === 'SECRET' ? '#ffd84d' : isUnlocked ? '#ffffff' : '#858db0',
          1,
          'center',
        );
      });

      const noticeX = px + 14;
      const noticeY = py + 152;
      const noticeW = pw - 28;
      const noticeH = 80;
      const counts = getMachineRarityCounts(machine);
      const breakdown = (['N', 'R', 'SR', 'SECRET'] as const)
        .filter((r) => counts[r] > 0)
        .map((r) => `${s.rarityNames[r]} ${counts[r]}`)
        .join(' · ');
      const pctStr = progress.total > 0 ? ((progress.collected / progress.total) * 100).toFixed(2) : '0.00';

      drawBevelBox(ctx, noticeX, noticeY, noticeW, noticeH, '#191c24', '#70685a', '#0f1117');
      labels.drawText(s.canvasMegaPoolOmitted(itemCount, Math.max(0, itemCount - 4)), noticeX + noticeW / 2, noticeY + 20, {
        size: 11.5,
        color: '#ecc259',
        align: 'center',
        baseline: 'middle',
        bold: true,
        maxWidth: noticeW - 16,
      });
      labels.drawText(breakdown, noticeX + noticeW / 2, noticeY + 42, {
        size: 9.5,
        color: '#dce6ff',
        align: 'center',
        baseline: 'middle',
        maxWidth: noticeW - 16,
      });
      labels.drawText(s.canvasMegaPoolRate(pctStr), noticeX + noticeW / 2, noticeY + 62, {
        size: 10,
        color: '#8fd9bf',
        align: 'center',
        baseline: 'middle',
        bold: true,
        maxWidth: noticeW - 16,
      });
    } else {
      const gridCfg =
        itemCount <= 8
          ? { cols: 4, gridX: px + 18, gridY: py + 70, cellW: 70, cellH: 88, boxW: 62, boxH: 78, spriteSize: 40, spritePadY: 12, labelY: 58 }
          : itemCount <= 10
            ? { cols: 5, gridX: px + 14, gridY: py + 68, cellW: 57, cellH: 86, boxW: 52, boxH: 78, spriteSize: 36, spritePadY: 13, labelY: 59 }
            : (() => {
                const cols = Math.ceil(itemCount / 3);
                const cellW = Math.floor(280 / cols);
                const boxW = Math.max(32, cellW - 4);
                const cellH = 59;
                const boxH = 54;
                const spriteSize = Math.min(30, boxW - 8);
                return { cols, gridX: px + 14, gridY: py + 66, cellW, cellH, boxW, boxH, spriteSize, spritePadY: 6, labelY: 41 };
              })();

      machine.items.forEach((item, idx) => {
        const col = idx % gridCfg.cols;
        const row = Math.floor(idx / gridCfg.cols);
        const cx = gridCfg.gridX + col * gridCfg.cellW;
        const cy = gridCfg.gridY + row * gridCfg.cellH;
        const unlocked = Boolean(state.everObtained[item.id]);

        drawBevelBox(
          ctx,
          cx,
          cy,
          gridCfg.boxW,
          gridCfg.boxH,
          unlocked ? 'rgba(255,255,255,0.16)' : 'rgba(10,8,24,0.42)',
          item.rarity === 'SECRET' ? '#ffd84d' : unlocked ? t.dpBorder : '#4d5375',
          '#140e29',
        );
        const bob = unlocked && item.rarity === 'SECRET' ? Math.round(Math.sin(timeSec * 3.5) * 1.5) : 0;
        const spriteX = cx + Math.floor((gridCfg.boxW - gridCfg.spriteSize) / 2);
        drawItemSprite(ctx, item.visual, spriteX, cy + gridCfg.spritePadY + bob, gridCfg.spriteSize, !unlocked);
        drawPixelAscii(
          ctx,
          item.no,
          cx + Math.floor(gridCfg.boxW / 2),
          cy + gridCfg.labelY,
          item.rarity === 'SECRET' ? '#ffd84d' : unlocked ? '#ffffff' : '#858db0',
          1,
          'center',
        );
      });
    }

    // Diegetic in-canvas wallet & inserted-coin tray directly above stock/progress bar
    const walletY = py + ph - 88;
    const walletH = 34;
    const totalNeeded = Math.max(1, Math.round(machine.priceYen / 100));
    const paidCoins = Math.round(coinsInsertedYen / 100);
    drawBevelBox(ctx, px + 14, walletY, pw - 28, walletH, '#191c24', '#70685a', '#0f1117');
    if (state.freePlay) {
      drawPixelSparkle(ctx, px + 30, walletY + walletH / 2, 4.5, '#ecc259');
      labels.drawText(s.freePlayChip, px + 42, walletY + walletH / 2, {
        size: 11.5,
        color: '#ecc259',
        baseline: 'middle',
        bold: true,
      });
    } else {
      drawPixelCoin(ctx, px + 29, walletY + walletH / 2, 5.5);
      labels.drawText(`×${state.coins100}`, px + 40, walletY + walletH / 2, {
        size: 12,
        color: state.coins100 === 0 ? '#e87872' : '#ecc259',
        baseline: 'middle',
        bold: true,
      });
      drawPixelBill(ctx, px + 96, walletY + walletH / 2 - 4, 16, 8);
      labels.drawText(`×${state.bills1000}`, px + 116, walletY + walletH / 2, {
        size: 11,
        color: '#8fd9bf',
        baseline: 'middle',
        bold: true,
      });
    }
    if (coinsInsertedYen > 0) {
      labels.drawBadge(s.walletInsertedLabel(paidCoins, totalNeeded), px + pw - 58, walletY + walletH / 2, {
        size: 9.2,
        color: '#102621',
        bg: '#68c9a8',
        border: '#234a3d',
        padX: 5,
        padY: 1.5,
        minWidth: 70,
      });
    } else if (!state.freePlay && state.coins100 === 0) {
      const bx = px + pw - 90;
      const by = walletY + 6;
      const bw = 70;
      const bh = 22;
      this.hitAreas.quickExchangeBtn = { x: bx, y: by, w: bw, h: bh };
      drawBevelBox(ctx, bx, by, bw, bh, state.bills1000 > 0 ? '#328c6e' : '#574e3d', '#d8c28e', '#1c2420', '#2b2418');
      labels.drawText(state.bills1000 > 0 ? s.walletQuickExchange : s.topUpShortBtn, bx + bw / 2, by + bh / 2, {
        size: 9.5,
        color: '#f5efe0',
        align: 'center',
        baseline: 'middle',
        bold: true,
      });
    }

    const barY = py + ph - 46;
    drawBevelBox(ctx, px + 14, barY, pw - 28, 32, '#191c24', '#70685a', '#0f1117');
    labels.drawText(`${s.canvasStockWord} ${sim.capsules.length}/${total}`, px + 24, barY + 16, {
      size: 11.5,
      color: '#8fd9bf',
      baseline: 'middle',
      bold: true,
    });
    labels.drawText(
      progress.complete ? s.canvasAllDone : `${s.canvasSetWord} ${progress.collected}/${progress.total}`,
      px + pw - 24,
      barY + 16,
      {
        size: 11.5,
        color: progress.complete ? '#ecc259' : '#f3ede0',
        align: 'right',
        baseline: 'middle',
        bold: true,
      },
    );
  }
}

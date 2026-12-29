import { ERAS, WEATHERS } from '../content/eras.ts';
import { getMachineDrumTotal } from '../content/machines/schema.ts';
import type { CapsuleItemDefinition, MachineDefinition } from '../content/machines/schema.ts';
import { drawItemSprite } from '../content/sprites.ts';
import type { DrumSimulation } from '../engine/capsulePhysics.ts';
import type { CrankController } from '../engine/crankInput.ts';
import {
  drawBevelBox,
  drawDitherRect,
  drawPixelAscii,
  drawPixelCapsule,
  drawPixelCircle,
  drawPixelCoin,
  drawPixelSparkle,
  fillPx,
} from '../engine/pixelRenderer.ts';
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

export class MachineViewRenderer {
  hitAreas: MachineHitAreas = {
    coinSlot: { x: 0, y: 0, w: 0, h: 0 },
    crankCenter: { x: 0, y: 0, r: 24 },
    flap: { x: 0, y: 0, w: 0, h: 0 },
    cabinet: { x: 0, y: 0, w: 0, h: 0 },
    openingCapsule: { x: 0, y: 0, r: 30 },
  };

  shakeTime = 0;
  shakeMag = 0;
  coinDropAnim = 0;
  capsuleCrackProgress = 0;
  flashAlpha = 0;
  flashColor = '#ffffff';
  confetti: ConfettiParticle[] = [];

  triggerShake(mag: number, duration = 0.22): void {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  triggerCoinDrop(): void {
    this.coinDropAnim = 0.45;
  }

  triggerRevealBurst(rarity: CapsuleItemDefinition['rarity'], cx: number, cy: number): void {
    if (rarity === 'N') {
      this.spawnConfetti(cx, cy, 14, ['#ffffff', '#ffe866', '#47f0ff']);
      return;
    }
    if (rarity === 'R' || rarity === 'SR') {
      this.flashAlpha = rarity === 'SR' ? 0.55 : 0.35;
      this.flashColor = '#fff0a6';
      this.triggerShake(rarity === 'SR' ? 4 : 2.5, 0.28);
      this.spawnConfetti(cx, cy, rarity === 'SR' ? 32 : 20, ['#ffe866', '#ff70a6', '#47f0ff', '#ffffff']);
      return;
    }
    // SECRET jackpot explosion!
    this.flashAlpha = 0.8;
    this.flashColor = '#7cf7e4';
    this.triggerShake(5.5, 0.48);
    this.spawnConfetti(cx, cy, 56, [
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
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 42 + Math.random() * 115;
      this.confetti.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        color: palette[i % palette.length],
        size: Math.random() > 0.5 ? 3 : 2,
        life: 0.75 + Math.random() * 0.55,
      });
    }
  }

  update(dt: number, phase: PullPhase): void {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeMag = 0;
    }
    if (this.coinDropAnim > 0) this.coinDropAnim = Math.max(0, this.coinDropAnim - dt);
    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.9);

    if (phase === 'opening') {
      this.capsuleCrackProgress = Math.min(1, this.capsuleCrackProgress + dt * 2.5);
    } else {
      this.capsuleCrackProgress = 0;
    }

    for (let i = this.confetti.length - 1; i >= 0; i -= 1) {
      const p = this.confetti[i];
      p.vy += 180 * dt;
      p.vx *= 0.985;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.confetti.splice(i, 1);
    }
  }

  render(
    ctx: CanvasRenderingContext2D,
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
    const era = ERAS[state.era];
    const weather = WEATHERS[state.weather];

    const shakeX = this.shakeTime > 0 ? Math.round((Math.random() - 0.5) * this.shakeMag * 2) : 0;
    const shakeY = this.shakeTime > 0 ? Math.round((Math.random() - 0.5) * this.shakeMag * 2) : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // 1. Soft atmospheric backdrop
    drawDitherRect(ctx, -6, -6, width + 12, height + 12, era.wallTop, weather.skyTop, 2);
    // Arcade carpet/grid accent
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    for (let gx = 0; gx < width; gx += 16) ctx.fillRect(gx, 0, 1, height);
    for (let gy = 0; gy < height; gy += 16) ctx.fillRect(0, gy, width, 1);

    // Layout cabinet geometry differently for Mobile Portrait vs PC Landscape
    const cab = mobile
      ? { x: 24, y: 12, w: width - 48, h: height - 22 }
      : { x: 34, y: 10, w: 184, h: height - 18 };
    this.hitAreas.cabinet = cab;

    const t = machine.theme;
    // Contact shadow behind cabinet
    fillPx(ctx, cab.x + 5, cab.y + 6, cab.w, cab.h, 'rgba(8, 5, 18, 0.5)');
    // Main plastic/metal body
    drawBevelBox(ctx, cab.x, cab.y, cab.w, cab.h, t.body, t.bodyHi, t.bodyShade);
    fillPx(ctx, cab.x + 3, cab.y + 3, 5, cab.h - 6, t.accent);
    fillPx(ctx, cab.x + cab.w - 8, cab.y + 3, 5, cab.h - 6, t.accent);

    // Mini DP Header strip inside cabinet
    const dpH = mobile ? 42 : 34;
    const dpX = cab.x + 12;
    const dpY = cab.y + (mobile ? 8 : 6);
    const dpW = cab.w - 24;
    drawDitherRect(ctx, dpX, dpY, dpW, dpH, t.dpBgTop, t.dpBgBottom, 1);
    fillPx(ctx, dpX, dpY, dpW, 2, t.dpBorder);
    fillPx(ctx, dpX, dpY + dpH - 2, dpW, 2, t.dpBorder);
    drawPixelAscii(ctx, machine.code, dpX + 8, dpY + (mobile ? 10 : 5), '#ffe866', 2, 'left', '#140c29');
    drawPixelAscii(
      ctx,
      `¥${machine.priceYen}`,
      dpX + dpW - 8,
      dpY + (mobile ? 10 : 5),
      '#ffffff',
      2,
      'right',
      '#140c29',
    );
    drawPixelAscii(
      ctx,
      `${machine.year} MODEL`,
      Math.round(dpX + dpW / 2),
      dpY + dpH - (mobile ? 10 : 11),
      t.dpBorder,
      1,
      'center',
    );

    // Clear Acrylic Dome (Live 2D Physics!)
    const domeX = cab.x + 12;
    const domeY = dpY + dpH + (mobile ? 6 : 5);
    const domeW = cab.w - 24;
    const domeH = mobile ? 168 : 92;
    drawBevelBox(ctx, domeX, domeY, domeW, domeH, '#14172b', '#e8f5ff', '#4b587a');
    drawDitherRect(ctx, domeX + 2, domeY + 2, domeW - 4, domeH - 4, '#293052', '#121526', 2);

    // Subtle interior funnel walls
    ctx.strokeStyle = 'rgba(200, 224, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(domeX + 3, domeY + domeH - 18);
    ctx.lineTo(domeX + domeW / 2 - 14, domeY + domeH - 3);
    ctx.moveTo(domeX + domeW - 3, domeY + domeH - 18);
    ctx.lineTo(domeX + domeW / 2 + 14, domeY + domeH - 3);
    ctx.stroke();

    // Render all live capsules clipped inside dome
    ctx.save();
    ctx.beginPath();
    ctx.rect(domeX + 2, domeY + 2, domeW - 4, domeH - 4);
    ctx.clip();
    const itemMap = new Map(machine.items.map((it) => [it.id, it]));
    const capsulePxR = mobile ? 12 : 9;
    for (const c of sim.capsules) {
      const item = itemMap.get(c.itemId);
      if (!item) continue;
      const px = domeX + domeW / 2 + c.x * (domeW * 0.43);
      const py = domeY + domeH / 2 + c.y * (domeH * 0.43);
      drawPixelCapsule(ctx, px, py, capsulePxR, item.shell, c.angle, timeSec);
    }
    ctx.restore();

    // Acrylic glare stripes
    fillPx(ctx, domeX + 7, domeY + 6, 4, domeH - 30, 'rgba(255,255,255,0.18)');
    fillPx(ctx, domeX + 14, domeY + 6, 2, 22, 'rgba(255,255,255,0.2)');
    if (sim.capsules.length === 0 && sim.pendingRefillIds.length === 0) {
      drawBevelBox(ctx, domeX + 18, domeY + Math.round(domeH / 2) - 14, domeW - 36, 28, '#c92646', '#ff8099', '#5e0f20');
      drawPixelAscii(ctx, 'SOLD OUT', Math.round(domeX + domeW / 2), domeY + Math.round(domeH / 2) - 6, '#ffffff', 2, 'center', '#3b0915');
    }

    // Lower mechanical faceplate
    const plateY = domeY + domeH + 6;
    const plateH = cab.y + cab.h - plateY - 8;
    drawBevelBox(ctx, cab.x + 12, plateY, cab.w - 24, plateH, t.bodyShade, t.bodyHi, '#2e2747');

    // Coin slot box on left of faceplate
    const coinBoxW = mobile ? 56 : 50;
    const coinBoxH = mobile ? 72 : 56;
    const coinX = cab.x + 20;
    const coinY = plateY + (mobile ? 12 : 6);
    this.hitAreas.coinSlot = { x: coinX - 6, y: coinY - 6, w: coinBoxW + 12, h: coinBoxH + 12 };
    drawBevelBox(ctx, coinX, coinY, coinBoxW, coinBoxH, '#d8e0ed', '#ffffff', '#6d7894');
    // Vertical coin slit
    fillPx(ctx, coinX + Math.round(coinBoxW / 2) - 4, coinY + 12, 8, mobile ? 32 : 22, '#171426');
    fillPx(ctx, coinX + Math.round(coinBoxW / 2) - 1, coinY + 15, 2, mobile ? 26 : 16, '#8796b5');
    // Coin LED indicator
    const unlocked = phase === 'cranking';
    const blink = Math.floor(timeSec * 4) % 2 === 0;
    const ledCol = unlocked ? '#5cff7d' : phase === 'coin_rejected' ? '#ff5c77' : blink ? '#ffe866' : '#9c7d22';
    drawPixelCircle(ctx, coinX + Math.round(coinBoxW / 2), coinY + 6, 3, '#1a142e');
    drawPixelCircle(ctx, coinX + Math.round(coinBoxW / 2), coinY + 6, 2, ledCol);
    // Coin price tag
    drawPixelAscii(
      ctx,
      `${coinsInsertedYen}/${machine.priceYen}`,
      coinX + Math.round(coinBoxW / 2),
      coinY + coinBoxH - (mobile ? 12 : 14),
      '#1e2438',
      1,
      'center',
    );
    if (this.coinDropAnim > 0) {
      const dropY = coinY + 2 + (1 - this.coinDropAnim / 0.45) * 18;
      drawPixelCoin(ctx, coinX + Math.round(coinBoxW / 2), dropY, 6);
    }

    // 360° Ribbed Crank Handle (BIG & tactile!)
    const crankR = mobile ? 46 : 26;
    const crankCx = cab.x + cab.w - (mobile ? 68 : 52);
    const crankCy = plateY + (mobile ? 56 : 34);
    this.hitAreas.crankCenter = { x: crankCx, y: crankCy, r: crankR + 12 };

    // Bezel ring
    drawPixelCircle(ctx, crankCx, crankCy, crankR + 5, '#19122e');
    drawPixelCircle(ctx, crankCx, crankCy, crankR + 2, unlocked ? '#ffe866' : '#b7c2d9');
    drawPixelCircle(ctx, crankCx, crankCy, crankR - 1, '#f4f7ff');

    // Progress arc when cranking
    if (unlocked && crank.angleDeg > 0) {
      ctx.strokeStyle = crank.jammed ? '#ff4f6e' : '#3ef09e';
      ctx.lineWidth = mobile ? 5 : 4;
      ctx.beginPath();
      ctx.arc(
        crankCx,
        crankCy,
        crankR + 7,
        -Math.PI / 2,
        -Math.PI / 2 + (crank.angleDeg * Math.PI) / 180,
      );
      ctx.stroke();
    }

    // Rotating bar handle
    const rad = (crank.angleDeg * Math.PI) / 180;
    ctx.save();
    ctx.translate(crankCx, crankCy);
    ctx.rotate(rad);
    drawBevelBox(ctx, -crankR + 4, -8, crankR * 2 - 8, 16, t.accent, '#ffffff', '#221542');
    // Center rivet
    drawPixelCircle(ctx, 0, 0, 6, '#e8eef7');
    drawPixelCircle(ctx, 0, 0, 3, '#525f82');
    // Directional arrow indicator showing clockwise spin
    fillPx(ctx, crankR - 16, -3, 6, 6, '#ffe866');
    ctx.restore();

    if (unlocked && !crank.jammed && blink) {
      drawPixelAscii(ctx, 'TURN', crankCx, crankCy + crankR + 6, '#ffe866', 1, 'center', '#140c29');
    }

    // Dispense Flap Chute at bottom
    const flapW = mobile ? cab.w - 64 : 112;
    const flapH = mobile ? 58 : 30;
    const flapX = Math.round(cab.x + (cab.w - flapW) / 2);
    const flapY = cab.y + cab.h - flapH - (mobile ? 16 : 13);
    this.hitAreas.flap = { x: flapX - 6, y: flapY - 6, w: flapW + 12, h: flapH + 12 };

    drawBevelBox(ctx, flapX, flapY, flapW, flapH, '#161326', '#7c8cb3', '#090712');
    // Translucent frosted flap highlight
    fillPx(ctx, flapX + 4, flapY + 4, flapW - 8, Math.round(flapH * 0.45), 'rgba(205, 224, 255, 0.16)');
    if (phase === 'dispensed' && activeItem) {
      const bounce = Math.abs(Math.sin(timeSec * 8)) * 4;
      drawPixelCapsule(
        ctx,
        flapX + flapW / 2,
        flapY + flapH / 2 + 2 - bounce,
        mobile ? 18 : 12,
        activeItem.shell,
        0.2,
        timeSec,
      );
      if (blink) {
        drawPixelAscii(ctx, 'GET!', Math.round(flapX + flapW / 2), flapY - 10, '#ffe866', 1, 'center', '#140c29');
      }
    } else {
      drawPixelAscii(
        ctx,
        'PUSH',
        Math.round(flapX + flapW / 2),
        flapY + Math.round(flapH / 2) - 3,
        '#7d8aad',
        1,
        'center',
      );
    }

    // PC Landscape Right Panel: Zoomed Display Card (DP 台紙) showcase!
    if (!mobile) {
      this.renderPcDisplayCard(ctx, machine, state, sim, timeSec);
    }

    // Opening Capsule Centerpiece Animation
    if (phase === 'opening' && activeItem) {
      ctx.fillStyle = 'rgba(12, 8, 28, 0.72)';
      fillPx(ctx, -6, -6, width + 12, height + 12, 'rgba(12, 8, 28, 0.72)');
      const cx = Math.round(width / 2);
      const cy = Math.round(height / 2) - 10;
      const r = mobile ? 42 : 34;
      this.hitAreas.openingCapsule = { x: cx, y: cy, r: r + 18 };
      const wobble = Math.sin(timeSec * 22) * 3;
      drawPixelSparkle(ctx, cx - r - 8, cy - r + 8, 6, '#ffe866');
      drawPixelSparkle(ctx, cx + r + 8, cy + r - 12, 5, '#47f0ff');
      drawPixelCapsule(ctx, cx + wobble, cy, r, activeItem.shell, Math.sin(timeSec * 9) * 0.14, timeSec);
      drawPixelAscii(ctx, 'POP!', cx, cy + r + 14, '#ffe866', 2, 'center', '#140c29');
    }

    // Confetti particles (drawn over everything)
    for (const p of this.confetti) {
      fillPx(ctx, p.x, p.y, p.size, p.size, p.color);
    }

    // Screen flash burst on R/SR/SECRET
    if (this.flashAlpha > 0) {
      ctx.globalAlpha = this.flashAlpha;
      fillPx(ctx, -6, -6, width + 12, height + 12, this.flashColor);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  private renderPcDisplayCard(
    ctx: CanvasRenderingContext2D,
    machine: MachineDefinition,
    state: GameState,
    sim: DrumSimulation,
    timeSec: number,
  ): void {
    const px = 236;
    const py = 12;
    const pw = 228;
    const ph = 186;
    const t = machine.theme;
    const total = getMachineDrumTotal(machine);
    const progress = getMachineProgress(state, machine);

    // Classic inserted DP cardboard sheet
    drawBevelBox(ctx, px, py, pw, ph, t.dpBgTop, t.dpBorder, '#120b24', '#0b0717');
    drawDitherRect(ctx, px + 4, py + 4, pw - 8, ph - 8, t.dpBgTop, t.dpBgBottom, 2);

    // Header badge
    drawPixelAscii(ctx, `${machine.code} DP SHEET`, px + 12, py + 12, '#ffe866', 2, 'left', '#120b24');
    drawPixelAscii(ctx, `¥${machine.priceYen}`, px + pw - 12, py + 14, '#47f0ff', 2, 'right', '#120b24');
    fillPx(ctx, px + 10, py + 32, pw - 20, 2, t.dpBorder);

    // Lineup sprite grid (all 7 items cleanly previewed like a real gacha display sheet!)
    const cols = 4;
    const cellW = 50;
    const cellH = 56;
    const gridX = px + 14;
    const gridY = py + 42;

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
        44,
        48,
        unlocked ? 'rgba(255,255,255,0.14)' : 'rgba(10,8,24,0.42)',
        item.rarity === 'SECRET' ? '#ffd84d' : unlocked ? t.dpBorder : '#4d5375',
        '#140e29',
      );
      const bob = unlocked && item.rarity === 'SECRET' ? Math.round(Math.sin(timeSec * 4) * 1.5) : 0;
      drawItemSprite(ctx, item.visual, cx + 10, cy + 7 + bob, 24, !unlocked);
      drawPixelAscii(
        ctx,
        item.no,
        cx + 22,
        cy + 36,
        item.rarity === 'SECRET' ? '#ffd84d' : unlocked ? '#ffffff' : '#858db0',
        1,
        'center',
      );
    });

    // Bottom stock & completion meter inside DP sheet
    const barY = py + ph - 26;
    drawBevelBox(ctx, px + 10, barY, pw - 20, 18, '#100c22', '#4d5a80', '#06040d');
    drawPixelAscii(ctx, `STOCK ${sim.capsules.length}/${total}`, px + 18, barY + 6, '#7cf7e4', 1, 'left');
    drawPixelAscii(
      ctx,
      progress.complete ? 'COMPLETE!' : `SET ${progress.collected}/${progress.total}`,
      px + pw - 18,
      barY + 6,
      progress.complete ? '#ffd84d' : '#ffe866',
      1,
      'right',
    );
  }
}

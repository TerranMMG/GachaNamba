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
  ctx.moveTo(Math.round(x1), Math.round(y1));
  ctx.lineTo(Math.round(x2), Math.round(y2));
  ctx.lineTo(Math.round(x3), Math.round(y3));
  ctx.lineTo(Math.round(x4), Math.round(y4));
  ctx.closePath();
  ctx.fill();
}

function strokeQuad(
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
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(Math.round(x1) + 0.5, Math.round(y1) + 0.5);
  ctx.lineTo(Math.round(x2) + 0.5, Math.round(y2) + 0.5);
  ctx.lineTo(Math.round(x3) + 0.5, Math.round(y3) + 0.5);
  ctx.lineTo(Math.round(x4) + 0.5, Math.round(y4) + 0.5);
  ctx.closePath();
  ctx.stroke();
}

export class MachineViewRenderer {
  hitAreas: MachineHitAreas = {
    coinSlot: { x: 0, y: 0, w: 0, h: 0 },
    returnBtn: { x: 0, y: 0, w: 0, h: 0 },
    crankCenter: { x: 0, y: 0, r: 24 },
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

  /** Restrained tactile micro-shake (capped so UI never shakes violently) */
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
    const t = machine.theme;
    const isSoldOut = sim.capsules.length === 0 && sim.pendingRefillIds.length === 0;

    const shakeX = this.shakeTime > 0 ? Math.round((Math.random() - 0.5) * this.shakeMag * 2) : 0;
    const shakeY = this.shakeTime > 0 ? Math.round((Math.random() - 0.5) * this.shakeMag * 2) : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // ── 1. Soft Indoor Shop Aisle Backdrop ────────────────────────────
    const bgTop = state.era === '1985' ? '#4a3a2d' : state.era === '1992' ? '#2c274d' : '#2c3d54';
    const bgBot = state.era === '1985' ? '#2e221b' : weather.skyTop;
    drawDitherRect(ctx, -4, -4, width + 8, height + 8, bgTop, bgBot, 2);

    // Dimmed neighbor rack edges for aisle depth
    fillPx(ctx, 0, 14, 12, height - 14, 'rgba(218, 224, 240, 0.14)');
    fillPx(ctx, 12, 14, 1, height - 14, 'rgba(255, 255, 255, 0.12)');
    if (mobile) {
      fillPx(ctx, width - 12, 14, 12, height - 14, 'rgba(218, 224, 240, 0.12)');
    }

    // ── 2. 3/4 Pseudo-3D Modern Bandai Gashapon Station Cabinet ───────
    const depthX = 14;
    const depthY = mobile ? 9 : 8;
    const cab = mobile
      ? { x: 16, y: 20, w: 224, h: 448 }
      : { x: 24, y: 16, w: 186, h: 244 };
    this.hitAreas.cabinet = cab;

    const shellFront = state.era === '1985' ? '#f5efe4' : '#f4f6fb';
    const shellTop = state.era === '1985' ? '#fffaf0' : '#ffffff';
    const shellSide = state.era === '1985' ? '#c9bcab' : '#bdc6d9';
    const shellSideDark = state.era === '1985' ? '#a69682' : '#96a2ba';
    const shellShade = state.era === '1985' ? '#cfc2b0' : '#c0cadb';
    const outline = '#202236';

    // Cast drop shadow on shop wall/floor behind extruded cabinet
    fillQuad(
      ctx,
      cab.x + depthX + 4,
      cab.y - depthY + 6,
      cab.x + cab.w + depthX + 8,
      cab.y - depthY + 6,
      cab.x + cab.w + depthX + 8,
      cab.y + cab.h - depthY + 8,
      cab.x + 8,
      cab.y + cab.h + 8,
      'rgba(8, 5, 20, 0.45)',
    );

    // 3D Top Molded Lid (angled back-right)
    fillQuad(
      ctx,
      cab.x,
      cab.y,
      cab.x + cab.w,
      cab.y,
      cab.x + cab.w + depthX,
      cab.y - depthY,
      cab.x + depthX,
      cab.y - depthY,
      shellTop,
    );
    strokeQuad(
      ctx,
      cab.x,
      cab.y,
      cab.x + cab.w,
      cab.y,
      cab.x + cab.w + depthX,
      cab.y - depthY,
      cab.x + depthX,
      cab.y - depthY,
      outline,
    );
    // Molded lid seam & brass key-lock cylinder on top cap
    fillPx(ctx, cab.x + 8, cab.y - Math.round(depthY / 2), cab.w - 10, 1, shellShade);
    drawPixelCircle(
      ctx,
      cab.x + Math.round(cab.w / 2 + depthX * 0.45),
      cab.y - Math.round(depthY * 0.5),
      mobile ? 4 : 3,
      '#6d768d',
    );
    drawPixelCircle(
      ctx,
      cab.x + Math.round(cab.w / 2 + depthX * 0.45),
      cab.y - Math.round(depthY * 0.5),
      1,
      '#1e2030',
    );

    // 3D Right Side Molded Body Panel
    fillQuad(
      ctx,
      cab.x + cab.w,
      cab.y,
      cab.x + cab.w + depthX,
      cab.y - depthY,
      cab.x + cab.w + depthX,
      cab.y + cab.h - depthY,
      cab.x + cab.w,
      cab.y + cab.h,
      shellSide,
    );
    strokeQuad(
      ctx,
      cab.x + cab.w,
      cab.y,
      cab.x + cab.w + depthX,
      cab.y - depthY,
      cab.x + cab.w + depthX,
      cab.y + cab.h - depthY,
      cab.x + cab.w,
      cab.y + cab.h,
      outline,
    );
    // Side interlock ribs & recessed accent band
    fillQuad(
      ctx,
      cab.x + cab.w + 3,
      cab.y + Math.round(cab.h * 0.56),
      cab.x + cab.w + depthX - 3,
      cab.y + Math.round(cab.h * 0.56) - depthY + 1,
      cab.x + cab.w + depthX - 3,
      cab.y + cab.h - depthY - 12,
      cab.x + cab.w + 3,
      cab.y + cab.h - 12,
      shellSideDark,
    );

    // Front Molded Cabinet Body
    drawBevelBox(ctx, cab.x, cab.y, cab.w, cab.h, shellFront, '#ffffff', shellShade, outline);
    fillPx(ctx, cab.x + 3, cab.y + 4, 1, cab.h - 8, shellShade);
    fillPx(ctx, cab.x + cab.w - 4, cab.y + 4, 1, cab.h - 8, '#ffffff');
    drawPixelCircle(ctx, cab.x + cab.w - 10, cab.y + 3, 2, '#5c667d');

    // ── 3. Crystal-Clear 3D Polycarbonate Capsule Box ─────────────────
    const winX = mobile ? 24 : 32;
    const winY = mobile ? 28 : 22;
    const winW = mobile ? 208 : 170;
    const winH = mobile ? 206 : 112;
    const boxDepthX = 10;
    const boxDepthY = 6;

    // 3D transparent RIGHT side polycarbonate wall showing depth & inner capsules!
    fillQuad(
      ctx,
      cab.x + cab.w,
      winY,
      cab.x + cab.w + boxDepthX,
      winY - boxDepthY,
      cab.x + cab.w + boxDepthX,
      winY + winH - boxDepthY,
      cab.x + cab.w,
      winY + winH,
      '#283452',
    );
    const itemMap = new Map(machine.items.map((it) => [it.id, it]));
    const sideCount = Math.min(mobile ? 8 : 5, sim.capsules.length);
    for (let i = 0; i < sideCount; i += 1) {
      const cap = sim.capsules[i];
      const item = itemMap.get(cap.itemId);
      if (!item) continue;
      const sx = cab.x + cab.w + 4 + (i % 2) * 3;
      const sy = winY + winH - 12 - i * (mobile ? 16 : 13);
      ctx.globalAlpha = 0.65;
      drawPixelCircle(ctx, sx, sy, mobile ? 5 : 4, item.shell.bottomColor);
      drawPixelCircle(ctx, sx, sy - 1, mobile ? 4 : 3, item.shell.topColor);
      ctx.globalAlpha = 1;
    }
    fillQuad(
      ctx,
      cab.x + cab.w + 2,
      winY + 6,
      cab.x + cab.w + 5,
      winY + 3,
      cab.x + cab.w + 5,
      winY + winH - 16,
      cab.x + cab.w + 2,
      winY + winH - 13,
      'rgba(220, 240, 255, 0.25)',
    );
    strokeQuad(
      ctx,
      cab.x + cab.w,
      winY,
      cab.x + cab.w + boxDepthX,
      winY - boxDepthY,
      cab.x + cab.w + boxDepthX,
      winY + winH - boxDepthY,
      cab.x + cab.w,
      winY + winH,
      '#8ea0bf',
    );

    // Front transparent box bevel + interior recessed back box
    drawBevelBox(ctx, winX, winY, winW, winH, '#252c47', '#ffffff', '#6d7a96', '#252a40');
    drawDitherRect(ctx, winX + 3, winY + 3, winW - 6, winH - 6, '#394366', '#1a2038', 2);

    const backPad = mobile ? 10 : 8;
    ctx.strokeStyle = 'rgba(205, 224, 255, 0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      winX + backPad + 0.5,
      winY + backPad + 0.5,
      winW - backPad * 2,
      winH - backPad * 2 - 6,
    );
    ctx.beginPath();
    ctx.moveTo(winX + 3, winY + winH - 3);
    ctx.lineTo(winX + backPad, winY + winH - backPad - 5);
    ctx.moveTo(winX + winW - 3, winY + winH - 3);
    ctx.lineTo(winX + winW - backPad, winY + winH - backPad - 5);
    ctx.stroke();

    // Subtle dimmed back-pile capsules peeking behind the lower window & poster edges
    ctx.save();
    ctx.beginPath();
    ctx.rect(winX + 3, winY + 3, winW - 6, winH - 6);
    ctx.clip();
    const bgCols = machine.items.map((it) => it.shell);
    if (sim.capsules.length > 0) {
      const bgCapRows = mobile ? 3 : 2;
      for (let r = 0; r < bgCapRows; r += 1) {
        const yBg = winY + winH - 18 - r * (mobile ? 18 : 13);
        const cols = mobile ? 8 : 7;
        for (let c = 0; c < cols; c += 1) {
          const shell = bgCols[(r * 3 + c) % bgCols.length];
          const xBg = winX + 16 + c * ((winW - 32) / (cols - 1));
          ctx.globalAlpha = 0.28;
          drawPixelCapsule(ctx, xBg, yBg, mobile ? 9 : 7, shell, (c % 3) * 0.4, timeSec);
          ctx.globalAlpha = 1;
        }
      }
    }

    // Live resting 2D physical capsules in foreground lower chamber (zero idle spin!)
    const chamTop = mobile ? winY + 90 : winY + 54;
    const chamH = winY + winH - chamTop - 4;
    const capsulePxR = mobile ? 11 : 8;
    for (const c of sim.capsules) {
      const item = itemMap.get(c.itemId);
      if (!item) continue;
      const px = winX + winW / 2 + c.x * ((winW - 14) * 0.46);
      const py = chamTop + chamH / 2 + c.y * (chamH * 0.46);
      drawPixelCapsule(ctx, px, py, capsulePxR, item.shell, c.angle, timeSec);
    }
    ctx.restore();

    // ── 4. Mounted Glossy Product Advertisement Poster (台紙 / 商品広告) ──
    const poster = mobile
      ? { x: 36, y: 34, w: 184, h: 86 }
      : { x: 42, y: 26, w: 150, h: 52 };
    this.drawAdPoster(ctx, labels, poster.x, poster.y, poster.w, poster.h, machine, state, mobile);

    // Continuous diagonal glossy glass reflection sweeping across box & poster
    ctx.save();
    ctx.beginPath();
    ctx.rect(winX + 2, winY + 2, winW - 4, winH - 4);
    ctx.clip();
    fillQuad(
      ctx,
      winX + 12,
      winY,
      winX + 26,
      winY,
      winX + 4,
      winY + winH,
      winX - 8,
      winY + winH,
      'rgba(255, 255, 255, 0.13)',
    );
    fillQuad(
      ctx,
      winX + 32,
      winY,
      winX + 37,
      winY,
      winX + 18,
      winY + winH,
      winX + 13,
      winY + winH,
      'rgba(255, 255, 255, 0.11)',
    );
    ctx.restore();

    // Sold-out overlay banner inside window
    if (isSoldOut) {
      const sy = winY + Math.round(winH * 0.72);
      drawBevelBox(ctx, winX + 20, sy - 11, winW - 40, 22, '#c92646', '#ff8099', '#5e0f20');
      labels.drawText(s.canvasSoldOut, winX + winW / 2, sy, {
        size: mobile ? 11 : 10,
        color: '#ffffff',
        align: 'center',
        baseline: 'middle',
        bold: true,
        outline: '#4f0b19',
      });
    }

    // ── 5. Stepped 3D Horizontal Shoulder Ledge ───────────────────────
    const ledgeY = winY + winH;
    const ledgeH = mobile ? 7 : 5;
    fillPx(ctx, cab.x + 2, ledgeY, cab.w - 4, ledgeH, '#e9edf5');
    fillPx(ctx, cab.x + 2, ledgeY, cab.w - 4, 2, '#ffffff');
    fillPx(ctx, cab.x + 2, ledgeY + ledgeH - 1, cab.w - 4, 2, 'rgba(30, 36, 58, 0.25)');

    // ── 6. Middle Control Panel (Coin Unit + Sculpted 3D Wing Handle) ──
    const plateY = ledgeY + ledgeH;
    const plateH = cab.y + cab.h - plateY - 6;
    drawBevelBox(ctx, cab.x + 8, plateY, cab.w - 16, plateH, '#e4eaf3', '#f7f9fc', '#9ca8bf', '#363c54');

    const blink = Math.floor(timeSec * 3.5) % 2 === 0;
    const unlocked = phase === 'cranking';

    // Brushed Metal Coin Selector Plate
    const coin = mobile
      ? { x: 28, y: 250, w: 72, h: 74 }
      : { x: 34, y: 144, w: 60, h: 46 };
    this.hitAreas.coinSlot = { x: coin.x - 4, y: coin.y - 4, w: coin.w + 8, h: coin.h + 8 };

    drawBevelBox(ctx, coin.x, coin.y, coin.w, coin.h, '#cdd5e3', '#f5f8fc', '#707d96', '#282f45');
    const ledCol = isSoldOut
      ? '#ff4f6e'
      : unlocked
        ? '#49e67c'
        : phase === 'coin_rejected'
          ? '#ff4f6e'
          : blink
            ? '#ffe45e'
            : '#a3892c';
    drawPixelCircle(ctx, coin.x + 8, coin.y + 8, 3, '#1f2336');
    drawPixelCircle(ctx, coin.x + 8, coin.y + 8, 2, ledCol);
    labels.drawText(s.canvasCoinOnly, coin.x + coin.w - 4, coin.y + 8, {
      size: mobile ? 7.5 : 6.8,
      color: '#1b2136',
      align: 'right',
      baseline: 'middle',
      bold: true,
      maxWidth: coin.w - 18,
    });

    // Vertical dark coin slot OR automatic Bandai red うりきれ shutter!
    if (isSoldOut) {
      drawBevelBox(
        ctx,
        coin.x + 5,
        coin.y + (mobile ? 18 : 15),
        coin.w - 10,
        mobile ? 34 : 18,
        '#d92942',
        '#ff8597',
        '#751221',
        '#360810',
      );
      labels.drawText(s.canvasSoldOut, coin.x + coin.w / 2, coin.y + (mobile ? 35 : 24), {
        size: mobile ? 8.5 : 7,
        color: '#ffffff',
        align: 'center',
        baseline: 'middle',
        bold: true,
        maxWidth: coin.w - 14,
      });
    } else {
      const slotW = 8;
      const slotH = mobile ? 30 : 17;
      fillPx(ctx, coin.x + Math.round(coin.w / 2) - 4, coin.y + (mobile ? 19 : 15), slotW, slotH, '#161826');
      fillPx(ctx, coin.x + Math.round(coin.w / 2) - 1, coin.y + (mobile ? 22 : 17), 2, slotH - 4, '#92a0bd');
    }

    // Coin progress pips (○○ → ●● for ¥200, ○○○ → ●●● for ¥300)
    const totalCoinsNeeded = Math.round(machine.priceYen / 100);
    const paidCoins = Math.round(coinsInsertedYen / 100);
    const pipStep = mobile ? 12 : 10;
    const pipStartX = coin.x + Math.round(coin.w / 2) - ((totalCoinsNeeded - 1) * pipStep) / 2;
    const pipY = coin.y + coin.h - (mobile ? 10 : 7);
    for (let i = 0; i < totalCoinsNeeded; i += 1) {
      const lit = i < paidCoins || unlocked;
      drawPixelCircle(ctx, pipStartX + i * pipStep, pipY, mobile ? 4 : 3, '#1f2438');
      drawPixelCircle(ctx, pipStartX + i * pipStep, pipY, mobile ? 3 : 2, lit ? '#5cff8a' : '#4f5773');
    }

    if (this.coinDropAnim > 0) {
      const dropY = coin.y + 12 + (1 - this.coinDropAnim / 0.38) * 14;
      drawPixelCoin(ctx, coin.x + Math.round(coin.w / 2), dropY, 5);
    }

    // Physical "返却" button below coin selector plate
    const ret = mobile
      ? { x: 28, y: 330, w: 72, h: 24 }
      : { x: 34, y: 193, w: 60, h: 16 };
    this.hitAreas.returnBtn = { x: ret.x - 2, y: ret.y - 2, w: ret.w + 4, h: ret.h + 4 };
    drawBevelBox(
      ctx,
      ret.x,
      ret.y,
      ret.w,
      ret.h,
      phase === 'coin_rejected' ? '#ff5c77' : '#d6deeb',
      '#ffffff',
      '#6d7894',
      '#2d334a',
    );
    labels.drawText(s.canvasReturnBtn, ret.x + ret.w / 2, ret.y + ret.h / 2, {
      size: mobile ? 9 : 7.5,
      color: phase === 'coin_rejected' ? '#ffffff' : '#1f263b',
      align: 'center',
      baseline: 'middle',
      bold: true,
    });

    // Small brass service keyhole between coin box & handle
    drawPixelCircle(ctx, coin.x + coin.w + 7, coin.y + coin.h - 4, 4, '#b8c1d4');
    drawPixelCircle(ctx, coin.x + coin.w + 7, coin.y + coin.h - 4, 2, '#1f2336');

    // Deeply Sculpted 3D Bandai Bow-Tie Wing Handle
    const crankCx = mobile ? 172 : 152;
    const crankCy = mobile ? 302 : 175;
    const crankR = mobile ? 42 : 26;
    this.hitAreas.crankCenter = { x: crankCx, y: crankCy, r: crankR + 10 };

    // Concave recessed circular bezel dish with top-left shadow & bottom-right highlight
    drawPixelCircle(ctx, crankCx, crankCy, crankR + 5, '#434a63');
    drawPixelCircle(ctx, crankCx, crankCy, crankR + 3, unlocked ? '#ffe45e' : '#c0cadb');
    drawPixelCircle(ctx, crankCx, crankCy, crankR + 1, '#9ea8bd');
    drawPixelCircle(ctx, crankCx + 1, crankCy + 1, crankR - 1, '#f7f9fc');
    drawPixelCircle(ctx, crankCx, crankCy, crankR - 4, '#dde3ef');

    // Molded clockwise tick dots around dish
    for (let deg = 0; deg < 360; deg += 90) {
      const a = (deg * Math.PI) / 180;
      const mx = crankCx + Math.cos(a) * (crankR - 2);
      const my = crankCy + Math.sin(a) * (crankR - 2);
      fillPx(ctx, mx - 1, my - 1, 2, 2, unlocked ? '#e09f1f' : '#9aa6bd');
    }

    // Active rotation progress ring
    if (unlocked && crank.angleDeg > 0) {
      ctx.strokeStyle = crank.jammed ? '#ff4f6e' : '#24c772';
      ctx.lineWidth = mobile ? 4 : 3;
      ctx.beginPath();
      ctx.arc(
        crankCx,
        crankCy,
        crankR + 6,
        -Math.PI / 2,
        -Math.PI / 2 + (crank.angleDeg * Math.PI) / 180,
      );
      ctx.stroke();
    }

    // Rotating cast drop shadow + contoured bow-tie wing handle
    const rad = (crank.angleDeg * Math.PI) / 180;
    const drawWingShape = (fill: string, ox: number, oy: number): void => {
      ctx.save();
      ctx.translate(crankCx + ox, crankCy + oy);
      ctx.rotate(rad);
      const halfLen = crankR - 3;
      const tipH = mobile ? 10 : 7;
      const hubR = mobile ? 15 : 10;
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(-halfLen, -tipH);
      ctx.lineTo(-hubR, -Math.round(tipH * 0.65));
      ctx.lineTo(hubR, -Math.round(tipH * 0.65));
      ctx.lineTo(halfLen, -tipH);
      ctx.lineTo(halfLen, tipH);
      ctx.lineTo(hubR, Math.round(tipH * 0.65));
      ctx.lineTo(-hubR, Math.round(tipH * 0.65));
      ctx.lineTo(-halfLen, tipH);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    drawWingShape('rgba(28, 32, 52, 0.30)', 2, 3);
    drawWingShape('#2b3148', 0, 0);
    ctx.save();
    ctx.translate(crankCx, crankCy);
    ctx.rotate(rad);
    const halfLen = crankR - 4;
    const tipH = mobile ? 9 : 6;
    const hubR = mobile ? 14 : 9;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-halfLen, -tipH);
    ctx.lineTo(halfLen, -tipH);
    ctx.lineTo(halfLen, 0);
    ctx.lineTo(-halfLen, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#cfd7e6';
    ctx.beginPath();
    ctx.moveTo(-halfLen, 0);
    ctx.lineTo(halfLen, 0);
    ctx.lineTo(halfLen, tipH);
    ctx.lineTo(-halfLen, tipH);
    ctx.closePath();
    ctx.fill();
    // Molded finger grip ridges on both wing tips
    fillPx(ctx, -halfLen + 5, -tipH + 2, 2, tipH * 2 - 4, '#b5bfd4');
    fillPx(ctx, -halfLen + 9, -tipH + 2, 2, tipH * 2 - 4, '#b5bfd4');
    fillPx(ctx, halfLen - 7, -tipH + 2, 2, tipH * 2 - 4, '#b5bfd4');
    fillPx(ctx, halfLen - 11, -tipH + 2, 2, tipH * 2 - 4, '#b5bfd4');
    // Rounded center boss with theme-colored metallic medallion
    drawPixelCircle(ctx, 0, 0, hubR + 1, '#2b3148');
    drawPixelCircle(ctx, 0, 0, hubR, '#eef2fa');
    drawPixelCircle(ctx, 0, 0, Math.max(4, hubR - 3), t.accent);
    fillPx(ctx, -2, -2, 2, 2, '#ffffff');
    fillPx(ctx, halfLen - 16, -2, 3, 4, unlocked ? '#ffe45e' : '#ffffff');
    ctx.restore();

    // ── 7. Deep 3D Recessed Dispense Chute ("押す" translucent flap) ───
    const flap = mobile
      ? { x: 36, y: 382, w: 184, h: 64 }
      : { x: 42, y: 217, w: 148, h: 33 };
    this.hitAreas.flap = { x: flap.x - 4, y: flap.y - 4, w: flap.w + 8, h: flap.h + 8 };

    drawBevelBox(ctx, flap.x - 3, flap.y - 2, flap.w + 6, flap.h + 5, '#cfd6e6', '#ffffff', '#7e8ba6', '#252a40');
    fillPx(ctx, flap.x, flap.y, flap.w, flap.h, '#141724');
    fillQuad(ctx, flap.x, flap.y, flap.x + 8, flap.y + 6, flap.x + 8, flap.y + flap.h - 4, flap.x, flap.y + flap.h, '#282d42');
    fillQuad(
      ctx,
      flap.x + flap.w,
      flap.y,
      flap.x + flap.w - 8,
      flap.y + 6,
      flap.x + flap.w - 8,
      flap.y + flap.h - 4,
      flap.x + flap.w,
      flap.y + flap.h,
      '#282d42',
    );
    fillQuad(
      ctx,
      flap.x + 8,
      flap.y + flap.h - 4,
      flap.x + flap.w - 8,
      flap.y + flap.h - 4,
      flap.x + flap.w,
      flap.y + flap.h,
      flap.x,
      flap.y + flap.h,
      '#3a425e',
    );

    fillPx(ctx, flap.x + 6, flap.y + 3, flap.w - 12, flap.h - 8, 'rgba(185, 210, 240, 0.14)');
    fillPx(ctx, flap.x + 10, flap.y + 5, flap.w - 20, 2, 'rgba(255, 255, 255, 0.18)');
    fillPx(ctx, flap.x + 10, flap.y + flap.h - 10, flap.w - 20, 1, 'rgba(255, 255, 255, 0.14)');

    if (phase === 'dispensed' && activeItem) {
      const bounce = Math.abs(Math.sin(timeSec * 6)) * 2.5;
      drawPixelCapsule(
        ctx,
        flap.x + flap.w / 2,
        flap.y + flap.h / 2 + 1 - bounce,
        mobile ? 16 : 10,
        activeItem.shell,
        0.18,
        timeSec,
      );
      labels.drawBadge(s.canvasTake, flap.x + flap.w / 2, flap.y - 7, {
        size: mobile ? 9.5 : 8,
        color: '#1a1129',
        bg: '#ffe45e',
        border: '#1a1129',
        padX: 5,
        padY: 1.5,
      });
    } else {
      labels.drawText(s.canvasPush, flap.x + flap.w / 2, flap.y + flap.h / 2, {
        size: mobile ? 10.5 : 8.5,
        color: '#cbd6ed',
        align: 'center',
        baseline: 'middle',
        bold: true,
      });
    }

    // ── 8. Diegetic Active-Part Highlight ─────────────────────────────
    if (blink) {
      if (phase === 'ready' && !isSoldOut) {
        drawCornerBrackets(ctx, coin.x - 3, coin.y - 3, coin.w + 6, coin.h + 6, '#ffe45e', 6, 2);
      } else if (phase === 'coin_rejected') {
        drawCornerBrackets(ctx, ret.x - 3, ret.y - 3, ret.w + 6, ret.h + 6, '#ff4f6e', 5, 2);
      } else if (phase === 'cranking' && !crank.jammed) {
        labels.drawBadge(s.canvasTurn, crankCx, crankCy + crankR + (mobile ? 11 : 9), {
          size: mobile ? 9 : 7.5,
          color: '#1a1129',
          bg: '#ffe45e',
          border: '#1a1129',
          padX: 4,
          padY: 1,
        });
      } else if (phase === 'dispensed') {
        drawCornerBrackets(ctx, flap.x - 4, flap.y - 3, flap.w + 8, flap.h + 6, '#ffe45e', 7, 2);
      }
    }

    // ── 9. PC Right-Hand Spoiler-Free Lineup Panel ────────────────────
    if (!mobile) {
      this.renderPcLineupStand(ctx, labels, machine, state, sim, timeSec);
    }

    // ── 10. Opening Closed Capsule Centerpiece (zero spoilers!) ───────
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

    // Confetti burst
    for (const p of this.confetti) {
      fillPx(ctx, p.x, p.y, p.size, p.size, p.color);
    }

    // Brief flash on R / SR / SECRET
    if (this.flashAlpha > 0) {
      ctx.globalAlpha = this.flashAlpha;
      fillPx(ctx, -4, -4, width + 8, height + 8, this.flashColor);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  /**
   * Glossy commercial Japanese gachapon ad poster ("台紙") clipped inside the front polycarbonate window.
   */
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

    fillPx(ctx, x + 2, y + 2, w, h, 'rgba(10, 12, 26, 0.35)');
    drawBevelBox(ctx, x, y, w, h, t.dpBgTop, '#ffffff', t.dpBgBottom, '#171329');
    drawDitherRect(ctx, x + 2, y + 2, w - 4, h - 4, t.dpBgTop, t.dpBgBottom, 1);

    // Diagonal vivid pop-art ribbon behind featured toys
    fillQuad(
      ctx,
      x + 2,
      y + Math.round(h * 0.54),
      x + w - 2,
      y + Math.round(h * 0.30),
      x + w - 2,
      y + h - 2,
      x + 2,
      y + h - 2,
      t.accent,
    );
    fillQuad(
      ctx,
      x + 2,
      y + Math.round(h * 0.54),
      x + w - 2,
      y + Math.round(h * 0.30),
      x + w - 2,
      y + Math.round(h * 0.34),
      x + 2,
      y + Math.round(h * 0.58),
      '#ffffff',
    );

    // Subtle radial spotlight circle behind hero toy
    const heroX = x + Math.round(w * 0.25);
    const heroY = y + Math.round(h * 0.68);
    drawPixelCircle(ctx, heroX, heroY, mobile ? 18 : 11, 'rgba(255, 250, 200, 0.28)');

    // 4 real pixel-art miniature toy illustrations arranged like a real gacha ad sheet!
    const showcaseIndices = [0, 1, 3, 5];
    const iconSize = mobile ? 24 : 18;
    const startX = x + (mobile ? 8 : 6);
    const stepX = mobile ? 34 : 26;
    const iconY = y + h - iconSize - (mobile ? 8 : 5);
    showcaseIndices.forEach((itemIdx, pos) => {
      const it = machine.items[itemIdx];
      if (!it) return;
      drawItemSprite(ctx, it.visual, startX + pos * stepX, iconY - (pos === 0 ? 2 : 0), iconSize, false);
    });

    // Clear plastic corner retainer clips (authentic Bandai mounting detail!)
    const clipCol = '#eef4ff';
    fillPx(ctx, x - 1, y + 3, 4, 3, clipCol);
    fillPx(ctx, x + w - 3, y + 3, 4, 3, clipCol);
    fillPx(ctx, x - 1, y + h - 6, 4, 3, clipCol);
    fillPx(ctx, x + w - 3, y + h - 6, 4, 3, clipCol);

    // Crisp Hi-DPI poster typography
    labels.drawText(pickLocaleText(machine.title, state.locale), x + 5, y + (mobile ? 5 : 3), {
      size: mobile ? 10.5 : 8.5,
      color: '#ffffff',
      outline: '#160d29',
      outlineWidth: 0.9,
      bold: true,
      maxWidth: w - (mobile ? 46 : 38),
    });
    labels.drawBadge(s.canvasAllSeries(machine.items.length), x + (mobile ? 26 : 20), y + (mobile ? 28 : 20), {
      size: mobile ? 8 : 6.6,
      color: '#1b1129',
      bg: '#ffe45e',
      border: '#1b1129',
      padX: 3.5,
      padY: 1,
    });

    // Classic bright red/yellow circular price seal on poster right side
    const sealR = mobile ? 17 : 13;
    const sealCx = x + w - sealR - 4;
    const sealCy = y + h - sealR - 5;
    drawPixelCircle(ctx, sealCx, sealCy, sealR + 2, '#1a0c1e');
    drawPixelCircle(ctx, sealCx, sealCy, sealR + 1, '#ffe45e');
    drawPixelCircle(ctx, sealCx, sealCy, sealR - 1, '#e02b46');
    labels.drawText(`¥${machine.priceYen}`, sealCx, sealCy + 0.5, {
      size: mobile ? 9.5 : 7.8,
      color: '#fff9d6',
      align: 'center',
      baseline: 'middle',
      bold: true,
      outline: '#690b1d',
      outlineWidth: 0.6,
    });
  }

  /**
   * Right-side shop POP stand. STRICTLY reads `state.everObtained` — never spoils unopened capsules!
   */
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

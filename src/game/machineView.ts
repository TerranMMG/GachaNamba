import { WEATHERS } from '../content/eras.ts';
import { getMachineDrumTotal, pickLocaleText } from '../content/machines/schema.ts';
import type { CapsuleItemDefinition, MachineDefinition } from '../content/machines/schema.ts';
import { drawItemSprite } from '../content/sprites.ts';
import type { DrumSimulation } from '../engine/capsulePhysics.ts';
import type { CrankController } from '../engine/crankInput.ts';
import {
  drawBevelBox,
  drawCornerBrackets,
  drawDitherRect,
  drawPixelAscii,
  drawPixelCapsule,
  drawPixelCircle,
  drawPixelCoin,
  drawPixelSparkle,
  drawPixelText,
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
    // SECRET jackpot burst — joyful & flashy without excessive screen shake!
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

    const shakeX = this.shakeTime > 0 ? Math.round((Math.random() - 0.5) * this.shakeMag * 2) : 0;
    const shakeY = this.shakeTime > 0 ? Math.round((Math.random() - 0.5) * this.shakeMag * 2) : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // ── 1. Soft Indoor Shop Aisle Backdrop (neighboring machines implied) ──
    const bgTop = state.era === '1985' ? '#4a3a2d' : state.era === '1992' ? '#2c274d' : '#2c3d54';
    const bgBot = state.era === '1985' ? '#2e221b' : weather.skyTop;
    drawDitherRect(ctx, -4, -4, width + 8, height + 8, bgTop, bgBot, 2);

    // Subtle dimmed neighboring cabinet edges so you feel inside a real aisle
    fillPx(ctx, 0, 12, 18, height - 12, 'rgba(218, 224, 240, 0.14)');
    fillPx(ctx, 18, 12, 1, height - 12, 'rgba(255, 255, 255, 0.12)');
    if (mobile) {
      fillPx(ctx, width - 18, 12, 18, height - 12, 'rgba(218, 224, 240, 0.14)');
    }

    // ── 2. Authentic Bandai Gashapon Station / Gacha-2 Ez Molded Cabinet ──
    const cab = mobile
      ? { x: 24, y: 12, w: width - 48, h: height - 24 }
      : { x: 28, y: 8, w: 196, h: height - 16 };
    this.hitAreas.cabinet = cab;

    // Soft side occlusion shadow
    fillPx(ctx, cab.x + 4, cab.y + 4, cab.w, cab.h, 'rgba(10, 6, 22, 0.42)');
    // Clean pearl-white / warm-ivory molded resin shell (NOT vending-machine stripes!)
    const shellBody = state.era === '1985' ? '#f5efe4' : '#f4f6fa';
    const shellShade = state.era === '1985' ? '#c9bca8' : '#bcc5d6';
    drawBevelBox(ctx, cab.x, cab.y, cab.w, cab.h, shellBody, '#ffffff', shellShade, '#232438');

    // Molded top lid seam + top key-lock cylinder
    fillPx(ctx, cab.x + 2, cab.y + 8, cab.w - 4, 1, '#b8c2d6');
    drawPixelCircle(ctx, cab.x + Math.round(cab.w / 2), cab.y + 4, 3, '#6e768c');
    drawPixelCircle(ctx, cab.x + Math.round(cab.w / 2), cab.y + 4, 1, '#1e2030');
    // Subtle recessed side interlock notches
    for (let ny = cab.y + 42; ny < cab.y + cab.h - 24; ny += 52) {
      fillPx(ctx, cab.x + 2, ny, 2, 10, '#cfd6e6');
      fillPx(ctx, cab.x + cab.w - 4, ny, 2, 10, '#cfd6e6');
    }

    // ── 3. Crystal-Clear Polycarbonate Front Window (POP Card + Live Dome) ──
    const winX = cab.x + 10;
    const winY = cab.y + 12;
    const winW = cab.w - 20;
    const winH = mobile ? 202 : 114;
    drawBevelBox(ctx, winX, winY, winW, winH, '#dfe8f5', '#ffffff', '#7e8ba6', '#2b3048');

    // Interior upper POP Display Card (real Bandai Gashapon Station placement!)
    const popH = mobile ? 56 : 34;
    const popX = winX + 3;
    const popY = winY + 3;
    const popW = winW - 6;
    drawDitherRect(ctx, popX, popY, popW, popH, t.dpBgTop, t.dpBgBottom, 1);
    fillPx(ctx, popX, popY + popH - 1, popW, 1, t.dpBorder);

    // Code + localized title on POP card (crisp solid white without noisy shadow offset)
    drawPixelAscii(ctx, machine.code, popX + 5, popY + 4, '#ffe45e', mobile ? 2 : 1, 'left', '#140c29');
    drawPixelText(
      ctx,
      pickLocaleText(machine.title, state.locale),
      popX + (mobile ? 48 : 26),
      popY + (mobile ? 5 : 3),
      {
        size: mobile ? 10 : 9,
        color: '#ffffff',
        bold: false,
      },
    );
    // Tiny preview icon strip inside POP card
    const previewCount = mobile ? 4 : 3;
    for (let i = 0; i < previewCount && i < machine.items.length; i += 1) {
      const it = machine.items[i];
      const ix = popX + 8 + i * (mobile ? 32 : 26);
      const iy = popY + (mobile ? 26 : 16);
      drawItemSprite(ctx, it.visual, ix, iy, mobile ? 22 : 16, false);
    }
    // Classic circular red-yellow ¥ price seal on POP card corner
    const sealR = mobile ? 17 : 12;
    const sealX = popX + popW - sealR - 4;
    const sealY = popY + Math.round(popH / 2);
    drawPixelCircle(ctx, sealX, sealY, sealR + 1, '#fff3b0');
    drawPixelCircle(ctx, sealX, sealY, sealR, '#e02f46');
    drawPixelAscii(ctx, `¥${machine.priceYen}`, sealX, sealY - 3, '#fff9d1', 1, 'center');

    // Clear capsule chamber beneath POP card
    const chamX = winX + 3;
    const chamY = popY + popH;
    const chamW = winW - 6;
    const chamH = winH - popH - 6;
    drawDitherRect(ctx, chamX, chamY, chamW, chamH, '#2e3554', '#181c30', 2);

    // Subtle internal angled chute funnel lines
    ctx.strokeStyle = 'rgba(215, 232, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(chamX + 2, chamY + chamH - 16);
    ctx.lineTo(chamX + chamW / 2 - 14, chamY + chamH - 2);
    ctx.moveTo(chamX + chamW - 2, chamY + chamH - 16);
    ctx.lineTo(chamX + chamW / 2 + 14, chamY + chamH - 2);
    ctx.stroke();

    // Live resting 2D physical capsules (completely still unless cranked or refilled!)
    ctx.save();
    ctx.beginPath();
    ctx.rect(chamX, chamY, chamW, chamH);
    ctx.clip();
    const itemMap = new Map(machine.items.map((it) => [it.id, it]));
    const capsulePxR = mobile ? 11 : 8;
    for (const c of sim.capsules) {
      const item = itemMap.get(c.itemId);
      if (!item) continue;
      const px = chamX + chamW / 2 + c.x * (chamW * 0.43);
      const py = chamY + chamH / 2 + c.y * (chamH * 0.43);
      drawPixelCapsule(ctx, px, py, capsulePxR, item.shell, c.angle, timeSec);
    }
    ctx.restore();

    // Realistic diagonal polycarbonate specular reflections across entire front window
    fillPx(ctx, winX + 7, winY + 5, 4, winH - 30, 'rgba(255,255,255,0.16)');
    fillPx(ctx, winX + 13, winY + 5, 2, 26, 'rgba(255,255,255,0.2)');

    // SOLD OUT sticker (localized)
    if (sim.capsules.length === 0 && sim.pendingRefillIds.length === 0) {
      drawBevelBox(ctx, chamX + 18, chamY + Math.round(chamH / 2) - 13, chamW - 36, 26, '#c92646', '#ff8099', '#5e0f20');
      drawPixelText(ctx, s.canvasSoldOut, Math.round(chamX + chamW / 2), chamY + Math.round(chamH / 2) - 7, {
        size: 11,
        color: '#ffffff',
        align: 'center',
        bold: true,
      });
    }

    // ── 4. Middle Mechanical Control Panel (Coin Plate + 3D Wing Handle) ──
    const plateY = winY + winH + (mobile ? 6 : 5);
    const plateH = cab.y + cab.h - plateY - 8;
    drawBevelBox(ctx, cab.x + 10, plateY, cab.w - 20, plateH, '#e5eaf2', '#ffffff', '#9da8bf', '#3a4059');

    const blink = Math.floor(timeSec * 3.5) % 2 === 0;
    const unlocked = phase === 'cranking';

    // Brushed metallic Coin Selector Plate (left)
    const coinW = mobile ? 58 : 56;
    const coinH = mobile ? 66 : 44;
    const coinX = cab.x + 16;
    const coinY = plateY + (mobile ? 10 : 5);
    this.hitAreas.coinSlot = { x: coinX - 4, y: coinY - 4, w: coinW + 8, h: coinH + 8 };

    drawBevelBox(ctx, coinX, coinY, coinW, coinH, '#ced6e3', '#f5f8fc', '#727e96', '#2b3145');
    // Status LED + localized "百円専用" stamp (cleanly separated!)
    const ledCol = unlocked ? '#49e67c' : phase === 'coin_rejected' ? '#ff4f6e' : blink ? '#ffe45e' : '#a3892c';
    drawPixelCircle(ctx, coinX + 7, coinY + 8, 3, '#1f2336');
    drawPixelCircle(ctx, coinX + 7, coinY + 8, 2, ledCol);
    drawPixelText(ctx, s.canvasCoinOnly, coinX + coinW - 3, coinY + 2, {
      size: 8,
      color: '#22283d',
      align: 'right',
      bold: false,
    });

    // Vertical dark coin slot
    fillPx(ctx, coinX + Math.round(coinW / 2) - 4, coinY + (mobile ? 18 : 14), 8, mobile ? 28 : 17, '#181a29');
    fillPx(ctx, coinX + Math.round(coinW / 2) - 1, coinY + (mobile ? 21 : 16), 2, mobile ? 22 : 13, '#92a0bd');

    // Coin progress pips (○○ → ●● for ¥200, ○○○ → ●●● for ¥300)
    const totalCoinsNeeded = Math.round(machine.priceYen / 100);
    const paidCoins = Math.round(coinsInsertedYen / 100);
    const pipStartX = coinX + Math.round(coinW / 2) - ((totalCoinsNeeded - 1) * 9) / 2;
    const pipY = coinY + coinH - 7;
    for (let i = 0; i < totalCoinsNeeded; i += 1) {
      const lit = i < paidCoins || unlocked;
      drawPixelCircle(ctx, pipStartX + i * 9, pipY, 3, '#1f2438');
      drawPixelCircle(ctx, pipStartX + i * 9, pipY, 2, lit ? '#5cff8a' : '#4f5773');
    }

    if (this.coinDropAnim > 0) {
      const dropY = coinY + 12 + (1 - this.coinDropAnim / 0.38) * 14;
      drawPixelCoin(ctx, coinX + Math.round(coinW / 2), dropY, 5);
    }

    // Physical "返却" coin-return button below the selector plate
    const retW = mobile ? 58 : 56;
    const retH = mobile ? 22 : 16;
    const retX = coinX;
    const retY = coinY + coinH + (mobile ? 6 : 3);
    this.hitAreas.returnBtn = { x: retX - 2, y: retY - 2, w: retW + 4, h: retH + 4 };
    drawBevelBox(
      ctx,
      retX,
      retY,
      retW,
      retH,
      phase === 'coin_rejected' ? '#ff5c77' : '#d8dfe9',
      '#ffffff',
      '#6d7894',
      '#2d334a',
    );
    drawPixelText(ctx, s.canvasReturnBtn, Math.round(retX + retW / 2), retY + (mobile ? 4 : 2), {
      size: mobile ? 9 : 8,
      color: phase === 'coin_rejected' ? '#ffffff' : '#252b40',
      align: 'center',
      bold: false,
    });

    // Small brass service keyhole beside return button
    drawPixelCircle(ctx, coinX + coinW + 8, coinY + coinH - 6, 4, '#b8c1d4');
    drawPixelCircle(ctx, coinX + coinW + 8, coinY + coinH - 6, 2, '#1f2336');

    // ── Sculpted 3D Bandai-Style Rotary Wing Handle (center-right) ──
    const crankR = mobile ? 42 : 25;
    const crankCx = cab.x + cab.w - (mobile ? 64 : 50);
    const crankCy = plateY + (mobile ? 52 : 32);
    this.hitAreas.crankCenter = { x: crankCx, y: crankCy, r: crankR + 10 };

    // Recessed circular bezel dish
    drawPixelCircle(ctx, crankCx, crankCy, crankR + 5, '#464d66');
    drawPixelCircle(ctx, crankCx, crankCy, crankR + 2, unlocked ? '#ffe45e' : '#c6cfde');
    drawPixelCircle(ctx, crankCx, crankCy, crankR, '#eef2f9');
    drawPixelCircle(ctx, crankCx, crankCy, crankR - 4, '#dce2ed');

    // Subtle clockwise indicator pips around rim
    for (let deg = 0; deg < 360; deg += 90) {
      const a = (deg * Math.PI) / 180;
      const mx = crankCx + Math.cos(a) * (crankR - 2);
      const my = crankCy + Math.sin(a) * (crankR - 2);
      fillPx(ctx, mx - 1, my - 1, 2, 2, unlocked ? '#e09f1f' : '#9aa6bd');
    }

    // Progress arc while turning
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

    // Rotating ergonomic wing grip with soft drop shadow
    const rad = (crank.angleDeg * Math.PI) / 180;
    ctx.save();
    ctx.translate(crankCx + 2, crankCy + 3);
    ctx.rotate(rad);
    fillPx(ctx, -crankR + 5, -7, crankR * 2 - 10, 14, 'rgba(30, 34, 54, 0.28)');
    ctx.restore();

    ctx.save();
    ctx.translate(crankCx, crankCy);
    ctx.rotate(rad);
    // Flared molded ivory resin grip bar
    drawBevelBox(ctx, -crankR + 4, -8, crankR * 2 - 8, 16, '#ffffff', '#ffffff', '#aab4c9', '#2b3048');
    // Grip finger ridges
    fillPx(ctx, -crankR + 10, -5, 2, 10, '#cfd7e6');
    fillPx(ctx, crankR - 12, -5, 2, 10, '#cfd7e6');
    // Center cap screw
    drawPixelCircle(ctx, 0, 0, mobile ? 8 : 6, '#e2e8f2');
    drawPixelCircle(ctx, 0, 0, mobile ? 4 : 3, '#6e7994');
    // Tiny clockwise arrow notch
    fillPx(ctx, crankR - 16, -2, 3, 4, unlocked ? '#ff5c77' : t.accent);
    ctx.restore();

    // ── 5. Arched Recessed Dispense Chute ("押す" smoky translucent flap) ──
    const flapW = mobile ? cab.w - 60 : 126;
    const flapH = mobile ? 56 : 30;
    const flapX = Math.round(cab.x + (cab.w - flapW) / 2);
    const flapY = cab.y + cab.h - flapH - (mobile ? 18 : 12);
    this.hitAreas.flap = { x: flapX - 4, y: flapY - 4, w: flapW + 8, h: flapH + 8 };

    drawBevelBox(ctx, flapX, flapY, flapW, flapH, '#1d2030', '#7e8ba6', '#0c0d14', '#26293d');
    // Smoky acrylic flap ribs
    fillPx(ctx, flapX + 4, flapY + 4, flapW - 8, Math.round(flapH * 0.44), 'rgba(215, 228, 255, 0.16)');
    fillPx(ctx, flapX + 6, flapY + flapH - 6, flapW - 12, 2, 'rgba(255,255,255,0.12)');

    if (phase === 'dispensed' && activeItem) {
      const bounce = Math.abs(Math.sin(timeSec * 6)) * 2.5;
      drawPixelCapsule(
        ctx,
        flapX + flapW / 2,
        flapY + flapH / 2 + 1 - bounce,
        mobile ? 16 : 10,
        activeItem.shell,
        0.18,
        timeSec,
      );
      drawPixelText(ctx, s.canvasTake, Math.round(flapX + flapW / 2), flapY - 12, {
        size: 9,
        color: '#ffe45e',
        align: 'center',
        outline: '#160d29',
        bold: true,
      });
    } else {
      drawPixelText(ctx, s.canvasPush, Math.round(flapX + flapW / 2), flapY + Math.round((flapH - 12) / 2), {
        size: mobile ? 10 : 9,
        color: '#95a3bf',
        align: 'center',
      });
    }

    // ── 6. Diegetic Active-Part Highlight (one clear cue at a time!) ──
    if (blink) {
      if (phase === 'ready' && sim.capsules.length > 0) {
        drawCornerBrackets(ctx, coinX - 3, coinY - 3, coinW + 6, coinH + 6, '#ffe45e', 6, 2);
      } else if (phase === 'coin_rejected') {
        drawCornerBrackets(ctx, retX - 3, retY - 3, retW + 6, retH + 6, '#ff4f6e', 5, 2);
      } else if (phase === 'cranking' && !crank.jammed) {
        drawPixelText(ctx, s.canvasTurn, crankCx, crankCy + crankR + 2, {
          size: 8,
          color: '#ffe45e',
          align: 'center',
          outline: '#160d29',
          bold: true,
        });
      } else if (phase === 'dispensed') {
        drawCornerBrackets(ctx, flapX - 3, flapY - 3, flapW + 6, flapH + 6, '#ffe45e', 7, 2);
      }
    }

    // ── 7. PC Landscape Right Panel: Spoiler-Free Lineup Stand ──
    if (!mobile) {
      this.renderPcLineupStand(ctx, machine, state, sim, timeSec);
    }

    // ── 8. Opening Closed Capsule Centerpiece (ZERO spoilers until popped!) ──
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
      // Pulsing crack seam arrow cue
      fillPx(ctx, cx - r + 4, cy, r * 2 - 8, 2, blink ? '#ffe45e' : '#ffffff');
      drawPixelText(ctx, s.canvasPop, cx, cy + r + 12, {
        size: 11,
        color: '#ffe45e',
        align: 'center',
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
   * Right-side shop POP stand. STRICTLY reads `state.everObtained` — never spoils unopened capsules!
   */
  private renderPcLineupStand(
    ctx: CanvasRenderingContext2D,
    machine: MachineDefinition,
    state: GameState,
    sim: DrumSimulation,
    timeSec: number,
  ): void {
    const s = getStrings(state.locale);
    const px = 240;
    const py = 12;
    const pw = 224;
    const ph = 246;
    const t = machine.theme;
    const total = getMachineDrumTotal(machine);
    const progress = getMachineProgress(state, machine);

    drawBevelBox(ctx, px, py, pw, ph, t.dpBgTop, t.dpBorder, '#120b24', '#0b0717');
    drawDitherRect(ctx, px + 4, py + 4, pw - 8, ph - 8, t.dpBgTop, t.dpBgBottom, 2);

    // Header in crisp localized CJK/Kana (zero English!)
    drawPixelText(ctx, `${machine.code} ${s.canvasLineupTitle}`, px + 10, py + 10, {
      size: 12,
      color: '#ffe45e',
      shadow: '#120b24',
      bold: true,
    });
    drawPixelAscii(ctx, `¥${machine.priceYen}`, px + pw - 12, py + 13, '#47f0ff', 2, 'right', '#120b24');
    drawPixelText(ctx, pickLocaleText(machine.title, state.locale), px + 10, py + 28, {
      size: 9,
      color: '#f2f7ff',
    });
    fillPx(ctx, px + 10, py + 44, pw - 20, 2, t.dpBorder);

    // 7-item lineup grid (unlocked sprites vs silhouettes)
    const cols = 4;
    const cellW = 50;
    const cellH = 62;
    const gridX = px + 14;
    const gridY = py + 54;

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
        54,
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
        cy + 39,
        item.rarity === 'SECRET' ? '#ffd84d' : unlocked ? '#ffffff' : '#858db0',
        1,
        'center',
      );
    });

    // Bottom stock & booklet meter (strictly localized)
    const barY = py + ph - 34;
    drawBevelBox(ctx, px + 10, barY, pw - 20, 22, '#100c22', '#4d5a80', '#06040d');
    drawPixelText(ctx, `${s.canvasStockWord} ${sim.capsules.length}/${total}`, px + 18, barY + 5, {
      size: 9,
      color: '#7cf7e4',
      bold: true,
    });
    drawPixelText(
      ctx,
      progress.complete ? s.canvasAllDone : `${s.canvasSetWord} ${progress.collected}/${progress.total}`,
      px + pw - 18,
      barY + 5,
      {
        size: 9,
        color: progress.complete ? '#ffd84d' : '#ffe45e',
        align: 'right',
        bold: true,
      },
    );
  }
}

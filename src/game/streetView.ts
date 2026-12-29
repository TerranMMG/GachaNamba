import { ERAS, WEATHERS } from '../content/eras.ts';
import { MACHINES } from '../content/machines/index.ts';
import { getMachineDrumTotal } from '../content/machines/schema.ts';
import type { MachineDefinition } from '../content/machines/schema.ts';
import { drawItemSprite } from '../content/sprites.ts';
import type { DrumSimulation } from '../engine/capsulePhysics.ts';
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

export type StationKind = 'changer' | 'machine' | 'soon' | 'bin';

export interface StreetStation {
  kind: StationKind;
  id: string;
  machine?: MachineDefinition;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface RainDrop {
  x: number;
  y: number;
  speed: number;
  len: number;
}

const DECOR_POSTER_THEMES = [
  { top: '#ffe4ec', bot: '#ff9ebb', accent: '#ff4f8b', capA: '#ff8fb8', capB: '#ffe082' },
  { top: '#e0f7ff', bot: '#7fd1ff', accent: '#1f7aff', capA: '#7cc6ff', capB: '#ffffff' },
  { top: '#fff7d6', bot: '#ffd466', accent: '#ff8c2b', capA: '#ffd866', capB: '#ff9c6e' },
  { top: '#e4ffe8', bot: '#8ae8a4', accent: '#23a65e', capA: '#7ef0a6', capB: '#fff1a6' },
  { top: '#efe4ff', bot: '#bda1ff', accent: '#7c4dff', capA: '#c39bff', capB: '#9ef5ff' },
];

export class StreetViewRenderer {
  private rainDrops: RainDrop[] = [];
  private billAnim = 0;
  private coinBurst: Array<{ x: number; y: number; vx: number; vy: number; life: number }> = [];
  private binBounce = 0;
  private stations: StreetStation[] = [];
  private hoveredId: string | null = null;
  cameraX = 0;
  targetCameraX = 0;

  constructor() {
    for (let i = 0; i < 42; i += 1) {
      this.rainDrops.push({
        x: Math.random() * 520,
        y: Math.random() * 480,
        speed: 175 + Math.random() * 120,
        len: 7 + Math.floor(Math.random() * 5),
      });
    }
  }

  getStationList(): StreetStation[] {
    return this.stations;
  }

  getStationById(id: string | null): StreetStation | null {
    if (!id) return null;
    return this.stations.find((st) => st.id === id) ?? null;
  }

  getHoveredStation(): StreetStation | null {
    return this.getStationById(this.hoveredId);
  }

  triggerBillExchangeAnim(changerCenterX: number, trayY: number): void {
    this.billAnim = 0.85;
    for (let i = 0; i < 10; i += 1) {
      this.coinBurst.push({
        x: changerCenterX + (Math.random() - 0.5) * 14,
        y: trayY,
        vx: (Math.random() - 0.5) * 44,
        vy: -28 - Math.random() * 34,
        life: 0.6 + Math.random() * 0.25,
      });
    }
  }

  triggerBinBounce(): void {
    this.binBounce = 0.28;
  }

  setHover(id: string | null): void {
    this.hoveredId = id;
  }

  update(dt: number, mobileMode: boolean): void {
    if (this.billAnim > 0) this.billAnim = Math.max(0, this.billAnim - dt);
    if (this.binBounce > 0) this.binBounce = Math.max(0, this.binBounce - dt);

    for (const drop of this.rainDrops) {
      drop.y += drop.speed * dt;
      drop.x -= drop.speed * 0.14 * dt;
      if (drop.y > 490) {
        drop.y = -12;
        drop.x = Math.random() * 540;
      }
    }

    for (let i = this.coinBurst.length - 1; i >= 0; i -= 1) {
      const c = this.coinBurst[i];
      c.vy += 170 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.life -= dt;
      if (c.life <= 0) this.coinBurst.splice(i, 1);
    }

    if (mobileMode) {
      this.cameraX += (this.targetCameraX - this.cameraX) * Math.min(1, dt * 10);
    } else {
      this.cameraX = 0;
      this.targetCameraX = 0;
    }
  }

  private layoutStations(width: number, height: number, mobile: boolean): StreetStation[] {
    const stations: StreetStation[] = [];
    if (mobile) {
      const floorY = height - 66;
      const spacing = 112;
      const originX = Math.round(width / 2 - 54 - this.cameraX);

      // Station 0: Slim coin exchanger on left end of bank
      stations.push({
        kind: 'changer',
        id: 'changer',
        x: originX + 12,
        y: floorY - 196,
        w: 84,
        h: 196,
      });

      // Stations 1..N: Zero-gap flush-packed 2-tier Bandai columns!
      MACHINES.forEach((m, idx) => {
        stations.push({
          kind: 'machine',
          id: m.id,
          machine: m,
          x: originX + spacing * (idx + 1),
          y: floorY - 144,
          w: 112,
          h: 140,
        });
      });

      const soonIdx = MACHINES.length + 1;
      stations.push({
        kind: 'soon',
        id: 'soon',
        x: originX + spacing * soonIdx,
        y: floorY - 144,
        w: 112,
        h: 140,
      });

      stations.push({
        kind: 'bin',
        id: 'bin',
        x: originX + spacing * (soonIdx + 1) + 4,
        y: floorY - 134,
        w: 58,
        h: 134,
      });
    } else {
      // PC Landscape (480×270): Photo 2 flush-packed 6-column × 2-tier bank = 12 Bandai machines!
      const bankX = 60;
      const bankW = 360;
      const colW = 60;
      const lowerY = 152;
      const rowH = 69;

      stations.push({
        kind: 'changer',
        id: 'changer',
        x: 8,
        y: 92,
        w: 48,
        h: 130,
      });

      // Place registered MACHINES in prime center columns (eye-level lower tier)
      const numCols = 6;
      const startCol = Math.max(0, Math.floor((numCols - MACHINES.length) / 2));
      MACHINES.forEach((m, idx) => {
        const col = Math.min(numCols - 1, startCol + idx);
        stations.push({
          kind: 'machine',
          id: m.id,
          machine: m,
          x: bankX + col * colW,
          y: lowerY,
          w: colW,
          h: rowH,
        });
      });

      // One adjacent flush column acts as the clickable "調整中" expansion slot
      const soonCol = Math.min(numCols - 1, startCol + MACHINES.length);
      stations.push({
        kind: 'soon',
        id: 'soon',
        x: bankX + soonCol * colW,
        y: lowerY,
        w: colW,
        h: rowH,
      });

      // Flush Recycle Box at right edge of bank (Photo 1 RECYCLE BOX position!)
      stations.push({
        kind: 'bin',
        id: 'bin',
        x: bankX + bankW + 4,
        y: 122,
        w: 48,
        h: 100,
      });
    }
    this.stations = stations;
    return stations;
  }

  getMobileSnapOffset(stationIndex: number): number {
    return stationIndex * 112;
  }

  hitTest(lx: number, ly: number): StreetStation | null {
    for (let i = this.stations.length - 1; i >= 0; i -= 1) {
      const s = this.stations[i];
      if (lx >= s.x && lx <= s.x + s.w && ly >= s.y && ly <= s.y + s.h) {
        return s;
      }
    }
    return null;
  }

  render(
    ctx: CanvasRenderingContext2D,
    labels: LabelLayer,
    width: number,
    height: number,
    mobile: boolean,
    state: GameState,
    sims: Record<string, DrumSimulation>,
    timeSec: number,
  ): void {
    const era = ERAS[state.era];
    const weather = WEATHERS[state.weather];
    const s = getStrings(state.locale);
    const matY = mobile ? height - 68 : 221;
    const awningY = mobile ? 66 : 44;
    const awningH = mobile ? 14 : 11;
    const promoY = awningY + awningH;
    const promoH = mobile ? 26 : 25;

    // ── 1. Corrugated Metal Electronics Storefront Facade (Photo 2!) ──
    drawDitherRect(ctx, 0, 0, width, awningY, '#8b909c', '#636875', 2);
    // Vertical corrugated aluminum ribs
    for (let rx = 0; rx < width; rx += 6) {
      fillPx(ctx, rx, 0, 2, awningY, 'rgba(255, 255, 255, 0.14)');
      fillPx(ctx, rx + 3, 0, 1, awningY, 'rgba(20, 24, 38, 0.22)');
    }
    // Slight sky/weather atmosphere tint on upper facade
    ctx.globalAlpha = weather.ambientAlpha * 0.65;
    fillPx(ctx, 0, 0, width, awningY, weather.ambientTint);
    ctx.globalAlpha = 1;

    // Giant 3D neon storefront signage ("家電" green + Shop Title bold red!)
    const neonGlow = weather.neonBoost;
    labels.drawText(s.canvasApplianceSign, mobile ? 12 : 16, awningY / 2 + 1, {
      size: mobile ? 22 : 24,
      color: neonGlow > 0.8 ? '#5cff8a' : '#26b859',
      align: 'left',
      baseline: 'middle',
      outline: '#12291c',
      outlineWidth: 1.4,
      shadow: '#0c1a12',
      bold: true,
    });
    labels.drawText(s.signShopTitle, mobile ? width - 10 : width * 0.56, awningY / 2 + 1, {
      size: mobile ? 21 : 25,
      color: '#ff424e',
      align: mobile ? 'right' : 'center',
      baseline: 'middle',
      outline: '#fff5e6',
      outlineWidth: 1.2,
      shadow: '#380910',
      bold: true,
    });

    // ── 2. Deep Crimson Storefront Awning (赤いテント庇) ───────────────
    fillPx(ctx, 0, awningY, width, awningH, '#b82538');
    fillPx(ctx, 0, awningY, width, 2, '#e34f63');
    fillPx(ctx, 0, awningY + awningH - 3, width, 3, '#6e121f');
    for (let ax = 0; ax < width; ax += 28) {
      fillPx(ctx, ax, awningY, 1, awningH, 'rgba(30, 6, 12, 0.25)');
    }

    // ── 3. Bustling Retail Promo Banners + Leafy Jungle Strip ─────────
    // Left yellow/red deal banner + right green "難波扭蛋叢林" banner (Photo 2!)
    const splitX = Math.round(width * 0.44);
    fillPx(ctx, 0, promoY, splitX, promoH, '#ffe03b');
    fillPx(ctx, 0, promoY, splitX, 3, '#c91c2b');
    fillPx(ctx, 0, promoY + promoH - 2, splitX, 2, '#2b2016');
    labels.drawText(s.canvasBannerDeal, splitX / 2, promoY + promoH / 2 + 1, {
      size: mobile ? 8 : 8.5,
      color: '#b81422',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: splitX - 10,
    });

    // Leafy green jungle banner behind the gachapon bank
    drawDitherRect(ctx, splitX, promoY, width - splitX, promoH, '#1f6e3d', '#339e50', 2);
    for (let lx = splitX + 6; lx < width; lx += 18) {
      drawPixelCircle(ctx, lx, promoY + 6 + (lx % 9), 5, '#47bd61');
    }
    labels.drawText(`${s.canvasBannerSub} · ${era.yearRange}`, splitX + (width - splitX) / 2, promoY + promoH / 2, {
      size: mobile ? 9.5 : 10,
      color: '#fff9cf',
      align: 'center',
      baseline: 'middle',
      outline: '#113b20',
      outlineWidth: 1.0,
      bold: true,
      maxWidth: width - splitX - 12,
    });

    // Recessed shop wall backdrop behind the gachapon bank
    fillPx(ctx, 0, promoY + promoH, width, matY - (promoY + promoH), '#2b5e3d');
    for (let lx = 8; lx < width; lx += 22) {
      drawPixelCircle(ctx, lx, promoY + promoH + 14 + (lx % 11), 6, '#397d4d');
    }

    // ── 4. Dark-Green Storefront Floor Mat & Concrete Sidewalk ────────
    fillPx(ctx, 0, matY, width, mobile ? 14 : 11, '#184a32');
    fillPx(ctx, 0, matY, width, 2, '#27704d');
    drawDitherRect(ctx, 0, matY + (mobile ? 14 : 11), width, height - matY, '#9da2ad', '#747985', 2);
    fillPx(ctx, 0, matY + (mobile ? 14 : 11), width, 2, '#2a2e38');

    // Compute stations
    const stations = this.layoutStations(width, height, mobile);

    // ── 5. Zero-Gap Flush-Packed 2-Tier Bandai Capsule Station Bank! ──
    if (!mobile) {
      const bankX = 60;
      const colW = 60;
      const upperY = 80;
      const lowerY = 152;
      const rowH = 69;
      const playableByCol = new Map<number, StreetStation>();
      let soonCol = -1;
      for (const st of stations) {
        const col = Math.round((st.x - bankX) / colW);
        if (st.kind === 'machine') playableByCol.set(col, st);
        if (st.kind === 'soon') soonCol = col;
      }

      // Draw all 6 upper + 6 lower flush-packed Bandai machines!
      for (let col = 0; col < 6; col += 1) {
        const cx = bankX + col * colW;
        // Upper tier unit (colorful authentic neighbor Bandai machine!)
        this.drawCompactBandaiUnit(
          ctx,
          labels,
          cx,
          upperY,
          colW,
          rowH,
          undefined,
          undefined,
          col,
          state,
          timeSec,
          false,
          false,
          false,
        );

        // Lower tier unit: playable machine, clickable soon slot, or neighbor Bandai unit
        const playable = playableByCol.get(col);
        if (playable && playable.machine) {
          this.drawCompactBandaiUnit(
            ctx,
            labels,
            cx,
            lowerY,
            colW,
            rowH,
            playable.machine,
            sims[playable.machine.id],
            col + 6,
            state,
            timeSec,
            this.hoveredId === playable.id,
            true,
            false,
          );
        } else {
          this.drawCompactBandaiUnit(
            ctx,
            labels,
            cx,
            lowerY,
            colW,
            rowH,
            undefined,
            undefined,
            col + 6,
            state,
            timeSec,
            col === soonCol && this.hoveredId === 'soon',
            false,
            col === soonCol,
          );
        }
      }
    } else {
      // Mobile horizontal carousel: render continuous zero-gap 2-tier bank!
      const floorY = height - 66;
      const lowerY = floorY - 144;
      const upperY = lowerY - 142;
      const unitW = 112;
      const unitH = 140;

      for (const st of stations) {
        if (st.kind === 'machine' && st.machine) {
          // Upper neighbor unit directly stacked on top!
          this.drawCompactBandaiUnit(
            ctx,
            labels,
            st.x,
            upperY,
            unitW,
            unitH,
            undefined,
            undefined,
            1,
            state,
            timeSec,
            false,
            false,
            false,
          );
          const centered = Math.abs(st.x + unitW / 2 - width / 2) < 42;
          this.drawCompactBandaiUnit(
            ctx,
            labels,
            st.x,
            lowerY,
            unitW,
            unitH,
            st.machine,
            sims[st.machine.id],
            2,
            state,
            timeSec,
            centered,
            true,
            false,
          );
        } else if (st.kind === 'soon') {
          this.drawCompactBandaiUnit(
            ctx,
            labels,
            st.x,
            upperY,
            unitW,
            unitH,
            undefined,
            undefined,
            3,
            state,
            timeSec,
            false,
            false,
            false,
          );
          this.drawCompactBandaiUnit(
            ctx,
            labels,
            st.x,
            lowerY,
            unitW,
            unitH,
            undefined,
            undefined,
            4,
            state,
            timeSec,
            Math.abs(st.x + unitW / 2 - width / 2) < 42,
            false,
            true,
          );
        }
      }
    }

    // ── 6. Left Slim Coin Exchanger & Right Recycle Station ───────────
    for (const st of stations) {
      if (st.kind === 'changer') {
        this.drawSlimChanger(ctx, labels, st, state, timeSec, this.hoveredId === st.id, mobile);
      } else if (st.kind === 'bin') {
        this.drawRecycleStation(ctx, labels, st, this.hoveredId === st.id, mobile, state);
      }
    }

    // ── 7. Wet Sidewalk Neon Reflections & Foreground Red-White Guardrails (Photo 2!) ──
    if (weather.puddleAlpha > 0) {
      ctx.globalAlpha = weather.puddleAlpha * 0.65;
      fillPx(ctx, 72, matY + (mobile ? 18 : 15), 110, 4, '#ff6ec7');
      fillPx(ctx, 210, matY + (mobile ? 22 : 18), 140, 4, '#47f0ff');
      fillPx(ctx, 370, matY + (mobile ? 18 : 16), 80, 3, '#ffe45e');
      ctx.globalAlpha = 1;
    }

    // Foreground metal pedestrian guardrails framing bottom corners (pure Photo 2 flavor!)
    this.drawGuardrail(ctx, 6, height - (mobile ? 22 : 18), mobile ? 86 : 112);
    this.drawGuardrail(ctx, width - (mobile ? 92 : 118), height - (mobile ? 22 : 18), mobile ? 86 : 112);

    // ── 8. Coin Burst Particles ───────────────────────────────────────
    for (const c of this.coinBurst) {
      drawPixelCoin(ctx, c.x, c.y, 4);
    }

    // ── 9. Rain Streaks & Weather Wash ────────────────────────────────
    if (weather.ambientAlpha > 0) {
      ctx.globalAlpha = weather.ambientAlpha * 0.45;
      fillPx(ctx, 0, 0, width, height, weather.ambientTint);
      ctx.globalAlpha = 1;
    }
    if (weather.rain) {
      ctx.fillStyle = 'rgba(180, 224, 255, 0.34)';
      for (const drop of this.rainDrops) {
        if (drop.x >= -10 && drop.x <= width + 10) {
          for (let step = 0; step < drop.len; step += 2) {
            ctx.fillRect(Math.round(drop.x - step * 0.16), Math.round(drop.y + step), 1, 2);
          }
        }
      }
    }
  }

  /**
   * Draws one zero-gap Bandai Capsule Station unit matching Photo 1 silhouette:
   * curved clear hood + glossy ad poster + white faceplate + royal-blue handle ring + bottom-left round hole!
   */
  private drawCompactBandaiUnit(
    ctx: CanvasRenderingContext2D,
    labels: LabelLayer,
    x: number,
    y: number,
    w: number,
    h: number,
    machine: MachineDefinition | undefined,
    sim: DrumSimulation | undefined,
    seedIdx: number,
    state: GameState,
    timeSec: number,
    highlighted: boolean,
    playable: boolean,
    isSoonSlot: boolean,
  ): void {
    const s = getStrings(state.locale);
    const isMobileSize = w >= 90;
    const hoodH = Math.round(h * 0.46);
    const plateY = y + hoodH;
    const plateH = h - hoodH;
    const decor = DECOR_POSTER_THEMES[seedIdx % DECOR_POSTER_THEMES.length];

    // White molded outer body (zero gap flush tiling!)
    fillPx(ctx, x, y, w, h, '#f2f4f7');
    ctx.strokeStyle = '#31374d';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

    // Clear upper acrylic hood
    const hx = x + 2;
    const hy = y + 2;
    const hw = w - 4;
    const hh = hoodH - 3;
    fillPx(ctx, hx, hy, hw, hh, '#2c354f');
    drawDitherRect(ctx, hx, hy, hw, hh, '#445275', '#232b42', 2);

    // Capsule pile glimpsed inside hood
    if (machine && sim) {
      const itemMap = new Map(machine.items.map((it) => [it.id, it]));
      for (const c of sim.capsules.slice(0, isMobileSize ? 24 : 16)) {
        const item = itemMap.get(c.itemId);
        if (!item) continue;
        const cx = hx + hw / 2 + c.x * (hw * 0.42);
        const cy = hy + hh * 0.72 + c.y * (hh * 0.25);
        drawPixelCapsule(ctx, cx, cy, isMobileSize ? 6 : 3, item.shell, c.angle, timeSec);
      }
    } else {
      for (let i = 0; i < (isMobileSize ? 10 : 6); i += 1) {
        const cx = hx + 6 + (i % 4) * ((hw - 12) / 3);
        const cy = hy + hh - 6 - Math.floor(i / 4) * 5;
        drawPixelCircle(ctx, cx, cy, isMobileSize ? 5 : 3, i % 2 === 0 ? decor.capA : decor.capB);
      }
    }

    // Glossy Ad Poster mounted across center of clear hood
    const px = hx + (isMobileSize ? 10 : 6);
    const py = hy + 2;
    const pw = hw - (isMobileSize ? 20 : 12);
    const ph = Math.round(hh * 0.68);
    if (machine) {
      const t = machine.theme;
      drawBevelBox(ctx, px, py, pw, ph, t.dpBgTop, '#ffffff', t.dpBgBottom, '#1b1530');
      fillPx(ctx, px + 1, py + Math.round(ph * 0.56), pw - 2, Math.round(ph * 0.44) - 1, t.accent);
      const iconCount = isMobileSize ? 3 : 2;
      const iconSize = isMobileSize ? 18 : 11;
      for (let i = 0; i < iconCount; i += 1) {
        const it = machine.items[i === 0 ? 0 : i === 1 ? 3 : 5];
        if (!it) continue;
        drawItemSprite(ctx, it.visual, px + 3 + i * (isMobileSize ? 20 : 13), py + ph - iconSize - 2, iconSize, false);
      }
      // Crisp bright price circle on mini poster
      const sr = isMobileSize ? 11 : 7;
      const sx = px + pw - sr - 2;
      const sy = py + Math.round(ph / 2);
      drawPixelCircle(ctx, sx, sy, sr + 1, '#ffe45e');
      drawPixelCircle(ctx, sx, sy, sr, '#e02b46');
      labels.drawText(`¥${machine.priceYen}`, sx, sy, {
        size: isMobileSize ? 6.6 : 4.8,
        color: '#fff9d6',
        align: 'center',
        baseline: 'middle',
        bold: true,
        maxWidth: sr * 2 - 2,
      });
    } else if (isSoonSlot) {
      drawBevelBox(ctx, px, py, pw, ph, '#fff8e6', '#ffffff', '#c7bca3', '#5c5243');
      labels.drawText(s.canvasSoon, px + pw / 2, py + ph / 2, {
        size: isMobileSize ? 10 : 6.8,
        color: '#b83244',
        align: 'center',
        baseline: 'middle',
        bold: true,
      });
    } else {
      drawDitherRect(ctx, px, py, pw, ph, decor.top, decor.bot, 1);
      fillPx(ctx, px, py, pw, 2, decor.accent);
      drawPixelCircle(ctx, px + Math.round(pw * 0.3), py + Math.round(ph * 0.55), isMobileSize ? 6 : 3, '#ffffff');
      drawPixelCircle(ctx, px + Math.round(pw * 0.68), py + Math.round(ph * 0.62), isMobileSize ? 5 : 2.5, decor.accent);
    }

    // Subtle glass glare line across hood
    fillPx(ctx, hx + 3, hy + 1, 2, hh - 2, 'rgba(255,255,255,0.22)');

    // ── Lower White Faceplate with Iconic Bandai Blue Ring & Round Hole! ──
    fillPx(ctx, x + 1, plateY, w - 2, plateH - 1, '#f4f6f9');
    fillPx(ctx, x + 1, plateY, w - 2, 1, '#c4ccdc');

    // Tiny blue 100円 bar + circular coin slot top-right
    fillPx(ctx, x + 4, plateY + 3, isMobileSize ? 20 : 12, isMobileSize ? 6 : 4, '#1e56cc');
    fillPx(ctx, x + (isMobileSize ? 26 : 18), plateY + 3, isMobileSize ? 10 : 6, isMobileSize ? 6 : 4, '#d93242');
    drawPixelCircle(ctx, x + w - (isMobileSize ? 16 : 9), plateY + (isMobileSize ? 9 : 6), isMobileSize ? 6 : 3.5, '#3b4257');
    drawPixelCircle(ctx, x + w - (isMobileSize ? 16 : 9), plateY + (isMobileSize ? 9 : 6), isMobileSize ? 4 : 2, '#141724');

    // Signature royal-blue handle ring + white turn knob!
    const crankCx = x + Math.round(w * 0.54);
    const crankCy = plateY + Math.round(plateH * 0.44);
    const ringR = isMobileSize ? 19 : 11;
    drawPixelCircle(ctx, crankCx, crankCy, ringR, '#1e56cc');
    drawPixelCircle(ctx, crankCx, crankCy, Math.max(4, ringR - (isMobileSize ? 5 : 3)), '#f0f3f7');
    drawBevelBox(
      ctx,
      crankCx - ringR + (isMobileSize ? 6 : 3),
      crankCy - (isMobileSize ? 4 : 2),
      (ringR - (isMobileSize ? 6 : 3)) * 2,
      isMobileSize ? 8 : 4,
      '#ffffff',
      '#ffffff',
      '#c0c8d9',
      '#68728a',
    );

    // Bottom-left iconic round dark dispense hole!
    const holeCx = x + Math.round(w * 0.30);
    const holeCy = y + h - (isMobileSize ? 18 : 10);
    const holeR = isMobileSize ? 12 : 7;
    drawPixelCircle(ctx, holeCx, holeCy, holeR + 1, '#c5cddb');
    drawPixelCircle(ctx, holeCx, holeCy, holeR, '#1e2230');
    fillPx(ctx, holeCx - holeR + 2, holeCy - holeR + 3, holeR * 2 - 4, 2, 'rgba(200, 224, 255, 0.25)');

    // Dim decorative neighbor machines gently so playable machines (#05, #06) POP!
    if (!playable && !isSoonSlot) {
      fillPx(ctx, x, y, w, h, 'rgba(26, 30, 52, 0.30)');
    } else if (machine) {
      const remaining = state.drums[machine.id]?.length ?? 0;
      const total = getMachineDrumTotal(machine);
      const progress = getMachineProgress(state, machine);

      // Crisp floating #code badge on playable units
      labels.drawBadge(machine.code, x + (isMobileSize ? 18 : 13), y + (isMobileSize ? 12 : 9), {
        size: isMobileSize ? 8 : 5.8,
        color: '#1a1129',
        bg: '#ffe45e',
        border: '#1a1129',
        padX: 2.5,
        padY: 0.8,
      });

      if (remaining === 0) {
        fillPx(ctx, x + w - 18, plateY + 2, 16, 8, '#d12640');
        labels.drawBadge(s.canvasSoldOut, x + w / 2, plateY + 18, {
          size: isMobileSize ? 8 : 6,
          color: '#ffffff',
          bg: '#d12640',
          border: '#590b18',
          padX: 3,
          padY: 1,
        });
      } else if (remaining <= 4) {
        labels.drawBadge(`${s.canvasLowStock}${remaining}`, x + w / 2, hy + hh - 6, {
          size: 6,
          color: '#1a1129',
          bg: '#ffe45e',
          padX: 2.5,
          padY: 0.5,
        });
      } else if (!isMobileSize) {
        drawPixelAscii(ctx, `${remaining}/${total}`, Math.round(x + w - 3), y + h - 9, '#31384f', 1, 'right');
      }

      if (progress.complete) {
        drawPixelSparkle(ctx, x + w - 8, y + 8, 4, '#ffd84d');
      }
    }

    if (highlighted) {
      drawCornerBrackets(ctx, x + 1, y + 1, w - 2, h - 2, '#ffe45e', isMobileSize ? 10 : 7, 2);
    }
  }

  private drawSlimChanger(
    ctx: CanvasRenderingContext2D,
    labels: LabelLayer,
    st: StreetStation,
    state: GameState,
    timeSec: number,
    hovered: boolean,
    mobile: boolean,
  ): void {
    const { x, y, w, h } = st;
    const s = getStrings(state.locale);
    drawBevelBox(ctx, x, y, w, h, '#e8edf5', '#ffffff', '#94a2bd', '#22263b');
    drawBevelBox(ctx, x + 3, y + 4, w - 6, h - 10, '#2764a6', '#5ea5eb', '#163b66', '#162238');

    const hdrH = mobile ? 36 : 32;
    drawBevelBox(ctx, x + 4, y + 6, w - 8, hdrH, '#ffe866', '#fff9cc', '#d49d15', '#291e0b');
    labels.drawText(s.canvasChanger, x + w / 2, y + (mobile ? 17 : 16), {
      size: mobile ? 11 : 8.5,
      color: '#1b1429',
      align: 'center',
      baseline: 'middle',
      bold: true,
    });
    labels.drawText(s.canvasChangerSub, x + w / 2, y + (mobile ? 32 : 29), {
      size: mobile ? 7.5 : 5.6,
      color: '#2b2438',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: w - 12,
    });

    const blink = Math.floor(timeSec * 3) % 2 === 0;
    const hasBills = state.bills1000 > 0;
    const ledY = y + hdrH + 10;
    drawBevelBox(ctx, x + 5, ledY, w - 10, mobile ? 20 : 16, '#141a2b', '#415375', '#0a0e17');
    if (hasBills) {
      drawPixelAscii(ctx, `¥${state.bills1000}000`, Math.round(x + w / 2), ledY + (mobile ? 6 : 5), blink ? '#6dff9b' : '#2fb85e', 1, 'center');
    } else {
      labels.drawText(s.canvasTopUp, x + w / 2, ledY + (mobile ? 10 : 8), {
        size: mobile ? 8 : 6,
        color: blink ? '#ffe866' : '#ff9c47',
        align: 'center',
        baseline: 'middle',
        bold: true,
        maxWidth: w - 12,
      });
    }

    const slotY = ledY + (mobile ? 30 : 24);
    drawBevelBox(ctx, x + 7, slotY, w - 14, mobile ? 18 : 14, '#151a26', '#6980a6', '#0c0f17');
    fillPx(ctx, x + 11, slotY + (mobile ? 8 : 6), w - 22, 2, '#6dff9b');
    if (this.billAnim > 0) {
      const slide = (1 - this.billAnim / 0.85) * 12;
      drawPixelBill(ctx, Math.round(x + w / 2 - 11), slotY + 4 - Math.round(slide), 22, 10);
    }

    const trayY = y + h - (mobile ? 48 : 34);
    drawBevelBox(ctx, x + 7, trayY, w - 14, mobile ? 32 : 24, '#141926', '#728ab0', '#0a0d14');
    drawPixelCoin(ctx, x + w / 2 - 5, trayY + (mobile ? 18 : 14), 3);
    drawPixelCoin(ctx, x + w / 2 + 5, trayY + (mobile ? 20 : 15), 3);

    if (hovered) {
      drawCornerBrackets(ctx, x - 2, y - 2, w + 4, h + 4, '#ffe45e', 6, 2);
    }
    if (!hasBills && blink) {
      drawPixelSparkle(ctx, x + w - 5, y + 6, 4, '#ffe45e');
    }
  }

  private drawRecycleStation(
    ctx: CanvasRenderingContext2D,
    labels: LabelLayer,
    st: StreetStation,
    hovered: boolean,
    mobile: boolean,
    state: GameState,
  ): void {
    const bounceY = Math.round(Math.sin(this.binBounce * 32) * this.binBounce * 4);
    const x = st.x;
    const y = st.y + bounceY;
    const { w, h } = st;
    const s = getStrings(state.locale);

    // Cream metal frame (matches Photo 1 RECYCLE BOX look!)
    drawBevelBox(ctx, x, y, w, h, '#e8e4dc', '#fffdf7', '#b5afa2', '#2b2824');
    drawBevelBox(ctx, x + 4, y + 4, w - 8, 16, '#2b2f38', '#4f5666', '#14171c');
    labels.drawText(s.canvasBin, x + w / 2, y + 12, {
      size: mobile ? 7.8 : 6.4,
      color: '#ffffff',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: w - 12,
    });
    // Drop opening hole
    drawPixelCircle(ctx, x + Math.round(w / 2), y + (mobile ? 38 : 34), mobile ? 11 : 8, '#171a21');
    // Lower transparent capsule bin window
    drawBevelBox(ctx, x + 5, y + (mobile ? 56 : 48), w - 10, h - (mobile ? 64 : 55), '#cfe4f2', '#f2faff', '#8aa3b8', '#2c4252');
    const capsuleCols = ['#ff85a2', '#7cf0c7', '#ffd866', '#98b4ff', '#d4a3ff', '#ffb070'];
    const rows = mobile ? 7 : 5;
    for (let r = 0; r < rows; r += 1) {
      const cy = y + h - 12 - r * 7;
      for (let cxOff = 10; cxOff < w - 10; cxOff += 9) {
        drawPixelCircle(ctx, x + cxOff, cy, 3, capsuleCols[(r * 3 + cxOff) % capsuleCols.length]);
      }
    }
    if (hovered) {
      drawCornerBrackets(ctx, x - 2, y - 2, w + 4, h + 4, '#7cf7a3', 6, 2);
    }
  }

  private drawGuardrail(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
  ): void {
    // Authentic Photo 2 red-and-white tubular metal street barrier
    fillPx(ctx, x, y + 2, 4, 16, '#878b94');
    fillPx(ctx, x + w - 4, y + 2, 4, 16, '#878b94');
    fillPx(ctx, x, y, w, 4, '#f5f6fa');
    fillPx(ctx, x, y, Math.round(w * 0.22), 4, '#d9323f');
    fillPx(ctx, x + Math.round(w * 0.78), y, Math.round(w * 0.22), 4, '#d9323f');
    fillPx(ctx, x, y + 4, w, 1, '#3a3d45');
  }
}

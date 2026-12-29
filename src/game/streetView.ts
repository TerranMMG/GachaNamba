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
    for (let i = 0; i < 24; i += 1) {
      this.rainDrops.push({
        x: Math.random() * 140,
        y: Math.random() * 180,
        speed: 140 + Math.random() * 90,
        len: 5 + Math.floor(Math.random() * 4),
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
      if (drop.y > 190) {
        drop.y = -8;
        drop.x = Math.random() * 130;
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
      const spacing = 190;
      const originX = Math.round(width / 2 - 58 - this.cameraX);

      stations.push({
        kind: 'changer',
        id: 'changer',
        x: originX + 18,
        y: floorY - 226,
        w: 80,
        h: 226,
      });

      MACHINES.forEach((m, idx) => {
        stations.push({
          kind: 'machine',
          id: m.id,
          machine: m,
          x: originX + spacing * (idx + 1) - 4,
          y: floorY - 196,
          w: 120,
          h: 184,
        });
      });

      const soonIdx = MACHINES.length + 1;
      stations.push({
        kind: 'soon',
        id: 'soon',
        x: originX + spacing * soonIdx - 2,
        y: floorY - 196,
        w: 114,
        h: 184,
      });

      stations.push({
        kind: 'bin',
        id: 'bin',
        x: originX + spacing * soonIdx + 128,
        y: floorY - 134,
        w: 50,
        h: 134,
      });
    } else {
      const floorY = 232;
      const count = MACHINES.length;
      const colW = count <= 3 ? 72 : Math.max(52, Math.floor(220 / count));
      const gap = count <= 3 ? 16 : 10;

      stations.push({
        kind: 'changer',
        id: 'changer',
        x: 84,
        y: floorY - 138,
        w: 50,
        h: 138,
      });

      let cursorX = 148;
      for (const m of MACHINES) {
        stations.push({
          kind: 'machine',
          id: m.id,
          machine: m,
          x: cursorX,
          y: floorY - 108,
          w: colW,
          h: 98,
        });
        cursorX += colW + gap;
      }

      stations.push({
        kind: 'soon',
        id: 'soon',
        x: Math.min(324, cursorX),
        y: floorY - 108,
        w: 68,
        h: 98,
      });

      stations.push({
        kind: 'bin',
        id: 'bin',
        x: 414,
        y: floorY - 94,
        w: 52,
        h: 94,
      });
    }
    this.stations = stations;
    return stations;
  }

  getMobileSnapOffset(stationIndex: number): number {
    return stationIndex * 190;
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
    const floorY = mobile ? height - 66 : 232;
    const ceilH = mobile ? 68 : 42;

    // ── 1. Bright Indoor Shop Ceiling & Fluorescent Tube Grid ─────────
    const wallBase = state.era === '1985' ? '#e8dcc5' : state.era === '1992' ? '#d9dff0' : '#e4eef7';
    const wallShade = state.era === '1985' ? '#ccb797' : state.era === '1992' ? '#b8c3de' : '#c4d4e6';
    const ceilTop = state.era === '1985' ? '#634f3d' : state.era === '1992' ? '#2c274f' : '#2f4159';
    const ceilBot = state.era === '1985' ? '#8c7258' : state.era === '1992' ? '#453e75' : '#496385';

    drawDitherRect(ctx, 0, 0, width, ceilH, ceilTop, ceilBot, 2);
    const flicker = Math.sin(timeSec * 29) * Math.sin(timeSec * 8.1) > 0.92 ? 0.72 : 1;
    ctx.globalAlpha = flicker;
    for (let lx = 24; lx < width - 20; lx += mobile ? 108 : 112) {
      drawBevelBox(ctx, lx, ceilH - 12, mobile ? 76 : 68, 6, '#ffffff', '#ffffff', '#cfd8e8', '#2a243d');
      ctx.fillStyle = era.lampGlow;
      ctx.fillRect(lx - 6, ceilH - 6, (mobile ? 76 : 68) + 12, 16);
    }
    ctx.globalAlpha = 1;

    // ── 2. Indoor Shop Back Wall ──────────────────────────────────────
    drawDitherRect(ctx, 0, ceilH, width, floorY - ceilH, wallBase, wallShade, 2);
    ctx.fillStyle = 'rgba(40, 32, 62, 0.10)';
    for (let x = 0; x < width; x += 28) {
      ctx.fillRect(x, ceilH, 1, floorY - ceilH);
    }

    // ── 3. Glass Storefront Window Looking Out to Namba Alley Weather ──
    const win = mobile
      ? { x: -20 + Math.round(-this.cameraX * 0.25), y: ceilH + 34, w: 66, h: 170 }
      : { x: 8, y: ceilH + 14, w: 68, h: floorY - ceilH - 26 };
    if (win.x + win.w > 0 && win.x < width) {
      this.drawStorefrontWindow(ctx, win.x, win.y, win.w, win.h, state, timeSec);
    }

    // ── 4. Overhead Hanging Shop Signboard (Hi-DPI crisp CJK/JP!) ─────
    const signW = mobile ? 204 : 210;
    const signX = Math.round((width - signW) / 2);
    const signY = mobile ? 8 : 5;
    const signH = mobile ? 46 : 31;
    fillPx(ctx, signX + 18, 0, 2, signY, '#1c182e');
    fillPx(ctx, signX + signW - 20, 0, 2, signY, '#1c182e');
    drawBevelBox(ctx, signX, signY, signW, signH, era.signBg, era.signBorder, '#120b1f', '#0d0917');
    labels.drawText(s.signShopTitle, width / 2, signY + (mobile ? 17 : 12), {
      size: mobile ? 14 : 13,
      color: era.signText,
      align: 'center',
      baseline: 'middle',
      shadow: '#140b24',
      bold: true,
    });
    labels.drawText(`${era.yearRange} ${s.signEraSub[state.era]}`, width / 2, signY + (mobile ? 35 : 24.5), {
      size: mobile ? 9 : 7.8,
      color: era.signSub,
      align: 'center',
      baseline: 'middle',
      bold: true,
    });

    // Hanging colorful POP flags flanking overhead signboard (zero overlap with rack roofs!)
    if (!mobile) {
      this.drawHangingFlag(ctx, labels, 74, 13, '#e83e6c', s.canvasFlagPopular, '#fff9d6');
      this.drawHangingFlag(ctx, labels, 358, 13, '#1f9e8e', s.canvasFlagNew, '#ffffff');
    } else {
      this.drawHangingFlag(ctx, labels, width - 62, ceilH + 4, '#e83e6c', s.canvasFlagPopular, '#fff9d6');
    }

    // Baseboard trim
    fillPx(ctx, 0, floorY - 8, width, 8, '#3d3a4d');
    fillPx(ctx, 0, floorY - 9, width, 1, '#686480');

    // ── 5. Indoor Retro Checkered Linoleum Tile Floor ─────────────────
    const tileA = state.era === '1985' ? '#c9b491' : state.era === '1992' ? '#b8bfd4' : '#cbd5e0';
    const tileB = state.era === '1985' ? '#b09673' : state.era === '1992' ? '#9ba4bd' : '#aebbcc';
    fillPx(ctx, 0, floorY, width, height - floorY, tileA);
    const tileW = mobile ? 24 : 26;
    for (let row = 0; row < 4; row += 1) {
      const y0 = floorY + row * 18;
      for (let col = -1; col < Math.ceil(width / tileW) + 1; col += 1) {
        if ((row + col) % 2 === 0) {
          fillPx(ctx, col * tileW + (row % 2) * 4, y0, tileW, 18, tileB);
        }
      }
      fillPx(ctx, 0, y0, width, 1, 'rgba(30, 24, 48, 0.14)');
    }
    fillPx(ctx, 0, floorY, width, 2, '#241f36');

    // ── 6. Render 3/4 Pseudo-3D Stacked Indoor Stations ───────────────
    const stations = this.layoutStations(width, height, mobile);
    for (const st of stations) {
      const hovered = this.hoveredId === st.id;
      if (st.kind === 'changer') {
        this.drawIndoorChanger(ctx, labels, st, state, timeSec, hovered, mobile);
      } else if (st.kind === 'machine' && st.machine) {
        this.drawStackedMachineColumn(ctx, labels, st, st.machine, state, sims[st.machine.id], floorY, timeSec, hovered, mobile);
      } else if (st.kind === 'soon') {
        this.drawStackedSoonColumn(ctx, labels, st, floorY, hovered, mobile, state);
      } else if (st.kind === 'bin') {
        this.drawTransparentRecycleBin(ctx, labels, st, hovered, mobile, state);
      }
    }

    // ── 7. Coin Burst from Exchanger ──────────────────────────────────
    for (const c of this.coinBurst) {
      drawPixelCoin(ctx, c.x, c.y, 4);
    }

    // ── 8. Gentle Era Lighting Wash ───────────────────────────────────
    if (weather.ambientAlpha > 0) {
      ctx.globalAlpha = weather.ambientAlpha * 0.35;
      fillPx(ctx, 0, 0, width, height, weather.ambientTint);
      ctx.globalAlpha = 1;
    }
  }

  private drawStorefrontWindow(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    state: GameState,
    timeSec: number,
  ): void {
    const weather = WEATHERS[state.weather];
    drawBevelBox(ctx, x, y, w, h, '#3d394d', '#7d7796', '#1c1926', '#120f1c');
    const gx = x + 4;
    const gy = y + 4;
    const gw = w - 8;
    const gh = h - 8;
    drawDitherRect(ctx, gx, gy, gw, gh, weather.skyTop, weather.skyBottom, 2);

    fillPx(ctx, gx, gy + Math.round(gh * 0.56), Math.round(gw * 0.38), Math.round(gh * 0.44), '#1f1c33');
    fillPx(ctx, gx + Math.round(gw * 0.34), gy + Math.round(gh * 0.42), Math.round(gw * 0.42), Math.round(gh * 0.58), '#181629');
    fillPx(ctx, gx + Math.round(gw * 0.7), gy + Math.round(gh * 0.62), gw - Math.round(gw * 0.7), Math.round(gh * 0.38), '#26213d');

    if (state.weather !== 'afternoon') {
      const lit = Math.floor(timeSec * 2) % 2 === 0;
      fillPx(ctx, gx + 10, gy + Math.round(gh * 0.64), 4, 4, '#ffe48a');
      fillPx(ctx, gx + 28, gy + Math.round(gh * 0.5), 3, 12, lit ? '#ff6ec7' : '#d1439d');
      fillPx(ctx, gx + 36, gy + Math.round(gh * 0.54), 4, 3, '#47f0ff');
    }

    if (weather.rain) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(gx, gy, gw, gh);
      ctx.clip();
      ctx.fillStyle = 'rgba(190, 228, 255, 0.52)';
      for (const drop of this.rainDrops) {
        ctx.fillRect(Math.round(gx + (drop.x % gw)), Math.round(gy + (drop.y % gh)), 1, drop.len);
      }
      ctx.restore();
    }

    fillPx(ctx, gx, gy + Math.round(gh * 0.52), gw, 3, '#4d4861');
    fillPx(ctx, gx + Math.round(gw / 2) - 1, gy, 3, gh, '#4d4861');
    fillPx(ctx, gx + 6, gy + 4, 3, 28, 'rgba(255,255,255,0.22)');
    fillPx(ctx, gx + 11, gy + 4, 1, 18, 'rgba(255,255,255,0.18)');
  }

  private drawHangingFlag(
    ctx: CanvasRenderingContext2D,
    labels: LabelLayer,
    x: number,
    y: number,
    bg: string,
    text: string,
    textColor: string,
  ): void {
    const w = 48;
    const h = 16;
    fillPx(ctx, x + 6, y - 4, 1, 4, '#241e38');
    fillPx(ctx, x + w - 7, y - 4, 1, 4, '#241e38');
    drawBevelBox(ctx, x, y, w, h, bg, '#fff3cf', '#2b1222', '#170c1f');
    labels.drawText(text, x + w / 2, y + h / 2 + 0.5, {
      size: 8.2,
      color: textColor,
      align: 'center',
      baseline: 'middle',
      bold: true,
    });
  }

  private drawIndoorChanger(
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
    const dx = mobile ? 8 : 7;
    const dy = mobile ? 5 : 4;

    fillPx(ctx, x - 1, y + h - 2, w + dx + 3, 4, 'rgba(18, 12, 34, 0.34)');
    // 3D top & right side body
    fillQuad(ctx, x, y, x + w, y, x + w + dx, y - dy, x + dx, y - dy, '#ffffff');
    strokeQuad(ctx, x, y, x + w, y, x + w + dx, y - dy, x + dx, y - dy, '#22263b');
    fillQuad(ctx, x + w, y, x + w + dx, y - dy, x + w + dx, y + h - dy, x + w, y + h, '#a7b3c9');
    strokeQuad(ctx, x + w, y, x + w + dx, y - dy, x + w + dx, y + h - dy, x + w, y + h, '#22263b');

    // Front body
    drawBevelBox(ctx, x, y, w, h, '#e8edf5', '#ffffff', '#94a2bd', '#22263b');
    drawBevelBox(ctx, x + 3, y + 4, w - 6, h - 14, '#2764a6', '#5ea5eb', '#163b66', '#162238');

    const hdrH = mobile ? 38 : 34;
    drawBevelBox(ctx, x + 5, y + 7, w - 10, hdrH, '#ffe866', '#fff9cc', '#d49d15', '#291e0b');
    labels.drawText(s.canvasChanger, x + w / 2, y + (mobile ? 19 : 17.5), {
      size: mobile ? 12 : 9.2,
      color: '#1b1429',
      align: 'center',
      baseline: 'middle',
      bold: true,
    });
    labels.drawText(s.canvasChangerSub, x + w / 2, y + (mobile ? 35 : 31.5), {
      size: mobile ? 7.8 : 5.8,
      color: '#2b2438',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: w - 14,
    });

    const blink = Math.floor(timeSec * 3) % 2 === 0;
    const hasBills = state.bills1000 > 0;
    const ledY = y + hdrH + (mobile ? 14 : 10);
    drawBevelBox(ctx, x + 6, ledY, w - 12, mobile ? 22 : 16, '#141a2b', '#415375', '#0a0e17');
    if (hasBills) {
      drawPixelAscii(
        ctx,
        `¥${state.bills1000}000`,
        Math.round(x + w / 2),
        ledY + (mobile ? 7 : 5),
        blink ? '#6dff9b' : '#2fb85e',
        1,
        'center',
      );
    } else {
      labels.drawText(s.canvasTopUp, x + w / 2, ledY + (mobile ? 11 : 8), {
        size: mobile ? 8.5 : 6.6,
        color: blink ? '#ffe866' : '#ff9c47',
        align: 'center',
        baseline: 'middle',
        bold: true,
        maxWidth: w - 14,
      });
    }

    const slotY = ledY + (mobile ? 34 : 26);
    drawBevelBox(ctx, x + 8, slotY, w - 16, mobile ? 20 : 14, '#151a26', '#6980a6', '#0c0f17');
    fillPx(ctx, x + 12, slotY + (mobile ? 9 : 6), w - 24, 2, '#6dff9b');
    if (this.billAnim > 0) {
      const slide = (1 - this.billAnim / 0.85) * 12;
      drawPixelBill(ctx, Math.round(x + w / 2 - 11), slotY + 4 - Math.round(slide), 22, 10);
    }

    const trayY = y + h - (mobile ? 58 : 42);
    drawBevelBox(ctx, x + 8, trayY, w - 16, mobile ? 36 : 26, '#141926', '#728ab0', '#0a0d14');
    drawPixelCoin(ctx, x + w / 2 - 5, trayY + (mobile ? 22 : 16), 3);
    drawPixelCoin(ctx, x + w / 2 + 5, trayY + (mobile ? 24 : 17), 3);

    fillPx(ctx, x + 4, y + h - 5, 6, 5, '#2b2e3d');
    fillPx(ctx, x + w - 10, y + h - 5, 6, 5, '#2b2e3d');

    if (hovered) {
      drawCornerBrackets(ctx, x - 3, y - 3, w + dx + 5, h + 5, '#ffe45e', 7, 2);
    }
    if (!hasBills && blink) {
      drawPixelSparkle(ctx, x + w - 6, y + 6, 4, '#ffe45e');
    }
  }

  /**
   * 3/4 Pseudo-3D stacked modern Bandai Gashapon Station column with visible side polycarbonate & mounted mini ad poster.
   */
  private drawStackedMachineColumn(
    ctx: CanvasRenderingContext2D,
    labels: LabelLayer,
    st: StreetStation,
    machine: MachineDefinition,
    state: GameState,
    sim: DrumSimulation | undefined,
    floorY: number,
    timeSec: number,
    hovered: boolean,
    mobile: boolean,
  ): void {
    const { x, y, w, h } = st;
    const s = getStrings(state.locale);
    const t = machine.theme;
    const remaining = state.drums[machine.id]?.length ?? 0;
    const total = getMachineDrumTotal(machine);
    const progress = getMachineProgress(state, machine);
    const dx = mobile ? 9 : 7;
    const dy = mobile ? 5 : 4;

    // 1. Metal caster-wheel plinth resting on shop floor
    const plinthH = floorY - (y + h);
    fillPx(ctx, x - 2, floorY - 2, w + dx + 4, 4, 'rgba(18, 12, 34, 0.32)');
    fillQuad(ctx, x + w - 1, y + h, x + w + dx - 1, y + h - dy, x + w + dx - 1, floorY - 3 - dy, x + w - 1, floorY - 3, '#2b2e3d');
    drawBevelBox(ctx, x + 1, y + h, w - 2, plinthH - 3, '#454a5e', '#767d96', '#252836');
    fillPx(ctx, x + 5, floorY - 4, 6, 4, '#1b1d26');
    fillPx(ctx, x + w - 11, floorY - 4, 6, 4, '#1b1d26');

    // 2. Upper stacked companion unit (with 3D lid & side panel)
    const upperH = mobile ? 94 : 62;
    const upperY = y - upperH - 1;
    fillQuad(ctx, x, upperY, x + w, upperY, x + w + dx, upperY - dy, x + dx, upperY - dy, '#ffffff');
    strokeQuad(ctx, x, upperY, x + w, upperY, x + w + dx, upperY - dy, x + dx, upperY - dy, '#282a3d');
    fillQuad(ctx, x + w, upperY, x + w + dx, upperY - dy, x + w + dx, upperY + upperH - dy, x + w, upperY + upperH, '#b8c2d4');
    strokeQuad(ctx, x + w, upperY, x + w + dx, upperY - dy, x + w + dx, upperY + upperH - dy, x + w, upperY + upperH, '#282a3d');

    drawBevelBox(ctx, x, upperY, w, upperH, '#f0f2f7', '#ffffff', '#b5bed1', '#282a3d');
    const uWinH = Math.round(upperH * 0.44);
    drawBevelBox(ctx, x + 5, upperY + 5, w - 10, uWinH, '#e3e8f2', '#ffffff', '#94a0b8', '#454d66');
    fillPx(ctx, x + 8, upperY + 8, w - 16, uWinH - 6, '#eef2f9');
    labels.drawText(s.canvasSoon, x + w / 2, upperY + 5 + uWinH / 2, {
      size: mobile ? 9.5 : 7.5,
      color: '#5f6680',
      align: 'center',
      baseline: 'middle',
      bold: true,
    });
    const uDeckY = upperY + 7 + uWinH;
    fillPx(ctx, x + 10, uDeckY + 4, 4, 8, '#4a5066');
    drawPixelCircle(ctx, x + Math.round(w * 0.62), uDeckY + (mobile ? 16 : 10), mobile ? 8 : 5, '#cfd5e3');
    drawBevelBox(ctx, x + 14, upperY + upperH - (mobile ? 18 : 11), w - 28, mobile ? 13 : 8, '#3b3e4f', '#6c728a', '#1d1f29');

    // 3. Playable Eye-Level Unit (3/4 pseudo-3D Bandai pearl-white shell!)
    fillQuad(ctx, x + w, y, x + w + dx, y - dy, x + w + dx, y + h - dy, x + w, y + h, '#b8c2d4');
    strokeQuad(ctx, x + w, y, x + w + dx, y - dy, x + w + dx, y + h - dy, x + w, y + h, '#222436');
    // Side polycarbonate clear depth window slice
    const boxY = y + 5;
    const boxH = mobile ? 96 : 52;
    fillQuad(ctx, x + w, boxY, x + w + dx - 1, boxY - dy + 1, x + w + dx - 1, boxY + boxH - dy + 1, x + w, boxY + boxH, '#2e3a59');
    strokeQuad(ctx, x + w, boxY, x + w + dx - 1, boxY - dy + 1, x + w + dx - 1, boxY + boxH - dy + 1, x + w, boxY + boxH, '#7e90b0');

    drawBevelBox(ctx, x, y, w, h, '#f7f9fc', '#ffffff', '#b4bfd4', '#222436');

    // Front clear polycarbonate box
    const boxX = x + 5;
    const boxW = w - 10;
    drawBevelBox(ctx, boxX, boxY, boxW, boxH, '#1e2238', '#ffffff', '#75829c', '#2a304a');

    // Live physics capsule chamber beneath mounted mini Ad Poster
    const popH = mobile ? 36 : 21;
    const chamY = boxY + popH + 2;
    const chamH = boxH - popH - 4;
    drawDitherRect(ctx, boxX + 2, chamY, boxW - 4, chamH, '#2f3554', '#181c30', 2);

    ctx.save();
    ctx.beginPath();
    ctx.rect(boxX + 2, chamY, boxW - 4, chamH);
    ctx.clip();
    const itemMap = new Map(machine.items.map((it) => [it.id, it]));
    const capsules = sim?.capsules ?? [];
    for (const c of capsules) {
      const item = itemMap.get(c.itemId);
      if (!item) continue;
      const cx = boxX + boxW / 2 + c.x * (boxW * 0.42);
      const cy = chamY + chamH / 2 + c.y * (chamH * 0.42);
      const r = mobile ? 6 : 4;
      drawPixelCapsule(ctx, cx, cy, r, item.shell, c.angle, timeSec);
    }
    ctx.restore();

    // Mounted mini Product Ad Poster inside upper clear glass (real toy icons + price burst!)
    const posterX = boxX + 4;
    const posterY = boxY + 2;
    const posterW = boxW - 8;
    drawBevelBox(ctx, posterX, posterY, posterW, popH, t.dpBgTop, '#ffffff', t.dpBgBottom, '#1b1530');
    fillQuad(
      ctx,
      posterX + 1,
      posterY + Math.round(popH * 0.56),
      posterX + posterW - 1,
      posterY + Math.round(popH * 0.34),
      posterX + posterW - 1,
      posterY + popH - 1,
      posterX + 1,
      posterY + popH - 1,
      t.accent,
    );
    const miniCount = mobile ? 3 : 2;
    const miniSize = mobile ? 16 : 12;
    for (let i = 0; i < miniCount; i += 1) {
      const it = machine.items[i === 0 ? 0 : i === 1 ? 3 : 5];
      if (!it) continue;
      drawItemSprite(
        ctx,
        it.visual,
        posterX + (mobile ? 4 : 3) + i * (mobile ? 21 : 16),
        posterY + popH - miniSize - 2,
        miniSize,
        false,
      );
    }
    drawPixelAscii(ctx, machine.code, posterX + 3, posterY + 2, '#ffe45e', 1, 'left', '#140c29');
    // Circular red price sticker (centered crisp ¥ label inside!)
    const priceR = mobile ? 9 : 8;
    const sealX = posterX + posterW - priceR - 2;
    const sealY = posterY + Math.round(popH / 2);
    drawPixelCircle(ctx, sealX, sealY, priceR + 1, '#ffe45e');
    drawPixelCircle(ctx, sealX, sealY, priceR, '#e02b46');
    labels.drawText(`¥${machine.priceYen}`, sealX, sealY, {
      size: mobile ? 6.4 : 5.2,
      color: '#fff8cf',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: priceR * 2 - 2,
    });

    // Glass glare sweep over clear box & ad poster
    fillPx(ctx, boxX + 5, boxY + 2, 2, boxH - 6, 'rgba(255,255,255,0.20)');

    // Lower mechanical fascia (white plastic + chrome coin plate + bow-tie wing handle + recessed flap)
    const deckY = boxY + boxH + 3;
    const deckH = y + h - deckY - 4;
    fillPx(ctx, x + 5, deckY, w - 10, deckH, '#ebeff7');
    fillPx(ctx, x + 5, deckY, w - 10, 1, '#c3cde0');

    // Coin selector plate (left)
    const slotW = mobile ? 22 : 14;
    const slotH = mobile ? 34 : 20;
    drawBevelBox(ctx, x + 8, deckY + 4, slotW, slotH, '#cbd4e3', '#ffffff', '#6d7894', '#384057');
    if (remaining === 0) {
      fillPx(ctx, x + 9, deckY + 10, slotW - 2, Math.round(slotH * 0.45), '#d92942');
    } else {
      fillPx(ctx, x + 8 + Math.round(slotW / 2) - 1, deckY + 9, 2, slotH - 10, '#181a29');
    }

    // Sculpted bow-tie wing handle
    const crankR = mobile ? 17 : 10;
    const kx = x + Math.round(w * 0.62);
    const ky = deckY + (mobile ? 21 : 12);
    drawPixelCircle(ctx, kx, ky, crankR + 1, '#3b425c');
    drawPixelCircle(ctx, kx, ky, crankR, '#d7deed');
    drawPixelCircle(ctx, kx, ky, crankR - 2, '#f9fbff');
    drawBevelBox(ctx, kx - crankR + 3, ky - 3, crankR * 2 - 6, 6, '#ffffff', '#ffffff', '#9aa6bf', '#3f4763');
    drawPixelCircle(ctx, kx, ky, 3, t.accent);

    // Recessed dark dispense chute at bottom
    const flapW = mobile ? w - 34 : w - 20;
    const flapH = mobile ? 28 : 14;
    const flapX = Math.round(x + (w - flapW) / 2);
    const flapY = y + h - flapH - 6;
    drawBevelBox(ctx, flapX, flapY, flapW, flapH, '#1c1f2e', '#7c87a3', '#0e101a', '#181a29');
    fillPx(ctx, flapX + 3, flapY + 3, flapW - 6, Math.round(flapH * 0.4), 'rgba(220, 232, 255, 0.16)');

    // Remaining stock / SOLD OUT badge (crisp Hi-DPI text!)
    if (remaining === 0) {
      drawBevelBox(ctx, boxX + 5, chamY + Math.round(chamH / 2) - 8, boxW - 10, 16, '#cc2944', '#ff8096', '#690f20');
      labels.drawText(s.canvasSoldOut, x + w / 2, chamY + chamH / 2, {
        size: mobile ? 8.5 : 7,
        color: '#ffffff',
        align: 'center',
        baseline: 'middle',
        bold: true,
      });
    } else if (remaining <= 4) {
      labels.drawText(`${s.canvasLowStock}${remaining}`, x + w / 2, chamY + 7, {
        size: 7.5,
        color: '#ffe45e',
        align: 'center',
        baseline: 'middle',
        outline: '#1e1026',
        bold: true,
      });
    } else if (!mobile) {
      drawPixelAscii(ctx, `${remaining}/${total}`, Math.round(x + w / 2), chamY + chamH - 8, '#fff7cf', 1, 'center', '#140e24');
    }

    if (progress.complete) {
      drawPixelSparkle(ctx, x + w - 9, y + 9, 4, '#ffd84d');
    }

    if (hovered || (mobile && Math.abs(x + w / 2 - 135) < 42)) {
      drawCornerBrackets(ctx, x - 3, y - 3, w + dx + 5, h + 5, '#ffe45e', 8, 2);
    }
  }

  private drawStackedSoonColumn(
    ctx: CanvasRenderingContext2D,
    labels: LabelLayer,
    st: StreetStation,
    floorY: number,
    hovered: boolean,
    mobile: boolean,
    state: GameState,
  ): void {
    const { x, y, w, h } = st;
    const s = getStrings(state.locale);
    const dx = mobile ? 9 : 7;
    const dy = mobile ? 5 : 4;

    const plinthH = floorY - (y + h);
    fillPx(ctx, x - 2, floorY - 2, w + dx + 4, 4, 'rgba(18, 12, 34, 0.30)');
    fillQuad(ctx, x + w - 1, y + h, x + w + dx - 1, y + h - dy, x + w + dx - 1, floorY - 3 - dy, x + w - 1, floorY - 3, '#2b2e3d');
    drawBevelBox(ctx, x + 1, y + h, w - 2, plinthH - 3, '#454a5e', '#767d96', '#252836');
    fillPx(ctx, x + 5, floorY - 4, 6, 4, '#1b1d26');
    fillPx(ctx, x + w - 11, floorY - 4, 6, 4, '#1b1d26');

    // Upper blank tier with 3D extrusion
    const upperH = mobile ? 94 : 62;
    const upperY = y - upperH - 1;
    fillQuad(ctx, x, upperY, x + w, upperY, x + w + dx, upperY - dy, x + dx, upperY - dy, '#ffffff');
    strokeQuad(ctx, x, upperY, x + w, upperY, x + w + dx, upperY - dy, x + dx, upperY - dy, '#2b2d40');
    fillQuad(ctx, x + w, upperY, x + w + dx, upperY - dy, x + w + dx, upperY + upperH - dy, x + w, upperY + upperH, '#b8c2d4');
    strokeQuad(ctx, x + w, upperY, x + w + dx, upperY - dy, x + w + dx, upperY + upperH - dy, x + w, upperY + upperH, '#2b2d40');
    drawBevelBox(ctx, x, upperY, w, upperH, '#e9edf5', '#ffffff', '#b1bad0', '#2b2d40');
    drawBevelBox(ctx, x + 5, upperY + 5, w - 10, Math.round(upperH * 0.44), '#dfe5f0', '#ffffff', '#94a0b8', '#454d66');

    // Lower eye-level expansion slot with 3D side panel
    fillQuad(ctx, x + w, y, x + w + dx, y - dy, x + w + dx, y + h - dy, x + w, y + h, '#b8c2d4');
    strokeQuad(ctx, x + w, y, x + w + dx, y - dy, x + w + dx, y + h - dy, x + w, y + h, '#2b2d40');
    drawBevelBox(ctx, x, y, w, h, '#eef1f7', '#ffffff', '#b1bad0', '#2b2d40');
    const paperY = y + 8;
    const paperH = mobile ? 78 : 48;
    drawBevelBox(ctx, x + 6, paperY, w - 12, paperH, '#fff9eb', '#ffffff', '#cfc4ab', '#695f4f');
    fillPx(ctx, x + 10, paperY - 2, 12, 4, '#f0d88b');
    fillPx(ctx, x + w - 22, paperY - 2, 12, 4, '#f0d88b');
    labels.drawText(s.canvasSoon, x + w / 2, paperY + (mobile ? 30 : 18), {
      size: mobile ? 13 : 10.5,
      color: '#2b2330',
      align: 'center',
      baseline: 'middle',
      bold: true,
    });
    labels.drawText(s.canvasSoonSub, x + w / 2, paperY + (mobile ? 52 : 34), {
      size: mobile ? 9 : 7.5,
      color: '#b83244',
      align: 'center',
      baseline: 'middle',
      bold: true,
    });
    drawBevelBox(ctx, x + 12, y + h - (mobile ? 32 : 18), w - 24, mobile ? 20 : 12, '#35384a', '#686d85', '#191a24');

    if (hovered) {
      drawCornerBrackets(ctx, x - 3, y - 3, w + dx + 5, h + 5, '#ffe45e', 7, 2);
    }
  }

  private drawTransparentRecycleBin(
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

    fillPx(ctx, x - 2, st.y + h - 2, w + 4, 4, 'rgba(18, 12, 34, 0.36)');
    drawBevelBox(ctx, x, y + h - 10, w, 10, '#3a8c62', '#6ee09d', '#1c4d34', '#172e22');
    drawBevelBox(ctx, x + 2, y + 18, w - 4, h - 28, '#cfe4f2', '#f2faff', '#8aa3b8', '#2c4252');
    const capsuleCols = ['#ff85a2', '#7cf0c7', '#ffd866', '#98b4ff', '#d4a3ff', '#ffb070'];
    const rows = mobile ? 8 : 6;
    for (let r = 0; r < rows; r += 1) {
      const cy = y + h - 16 - r * 7;
      for (let cxOff = 8; cxOff < w - 8; cxOff += 9) {
        const col = capsuleCols[(r * 3 + cxOff) % capsuleCols.length];
        drawPixelCircle(ctx, x + cxOff + ((r % 2) * 3 - 1), cy, 3, col);
      }
    }
    fillPx(ctx, x + 6, y + 22, 2, h - 36, 'rgba(255,255,255,0.48)');

    drawBevelBox(ctx, x, y, w, 20, '#3a8c62', '#7ff0af', '#1e5438', '#172e22');
    drawPixelCircle(ctx, x + Math.round(w / 2), y + 10, mobile ? 8 : 6, '#14261c');

    drawBevelBox(ctx, x + 2, y + 24, w - 4, mobile ? 20 : 16, '#fffdf5', '#ffffff', '#cad1d9', '#1e5438');
    labels.drawText(s.canvasBin, x + w / 2, y + (mobile ? 34 : 32), {
      size: mobile ? 8.2 : 7.2,
      color: '#18472e',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: w - 8,
    });

    if (hovered) {
      drawCornerBrackets(ctx, x - 3, y - 3, w + 6, h + 6, '#7cf7a3', 6, 2);
    }
  }
}

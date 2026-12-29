import { ERAS, WEATHERS } from '../content/eras.ts';
import { MACHINES } from '../content/machines/index.ts';
import { getMachineDrumTotal } from '../content/machines/schema.ts';
import type { MachineDefinition } from '../content/machines/schema.ts';
import type { DrumSimulation } from '../engine/capsulePhysics.ts';
import {
  drawBevelBox,
  drawDitherRect,
  drawPixelAscii,
  drawPixelBill,
  drawPixelCapsule,
  drawPixelCircle,
  drawPixelCoin,
  drawPixelSparkle,
  fillPx,
} from '../engine/pixelRenderer.ts';
import { getMachineProgress } from './state.ts';
import type { GameState } from './state.ts';

export type StationKind = 'changer' | 'machine' | 'soon' | 'bin';

export interface StreetStation {
  kind: StationKind;
  id: string;
  label: string;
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
        speed: 180 + Math.random() * 140,
        len: 7 + Math.floor(Math.random() * 6),
      });
    }
  }

  getStationList(): StreetStation[] {
    return this.stations;
  }

  getStationCount(): number {
    return 2 + MACHINES.length; // changer + machines + comingSoon (+ recycle bin right edge on PC)
  }

  triggerBillExchangeAnim(changerCenterX: number, trayY: number): void {
    this.billAnim = 0.85;
    for (let i = 0; i < 10; i += 1) {
      this.coinBurst.push({
        x: changerCenterX + (Math.random() - 0.5) * 16,
        y: trayY,
        vx: (Math.random() - 0.5) * 48,
        vy: -32 - Math.random() * 42,
        life: 0.65 + Math.random() * 0.25,
      });
    }
  }

  triggerBinBounce(): void {
    this.binBounce = 0.35;
  }

  setHover(id: string | null): void {
    this.hoveredId = id;
  }

  update(dt: number, mobileMode: boolean, width: number): void {
    if (this.billAnim > 0) this.billAnim = Math.max(0, this.billAnim - dt);
    if (this.binBounce > 0) this.binBounce = Math.max(0, this.binBounce - dt);

    for (const drop of this.rainDrops) {
      drop.y += drop.speed * dt;
      drop.x -= drop.speed * 0.14 * dt;
      if (drop.y > 490) {
        drop.y = -12;
        drop.x = Math.random() * (width + 80);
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

  /**
   * Computes station hitboxes in logical canvas coordinates.
   */
  private layoutStations(width: number, height: number, mobile: boolean): StreetStation[] {
    const stations: StreetStation[] = [];
    if (mobile) {
      // Mobile portrait (270×480): generously sized carousel stations
      const floorY = height - 92;
      const spacing = 190;
      const originX = Math.round(width / 2 - 64 - this.cameraX);

      stations.push({
        kind: 'changer',
        id: 'changer',
        label: '¥1000',
        x: originX + 12,
        y: floorY - 196,
        w: 104,
        h: 196,
      });

      MACHINES.forEach((m, idx) => {
        stations.push({
          kind: 'machine',
          id: m.id,
          label: m.code,
          machine: m,
          x: originX + spacing * (idx + 1) + 4,
          y: floorY - 224,
          w: 120,
          h: 224,
        });
      });

      const soonIdx = MACHINES.length + 1;
      stations.push({
        kind: 'soon',
        id: 'soon',
        label: 'SOON',
        x: originX + spacing * soonIdx + 8,
        y: floorY - 216,
        w: 112,
        h: 216,
      });

      stations.push({
        kind: 'bin',
        id: 'bin',
        label: 'BOX',
        x: originX + spacing * soonIdx + 128,
        y: floorY - 96,
        w: 58,
        h: 96,
      });
    } else {
      // PC landscape (480×270): full scenic Den Den Town storefront in one glance
      const floorY = 230;
      const count = MACHINES.length;
      const machineW = count <= 3 ? 82 : Math.max(58, Math.floor(250 / count));
      const gap = count <= 3 ? 16 : 8;

      stations.push({
        kind: 'changer',
        id: 'changer',
        label: '¥1000',
        x: 26,
        y: floorY - 122,
        w: 62,
        h: 122,
      });

      let cursorX = 108;
      for (const m of MACHINES) {
        stations.push({
          kind: 'machine',
          id: m.id,
          label: m.code,
          machine: m,
          x: cursorX,
          y: floorY - 138,
          w: machineW,
          h: 138,
        });
        cursorX += machineW + gap;
      }

      stations.push({
        kind: 'soon',
        id: 'soon',
        label: 'SOON',
        x: Math.min(346, cursorX),
        y: floorY - 134,
        w: 76,
        h: 134,
      });

      stations.push({
        kind: 'bin',
        id: 'bin',
        label: 'BOX',
        x: 430,
        y: floorY - 64,
        w: 36,
        h: 64,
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
    width: number,
    height: number,
    mobile: boolean,
    state: GameState,
    sims: Record<string, DrumSimulation>,
    timeSec: number,
  ): void {
    const era = ERAS[state.era];
    const weather = WEATHERS[state.weather];
    const floorY = mobile ? height - 92 : 230;
    const awningH = mobile ? 92 : 52;

    // 1. Sky backdrop strip behind roof gap
    drawDitherRect(ctx, 0, 0, width, awningH + 8, weather.skyTop, weather.skyBottom, 2);

    // Subtle stars on rain_night
    if (state.weather === 'rain_night') {
      for (let i = 0; i < 12; i += 1) {
        const sx = (i * 47 + 19) % width;
        const sy = (i * 23 + 7) % (awningH - 12);
        if (Math.sin(timeSec * 2 + i) > -0.2) {
          fillPx(ctx, sx, sy, 1, 1, '#dbe8ff');
        }
      }
    }

    // 2. Storefront tiled wall & nostalgic wood molding
    drawDitherRect(ctx, 0, awningH, width, floorY - awningH, era.wallTop, era.wallMid, 2);
    // Tile seams
    ctx.fillStyle = era.wallLow;
    for (let y = awningH + 14; y < floorY; y += 16) {
      ctx.fillRect(0, y, width, 1);
    }
    for (let x = 0; x < width; x += 24) {
      ctx.fillRect(x, awningH, 1, floorY - awningH);
    }
    // Lower wainscot band
    fillPx(ctx, 0, floorY - 38, width, 38, era.wallLow);
    fillPx(ctx, 0, floorY - 40, width, 2, era.trim);

    // 3. Fluorescent ceiling bar with authentic Osaka 60Hz subtle flicker
    const flicker = Math.sin(timeSec * 23) * Math.sin(timeSec * 7.3) > 0.88 ? 0.55 : 1;
    fillPx(ctx, 0, awningH - 10, width, 14, '#1a152e');
    fillPx(ctx, 0, awningH - 8, width, 4, era.trim);
    // Signboard marquee
    const signW = mobile ? 236 : 244;
    const signX = Math.round((width - signW) / 2);
    const signY = mobile ? 22 : 8;
    const signH = mobile ? 50 : 34;
    drawBevelBox(ctx, signX, signY, signW, signH, era.signBg, era.signBorder, '#120b1f', '#0d0917');
    // Glowing bulbs running along signboard edge
    for (let bx = signX + 6; bx < signX + signW - 4; bx += 14) {
      const lit = (Math.floor(timeSec * 4) + Math.floor(bx / 14)) % 3 !== 0;
      fillPx(ctx, bx, signY + 2, 2, 2, lit ? era.signBorder : '#4d4166');
      fillPx(ctx, bx, signY + signH - 4, 2, 2, lit ? era.signBorder : '#4d4166');
    }
    drawPixelAscii(
      ctx,
      'GACHA NAMBA',
      Math.round(width / 2),
      signY + (mobile ? 12 : 8),
      era.signText,
      mobile ? 2 : 2,
      'center',
      '#140b24',
    );
    drawPixelAscii(
      ctx,
      `${era.yearRange} DEN-DEN TOWN`,
      Math.round(width / 2),
      signY + (mobile ? 32 : 23),
      era.signSub,
      1,
      'center',
    );

    // Fluorescent tube under awning
    fillPx(ctx, 20, awningH + 2, width - 40, 3, '#2d2945');
    ctx.globalAlpha = flicker;
    fillPx(ctx, 24, awningH + 3, width - 48, 2, era.lampColor);
    ctx.fillStyle = era.lampGlow;
    ctx.fillRect(0, awningH + 5, width, 42);
    ctx.globalAlpha = 1;

    // 4. Alley wet asphalt pavement
    drawDitherRect(ctx, 0, floorY, width, height - floorY, era.floorTop, era.floorBot, 2);
    fillPx(ctx, 0, floorY, width, 2, '#120e24');
    // Subtle Japanese tactile paving yellow strip
    fillPx(ctx, 0, floorY + 8, width, 4, '#6e5c35');
    for (let x = 2; x < width; x += 8) {
      fillPx(ctx, x, floorY + 9, 5, 2, '#a38945');
    }

    // 5. Render interactive stations
    const stations = this.layoutStations(width, height, mobile);
    for (const st of stations) {
      const hovered = this.hoveredId === st.id;
      if (st.kind === 'changer') {
        this.drawChanger(ctx, st, state, timeSec, hovered, mobile);
      } else if (st.kind === 'machine' && st.machine) {
        this.drawMiniMachine(ctx, st, st.machine, state, sims[st.machine.id], timeSec, hovered, mobile);
      } else if (st.kind === 'soon') {
        this.drawComingSoon(ctx, st, timeSec, hovered, mobile);
      } else if (st.kind === 'bin') {
        this.drawRecycleBin(ctx, st, hovered, mobile);
      }

      // Wet floor neon reflection puddles
      if (weather.puddleAlpha > 0) {
        ctx.globalAlpha = weather.puddleAlpha * (0.65 + 0.15 * Math.sin(timeSec * 3 + st.x));
        const glowColor =
          st.kind === 'machine' && st.machine
            ? st.machine.theme.accent
            : st.kind === 'changer'
              ? '#47f0ff'
              : '#ffd452';
        fillPx(ctx, st.x + 6, floorY + 14, st.w - 12, 4, glowColor);
        fillPx(ctx, st.x + 12, floorY + 20, Math.max(8, st.w - 24), 2, glowColor);
        ctx.globalAlpha = 1;
      }
    }

    // 6. Floating coin burst from bill exchanger
    for (const c of this.coinBurst) {
      drawPixelCoin(ctx, c.x, c.y, 4);
    }

    // 7. Ambient weather tint & rain streaks
    if (weather.ambientAlpha > 0) {
      ctx.globalAlpha = weather.ambientAlpha;
      fillPx(ctx, 0, 0, width, height, weather.ambientTint);
      ctx.globalAlpha = 1;
    }

    if (weather.rain) {
      ctx.fillStyle = 'rgba(180, 224, 255, 0.36)';
      for (const drop of this.rainDrops) {
        if (drop.x >= -10 && drop.x <= width + 10) {
          for (let step = 0; step < drop.len; step += 2) {
            ctx.fillRect(Math.round(drop.x - step * 0.16), Math.round(drop.y + step), 1, 2);
          }
        }
      }
    }
  }

  private drawChanger(
    ctx: CanvasRenderingContext2D,
    st: StreetStation,
    state: GameState,
    timeSec: number,
    hovered: boolean,
    mobile: boolean,
  ): void {
    const { x, y, w, h } = st;
    // Contact shadow
    fillPx(ctx, x - 2, y + h - 2, w + 4, 4, 'rgba(10, 6, 22, 0.45)');
    // Main metal cabinet (classic blue-teal Japanese coin exchanger)
    drawBevelBox(ctx, x, y, w, h, '#2c5c8a', '#5da5d9', '#193554');
    // Illuminated header box
    drawBevelBox(ctx, x + 5, y + 6, w - 10, mobile ? 34 : 24, '#142038', '#47f0ff', '#0b1221');
    drawPixelAscii(
      ctx,
      'EXCHG',
      Math.round(x + w / 2),
      y + (mobile ? 13 : 10),
      '#ffe866',
      mobile ? 2 : 1,
      'center',
    );
    drawPixelAscii(
      ctx,
      '¥1000',
      Math.round(x + w / 2),
      y + (mobile ? 30 : 20),
      '#47f0ff',
      1,
      'center',
    );

    // Status LED
    const blink = Math.floor(timeSec * 3) % 2 === 0;
    const ledColor = state.bills1000 > 0 ? (blink ? '#5cff7d' : '#25a34e') : (blink ? '#ff5c77' : '#a8223a');
    drawBevelBox(ctx, x + 8, y + (mobile ? 48 : 36), w - 16, mobile ? 20 : 14, '#121826', '#2e3e5c', '#090d14');
    drawPixelAscii(
      ctx,
      state.bills1000 > 0 ? `B:${state.bills1000}` : 'TOPUP',
      Math.round(x + w / 2),
      y + (mobile ? 54 : 40),
      ledColor,
      1,
      'center',
    );

    // Bill intake slot + animated bill slide-in
    const slotY = y + (mobile ? 80 : 60);
    drawBevelBox(ctx, x + 10, slotY, w - 20, mobile ? 14 : 10, '#10141f', '#3b4a69', '#080b12');
    fillPx(ctx, x + 14, slotY + (mobile ? 5 : 4), w - 28, 2, '#5cff7d');
    if (this.billAnim > 0) {
      const slide = (1 - this.billAnim / 0.85) * 14;
      drawPixelBill(ctx, Math.round(x + w / 2 - 12), slotY + 4 - Math.round(slide), 24, 11);
    }

    // Coin dispenser hopper tray
    const trayY = y + h - (mobile ? 52 : 34);
    drawBevelBox(ctx, x + 10, trayY, w - 20, mobile ? 34 : 24, '#151c2c', '#4a6282', '#0a0e17');
    drawPixelCoin(ctx, x + w / 2 - 6, trayY + (mobile ? 21 : 14), 3);
    drawPixelCoin(ctx, x + w / 2 + 5, trayY + (mobile ? 23 : 15), 3);

    if (hovered) {
      fillPx(ctx, x - 1, y - 1, w + 2, 2, '#ffe866');
      fillPx(ctx, x - 1, y + h - 1, w + 2, 2, '#ffe866');
    }
    if (state.bills1000 === 0 && blink) {
      drawPixelSparkle(ctx, x + w - 8, y + 6, 4, '#ffe866');
    }
  }

  private drawMiniMachine(
    ctx: CanvasRenderingContext2D,
    st: StreetStation,
    machine: MachineDefinition,
    state: GameState,
    sim: DrumSimulation | undefined,
    timeSec: number,
    hovered: boolean,
    mobile: boolean,
  ): void {
    const { x, y, w, h } = st;
    const t = machine.theme;
    const remaining = state.drums[machine.id]?.length ?? 0;
    const total = getMachineDrumTotal(machine);
    const progress = getMachineProgress(state, machine);

    // Shadow & stand base
    fillPx(ctx, x - 2, y + h - 2, w + 4, 4, 'rgba(10, 6, 22, 0.5)');
    // Main chassis body
    drawBevelBox(ctx, x, y, w, h, t.body, t.bodyHi, t.bodyShade);
    // Accent side stripes
    fillPx(ctx, x + 2, y + 2, 3, h - 4, t.accent);
    fillPx(ctx, x + w - 5, y + 2, 3, h - 4, t.accent);

    // Top DP Display Card window
    const dpH = mobile ? 38 : 24;
    drawDitherRect(ctx, x + 7, y + 6, w - 14, dpH, t.dpBgTop, t.dpBgBottom, 1);
    fillPx(ctx, x + 7, y + 6, w - 14, 1, t.dpBorder);
    fillPx(ctx, x + 7, y + 6 + dpH - 1, w - 14, 1, t.dpBorder);
    drawPixelAscii(
      ctx,
      machine.code,
      x + 12,
      y + (mobile ? 12 : 10),
      '#ffe866',
      mobile ? 2 : 1,
      'left',
      '#120b24',
    );
    drawPixelAscii(
      ctx,
      `¥${machine.priceYen}`,
      x + w - 10,
      y + (mobile ? 15 : 10),
      '#ffffff',
      1,
      'right',
      '#120b24',
    );
    if (mobile) {
      drawPixelAscii(
        ctx,
        `${machine.year}`,
        x + w - 10,
        y + 28,
        t.dpBorder,
        1,
        'right',
      );
    }

    // Clear acrylic dome window showing real capsule pile!
    const domeX = x + 7;
    const domeY = y + dpH + 10;
    const domeW = w - 14;
    const domeH = mobile ? 86 : 56;
    drawBevelBox(ctx, domeX, domeY, domeW, domeH, '#1b1d33', '#d4e9ff', '#535f80');
    drawDitherRect(ctx, domeX + 2, domeY + 2, domeW - 4, domeH - 4, '#242945', '#151829', 2);

    ctx.save();
    ctx.beginPath();
    ctx.rect(domeX + 2, domeY + 2, domeW - 4, domeH - 4);
    ctx.clip();
    const itemMap = new Map(machine.items.map((it) => [it.id, it]));
    const capsules = sim?.capsules ?? [];
    for (const c of capsules) {
      const item = itemMap.get(c.itemId);
      if (!item) continue;
      const cx = domeX + domeW / 2 + c.x * (domeW * 0.42);
      const cy = domeY + domeH / 2 + c.y * (domeH * 0.44);
      const r = mobile ? 6 : 4;
      drawPixelCapsule(ctx, cx, cy, r, item.shell, c.angle, timeSec);
    }
    ctx.restore();

    // Diagonal glass glare lines
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    fillPx(ctx, domeX + 5, domeY + 4, 2, domeH - 18, 'rgba(255,255,255,0.22)');
    fillPx(ctx, domeX + 9, domeY + 4, 1, 14, 'rgba(255,255,255,0.22)');

    // Lower deck: coin slot + crank + dispense flap
    const deckY = domeY + domeH + 4;
    drawBevelBox(ctx, x + 7, deckY, w - 14, h - (deckY - y) - 6, t.bodyShade, t.bodyHi, '#2a223d');

    // Coin slot
    fillPx(ctx, x + 13, deckY + 6, 8, mobile ? 16 : 12, '#1f1c30');
    fillPx(ctx, x + 16, deckY + 9, 2, mobile ? 10 : 6, '#e0e7f5');

    // Crank knob
    const kx = x + Math.round(w * 0.56);
    const ky = deckY + (mobile ? 26 : 17);
    const kr = mobile ? 16 : 10;
    drawPixelCircle(ctx, kx, ky, kr + 1, '#181029');
    drawPixelCircle(ctx, kx, ky, kr, '#ffffff');
    fillPx(ctx, kx - kr + 2, ky - 2, kr * 2 - 4, 4, t.accent);
    fillPx(ctx, kx - 2, ky - 2, 4, 4, '#fff8e0');

    // Dispense flap
    const flapY = y + h - (mobile ? 34 : 20);
    drawBevelBox(ctx, x + 14, flapY, w - 28, mobile ? 20 : 12, '#141126', '#7a87ad', '#0a0814');

    // Stock badge / SOLD OUT stamp
    if (remaining === 0) {
      drawBevelBox(ctx, x + 10, domeY + Math.round(domeH / 2) - 8, w - 20, 16, '#b81d3d', '#ff708c', '#5e0b1f');
      drawPixelAscii(ctx, 'EMPTY', Math.round(x + w / 2), domeY + Math.round(domeH / 2) - 3, '#ffffff', 1, 'center');
    } else if (remaining <= 4 && Math.floor(timeSec * 3) % 2 === 0) {
      drawPixelAscii(ctx, `LOW ${remaining}`, Math.round(x + w / 2), domeY + 6, '#ffe866', 1, 'center', '#240f1c');
    } else if (!mobile) {
      drawPixelAscii(ctx, `${remaining}/${total}`, Math.round(x + w / 2), domeY + domeH - 9, '#fff8d6', 1, 'center', '#140e24');
    }

    if (progress.complete) {
      drawPixelSparkle(ctx, x + w - 10, y + 10, 4, '#ffd84d');
    }

    if (hovered) {
      fillPx(ctx, x - 2, y - 2, w + 4, 2, '#ffe866');
      fillPx(ctx, x - 2, y + h, w + 4, 2, '#ffe866');
      fillPx(ctx, x - 2, y, 2, h, '#ffe866');
      fillPx(ctx, x + w, y, 2, h, '#ffe866');
    }
  }

  private drawComingSoon(
    ctx: CanvasRenderingContext2D,
    st: StreetStation,
    timeSec: number,
    hovered: boolean,
    mobile: boolean,
  ): void {
    const { x, y, w, h } = st;
    fillPx(ctx, x - 2, y + h - 2, w + 4, 4, 'rgba(10, 6, 22, 0.4)');
    drawBevelBox(ctx, x, y, w, h, '#5b5e73', '#8c90a8', '#333545');
    // Taped Kraft paper "調整中" notice
    const paperY = y + Math.round(h * 0.25);
    const paperH = mobile ? 84 : 56;
    drawBevelBox(ctx, x + 8, paperY, w - 16, paperH, '#ede0c0', '#fff7e0', '#b8a274', '#382a1a');
    // Diagonal caution stripes
    const stripeCol = Math.floor(timeSec * 2) % 2 === 0 ? '#ffd230' : '#ffae1f';
    for (let sx = x + 12; sx < x + w - 16; sx += 12) {
      fillPx(ctx, sx, paperY + 4, 6, 6, stripeCol);
      fillPx(ctx, sx, paperY + paperH - 10, 6, 6, stripeCol);
    }
    drawPixelAscii(
      ctx,
      'OPEN',
      Math.round(x + w / 2),
      paperY + (mobile ? 28 : 18),
      '#241812',
      mobile ? 2 : 1,
      'center',
    );
    drawPixelAscii(
      ctx,
      'SOON',
      Math.round(x + w / 2),
      paperY + (mobile ? 48 : 30),
      '#c93838',
      mobile ? 2 : 1,
      'center',
    );
    // Masked slot
    drawBevelBox(ctx, x + 14, y + h - 30, w - 28, 18, '#2b2d3b', '#4d5063', '#1a1b24');
    if (hovered) {
      fillPx(ctx, x - 1, y - 1, w + 2, 2, '#ffd84d');
    }
  }

  private drawRecycleBin(
    ctx: CanvasRenderingContext2D,
    st: StreetStation,
    hovered: boolean,
    mobile: boolean,
  ): void {
    const bounceY = Math.round(Math.sin(this.binBounce * 28) * this.binBounce * 8);
    const x = st.x;
    const y = st.y + bounceY;
    const { w, h } = st;
    fillPx(ctx, x - 1, st.y + h - 2, w + 2, 4, 'rgba(10, 6, 22, 0.45)');
    drawBevelBox(ctx, x, y, w, h, '#3a8c5d', '#6ee09d', '#1e5234');
    drawPixelCircle(ctx, x + Math.round(w / 2), y + (mobile ? 24 : 18), mobile ? 10 : 7, '#13261b');
    drawPixelAscii(ctx, 'BOX', Math.round(x + w / 2), y + h - 18, '#eafff0', 1, 'center');
    if (hovered) {
      fillPx(ctx, x - 1, y - 1, w + 2, 2, '#7cf7a3');
    }
  }
}

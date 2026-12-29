import {
  BANDAI_ANCHORS,
  BANDAI_ASPECT,
  getArtImage,
  getDecorPosterKey,
  getPosterImage,
} from '../content/artAssets.ts';
import { ERAS, WEATHERS } from '../content/eras.ts';
import { MACHINES } from '../content/machines/index.ts';
import { getMachineDrumTotal } from '../content/machines/schema.ts';
import type { MachineDefinition } from '../content/machines/schema.ts';
import type { DrumSimulation } from '../engine/capsulePhysics.ts';
import type { LabelLayer } from '../engine/labelLayer.ts';
import {
  drawBevelBox,
  drawCornerBrackets,
  drawDitherRect,
  drawPixelAscii,
  drawPixelBill,
  drawPixelCapsule,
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

export class StreetViewRenderer {
  private billAnim = 0;
  private coinBurst: Array<{ x: number; y: number; vx: number; vy: number; life: number }> = [];
  private binBounce = 0;
  private stations: StreetStation[] = [];
  private hoveredId: string | null = null;
  cameraX = 0;
  targetCameraX = 0;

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
        x: changerCenterX + (Math.random() - 0.5) * 16,
        y: trayY,
        vx: (Math.random() - 0.5) * 52,
        vy: -38 - Math.random() * 44,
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

    for (let i = this.coinBurst.length - 1; i >= 0; i -= 1) {
      const c = this.coinBurst[i];
      c.vy += 200 * dt;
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
      const floorY = height - 80;
      const unitW = 112;
      const lowerH = Math.round(unitW / BANDAI_ASPECT); // ~211
      const originX = Math.round(width / 2 - unitW / 2 - this.cameraX);

      stations.push({
        kind: 'changer',
        id: 'changer',
        x: originX + 16,
        y: floorY - 210,
        w: 78,
        h: 210,
      });

      MACHINES.forEach((m, idx) => {
        stations.push({
          kind: 'machine',
          id: m.id,
          machine: m,
          x: originX + unitW * (idx + 1),
          y: floorY - lowerH,
          w: unitW,
          h: lowerH,
        });
      });

      const soonIdx = MACHINES.length + 1;
      stations.push({
        kind: 'soon',
        id: 'soon',
        x: originX + unitW * soonIdx,
        y: floorY - lowerH,
        w: unitW,
        h: lowerH,
      });

      stations.push({
        kind: 'bin',
        id: 'bin',
        x: originX + unitW * (soonIdx + 1) + 12,
        y: floorY - 186,
        w: 72,
        h: 186,
      });
    } else {
      // Desktop (640×360): 6 flush zero-gap columns centered cleanly in front of the silver indoor roller shutter!
      const floorY = 304;
      const bankX = 140;
      const colW = 60;
      const lowerH = Math.round(colW / BANDAI_ASPECT); // ~113
      const lowerY = floorY - lowerH;

      stations.push({
        kind: 'changer',
        id: 'changer',
        x: 82,
        y: floorY - 138,
        w: 50,
        h: 138,
      });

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
          h: lowerH,
        });
      });

      const soonCol = Math.min(numCols - 1, startCol + MACHINES.length);
      stations.push({
        kind: 'soon',
        id: 'soon',
        x: bankX + soonCol * colW,
        y: lowerY,
        w: colW,
        h: lowerH,
      });

      stations.push({
        kind: 'bin',
        id: 'bin',
        x: 506,
        y: floorY - 128,
        w: 50,
        h: 128,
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
    const bgImg = getArtImage(mobile ? 'shopBgMobile' : 'shopBgDesktop');

    // ── 1. Hyper-Detailed Indoor Osaka Electronics Store Backdrop ─────
    if (bgImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bgImg, 0, 0, width, height);
    } else {
      drawDitherRect(ctx, 0, 0, width, height, '#6d7382', '#393e4f', 2);
    }

    // Subtle Era / Weather indoor lighting grading (preserves rich 82–99 mood!)
    const eraTint =
      state.era === '1985'
        ? 'rgba(255, 198, 120, 0.14)'
        : state.era === '1998'
          ? 'rgba(130, 225, 255, 0.08)'
          : 'rgba(255, 110, 190, 0.04)';
    fillPx(ctx, 0, 0, width, height, eraTint);
    if (state.weather === 'sunset') {
      fillPx(ctx, 0, 0, width, height, 'rgba(255, 122, 64, 0.12)');
    } else if (state.weather === 'rain_night') {
      fillPx(ctx, 0, 0, width, height, 'rgba(18, 24, 62, 0.16)');
    }

    // ── 2. Overhead Indoor Store Signboard ────────────────────────────
    const signW = mobile ? 264 : 268;
    const signX = Math.round((width - signW) / 2);
    const signY = mobile ? 14 : 8;
    const signH = mobile ? 52 : 42;
    fillPx(ctx, signX + 20, 0, 3, signY, '#242230');
    fillPx(ctx, signX + signW - 23, 0, 3, signY, '#242230');
    drawBevelBox(ctx, signX, signY, signW, signH, era.signBg, era.signBorder, '#120b1f', '#0d0917');
    labels.drawText(s.signShopTitle, width / 2, signY + (mobile ? 19 : 16), {
      size: mobile ? 19 : 17,
      color: era.signText,
      align: 'center',
      baseline: 'middle',
      shadow: '#140b24',
      bold: true,
    });
    labels.drawText(`${era.yearRange} ${s.signEraSub[state.era]}`, width / 2, signY + (mobile ? 40 : 32), {
      size: mobile ? 10 : 8.8,
      color: era.signSub,
      align: 'center',
      baseline: 'middle',
      bold: true,
    });

    // Compute stations
    const stations = this.layoutStations(width, height, mobile);

    // ── 3. Flush Zero-Gap 2-Tier Bandai Capsule Station Wall! ─────────
    const floorY = mobile ? height - 80 : 304;
    const matY = floorY - 3;
    // Soft grounded floor contact shadow directly beneath the entire bank
    fillPx(ctx, mobile ? 0 : 78, matY, mobile ? width : 484, 7, 'rgba(14, 12, 26, 0.36)');

    if (!mobile) {
      const bankX = 140;
      const colW = 60;
      const lowerH = Math.round(colW / BANDAI_ASPECT); // 113
      const lowerY = floorY - lowerH;
      const upperH = Math.round(lowerH * 0.87); // crop caster skirt slightly so upper stacks flush!
      const upperY = lowerY - upperH + 2;
      const playableByCol = new Map<number, StreetStation>();
      let soonCol = -1;
      for (const st of stations) {
        const col = Math.round((st.x - bankX) / colW);
        if (st.kind === 'machine') playableByCol.set(col, st);
        if (st.kind === 'soon') soonCol = col;
      }

      for (let col = 0; col < 6; col += 1) {
        const cx = bankX + col * colW;
        // Upper tier real Bandai Capsule Station
        this.drawRealBandaiTile(
          ctx,
          labels,
          cx,
          upperY,
          colW,
          lowerH,
          undefined,
          undefined,
          col,
          state,
          timeSec,
          false,
          false,
          false,
          true,
        );
        // Lower tier unit
        const playable = playableByCol.get(col);
        if (playable && playable.machine) {
          this.drawRealBandaiTile(
            ctx,
            labels,
            cx,
            lowerY,
            colW,
            lowerH,
            playable.machine,
            sims[playable.machine.id],
            col + 6,
            state,
            timeSec,
            this.hoveredId === playable.id,
            true,
            false,
            false,
          );
        } else {
          this.drawRealBandaiTile(
            ctx,
            labels,
            cx,
            lowerY,
            colW,
            lowerH,
            undefined,
            undefined,
            col + 6,
            state,
            timeSec,
            col === soonCol && this.hoveredId === 'soon',
            false,
            col === soonCol,
            false,
          );
        }
      }
    } else {
      const unitW = 112;
      const lowerH = Math.round(unitW / BANDAI_ASPECT); // 211
      const lowerY = floorY - lowerH;
      const upperH = Math.round(lowerH * 0.87);
      const upperY = lowerY - upperH + 3;

      for (const st of stations) {
        if (st.kind === 'machine' && st.machine) {
          this.drawRealBandaiTile(ctx, labels, st.x, upperY, unitW, lowerH, undefined, undefined, 0, state, timeSec, false, false, false, true);
          const centered = Math.abs(st.x + unitW / 2 - width / 2) < 52;
          this.drawRealBandaiTile(ctx, labels, st.x, lowerY, unitW, lowerH, st.machine, sims[st.machine.id], 1, state, timeSec, centered, true, false, false);
        } else if (st.kind === 'soon') {
          this.drawRealBandaiTile(ctx, labels, st.x, upperY, unitW, lowerH, undefined, undefined, 2, state, timeSec, false, false, false, true);
          const centered = Math.abs(st.x + unitW / 2 - width / 2) < 52;
          this.drawRealBandaiTile(ctx, labels, st.x, lowerY, unitW, lowerH, undefined, undefined, 3, state, timeSec, centered, false, true, false);
        }
      }
    }

    // ── 4. Real Nano Banana Coin Exchanger & Recycle Station ───────────
    for (const st of stations) {
      if (st.kind === 'changer') {
        this.drawRealChanger(ctx, labels, st, state, timeSec, this.hoveredId === st.id, mobile);
      } else if (st.kind === 'bin') {
        this.drawRealRecycleBin(ctx, labels, st, this.hoveredId === st.id, mobile, state);
      }
    }

    // Subtle overhead floor bounce sheen at rain_night
    if (weather.puddleAlpha > 0) {
      ctx.globalAlpha = weather.puddleAlpha * 0.25;
      fillPx(ctx, 140, floorY + 8, 360, 4, '#7cf7e4');
      ctx.globalAlpha = 1;
    }

    // Floating coin burst from bill exchanger
    for (const c of this.coinBurst) {
      drawPixelCoin(ctx, c.x, c.y, 4);
    }
  }

  private drawRealBandaiTile(
    ctx: CanvasRenderingContext2D,
    labels: LabelLayer,
    x: number,
    y: number,
    w: number,
    fullH: number,
    machine: MachineDefinition | undefined,
    sim: DrumSimulation | undefined,
    seedIdx: number,
    state: GameState,
    timeSec: number,
    highlighted: boolean,
    playable: boolean,
    isSoonSlot: boolean,
    isUpperStacked: boolean,
  ): void {
    const s = getStrings(state.locale);
    const isMobileSize = w >= 90;
    const chassisImg = getArtImage('chassis');
    const a = BANDAI_ANCHORS;

    const dome = {
      x: x + a.dome.x * w,
      y: y + a.dome.y * fullH,
      w: a.dome.w * w,
      h: a.dome.h * fullH,
    };
    const posterRect = {
      x: x + a.poster.x * w,
      y: y + a.poster.y * fullH,
      w: a.poster.w * w,
      h: a.poster.h * fullH,
    };

    ctx.save();
    if (isUpperStacked) {
      ctx.beginPath();
      ctx.rect(x, y, w, Math.round(fullH * 0.87));
      ctx.clip();
    }

    // Inner dome chamber behind transparent chassis cutout
    drawDitherRect(ctx, dome.x, dome.y, dome.w, dome.h, '#465475', '#21283d', 2);
    if (machine && sim) {
      const itemMap = new Map(machine.items.map((it) => [it.id, it]));
      for (const c of sim.capsules.slice(0, isMobileSize ? 22 : 14)) {
        const item = itemMap.get(c.itemId);
        if (!item) continue;
        const cx = dome.x + dome.w / 2 + c.x * (dome.w * 0.42);
        const cy = dome.y + dome.h * 0.72 + c.y * (dome.h * 0.25);
        drawPixelCapsule(ctx, cx, cy, isMobileSize ? 6 : 3.5, item.shell, c.angle, timeSec);
      }
      const pImg = getPosterImage(machine.posterUrl);
      if (pImg) {
        ctx.drawImage(pImg, Math.round(posterRect.x), Math.round(posterRect.y), Math.round(posterRect.w), Math.round(posterRect.h));
      } else {
        fillPx(ctx, posterRect.x, posterRect.y, posterRect.w, posterRect.h, machine.theme.dpBgTop);
      }
    } else if (isSoonSlot) {
      fillPx(ctx, posterRect.x, posterRect.y, posterRect.w, posterRect.h, '#fff8e6');
      labels.drawText(s.canvasSoon, posterRect.x + posterRect.w / 2, posterRect.y + posterRect.h / 2, {
        size: isMobileSize ? 11 : 7.2,
        color: '#b83244',
        align: 'center',
        baseline: 'middle',
        bold: true,
      });
    } else {
      const decorImg = getArtImage(getDecorPosterKey(seedIdx));
      if (decorImg) {
        ctx.drawImage(decorImg, Math.round(posterRect.x), Math.round(posterRect.y), Math.round(posterRect.w), Math.round(posterRect.h));
      }
    }

    // Stamp real Bandai Capsule Station chassis PNG over the dome!
    if (chassisImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(chassisImg, x, y, w, fullH);
    }

    // Static white turn-knob inside blue ring
    const kx = x + a.crank.cx * w;
    const ky = y + a.crank.cy * fullH;
    const kh = a.crank.innerR * w - 1;
    drawBevelBox(ctx, kx - kh, ky - (isMobileSize ? 4 : 2.5), kh * 2, isMobileSize ? 8 : 5, '#fafbfe', '#ffffff', '#b8c2d4', '#636c82');

    // Dim non-playable neighbor machines gently so #05 & #06 POP immediately!
    if (!playable && !isSoonSlot) {
      fillPx(ctx, x, y, w, fullH, 'rgba(26, 28, 48, 0.24)');
    }
    ctx.restore();

    if (playable && machine) {
      const remaining = state.drums[machine.id]?.length ?? 0;
      const total = getMachineDrumTotal(machine);
      const progress = getMachineProgress(state, machine);

      labels.drawBadge(`${machine.code} ¥${machine.priceYen}`, x + w / 2, y + 6, {
        size: isMobileSize ? 8.5 : 6.2,
        color: '#1a1129',
        bg: '#ffe45e',
        border: '#1a1129',
        padX: 3,
        padY: 0.8,
      });

      if (remaining === 0) {
        labels.drawBadge(s.canvasSoldOut, x + w / 2, dome.y + dome.h * 0.72, {
          size: isMobileSize ? 8.5 : 6.4,
          color: '#ffffff',
          bg: '#d12640',
          border: '#590b18',
          padX: 3,
          padY: 1,
        });
      } else if (remaining <= 4) {
        labels.drawBadge(`${s.canvasLowStock}${remaining}`, x + w / 2, dome.y + dome.h - 4, {
          size: isMobileSize ? 7.5 : 5.8,
          color: '#1a1129',
          bg: '#ffe45e',
          padX: 2.5,
          padY: 0.5,
        });
      } else {
        drawPixelAscii(ctx, `${remaining}/${total}`, Math.round(x + w - 4), Math.round(y + fullH - 12), '#2b3145', 1, 'right');
      }

      if (progress.complete) {
        drawPixelSparkle(ctx, x + w - 8, y + 8, 4, '#ffd84d');
      }
    }

    if (highlighted) {
      drawCornerBrackets(ctx, x + 1, y + 1, w - 2, fullH - 2, '#ffe45e', isMobileSize ? 10 : 7, 2);
    }
  }

  private drawRealChanger(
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
    const img = getArtImage('changer');
    if (img) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, x, y, w, h);
    } else {
      drawBevelBox(ctx, x, y, w, h, '#2764a6', '#5ea5eb', '#163b66');
    }

    // Blank glowing yellow marquee label (centered comfortably inside yellow box)
    labels.drawText(s.canvasChanger, x + w / 2, y + h * 0.12, {
      size: mobile ? 10.5 : 7.6,
      color: '#1b1429',
      align: 'center',
      baseline: 'middle',
      bold: true,
    });
    labels.drawText(s.canvasChangerSub, x + w / 2, y + h * 0.188, {
      size: mobile ? 6.8 : 5.0,
      color: '#302410',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: w - 12,
    });

    const blink = Math.floor(timeSec * 3) % 2 === 0;
    const hasBills = state.bills1000 > 0;
    if (hasBills) {
      drawPixelAscii(ctx, `¥${state.bills1000}000`, Math.round(x + w / 2), Math.round(y + h * 0.34), blink ? '#6dff9b' : '#2fb85e', 1, 'center');
    } else {
      labels.drawText(s.canvasTopUp, x + w / 2, y + h * 0.35, {
        size: mobile ? 7.8 : 5.6,
        color: blink ? '#ffe866' : '#ff9c47',
        align: 'center',
        baseline: 'middle',
        bold: true,
        maxWidth: w - 14,
      });
    }

    if (this.billAnim > 0) {
      const slide = (1 - this.billAnim / 0.85) * 12;
      drawPixelBill(ctx, Math.round(x + w / 2 - 11), Math.round(y + h * 0.45 - slide), 22, 10);
    }

    if (hovered) {
      drawCornerBrackets(ctx, x - 2, y - 2, w + 4, h + 4, '#ffe45e', 7, 2);
    }
    if (!hasBills && blink) {
      drawPixelSparkle(ctx, x + w - 5, y + 6, 4, '#ffe45e');
    }
  }

  private drawRealRecycleBin(
    ctx: CanvasRenderingContext2D,
    labels: LabelLayer,
    st: StreetStation,
    hovered: boolean,
    mobile: boolean,
    state: GameState,
  ): void {
    const bounceY = Math.round(Math.sin(this.binBounce * 32) * this.binBounce * 4);
    const { x, w, h } = st;
    const y = st.y + bounceY;
    const s = getStrings(state.locale);
    const img = getArtImage('recycleBin');
    if (img) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, x, y, w, h);
    } else {
      drawBevelBox(ctx, x, y, w, h, '#e8e4dc', '#ffffff', '#b5afa2');
    }

    // Blank dark charcoal header plaque label
    labels.drawText(s.canvasBin, x + w / 2, y + h * 0.145, {
      size: mobile ? 8.2 : 6.0,
      color: '#f5f8ff',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: w - 10,
    });

    if (hovered) {
      drawCornerBrackets(ctx, x - 2, y - 2, w + 4, h + 4, '#7cf7a3', 6, 2);
    }
  }
}

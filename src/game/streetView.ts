import {
  BANDAI_LOWER_ANCHORS,
  BANDAI_LOWER_ASPECT,
  BANDAI_UPPER_ANCHORS,
  BANDAI_UPPER_ASPECT,
  BIN_ANCHORS,
  CHANGER_ANCHORS,
  getArtImage,
  getDecorPosterKey,
  getPosterImage,
} from '../content/artAssets.ts';
import { ERAS, WEATHERS } from '../content/eras.ts';
import { MACHINES } from '../content/machines/index.ts';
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
      const lowerH = Math.round(unitW / BANDAI_LOWER_ASPECT); // ~197
      const originX = Math.round(width / 2 - unitW / 2 - this.cameraX);

      stations.push({
        kind: 'changer',
        id: 'changer',
        x: originX + 10,
        y: floorY - 236,
        w: 92,
        h: 236,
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
        x: originX + unitW * (soonIdx + 1) + 13,
        y: floorY - 212,
        w: 86,
        h: 212,
      });
    } else {
      // Desktop (640×360): align cleanly with real indoor architectural zones of shop-bg-desktop.png
      // Showcase (0..96) & CRT aisle (494..640) remain 100% unobstructed.
      const floorY = 298;
      const bankX = 185;
      const colW = 52;
      const lowerH = Math.round(colW / BANDAI_LOWER_ASPECT); // ~91
      const lowerY = floorY - lowerH;

      stations.push({
        kind: 'changer',
        id: 'changer',
        x: 136,
        y: floorY - 118,
        w: 44,
        h: 118,
      });

      const numCols = 5;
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
        x: 450,
        y: floorY - 104,
        w: 42,
        h: 104,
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

    // Data-driven time-of-day indoor lighting wash (1992 Golden Bubble era)
    const fgEraWash = weather.fgWash;
    fillPx(ctx, 0, 0, width, height, weather.bgWash);

    // ── 2. Overhead Indoor Store Signboard ────────────────────────────
    const signW = mobile ? 264 : 268;
    const signX = Math.round((width - signW) / 2);
    const signY = mobile ? 14 : 8;
    const signH = mobile ? 52 : 42;
    fillPx(ctx, signX + 20, 0, 3, signY, '#242230');
    fillPx(ctx, signX + signW - 23, 0, 3, signY, '#242230');
    if (weather.signGlowAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = weather.signGlowAlpha * 0.48;
      fillPx(ctx, signX - 5, signY - 4, signW + 10, signH + 8, era.signBorder);
      ctx.globalAlpha = weather.signGlowAlpha * 0.22;
      fillPx(ctx, signX - 10, signY - 8, signW + 20, signH + 16, era.signBorder);
      ctx.restore();
    }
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

    // ── 2b. Diegetic In-Canvas Wallet Display (always clear in-game!) ──
    if (!mobile) {
      // Desktop top-left ceiling soffit plaque (x=8..174, y=8..50)
      drawBevelBox(ctx, 8, 8, 166, 42, '#1b162c', '#d5c4a4', '#0e0b1a', '#383f45');
      if (state.freePlay) {
        drawPixelSparkle(ctx, 24, 29, 5, '#ffe45e');
        labels.drawText(s.freePlayChip, 36, 29, {
          size: 12.5,
          color: '#ffe45e',
          baseline: 'middle',
          bold: true,
          maxWidth: 130,
        });
      } else {
        drawPixelCoin(ctx, 21, 20, 5);
        labels.drawText(s.hudCoinsLabel(state.coins100), 31, 20, {
          size: 10.5,
          color: state.coins100 === 0 ? '#ff7d7d' : '#ffe45e',
          baseline: 'middle',
          bold: true,
          maxWidth: 136,
        });
        drawPixelBill(ctx, 13, 33, 16, 8);
        labels.drawText(s.hudBillsLabel(state.bills1000), 33, 37, {
          size: 9.5,
          color: '#9cf5e1',
          baseline: 'middle',
          bold: true,
          maxWidth: 134,
        });
      }
    } else {
      // Mobile compact bar cleanly beneath signboard (y=72..98, well above upper domes!)
      drawBevelBox(ctx, 48, 72, 264, 26, '#1b162c', '#d5c4a4', '#0e0b1a', '#383f45');
      if (state.freePlay) {
        drawPixelSparkle(ctx, 128, 85, 4, '#ffe45e');
        labels.drawText(s.freePlayChip, width / 2 + 8, 85, {
          size: 11,
          color: '#ffe45e',
          align: 'center',
          baseline: 'middle',
          bold: true,
        });
      } else {
        drawPixelCoin(ctx, 68, 85, 5);
        labels.drawText(s.hudCoinsLabel(state.coins100), 79, 85, {
          size: 10.2,
          color: state.coins100 === 0 ? '#ff7d7d' : '#ffe45e',
          baseline: 'middle',
          bold: true,
          maxWidth: 106,
        });
        drawPixelBill(ctx, 193, 81, 16, 8);
        labels.drawText(s.hudBillsLabel(state.bills1000), 214, 85, {
          size: 9.6,
          color: '#9cf5e1',
          baseline: 'middle',
          bold: true,
          maxWidth: 92,
        });
      }
    }

    // Compute stations
    const stations = this.layoutStations(width, height, mobile);
    const floorY = mobile ? height - 80 : 298;
    const changerSt = stations.find((st) => st.kind === 'changer');
    const binSt = stations.find((st) => st.kind === 'bin');

    // Helper for per-unit multi-layer floor contact shadow + glossy granite bounce sheen
    const drawFloorGrounding = (gx: number, gw: number, baseColor: string, bounceAlpha: number): void => {
      fillPx(ctx, gx - 2, floorY + 2, gw + 4, 5, 'rgba(16, 15, 28, 0.22)');
      fillPx(ctx, gx + 1, floorY - 1, gw - 2, 3, 'rgba(12, 11, 22, 0.56)');
      ctx.globalAlpha = bounceAlpha;
      fillPx(ctx, gx + 2, floorY + 3, gw - 4, 5, baseColor);
      ctx.globalAlpha = bounceAlpha * 0.45;
      fillPx(ctx, gx + 4, floorY + 8, gw - 8, 3, baseColor);
      ctx.globalAlpha = 1;
    };

    // Helper for gentle unified time-of-day ambient wash over foreground fixtures
    const applyFgWash = (fx: number, fy: number, fw: number, fh: number): void => {
      fillPx(ctx, fx, fy, fw, fh, fgEraWash);
    };

    // ── 3. Flush Zero-Gap 2-Tier Bandai Capsule Station Wall! ─────────
    if (!mobile) {
      const bankX = 185;
      const colW = 52;
      const numCols = 5;
      const bankW = colW * numCols;
      const lowerH = Math.round(colW / BANDAI_LOWER_ASPECT); // 91
      const upperH = Math.round(colW / BANDAI_UPPER_ASPECT); // 92
      const lowerY = floorY - lowerH; // 207
      const upperY = lowerY - upperH; // 115

      // Wall ambient occlusion strips behind bank against the silver roller shutter
      fillPx(ctx, bankX - 4, upperY + 2, 4, floorY - upperY - 2, 'rgba(18, 16, 28, 0.28)');
      fillPx(ctx, bankX + bankW, upperY + 2, 4, floorY - upperY - 2, 'rgba(18, 16, 28, 0.28)');
      fillPx(ctx, bankX - 2, upperY - 3, bankW + 4, 4, 'rgba(18, 16, 28, 0.24)');

      // Individual bank contact shadow + granite floor bounce
      drawFloorGrounding(bankX, bankW, '#efe9d8', 0.12);

      const playableByCol = new Map<number, StreetStation>();
      let soonCol = -1;
      for (const st of stations) {
        const col = Math.round((st.x - bankX) / colW);
        if (st.kind === 'machine') playableByCol.set(col, st);
        if (st.kind === 'soon') soonCol = col;
      }

      for (let col = 0; col < numCols; col += 1) {
        const cx = bankX + col * colW;
        // Upper tier real Bandai Capsule Station (with top roof brow + curved flared bottom skirt)
        this.drawRealBandaiTile(
          ctx,
          labels,
          cx,
          upperY,
          colW,
          upperH,
          undefined,
          undefined,
          col,
          state,
          timeSec,
          false,
          false,
          false,
          true,
          fgEraWash,
        );
        // Lower tier real Bandai Capsule Station (no duplicate roof brow, seamless under upper skirt!)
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
            col + numCols,
            state,
            timeSec,
            this.hoveredId === playable.id,
            true,
            false,
            false,
            fgEraWash,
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
            col + numCols,
            state,
            timeSec,
            col === soonCol && this.hoveredId === 'soon',
            false,
            col === soonCol,
            false,
            fgEraWash,
          );
        }
      }
    } else {
      const unitW = 112;
      const lowerH = Math.round(unitW / BANDAI_LOWER_ASPECT); // 197
      const upperH = Math.round(unitW / BANDAI_UPPER_ASPECT); // 198
      const lowerY = floorY - lowerH;
      const upperY = lowerY - upperH;

      const bankMachines = stations.filter((st) => st.kind === 'machine' || st.kind === 'soon');
      if (bankMachines.length > 0) {
        const minX = bankMachines[0].x;
        const maxX = bankMachines[bankMachines.length - 1].x + unitW;
        fillPx(ctx, minX - 5, upperY + 4, 5, floorY - upperY - 4, 'rgba(18, 16, 28, 0.28)');
        fillPx(ctx, maxX, upperY + 4, 5, floorY - upperY - 4, 'rgba(18, 16, 28, 0.28)');
        fillPx(ctx, minX - 3, upperY - 4, maxX - minX + 6, 5, 'rgba(18, 16, 28, 0.24)');
        drawFloorGrounding(minX, maxX - minX, '#efe9d8', 0.12);
      }

      bankMachines.forEach((st, idx) => {
        if (st.kind === 'machine' && st.machine) {
          this.drawRealBandaiTile(ctx, labels, st.x, upperY, unitW, upperH, undefined, undefined, idx, state, timeSec, false, false, false, true, fgEraWash);
          const centered = Math.abs(st.x + unitW / 2 - width / 2) < 52;
          this.drawRealBandaiTile(ctx, labels, st.x, lowerY, unitW, lowerH, st.machine, sims[st.machine.id], idx + 2, state, timeSec, centered, true, false, false, fgEraWash);
        } else if (st.kind === 'soon') {
          this.drawRealBandaiTile(ctx, labels, st.x, upperY, unitW, upperH, undefined, undefined, idx, state, timeSec, false, false, false, true, fgEraWash);
          const centered = Math.abs(st.x + unitW / 2 - width / 2) < 52;
          this.drawRealBandaiTile(ctx, labels, st.x, lowerY, unitW, lowerH, undefined, undefined, idx + 2, state, timeSec, centered, false, true, false, fgEraWash);
        }
      });
    }

    // ── 4. Harmonized 3/4 Coin Exchanger & Recycle Station ────────────
    if (changerSt) {
      // Soft crevice shadow between changer (x+w=180) and Bandai bank (185) + individual floor contact & bounce
      fillPx(ctx, mobile ? changerSt.x + changerSt.w - 2 : 179, changerSt.y + 3, 6, floorY - changerSt.y - 3, 'rgba(24, 22, 34, 0.30)');
      fillPx(ctx, changerSt.x + 2, changerSt.y - 2, changerSt.w - 2, 3, 'rgba(18, 14, 28, 0.16)');
      drawFloorGrounding(changerSt.x, changerSt.w, '#5a8a92', 0.11);
      this.drawRealChanger(ctx, labels, changerSt, state, timeSec, this.hoveredId === changerSt.id, mobile, applyFgWash);
    }

    if (binSt) {
      // Soft inward wall cast shadow onto the right cream pillar + individual floor contact & bounce
      fillPx(ctx, binSt.x - 5, binSt.y + 3, 6, floorY - binSt.y - 3, 'rgba(18, 14, 28, 0.30)');
      fillPx(ctx, binSt.x + 1, binSt.y - 2, binSt.w - 2, 3, 'rgba(18, 14, 28, 0.16)');
      drawFloorGrounding(binSt.x, binSt.w, '#efe9d8', 0.11);
      this.drawRealRecycleBin(ctx, labels, binSt, this.hoveredId === binSt.id, mobile, state, applyFgWash);
    }

    // Gentle warm amber marquee glow on changer in twilight / night / midnight moods
    if (changerSt && weather.signGlowAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = weather.signGlowAlpha * 0.28;
      fillPx(ctx, changerSt.x - 4, changerSt.y + 4, changerSt.w + 8, Math.round(changerSt.h * 0.24), '#ffd46e');
      ctx.restore();
    }

    // Data-driven granite floor bounce reflections (supports dual neon bounce in dusk_neon / rain_night!)
    if (weather.puddleAlpha > 0) {
      const gx = mobile ? 20 : 185;
      const gw = mobile ? width - 40 : 260;
      ctx.globalAlpha = weather.puddleAlpha * 0.22;
      if (weather.floorGlowSecondary) {
        const half = Math.round(gw / 2);
        fillPx(ctx, gx, floorY + 8, half, 4, weather.floorGlowColor);
        fillPx(ctx, gx + half, floorY + 8, gw - half, 4, weather.floorGlowSecondary);
        ctx.globalAlpha = weather.puddleAlpha * 0.11;
        fillPx(ctx, gx + 12, floorY + 13, half - 10, 3, weather.floorGlowColor);
        fillPx(ctx, gx + half + 6, floorY + 13, gw - half - 18, 3, weather.floorGlowSecondary);
      } else {
        fillPx(ctx, gx, floorY + 8, gw, 4, weather.floorGlowColor);
        ctx.globalAlpha = weather.puddleAlpha * 0.10;
        fillPx(ctx, gx + 16, floorY + 13, gw - 32, 3, weather.floorGlowColor);
      }
      ctx.globalAlpha = 1;
    }

    // Soft edge atmosphere vignette for sunset / twilight / rainy night / midnight moods
    if (weather.vignetteAlpha > 0) {
      ctx.save();
      const topGrad = ctx.createLinearGradient(0, 0, 0, Math.round(height * 0.34));
      topGrad.addColorStop(0, `rgba(8, 10, 26, ${weather.vignetteAlpha})`);
      topGrad.addColorStop(1, 'rgba(8, 10, 26, 0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, width, Math.round(height * 0.34));

      const leftGrad = ctx.createLinearGradient(0, 0, Math.round(width * 0.18), 0);
      leftGrad.addColorStop(0, `rgba(8, 10, 26, ${weather.vignetteAlpha * 0.85})`);
      leftGrad.addColorStop(1, 'rgba(8, 10, 26, 0)');
      ctx.fillStyle = leftGrad;
      ctx.fillRect(0, 0, Math.round(width * 0.18), height);

      const rightGrad = ctx.createLinearGradient(width, 0, width - Math.round(width * 0.18), 0);
      rightGrad.addColorStop(0, `rgba(8, 10, 26, ${weather.vignetteAlpha * 0.85})`);
      rightGrad.addColorStop(1, 'rgba(8, 10, 26, 0)');
      ctx.fillStyle = rightGrad;
      ctx.fillRect(width - Math.round(width * 0.18), 0, Math.round(width * 0.18), height);
      ctx.restore();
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
    tileH: number,
    machine: MachineDefinition | undefined,
    sim: DrumSimulation | undefined,
    seedIdx: number,
    state: GameState,
    timeSec: number,
    highlighted: boolean,
    playable: boolean,
    isSoonSlot: boolean,
    isUpperStacked: boolean,
    fgEraWash: string,
  ): void {
    const s = getStrings(state.locale);
    const isMobileSize = w >= 90;
    const chassisImg = getArtImage(
      isUpperStacked
        ? isMobileSize ? 'chassisUpper' : 'chassisUpperSm'
        : isMobileSize ? 'chassisLower' : 'chassisLowerSm',
    );
    const a = isUpperStacked ? BANDAI_UPPER_ANCHORS : BANDAI_LOWER_ANCHORS;

    const dome = {
      x: x + a.dome.x * w,
      y: y + a.dome.y * tileH,
      w: a.dome.w * w,
      h: a.dome.h * tileH,
    };
    const posterRect = {
      x: x + a.poster.x * w,
      y: y + a.poster.y * tileH,
      w: a.poster.w * w,
      h: a.poster.h * tileH,
    };

    // Inner dome chamber behind transparent chassis cutout (soft warm recessed acrylic depth)
    drawDitherRect(ctx, dome.x, dome.y, dome.w, dome.h, '#535d6e', '#323948', 2);
    if (machine && sim) {
      const itemMap = new Map(machine.items.map((it) => [it.id, it]));
      for (const c of sim.capsules.slice(0, isMobileSize ? 22 : 14)) {
        const item = itemMap.get(c.itemId);
        if (!item) continue;
        const cx = dome.x + dome.w / 2 + c.x * (dome.w * 0.42);
        const cy = dome.y + dome.h * 0.72 + c.y * (dome.h * 0.25);
        drawPixelCapsule(ctx, cx, cy, isMobileSize ? 6 : 3.2, item.shell, c.angle, timeSec);
      }
      const pImg = getPosterImage(machine.posterUrl);
      if (pImg) {
        ctx.drawImage(pImg, Math.round(posterRect.x), Math.round(posterRect.y), Math.round(posterRect.w), Math.round(posterRect.h));
      } else {
        fillPx(ctx, posterRect.x, posterRect.y, posterRect.w, posterRect.h, machine.theme.dpBgTop);
      }
    } else if (isSoonSlot) {
      fillPx(ctx, posterRect.x, posterRect.y, posterRect.w, posterRect.h, '#ede8da');
      labels.drawText(s.canvasSoon, posterRect.x + posterRect.w / 2, posterRect.y + posterRect.h / 2, {
        size: isMobileSize ? 11 : 6.6,
        color: '#a83645',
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

    // Curved translucent clear-acrylic dome glass sheen over poster & capsules
    ctx.save();
    ctx.beginPath();
    ctx.rect(dome.x, dome.y, dome.w, dome.h);
    ctx.clip();
    fillPx(ctx, dome.x, dome.y, dome.w, Math.max(4, dome.h * 0.16), 'rgba(244, 242, 234, 0.14)');
    ctx.fillStyle = 'rgba(255, 252, 245, 0.11)';
    ctx.beginPath();
    ctx.moveTo(dome.x + dome.w * 0.12, dome.y);
    ctx.lineTo(dome.x + dome.w * 0.30, dome.y);
    ctx.lineTo(dome.x + dome.w * 0.08, dome.y + dome.h);
    ctx.lineTo(dome.x - dome.w * 0.04, dome.y + dome.h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Stamp dedicated seamless upper/lower Bandai Capsule Station sprite over the dome
    if (chassisImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(chassisImg, x, y, w, tileH);
    }

    // Static warm-ivory turn-knob inside blue ring
    const kx = x + a.crank.cx * w;
    const ky = y + a.crank.cy * tileH;
    const kh = a.crank.innerR * w - 1;
    drawBevelBox(ctx, kx - kh, ky - (isMobileSize ? 4 : 2.2), kh * 2, isMobileSize ? 8 : 4.5, '#e4dfd1', '#f0ece0', '#aba697', '#5a5e6d');

    // Dim non-playable neighbor machines gently so #05 & #06 POP immediately!
    if (!playable && !isSoonSlot) {
      fillPx(ctx, x, y, w, tileH, 'rgba(30, 31, 46, 0.18)');
    }

    // Unified gentle time-of-day ambient wash so foreground matches room lighting
    fillPx(ctx, x, y, w, tileH, fgEraWash);

    if (playable && machine) {
      const remaining = state.drums[machine.id]?.length ?? 0;
      const progress = getMachineProgress(state, machine);

      // Anchor yellow price badge cleanly along the upper-to-lower interlocking lip
      labels.drawBadge(`${machine.code} ¥${machine.priceYen}`, x + w / 2, y + 2, {
        size: isMobileSize ? 8.5 : 5.9,
        color: '#2c2e38',
        bg: '#f0d864',
        border: '#2c2e38',
        padX: 2.5,
        padY: 0.7,
      });

      // Keep store view clean: show ONLY physical sold-out plate when empty (no stock numbers!)
      if (remaining === 0) {
        labels.drawBadge(s.canvasSoldOut, x + w / 2, dome.y + dome.h * 0.72, {
          size: isMobileSize ? 8.5 : 6.0,
          color: '#ffffff',
          bg: '#c73246',
          border: '#591622',
          padX: 2.5,
          padY: 0.8,
        });
      }

      if (progress.complete) {
        drawPixelSparkle(ctx, x + w - 7, y + 7, 3.5, '#ffd84d');
      }
    }

    if (highlighted) {
      drawCornerBrackets(ctx, x + 1, y + 1, w - 2, tileH - 2, '#ffe45e', isMobileSize ? 10 : 6, 2);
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
    applyFgWash: (fx: number, fy: number, fw: number, fh: number) => void,
  ): void {
    const { x, y, w, h } = st;
    const s = getStrings(state.locale);
    const img = getArtImage('changer');
    const fx = x + w * CHANGER_ANCHORS.frontCenterX;
    if (img) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, x, y, w, h);
    } else {
      drawBevelBox(ctx, x, y, w, h, '#2c6878', '#5e9aa6', '#1b404b');
    }

    applyFgWash(x, y, w - 2, h - 2);

    // Center text optically on the front cabinet face (excluding shaded 3/4 side panel)
    labels.drawText(s.canvasChanger, fx, y + h * CHANGER_ANCHORS.marqueeY, {
      size: mobile ? 10.5 : 7.0,
      color: '#1b1429',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: w * 0.68,
    });
    labels.drawText(s.canvasChangerSub, fx, y + h * CHANGER_ANCHORS.subY, {
      size: mobile ? 6.8 : 4.8,
      color: '#302410',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: w * 0.72,
    });

    const blink = Math.floor(timeSec * 3) % 2 === 0;
    const hasBills = state.bills1000 > 0;
    if (hasBills) {
      drawPixelAscii(ctx, `¥${state.bills1000}000`, Math.round(fx), Math.round(y + h * CHANGER_ANCHORS.ledY), blink ? '#6dff9b' : '#2fb85e', 1, 'center');
    } else {
      labels.drawText(s.canvasTopUp, fx, y + h * CHANGER_ANCHORS.ledY + 1, {
        size: mobile ? 7.8 : 5.2,
        color: blink ? '#ffe866' : '#ff9c47',
        align: 'center',
        baseline: 'middle',
        bold: true,
        maxWidth: w * 0.64,
      });
    }

    if (this.billAnim > 0) {
      const slide = (1 - this.billAnim / 0.85) * 12;
      drawPixelBill(ctx, Math.round(fx - 10), Math.round(y + h * CHANGER_ANCHORS.billY - slide), 20, 9);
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
    applyFgWash: (fx: number, fy: number, fw: number, fh: number) => void,
  ): void {
    const bounceY = Math.round(Math.sin(this.binBounce * 32) * this.binBounce * 4);
    const { x, w, h } = st;
    const y = st.y + bounceY;
    const s = getStrings(state.locale);
    const img = getArtImage('recycleBin');
    const fx = x + w * BIN_ANCHORS.frontCenterX;
    if (img) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, x, y, w, h);
    } else {
      drawBevelBox(ctx, x, y, w, h, '#e8e4dc', '#ffffff', '#b5afa2');
    }

    applyFgWash(x + 2, y, w - 2, h - 2);

    // Center text optically on the front cabinet face (excluding shaded 3/4 left side panel)
    labels.drawText(s.canvasBin, fx, y + h * BIN_ANCHORS.plaqueY, {
      size: mobile ? 8.2 : 5.4,
      color: '#f5f8ff',
      align: 'center',
      baseline: 'middle',
      bold: true,
      maxWidth: w * 0.72,
    });

    if (hovered) {
      drawCornerBrackets(ctx, x - 2, y - 2, w + 4, h + 4, '#7cf7a3', 6, 2);
    }
  }
}

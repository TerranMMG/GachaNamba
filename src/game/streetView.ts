import {
  BANDAI_LOWER_ANCHORS,
  BANDAI_MID_ANCHORS,
  BANDAI_UPPER_ANCHORS,
  BIN_ANCHORS,
  CHANGER_ANCHORS,
  drawShopBackground,
  getArtImage,
  getDecorPosterKey,
  getPosterImage,
} from '../content/artAssets.ts';
import { WEATHERS } from '../content/eras.ts';
import { MACHINES } from '../content/machines/index.ts';
import { WALL_COLS, formatWallSlotCode, getMachineItemMap, pickLocaleText } from '../content/machines/schema.ts';
import type { MachineDefinition, WallRowIndex } from '../content/machines/schema.ts';
import type { DrumSimulation } from '../engine/capsulePhysics.ts';
import type { LabelLayer } from '../engine/labelLayer.ts';
import {
  drawBevelBox,
  drawCornerBrackets,
  drawDitherRect,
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
export type BandaiTier = 'top' | 'mid' | 'bot';

export interface StreetStation {
  kind: StationKind;
  id: string;
  machine?: MachineDefinition;
  row?: WallRowIndex;
  col?: number;
  /** Storefront 3×9 rack position label, e.g. 'A1'..'C9' */
  slotCode?: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Single source of truth for true-scale 3-tier Bandai Gashapon Station wall geometry.
 * Real-world ref: 280 mm W × 450 mm D × 1,275–1,300 mm (2-tier) / ~1,910 mm (3-tier).
 * Desktop scale: ~90 px/m at the machine front plane (3 × 28px × 58/56/58px = 172px ≈ 1.91m).
 */
export const STREET_LAYOUT = {
  desktop: {
    floorY: 298,
    bankX: 189,
    colW: 28,
    numCols: 9,
    topH: 58,
    midH: 56,
    botH: 58,
    changer: { x: 140, w: 44, h: 122 },
    bin: { x: 449, w: 40, h: 96 },
  },
  mobile: {
    floorOffsetFromBottom: 92,
    unitW: 64,
    topH: 132,
    midH: 128,
    botH: 132,
    changer: { w: 96, h: 276 },
    gap: 12,
    bankStartWorldX: 60, // changer half-width (48) + gap (12)
    bin: { w: 88, h: 212 },
  },
  /** Fill order for interactive machines: Middle (eye-level) → Bottom → Top. */
  rowOrder: [1, 2, 0] as readonly (0 | 1 | 2)[],
} as const;

export function computeTooltipBox(
  pointerX: number,
  pointerY: number,
  boxW: number,
  boxH: number,
  viewW: number,
  viewH: number,
): { x: number; y: number } {
  const margin = 6;
  let x = Math.round(pointerX + 10);
  if (x + boxW > viewW - margin) {
    x = Math.round(pointerX - boxW - 10);
  }
  x = Math.max(margin, Math.min(Math.max(margin, viewW - boxW - margin), x));

  let y = Math.round(pointerY - boxH - 8);
  if (y < margin) {
    y = Math.round(pointerY + 12);
  }
  y = Math.max(margin, Math.min(Math.max(margin, viewH - boxH - margin), y));
  return { x, y };
}

export function getMobileSnapOffsetForCount(
  stationIndex: number,
  machineCount: number = MACHINES.length,
): number {
  const m = STREET_LAYOUT.mobile;
  if (stationIndex <= 0) return 0;
  if (stationIndex <= machineCount + 1) {
    return m.bankStartWorldX + stationIndex * m.unitW + m.unitW / 2;
  }
  const totalBankCols = machineCount + 3;
  return m.bankStartWorldX + totalBankCols * m.unitW + m.gap + m.bin.w / 2;
}

export function computeStreetStations(
  width: number,
  height: number,
  mobile: boolean,
  cameraX = 0,
  machines: readonly MachineDefinition[] = MACHINES,
): StreetStation[] {
  const stations: StreetStation[] = [];
  if (mobile) {
    const m = STREET_LAYOUT.mobile;
    const floorY = height - m.floorOffsetFromBottom;
    const botY = floorY - m.botH;
    const midY = botY - m.midH;
    const originX = Math.round(width / 2 - cameraX);

    stations.push({
      kind: 'changer',
      id: 'changer',
      x: originX - m.changer.w / 2,
      y: floorY - m.changer.h,
      w: m.changer.w,
      h: m.changer.h,
    });

    machines.forEach((machine, idx) => {
      const col = idx + 1; // col 0 is left decorative column
      stations.push({
        kind: 'machine',
        id: machine.id,
        machine,
        row: 1,
        col,
        slotCode: machine.code,
        x: originX + m.bankStartWorldX + col * m.unitW,
        y: midY,
        w: m.unitW,
        h: m.midH,
      });
    });

    const soonCol = machines.length + 1;
    const lastMachine = machines[machines.length - 1];
    const soonCode =
      lastMachine?.wallSlot && lastMachine.wallSlot.col + 1 < WALL_COLS
        ? formatWallSlotCode(lastMachine.wallSlot.row, lastMachine.wallSlot.col + 1)
        : formatWallSlotCode(1, Math.min(WALL_COLS - 1, machines.length));
    stations.push({
      kind: 'soon',
      id: 'soon',
      row: 1,
      col: soonCol,
      slotCode: soonCode,
      x: originX + m.bankStartWorldX + soonCol * m.unitW,
      y: midY,
      w: m.unitW,
      h: m.midH,
    });

    const totalBankCols = machines.length + 3;
    stations.push({
      kind: 'bin',
      id: 'bin',
      x: originX + m.bankStartWorldX + totalBankCols * m.unitW + m.gap,
      y: floorY - m.bin.h,
      w: m.bin.w,
      h: m.bin.h,
    });
  } else {
    const d = STREET_LAYOUT.desktop;
    const floorY = d.floorY;
    const botY = floorY - d.botH;
    const midY = botY - d.midH;
    const topY = midY - d.topH;
    const rowY: Record<0 | 1 | 2, number> = { 0: topY, 1: midY, 2: botY };
    const rowH: Record<0 | 1 | 2, number> = { 0: d.topH, 1: d.midH, 2: d.botH };

    stations.push({
      kind: 'changer',
      id: 'changer',
      x: d.changer.x,
      y: floorY - d.changer.h,
      w: d.changer.w,
      h: d.changer.h,
    });

    // Prefer explicit non-colliding wallSlot placements; otherwise pack centered along rowOrder.
    const occupied = new Set<string>();
    let allExplicitValid = machines.length > 0 && machines.length < d.numCols * 3;
    if (allExplicitValid) {
      for (const machine of machines) {
        const ws = machine.wallSlot;
        if (!ws || (ws.row !== 0 && ws.row !== 1 && ws.row !== 2) || !Number.isInteger(ws.col) || ws.col < 0 || ws.col >= d.numCols) {
          allExplicitValid = false;
          break;
        }
        const key = `${ws.row}:${ws.col}`;
        if (occupied.has(key)) {
          allExplicitValid = false;
          break;
        }
        occupied.add(key);
      }
    }

    if (allExplicitValid) {
      for (const machine of machines) {
        const { row, col } = machine.wallSlot!;
        stations.push({
          kind: 'machine',
          id: machine.id,
          machine,
          row,
          col,
          slotCode: formatWallSlotCode(row, col),
          x: d.bankX + col * d.colW,
          y: rowY[row],
          w: d.colW,
          h: rowH[row],
        });
      }

      // Place 'soon' (調整中) at the next unoccupied slot after the last machine along rowOrder.
      const linearOrder: Array<{ row: WallRowIndex; col: number }> = [];
      for (const row of STREET_LAYOUT.rowOrder) {
        for (let col = 0; col < d.numCols; col += 1) {
          linearOrder.push({ row, col });
        }
      }
      const lastSlot = machines[machines.length - 1].wallSlot!;
      const lastIdx = linearOrder.findIndex((p) => p.row === lastSlot.row && p.col === lastSlot.col);
      for (let offset = 1; offset <= linearOrder.length; offset += 1) {
        const candidate = linearOrder[(lastIdx + offset) % linearOrder.length];
        if (!occupied.has(`${candidate.row}:${candidate.col}`)) {
          stations.push({
            kind: 'soon',
            id: 'soon',
            row: candidate.row,
            col: candidate.col,
            slotCode: formatWallSlotCode(candidate.row, candidate.col),
            x: d.bankX + candidate.col * d.colW,
            y: rowY[candidate.row],
            w: d.colW,
            h: rowH[candidate.row],
          });
          break;
        }
      }
    } else {
      // Build interactive slot queue [...machines, soon], up to 3 × 9 = 27 slots
      const maxSlots = d.numCols * 3;
      const queue: Array<{ kind: 'machine'; id: string; machine: MachineDefinition } | { kind: 'soon'; id: 'soon' }> = [
        ...machines.map((machine) => ({ kind: 'machine' as const, id: machine.id, machine })),
        { kind: 'soon' as const, id: 'soon' as const },
      ].slice(0, maxSlots);

      let cursor = 0;
      for (const row of STREET_LAYOUT.rowOrder) {
        if (cursor >= queue.length) break;
        const chunk = queue.slice(cursor, cursor + d.numCols);
        cursor += chunk.length;
        const startCol = Math.floor((d.numCols - chunk.length) / 2);
        chunk.forEach((slot, i) => {
          const col = startCol + i;
          if (slot.kind === 'machine') {
            stations.push({
              kind: 'machine',
              id: slot.id,
              machine: slot.machine,
              row,
              col,
              slotCode: formatWallSlotCode(row, col),
              x: d.bankX + col * d.colW,
              y: rowY[row],
              w: d.colW,
              h: rowH[row],
            });
          } else {
            stations.push({
              kind: 'soon',
              id: slot.id,
              row,
              col,
              slotCode: formatWallSlotCode(row, col),
              x: d.bankX + col * d.colW,
              y: rowY[row],
              w: d.colW,
              h: rowH[row],
            });
          }
        });
      }
    }

    stations.push({
      kind: 'bin',
      id: 'bin',
      x: d.bin.x,
      y: floorY - d.bin.h,
      w: d.bin.w,
      h: d.bin.h,
    });
  }
  return stations;
}

const DECOR_CAPSULE_PALETTE: ReadonlyArray<{ top: string; bottom: string }> = [
  { top: '#ee7878', bottom: '#ebe7dc' },
  { top: '#78cfb8', bottom: '#e6f0ed' },
  { top: '#f2cf62', bottom: '#f0ece0' },
  { top: '#7cb8eb', bottom: '#e6edf5' },
  { top: '#b89ce8', bottom: '#ece7f2' },
  { top: '#f0ead8', bottom: '#dcd6c8' },
];

function drawMiniStreetCapsule(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  topColor: string,
  bottomColor: string,
  angleRad: number,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);

  // Colored top hemisphere
  ctx.beginPath();
  ctx.arc(0, 0, r, Math.PI, 0, false);
  ctx.closePath();
  ctx.fillStyle = topColor;
  ctx.fill();

  // Light tinted/translucent bottom hemisphere
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI, false);
  ctx.closePath();
  ctx.fillStyle = bottomColor;
  ctx.fill();

  // Clean horizontal shell seam
  ctx.strokeStyle = 'rgba(48, 56, 68, 0.55)';
  ctx.lineWidth = 0.45;
  ctx.beginPath();
  ctx.moveTo(-r + 0.15, 0);
  ctx.lineTo(r - 0.15, 0);
  ctx.stroke();

  // Soft crisp slate rim
  ctx.strokeStyle = '#3c4454';
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // Tiny white top-left specular glint
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(-r * 0.34, -r * 0.38, Math.max(0.42, r * 0.22), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export class StreetViewRenderer {
  private billAnim = 0;
  private coinBurst: Array<{ x: number; y: number; vx: number; vy: number; life: number }> = [];
  private binBounce = 0;
  private stations: StreetStation[] = [];
  private hoveredId: string | null = null;
  private pointerPos: { x: number; y: number } | null = null;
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

  setPointer(x: number, y: number): void {
    this.pointerPos = { x, y };
  }

  clearHover(): void {
    this.hoveredId = null;
    this.pointerPos = null;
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
    const stations = computeStreetStations(width, height, mobile, this.cameraX, MACHINES);
    this.stations = stations;
    return stations;
  }

  getMobileSnapOffset(stationIndex: number): number {
    return getMobileSnapOffsetForCount(stationIndex, MACHINES.length);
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
    const weather = WEATHERS[state.weather];
    const s = getStrings(state.locale);

    // ── 1. Unified Indoor Osaka Electronics Store Backdrop (shared 1:1 master) ──
    if (!drawShopBackground(ctx, width, height, mobile)) {
      drawDitherRect(ctx, 0, 0, width, height, '#6d7382', '#393e4f', 2);
    }

    // Data-driven time-of-day indoor lighting wash (1992 Golden Bubble era)
    const fgEraWash = weather.fgWash;
    fillPx(ctx, 0, 0, width, height, weather.bgWash);

    // ── 2. Sleek Warm-Retro 1992 Osaka Store Signboard ────────────────
    const signW = mobile ? 248 : 244;
    const signX = Math.round((width - signW) / 2);
    const signY = mobile ? 10 : 6;
    const signH = mobile ? 44 : 34;
    fillPx(ctx, signX + 20, 0, 2, signY, '#2e3138');
    fillPx(ctx, signX + signW - 22, 0, 2, signY, '#2e3138');
    if (weather.signGlowAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = weather.signGlowAlpha * 0.34;
      fillPx(ctx, signX - 4, signY - 3, signW + 8, signH + 6, '#d8c28e');
      ctx.restore();
    }
    drawBevelBox(ctx, signX, signY, signW, signH, '#212836', '#d8c28e', '#14171f', '#383f45');
    labels.drawText(s.signShopTitle, width / 2, signY + (mobile ? 16 : 13), {
      size: mobile ? 16 : 14.5,
      color: '#f5e6c4',
      align: 'center',
      baseline: 'middle',
      shadow: '#12151c',
      bold: true,
    });
    labels.drawText(s.signEraSub[state.era], width / 2, signY + (mobile ? 34 : 26), {
      size: mobile ? 9.2 : 8.2,
      color: '#e0897c',
      align: 'center',
      baseline: 'middle',
      bold: true,
    });

    // ── 2b. Compact Cohesive In-Canvas Wallet Ribbon ──────────────────
    if (!mobile) {
      // Desktop top-left ceiling soffit ribbon (exact same height & top edge as signboard!)
      drawBevelBox(ctx, 8, 6, 136, 34, '#21242b', '#b8a582', '#13151a', '#383f45');
      if (state.freePlay) {
        drawPixelSparkle(ctx, 22, 23, 4.5, '#ecc259');
        labels.drawText(s.freePlayChip, 34, 23, {
          size: 11,
          color: '#ecc259',
          baseline: 'middle',
          bold: true,
          maxWidth: 100,
        });
      } else {
        drawPixelCoin(ctx, 20, 16, 4.5);
        labels.drawText(`×${state.coins100}`, 29, 16, {
          size: 10.5,
          color: state.coins100 === 0 ? '#e87872' : '#ecc259',
          baseline: 'middle',
          bold: true,
        });
        drawPixelBill(ctx, 13, 27, 15, 7);
        labels.drawText(`×${state.bills1000}`, 32, 30, {
          size: 9.5,
          color: '#8fd9bf',
          baseline: 'middle',
          bold: true,
        });
      }
    } else {
      // Mobile sleek ribbon cleanly tucked beneath signboard (y=58..80)
      drawBevelBox(ctx, 64, 58, 232, 22, '#21242b', '#b8a582', '#13151a', '#383f45');
      if (state.freePlay) {
        drawPixelSparkle(ctx, 138, 69, 4, '#ecc259');
        labels.drawText(s.freePlayChip, width / 2 + 8, 69, {
          size: 10.2,
          color: '#ecc259',
          align: 'center',
          baseline: 'middle',
          bold: true,
        });
      } else {
        drawPixelCoin(ctx, 90, 69, 4.5);
        labels.drawText(`×${state.coins100}`, 100, 69, {
          size: 10.5,
          color: state.coins100 === 0 ? '#e87872' : '#ecc259',
          baseline: 'middle',
          bold: true,
        });
        drawPixelBill(ctx, 192, 65, 16, 8);
        labels.drawText(`×${state.bills1000}`, 213, 69, {
          size: 10,
          color: '#8fd9bf',
          baseline: 'middle',
          bold: true,
        });
      }
    }

    // Compute stations
    const stations = this.layoutStations(width, height, mobile);
    const floorY = mobile
      ? height - STREET_LAYOUT.mobile.floorOffsetFromBottom
      : STREET_LAYOUT.desktop.floorY;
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

    // ── 3. Flush Zero-Gap 3-Tier Bandai Capsule Station Wall! ─────────
    const interactiveByCell = new Map<string, StreetStation>();
    for (const st of stations) {
      if ((st.kind === 'machine' || st.kind === 'soon') && st.row !== undefined && st.col !== undefined) {
        interactiveByCell.set(`${st.row}:${st.col}`, st);
      }
    }

    if (!mobile) {
      const d = STREET_LAYOUT.desktop;
      const bankW = d.colW * d.numCols;
      const botY = floorY - d.botH;
      const midY = botY - d.midH;
      const topY = midY - d.topH;
      const tiers: ReadonlyArray<{ row: 0 | 1 | 2; y: number; h: number; tier: BandaiTier }> = [
        { row: 0, y: topY, h: d.topH, tier: 'top' },
        { row: 1, y: midY, h: d.midH, tier: 'mid' },
        { row: 2, y: botY, h: d.botH, tier: 'bot' },
      ];

      // Wall ambient occlusion strips behind bank against the silver roller shutter
      fillPx(ctx, d.bankX - 4, topY + 2, 4, floorY - topY - 2, 'rgba(18, 16, 28, 0.28)');
      fillPx(ctx, d.bankX + bankW, topY + 2, 4, floorY - topY - 2, 'rgba(18, 16, 28, 0.28)');
      fillPx(ctx, d.bankX - 2, topY - 3, bankW + 4, 4, 'rgba(18, 16, 28, 0.24)');

      // Bank contact shadow + granite floor bounce
      drawFloorGrounding(d.bankX, bankW, '#efe9d8', 0.12);

      for (const t of tiers) {
        for (let col = 0; col < d.numCols; col += 1) {
          const cx = d.bankX + col * d.colW;
          const slot = interactiveByCell.get(`${t.row}:${col}`);
          const slotCode = formatWallSlotCode(t.row, col);
          const seedIdx = col + t.row * 3;
          if (slot?.kind === 'machine' && slot.machine) {
            this.drawRealBandaiTile(
              ctx,
              labels,
              cx,
              t.y,
              d.colW,
              t.h,
              slot.machine,
              sims[slot.machine.id],
              seedIdx,
              state,
              timeSec,
              this.hoveredId === slot.id,
              true,
              false,
              t.tier,
              false,
              fgEraWash,
              slotCode,
            );
          } else if (slot?.kind === 'soon') {
            this.drawRealBandaiTile(
              ctx,
              labels,
              cx,
              t.y,
              d.colW,
              t.h,
              undefined,
              undefined,
              seedIdx,
              state,
              timeSec,
              this.hoveredId === 'soon',
              false,
              true,
              t.tier,
              false,
              fgEraWash,
              slotCode,
            );
          } else {
            this.drawRealBandaiTile(
              ctx,
              labels,
              cx,
              t.y,
              d.colW,
              t.h,
              undefined,
              undefined,
              seedIdx,
              state,
              timeSec,
              false,
              false,
              false,
              t.tier,
              false,
              fgEraWash,
              slotCode,
            );
          }
        }
      }
    } else {
      const m = STREET_LAYOUT.mobile;
      const botY = floorY - m.botH;
      const midY = botY - m.midH;
      const topY = midY - m.topH;
      const originX = Math.round(width / 2 - this.cameraX);
      const bankStartX = originX + m.bankStartWorldX;
      const totalBankCols = MACHINES.length + 3;
      const bankW = totalBankCols * m.unitW;
      const tiers: ReadonlyArray<{ row: 0 | 1 | 2; y: number; h: number; tier: BandaiTier }> = [
        { row: 0, y: topY, h: m.topH, tier: 'top' },
        { row: 1, y: midY, h: m.midH, tier: 'mid' },
        { row: 2, y: botY, h: m.botH, tier: 'bot' },
      ];

      fillPx(ctx, bankStartX - 5, topY + 4, 5, floorY - topY - 4, 'rgba(18, 16, 28, 0.28)');
      fillPx(ctx, bankStartX + bankW, topY + 4, 5, floorY - topY - 4, 'rgba(18, 16, 28, 0.28)');
      fillPx(ctx, bankStartX - 3, topY - 4, bankW + 6, 5, 'rgba(18, 16, 28, 0.24)');
      drawFloorGrounding(bankStartX, bankW, '#efe9d8', 0.12);

      const activeSlotCodes = new Set(
        stations
          .map((st) => st.slotCode)
          .filter((code): code is string => Boolean(code)),
      );
      for (const t of tiers) {
        const decorCodes = Array.from({ length: WALL_COLS }, (_, c) =>
          formatWallSlotCode(t.row, c),
        ).filter((code) => !activeSlotCodes.has(code));
        let decorCursor = 0;
        for (let col = 0; col < totalBankCols; col += 1) {
          const cx = bankStartX + col * m.unitW;
          const slot = interactiveByCell.get(`${t.row}:${col}`);
          const slotCode = slot?.slotCode ?? decorCodes[decorCursor++] ?? '';
          const centered = Math.abs(cx + m.unitW / 2 - width / 2) < m.unitW / 2;
          const seedIdx = col + t.row * 3;
          if (slot?.kind === 'machine' && slot.machine) {
            this.drawRealBandaiTile(
              ctx,
              labels,
              cx,
              t.y,
              m.unitW,
              t.h,
              slot.machine,
              sims[slot.machine.id],
              seedIdx,
              state,
              timeSec,
              centered,
              true,
              false,
              t.tier,
              true,
              fgEraWash,
              slotCode,
            );
          } else if (slot?.kind === 'soon') {
            this.drawRealBandaiTile(
              ctx,
              labels,
              cx,
              t.y,
              m.unitW,
              t.h,
              undefined,
              undefined,
              seedIdx,
              state,
              timeSec,
              centered,
              false,
              true,
              t.tier,
              true,
              fgEraWash,
              slotCode,
            );
          } else {
            this.drawRealBandaiTile(
              ctx,
              labels,
              cx,
              t.y,
              m.unitW,
              t.h,
              undefined,
              undefined,
              seedIdx,
              state,
              timeSec,
              false,
              false,
              false,
              t.tier,
              true,
              fgEraWash,
              slotCode,
            );
          }
        }
      }
    }

    // ── 4. Harmonized 3/4 Coin Exchanger & Recycle Station ────────────
    if (changerSt) {
      // Soft crevice shadow between changer (x+w=184) and Bandai bank (189) + individual floor contact & bounce
      fillPx(ctx, mobile ? changerSt.x + changerSt.w : STREET_LAYOUT.desktop.changer.x + STREET_LAYOUT.desktop.changer.w, changerSt.y + 3, 5, floorY - changerSt.y - 3, 'rgba(24, 22, 34, 0.30)');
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
      const gx = mobile ? 20 : STREET_LAYOUT.desktop.bankX;
      const gw = mobile ? width - 40 : STREET_LAYOUT.desktop.colW * STREET_LAYOUT.desktop.numCols;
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
      const topH = Math.round(height * 0.22);
      const topGrad = ctx.createLinearGradient(0, 0, 0, topH);
      topGrad.addColorStop(0, `rgba(8, 10, 26, ${weather.vignetteAlpha})`);
      topGrad.addColorStop(1, 'rgba(8, 10, 26, 0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, width, topH);

      const sideW = Math.round(width * 0.12);
      const leftGrad = ctx.createLinearGradient(0, 0, sideW, 0);
      leftGrad.addColorStop(0, `rgba(8, 10, 26, ${weather.vignetteAlpha * 0.85})`);
      leftGrad.addColorStop(1, 'rgba(8, 10, 26, 0)');
      ctx.fillStyle = leftGrad;
      ctx.fillRect(0, 0, sideW, height);

      const rightGrad = ctx.createLinearGradient(width, 0, width - sideW, 0);
      rightGrad.addColorStop(0, `rgba(8, 10, 26, ${weather.vignetteAlpha * 0.85})`);
      rightGrad.addColorStop(1, 'rgba(8, 10, 26, 0)');
      ctx.fillStyle = rightGrad;
      ctx.fillRect(width - sideW, 0, sideW, height);
      ctx.restore();
    }

    // Floating coin burst from bill exchanger
    for (const c of this.coinBurst) {
      drawPixelCoin(ctx, c.x, c.y, 4);
    }

    // Classic 16-bit Japanese RPG cursor-following price window (desktop only)
    if (!mobile && this.pointerPos !== null) {
      const hovered = this.getHoveredStation();
      if (hovered?.kind === 'machine' && hovered.machine) {
        this.drawRetroPriceTooltip(labels, width, height, hovered.machine, state, timeSec);
      }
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
    tier: BandaiTier,
    mobile: boolean,
    fgEraWash: string,
    slotCode: string,
  ): void {
    const s = getStrings(state.locale);
    const artKey =
      tier === 'top'
        ? mobile ? 'chassisUpper' : 'chassisUpperSm'
        : tier === 'mid'
          ? mobile ? 'chassisMid' : 'chassisMidSm'
          : mobile ? 'chassisLower' : 'chassisLowerSm';
    const chassisImg = getArtImage(artKey);
    const a =
      tier === 'top'
        ? BANDAI_UPPER_ANCHORS
        : tier === 'mid'
          ? BANDAI_MID_ANCHORS
          : BANDAI_LOWER_ANCHORS;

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

    // Inner dome chamber behind transparent chassis cutout (clipped so nothing bleeds outside frame)
    ctx.save();
    ctx.beginPath();
    ctx.rect(dome.x, dome.y, dome.w, dome.h);
    ctx.clip();

    drawDitherRect(ctx, dome.x, dome.y, dome.w, dome.h, '#647084', '#414a5c', 2);
    if (machine && sim) {
      const itemMap = getMachineItemMap(machine);
      if (mobile) {
        const capBaseY = dome.y + dome.h * 0.73;
        const capSpanY = dome.h * 0.22;
        for (const c of sim.capsules.slice(0, 16)) {
          const item = itemMap.get(c.itemId);
          if (!item) continue;
          const cx = dome.x + dome.w / 2 + c.x * (dome.w * 0.42);
          const cy = capBaseY + c.y * capSpanY;
          drawPixelCapsule(ctx, cx, cy, 4.2, item.shell, c.angle, timeSec);
        }
      } else {
        const capBaseY = dome.y + dome.h * 0.76;
        const capSpanY = dome.h * 0.17;
        for (const c of sim.capsules.slice(0, 12)) {
          const item = itemMap.get(c.itemId);
          if (!item) continue;
          const cx = dome.x + dome.w / 2 + c.x * (dome.w * 0.41);
          const cy = capBaseY + c.y * capSpanY;
          drawMiniStreetCapsule(ctx, cx, cy, 2.0, item.shell.topColor, item.shell.bottomColor, c.angle);
        }
      }
      const pImg = getPosterImage(machine.posterUrl);
      if (pImg) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(pImg, posterRect.x, posterRect.y, posterRect.w, posterRect.h);
        ctx.imageSmoothingEnabled = false;
      } else {
        fillPx(ctx, posterRect.x, posterRect.y, posterRect.w, posterRect.h, machine.theme.dpBgTop);
      }
    } else if (isSoonSlot) {
      fillPx(ctx, posterRect.x, posterRect.y, posterRect.w, posterRect.h, '#f4f0e4');
      labels.drawText(s.canvasSoon, posterRect.x + posterRect.w / 2, posterRect.y + posterRect.h / 2, {
        size: mobile ? 8.5 : 4.8,
        color: '#a83645',
        align: 'center',
        baseline: 'middle',
        bold: true,
        maxWidth: mobile ? posterRect.w - 4 : posterRect.w - 2,
      });
    } else {
      // Packed deterministic miniature capsules in lower dome strip so all 24 decorative units look full & lively
      const capCount = 6;
      const capR = mobile ? 4.0 : 1.9;
      const padX = mobile ? 6 : 2.8;
      const spanX = dome.w - padX * 2;
      for (let k = 0; k < capCount; k += 1) {
        const pal = DECOR_CAPSULE_PALETTE[(seedIdx * 3 + k) % DECOR_CAPSULE_PALETTE.length];
        const cx = dome.x + padX + (k + 0.5) * (spanX / capCount);
        const cy = dome.y + dome.h * 0.80 + (k % 2 === 0 ? -0.9 : 0.9) * (mobile ? 2.2 : 1);
        const ang = (((seedIdx * 7 + k * 5) % 9) - 4) * 0.22;
        drawMiniStreetCapsule(ctx, cx, cy, capR, pal.top, pal.bottom, ang);
      }
      const decorImg = getArtImage(getDecorPosterKey(seedIdx));
      if (decorImg) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(decorImg, posterRect.x, posterRect.y, posterRect.w, posterRect.h);
        ctx.imageSmoothingEnabled = false;
      }
    }

    // Curved translucent clear-acrylic dome glass sheen over poster & capsules
    fillPx(ctx, dome.x, dome.y, dome.w, Math.max(3, dome.h * 0.16), 'rgba(244, 242, 234, 0.14)');
    ctx.fillStyle = 'rgba(255, 252, 245, 0.11)';
    ctx.beginPath();
    ctx.moveTo(dome.x + dome.w * 0.12, dome.y);
    ctx.lineTo(dome.x + dome.w * 0.30, dome.y);
    ctx.lineTo(dome.x + dome.w * 0.08, dome.y + dome.h);
    ctx.lineTo(dome.x - dome.w * 0.04, dome.y + dome.h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Stamp dedicated seamless 3-tier Bandai Capsule Station sprite over the dome
    if (chassisImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(chassisImg, Math.round(x), Math.round(y), Math.round(w), Math.round(tileH));
    }

    // Static warm-ivory turn-knob inside blue ring
    const kx = x + a.crank.cx * w;
    const ky = y + a.crank.cy * tileH;
    const kh = a.crank.innerR * w - 0.5;
    if (mobile) {
      const barW = Math.max(10, Math.round(kh * 2));
      drawBevelBox(ctx, Math.round(kx - barW / 2), Math.round(ky - 2.5), barW, 5, '#e4dfd1', '#f0ece0', '#aba697', '#5a5e6d');
    } else {
      const barW = Math.max(5.2, kh * 2);
      const barH = 2.6;
      const barX = kx - barW / 2;
      const barY = ky - barH / 2;
      ctx.fillStyle = '#5a6272';
      ctx.fillRect(barX - 0.4, barY - 0.4, barW + 0.8, barH + 0.8);
      ctx.fillStyle = '#e8e3d6';
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = '#f8f6ee';
      ctx.fillRect(barX, barY, barW, 0.85);
      ctx.fillStyle = '#b8b1a0';
      ctx.fillRect(barX, barY + barH - 0.75, barW, 0.75);
    }

    // Very subtle dim veil on decorative neighbor machines so full wall stays bright & sharp
    if (!playable && !isSoonSlot) {
      fillPx(ctx, x, y, w, tileH, 'rgba(24, 28, 42, 0.09)');
    }

    // Unified gentle time-of-day ambient wash so foreground matches room lighting
    fillPx(ctx, x, y, w, tileH, fgEraWash);

    if (playable && machine) {
      const remaining = state.drums[machine.id]?.length ?? 0;
      const progress = getMachineProgress(state, machine);

      // Anchor compact yellow code badge cleanly along the upper interlocking lip (price shown in cursor tooltip)
      labels.drawBadge(machine.code, x + w / 2, y + 1, {
        size: mobile ? 7.2 : 4.5,
        color: '#2c2e38',
        bg: '#f0d864',
        border: '#2c2e38',
        padX: mobile ? 2.8 : 1.8,
        padY: mobile ? 0.8 : 0.55,
        minWidth: mobile ? 28 : 15,
        maxWidth: mobile ? 46 : 22,
      });

      // Keep store view clean: show ONLY physical sold-out plate when empty (no stock numbers!)
      if (remaining === 0) {
        labels.drawBadge(s.canvasSoldOut, x + w / 2, dome.y + dome.h * 0.72, {
          size: mobile ? 7.2 : 4.6,
          color: '#ffffff',
          bg: '#c73246',
          border: '#591622',
          padX: mobile ? 2.2 : 1.4,
          padY: mobile ? 0.8 : 0.6,
          maxWidth: mobile ? dome.w - 4 : dome.w - 2,
        });
      }

      if (progress.complete) {
        drawPixelSparkle(
          ctx,
          x + w - (mobile ? 7 : 4),
          y + (mobile ? 7 : 5),
          mobile ? 3.5 : 2.5,
          '#ffd84d',
        );
      }
    } else if (isSoonSlot) {
      labels.drawBadge(slotCode, x + w / 2, y + 1, {
        size: mobile ? 6.8 : 4.2,
        color: '#7a2c37',
        bg: '#ede5d2',
        border: '#5e3c3c',
        padX: mobile ? 2.4 : 1.4,
        padY: mobile ? 0.7 : 0.45,
        minWidth: mobile ? 24 : 13,
        maxWidth: mobile ? 44 : 22,
      });
    } else if (slotCode) {
      labels.drawBadge(slotCode, x + w / 2, y + 1, {
        size: mobile ? 6.2 : 3.8,
        color: '#d4ccb8',
        bg: 'rgba(34, 38, 50, 0.78)',
        border: 'rgba(20, 22, 30, 0.88)',
        padX: mobile ? 2.0 : 1.2,
        padY: mobile ? 0.5 : 0.35,
        minWidth: mobile ? 20 : 11,
        maxWidth: mobile ? 36 : 18,
      });
    }

    if (highlighted) {
      if (mobile) {
        drawCornerBrackets(ctx, x + 1, y + 1, w - 2, tileH - 2, '#ffe45e', 8, 2);
      } else {
        drawCornerBrackets(ctx, x, y, w, tileH, '#ffe45e', 5, 1);
      }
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
      if (mobile) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, x, y, w, h);
      } else {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, x, y, w, h);
        ctx.imageSmoothingEnabled = false;
      }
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
      labels.drawText(`¥${state.bills1000}000`, fx, y + h * CHANGER_ANCHORS.ledY + 1.5, {
        size: mobile ? 8.0 : 5.0,
        color: blink ? '#6dff9b' : '#2fb85e',
        align: 'center',
        baseline: 'middle',
        bold: true,
        maxWidth: w * 0.44,
      });
    } else {
      labels.drawText(s.canvasNoBills, fx, y + h * CHANGER_ANCHORS.ledY + 1, {
        size: mobile ? 7.8 : 5.2,
        color: '#e8a27c',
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
      drawCornerBrackets(ctx, x - 2, y - 2, w + 4, h + 4, '#ecc259', 7, 2);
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
    const img = getArtImage(mobile ? 'recycleBin' : 'recycleBinSm');
    const fx = x + w * BIN_ANCHORS.frontCenterX;
    if (img) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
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

  private drawRetroPriceTooltip(
    labels: LabelLayer,
    width: number,
    height: number,
    machine: MachineDefinition,
    state: GameState,
    timeSec: number,
  ): void {
    if (!this.pointerPos) return;
    const s = getStrings(state.locale);
    const title = pickLocaleText(machine.title, state.locale);
    const remaining = state.drums[machine.id]?.length ?? 0;

    // Classic SFC / PS1 double-framed cobalt-navy command window
    const bw = 94;
    const bh = 30;
    const { x: bx, y: by } = computeTooltipBox(this.pointerPos.x, this.pointerPos.y, bw, bh, width, height);

    // Draw the opaque tooltip frame on the top-most Hi-DPI LabelLayer so it never falls behind
    // station code badges or 調整中 text painted on #label-canvas.
    labels.drawLogical((tctx) => {
      // Hard offset drop shadow
      fillPx(tctx, bx + 2, by + 2, bw, bh, 'rgba(8, 10, 18, 0.72)');
      // Outer dark ink outline -> crisp ivory border -> inner dark groove
      fillPx(tctx, bx, by, bw, bh, '#0f121c');
      fillPx(tctx, bx + 1, by + 1, bw - 2, bh - 2, '#f2ead6');
      fillPx(tctx, bx + 2, by + 2, bw - 4, bh - 4, '#162038');
      // Cobalt-navy dithered command interior
      drawDitherRect(tctx, bx + 3, by + 3, bw - 6, bh - 6, '#233663', '#141e3b', 1);
      // Warm gold inner corner tick accents
      fillPx(tctx, bx + 3, by + 3, 1, 1, '#e8c55a');
      fillPx(tctx, bx + bw - 4, by + 3, 1, 1, '#e8c55a');
      fillPx(tctx, bx + 3, by + bh - 4, 1, 1, '#e8c55a');
      fillPx(tctx, bx + bw - 4, by + bh - 4, 1, 1, '#e8c55a');

      // Row 1: blinking 3×5 ▶ cursor + coin icon
      const cursorPulse = Math.floor(timeSec * 4) % 2 === 0 ? '#ffe36e' : '#fff6c2';
      fillPx(tctx, bx + 6, by + 7, 1, 5, cursorPulse);
      fillPx(tctx, bx + 7, by + 8, 1, 3, cursorPulse);
      fillPx(tctx, bx + 8, by + 9, 1, 1, cursorPulse);

      drawPixelCoin(tctx, bx + bw - 36, by + 9.5, 3);

      // Horizontal divider rule
      fillPx(tctx, bx + 4, by + 16, bw - 8, 1, '#4c659c');
    });

    labels.drawText(machine.code, bx + 12, by + 9.5, {
      size: 6.8,
      color: '#ffe36e',
      baseline: 'middle',
      bold: true,
      shadow: '#0c1224',
    });

    labels.drawText(`¥${machine.priceYen}`, bx + bw - 6, by + 9.5, {
      size: 7.8,
      color: '#fff8dc',
      align: 'right',
      baseline: 'middle',
      bold: true,
      shadow: '#0c1224',
    });

    // Row 2: machine title (+ sold-out tag if empty)
    labels.drawText(title, bx + 6, by + 22.5, {
      size: 5.4,
      color: '#dce6ff',
      baseline: 'middle',
      maxWidth: remaining === 0 ? bw - 32 : bw - 12,
    });
    if (remaining === 0) {
      labels.drawText(s.canvasSoldOut, bx + bw - 6, by + 22.5, {
        size: 5.2,
        color: '#ff8090',
        align: 'right',
        baseline: 'middle',
        bold: true,
      });
    }
  }
}

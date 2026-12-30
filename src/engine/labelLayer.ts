export interface LabelTextOptions {
  /** Font size in logical canvas units (e.g. 8..16), scaled up to crisp Hi-DPI device pixels */
  size: number;
  color: string;
  align?: CanvasTextAlign;
  baseline?: CanvasTextBaseline;
  /** Solid dark rim outline in retro arcade style (zero fuzzy blur) */
  outline?: string;
  /** Stroke thickness in logical units (default ~0.9 when outline is set) */
  outlineWidth?: number;
  /** Hard offset retro drop shadow */
  shadow?: string;
  bold?: boolean;
  /** Maximum width in logical units before horizontal clamping */
  maxWidth?: number;
  angleRad?: number;
}

const CJK_FONT_STACK =
  '"Hiragino Kaku Gothic ProN", "PingFang TC", "Noto Sans CJK TC", "Yu Gothic", "Microsoft JhengHei", "Meiryo", system-ui, sans-serif';

/**
 * Synchronized Hi-DPI overlay canvas for razor-sharp Traditional Chinese / Japanese text
 * layered beneath `.crt-overlay` so scanlines unify both chunky pixel art and legible labels.
 */
export class LabelLayer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private scaleX = 1;
  private scaleY = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize label overlay 2D context.');
    this.ctx = ctx;
  }

  resize(
    dispW: number,
    dispH: number,
    logicalW: number,
    logicalH: number,
    dpr: number,
  ): void {
    const safeDpr = Math.max(1, Math.min(2.5, dpr || 1));
    const bufW = Math.max(1, Math.round(dispW * safeDpr));
    const bufH = Math.max(1, Math.round(dispH * safeDpr));
    this.canvas.style.width = `${dispW}px`;
    this.canvas.style.height = `${dispH}px`;
    if (this.canvas.width !== bufW || this.canvas.height !== bufH) {
      this.canvas.width = bufW;
      this.canvas.height = bufH;
    }
    this.scaleX = bufW / logicalW;
    this.scaleY = bufH / logicalH;
  }

  clear(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /**
   * Executes logical-coordinate Canvas 2D drawing directly on the top-most Hi-DPI label canvas
   * so floating overlays (e.g. hover tooltips) always composite above earlier badges and labels.
   */
  drawLogical(fn: (ctx: CanvasRenderingContext2D) => void): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.scaleX, this.scaleY);
    ctx.imageSmoothingEnabled = false;
    fn(ctx);
    ctx.restore();
  }

  drawText(text: string, lx: number, ly: number, options: LabelTextOptions): void {
    if (!text) return;
    const ctx = this.ctx;
    const x = lx * this.scaleX;
    const y = ly * this.scaleY;
    const fontPx = Math.max(10, Math.round(options.size * this.scaleX));
    const weight = options.bold ? '800' : '600';
    const maxW = options.maxWidth !== undefined ? options.maxWidth * this.scaleX : undefined;

    ctx.save();
    ctx.font = `${weight} ${fontPx}px ${CJK_FONT_STACK}`;
    ctx.textAlign = options.align ?? 'left';
    const requestedBaseline = options.baseline ?? 'top';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    if (options.angleRad) {
      ctx.translate(x, y);
      ctx.rotate(options.angleRad);
    }

    const tx = options.angleRad ? 0 : x;
    let ty = options.angleRad ? 0 : y;

    // Exact optical vertical centering across macOS/Windows/iOS/Android CJK fonts!
    // Avoids Hiragino/PingFang `textBaseline: 'middle'` downward shift.
    if (requestedBaseline === 'middle') {
      ctx.textBaseline = 'alphabetic';
      const metrics = ctx.measureText(text);
      if (
        typeof metrics.actualBoundingBoxAscent === 'number' &&
        typeof metrics.actualBoundingBoxDescent === 'number'
      ) {
        ty += (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
      } else {
        ctx.textBaseline = 'middle';
      }
    } else {
      ctx.textBaseline = requestedBaseline;
    }

    if (options.shadow) {
      const sOff = Math.max(1, Math.round(this.scaleX * 0.65));
      ctx.fillStyle = options.shadow;
      ctx.fillText(text, tx + sOff, ty + sOff, maxW);
    }

    if (options.outline) {
      const sw = Math.max(2, Math.round((options.outlineWidth ?? 0.95) * this.scaleX * 2));
      ctx.lineWidth = sw;
      ctx.strokeStyle = options.outline;
      ctx.strokeText(text, tx, ty, maxW);
    }

    ctx.fillStyle = options.color;
    ctx.fillText(text, tx, ty, maxW);
    ctx.restore();
  }

  drawBadge(
    text: string,
    cx: number,
    cy: number,
    options: {
      size: number;
      color: string;
      bg: string;
      border?: string;
      padX?: number;
      padY?: number;
      minWidth?: number;
      bold?: boolean;
      maxWidth?: number;
    },
  ): void {
    const ctx = this.ctx;
    const fontPx = Math.max(10, Math.round(options.size * this.scaleX));
    const weight = options.bold !== false ? '800' : '600';
    const padX = (options.padX ?? 3) * this.scaleX;
    const padY = (options.padY ?? 1.5) * this.scaleY;

    ctx.save();
    ctx.font = `${weight} ${fontPx}px ${CJK_FONT_STACK}`;
    const rawW = ctx.measureText(text).width;
    const maxW = options.maxWidth ? options.maxWidth * this.scaleX - padX * 2 : rawW;
    const textW = Math.min(rawW, maxW);
    const minBoxW = (options.minWidth ?? 0) * this.scaleX;
    const boxW = Math.max(minBoxW, textW + padX * 2);
    const boxH = fontPx + padY * 2;
    const bx = Math.round(cx * this.scaleX - boxW / 2);
    const by = Math.round(cy * this.scaleY - boxH / 2);

    ctx.fillStyle = options.bg;
    ctx.fillRect(bx, by, boxW, boxH);
    if (options.border) {
      ctx.strokeStyle = options.border;
      ctx.lineWidth = Math.max(1.5, Math.round(this.scaleX * 0.6));
      ctx.strokeRect(bx, by, boxW, boxH);
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const metrics = ctx.measureText(text);
    const drawY =
      typeof metrics.actualBoundingBoxAscent === 'number' &&
      typeof metrics.actualBoundingBoxDescent === 'number'
        ? Math.round(cy * this.scaleY + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2)
        : Math.round(cy * this.scaleY);
    if (
      typeof metrics.actualBoundingBoxAscent !== 'number' ||
      typeof metrics.actualBoundingBoxDescent !== 'number'
    ) {
      ctx.textBaseline = 'middle';
    }
    ctx.fillStyle = options.color;
    ctx.fillText(text, Math.round(cx * this.scaleX), drawY, maxW);
    ctx.restore();
  }
}

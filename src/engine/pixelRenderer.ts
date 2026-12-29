import type { CapsuleShellStyle } from '../content/machines/schema.ts';

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const FONT_5X7: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11100', '10010', '10001', '10001', '10001', '10010', '11100'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '#': ['01010', '11111', '01010', '01010', '11111', '01010', '00000'],
  '¥': ['10001', '01010', '11111', '00100', '11111', '00100', '00100'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
};

export function fillPx(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function drawBevelBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  hi: string,
  shade: string,
  outline = '#140e24',
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  fillPx(ctx, rx, ry, rw, rh, outline);
  fillPx(ctx, rx + 1, ry + 1, rw - 2, rh - 2, fill);
  fillPx(ctx, rx + 1, ry + 1, rw - 2, 1, hi);
  fillPx(ctx, rx + 1, ry + 1, 1, rh - 2, hi);
  fillPx(ctx, rx + 1, ry + rh - 2, rw - 2, 1, shade);
  fillPx(ctx, rx + rw - 2, ry + 1, 1, rh - 2, shade);
}

export function drawDitherRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  topColor: string,
  bottomColor: string,
  step = 1,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  fillPx(ctx, rx, ry, rw, rh, topColor);
  ctx.fillStyle = bottomColor;
  for (let py = 0; py < rh; py += step) {
    const t = rh <= 1 ? 1 : py / (rh - 1);
    const level = t * 16;
    const by = (py / step) & 3;
    for (let px = 0; px < rw; px += step) {
      const bx = (px / step) & 3;
      if (BAYER_4X4[by][bx] < level) {
        ctx.fillRect(rx + px, ry + py, step, step);
      }
    }
  }
}

export function drawPixelCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
): void {
  const r = Math.max(1, Math.round(radius));
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  ctx.fillStyle = color;
  for (let dy = -r; dy <= r; dy += 1) {
    const span = Math.floor(Math.sqrt(r * r - dy * dy + 0.4));
    ctx.fillRect(icx - span, icy + dy, span * 2 + 1, 1);
  }
}

function shadeRgb(rgb: [number, number, number], factor: number): [number, number, number] {
  return [
    Math.max(0, Math.min(255, Math.round(rgb[0] * factor))),
    Math.max(0, Math.min(255, Math.round(rgb[1] * factor))),
    Math.max(0, Math.min(255, Math.round(rgb[2] * factor))),
  ];
}

function blendRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [
    Math.max(0, Math.min(255, Math.round(a[0] + (b[0] - a[0]) * t))),
    Math.max(0, Math.min(255, Math.round(a[1] + (b[1] - a[1]) * t))),
    Math.max(0, Math.min(255, Math.round(a[2] + (b[2] - a[2]) * t))),
  ];
}

function rgbStr(rgb: [number, number, number], alpha = 1): string {
  if (alpha >= 1) return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
}

export function drawPixelCapsule(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  shell: CapsuleShellStyle,
  angleRad = 0,
  timeSec = 0,
): void {
  const r = Math.max(3, Math.round(radius));
  const icx = Math.round(cx);
  const icy = Math.round(cy);

  const slate: [number, number, number] = [68, 72, 86];
  const warmWhite: [number, number, number] = [255, 252, 244];
  const frostTint: [number, number, number] = [236, 244, 248];

  const baseTop = hexToRgb(shell.topColor);
  const baseBot = hexToRgb(shell.bottomColor);
  const topMidRgb = shell.translucent ? blendRgb(baseTop, frostTint, 0.18) : baseTop;
  const botMidRgb = baseBot;

  // Soft color-tinted plastic rim outlines (no harsh pitch-black halo!)
  const topRim = rgbStr(blendRgb(shadeRgb(topMidRgb, 0.50), slate, 0.28));
  const botRim = rgbStr(blendRgb(shadeRgb(botMidRgb, 0.50), slate, 0.28));
  const topMid = rgbStr(topMidRgb, shell.translucent ? 0.90 : 1);
  const botMid = rgbStr(botMidRgb);
  const topShade = rgbStr(shadeRgb(topMidRgb, 0.76));
  const botShade = rgbStr(shadeRgb(botMidRgb, 0.76));
  const topHi = rgbStr(blendRgb(topMidRgb, warmWhite, 0.36));
  const botHi = rgbStr(blendRgb(botMidRgb, warmWhite, 0.30));
  const seamDark = rgbStr(blendRgb(shadeRgb(botMidRgb, 0.70), slate, 0.20));
  const seamLight = rgbStr(blendRgb(topMidRgb, [255, 255, 255], 0.35));

  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);

  for (let dy = -r; dy <= r; dy += 1) {
    const span = Math.floor(Math.sqrt(r * r - dy * dy + 0.35));
    for (let dx = -span; dx <= span; dx += 1) {
      const lx = dx * cos + dy * sin;
      const ly = -dx * sin + dy * cos;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const isTop = ly < 0;

      if (dist > r - 0.9) {
        ctx.fillStyle = isTop ? topRim : botRim;
        ctx.fillRect(icx + dx, icy + dy, 1, 1);
        continue;
      }

      if (Math.abs(ly) < 0.75) {
        ctx.fillStyle = ly >= 0 ? seamDark : seamLight;
        ctx.fillRect(icx + dx, icy + dy, 1, 1);
        continue;
      }

      const lightProj = dx * 0.55 + dy * 0.75;
      if (lightProj > r * 0.38) {
        ctx.fillStyle = isTop ? topShade : botShade;
      } else if (lightProj < -r * 0.28) {
        ctx.fillStyle = isTop ? topHi : botHi;
      } else {
        ctx.fillStyle = isTop ? topMid : botMid;
      }
      ctx.fillRect(icx + dx, icy + dy, 1, 1);

      // Subtle frosted interior mystery silhouette hint for translucent upper domes
      if (shell.translucent && ly < -1.1 && Math.abs(lx) < r * 0.42 && ly > -r * 0.68) {
        ctx.fillStyle = 'rgba(56, 62, 82, 0.16)';
        ctx.fillRect(icx + dx, icy + dy, 1, 1);
      }
    }
  }

  // Crisp top-left curved specular glint arc
  const glintOff = Math.max(1, Math.floor(r * 0.40));
  fillPx(ctx, icx - glintOff, icy - glintOff - 1, Math.max(2, Math.floor(r * 0.32)), 1, '#ffffff');
  fillPx(ctx, icx - glintOff - 1, icy - glintOff, 1, Math.max(1, Math.floor(r * 0.28)), 'rgba(255,255,255,0.85)');
  if (r >= 8) {
    fillPx(ctx, icx + Math.floor(r * 0.36), icy + Math.floor(r * 0.46), 1, 1, 'rgba(255, 248, 232, 0.65)');
  }

  // Animated glitter flecks for SECRET capsules
  if (shell.glitter) {
    const phase = Math.floor(timeSec * 6) % 3;
    const offsets = [
      [-r + 2, -2],
      [2, -r + 3],
      [r - 3, 2],
    ];
    for (let i = 0; i < offsets.length; i += 1) {
      if ((i + phase) % 2 === 0) {
        fillPx(ctx, icx + offsets[i][0], icy + offsets[i][1], 1, 1, '#fffbd6');
      }
    }
  }
}

export function drawPixelCoin(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r = 5,
): void {
  drawPixelCircle(ctx, cx, cy, r + 1, '#262038');
  drawPixelCircle(ctx, cx, cy, r, '#c9d7e8');
  drawPixelCircle(ctx, cx, cy, Math.max(1, r - 2), '#9aa9bf');
  fillPx(ctx, cx - Math.floor(r * 0.45), cy - Math.floor(r * 0.45), 2, 1, '#ffffff');
  fillPx(ctx, cx - 1, cy - 1, 1, 3, '#eef6ff');
  fillPx(ctx, cx + 1, cy - 1, 1, 3, '#72829c');
}

export function drawPixelBill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w = 24,
  h = 12,
): void {
  drawBevelBox(ctx, x, y, w, h, '#99c9bf', '#c9f0e6', '#568078', '#1b2b2e');
  fillPx(ctx, x + 3, y + 2, w - 6, h - 4, '#568c83');
  fillPx(ctx, x + 4, y + 3, Math.floor((w - 8) * 0.45), h - 6, '#e6f5ec');
  drawPixelCircle(ctx, x + Math.floor(w * 0.68), y + Math.floor(h / 2), 2, '#d9f2ea');
}

export function drawPixelSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  arm: number,
  color: string,
): void {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const a = Math.max(1, Math.round(arm));
  fillPx(ctx, icx - a, icy, a * 2 + 1, 1, color);
  fillPx(ctx, icx, icy - a, 1, a * 2 + 1, color);
  fillPx(ctx, icx, icy, 1, 1, '#ffffff');
}

export function measurePixelAscii(text: string, scale = 1): number {
  if (!text) return 0;
  return (text.length * 6 - 1) * scale;
}

export function drawPixelAscii(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  scale = 1,
  align: 'left' | 'center' | 'right' = 'left',
  shadowColor?: string,
): void {
  const upper = text.toUpperCase();
  const totalW = measurePixelAscii(upper, scale);
  let cursorX = Math.round(x);
  if (align === 'center') cursorX = Math.round(x - totalW / 2);
  if (align === 'right') cursorX = Math.round(x - totalW);
  const startY = Math.round(y);

  const drawPass = (ox: number, oy: number, fill: string): void => {
    ctx.fillStyle = fill;
    for (let i = 0; i < upper.length; i += 1) {
      const glyph = FONT_5X7[upper[i]] ?? FONT_5X7[' '];
      const gx = cursorX + i * 6 * scale + ox;
      for (let row = 0; row < glyph.length; row += 1) {
        const line = glyph[row];
        for (let col = 0; col < line.length; col += 1) {
          if (line[col] === '1') {
            ctx.fillRect(gx + col * scale, startY + row * scale + oy, scale, scale);
          }
        }
      }
    }
  };

  if (shadowColor) {
    drawPass(scale, scale, shadowColor);
  }
  drawPass(0, 0, color);
}

export interface PixelTextOptions {
  size: number;
  color: string;
  align?: 'left' | 'center' | 'right';
  shadow?: string;
  outline?: string;
  bold?: boolean;
}

const CJK_FONT_STACK =
  '"Hiragino Kaku Gothic ProN", "PingFang TC", "Noto Sans CJK TC", "Yu Gothic", "Microsoft JhengHei", "Meiryo", sans-serif';
const pixelTextCache = new Map<string, HTMLCanvasElement>();
const PIXEL_TEXT_CACHE_LIMIT = 400;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16) || 255,
      parseInt(clean[1] + clean[1], 16) || 255,
      parseInt(clean[2] + clean[2], 16) || 255,
    ];
  }
  if (clean.length >= 6) {
    return [
      parseInt(clean.slice(0, 2), 16) || 0,
      parseInt(clean.slice(2, 4), 16) || 0,
      parseInt(clean.slice(4, 6), 16) || 0,
    ];
  }
  return [255, 255, 255];
}

function rasterizePixelText(text: string, options: PixelTextOptions): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || !text) return null;
  const size = Math.max(8, Math.round(options.size));
  const bold = options.bold ?? false;
  const outline = options.outline ?? '';
  const shadow = options.shadow ?? '';
  const key = `${text}|${size}|${options.color}|${bold ? 1 : 0}|${outline}|${shadow}`;

  const cached = pixelTextCache.get(key);
  if (cached) return cached;

  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  if (!mctx) return null;

  const font = `${bold ? '700 ' : ''}${size}px ${CJK_FONT_STACK}`;
  mctx.font = font;
  const pad = outline ? 2 : shadow ? 2 : 1;
  const rawW = Math.ceil(mctx.measureText(text).width);
  const cw = Math.max(4, rawW + pad * 2 + 2);
  const ch = size + pad * 2 + 4;

  const tmp = document.createElement('canvas');
  tmp.width = cw;
  tmp.height = ch;
  const tctx = tmp.getContext('2d');
  if (!tctx) return null;
  tctx.font = font;
  tctx.textBaseline = 'top';
  tctx.fillStyle = '#ffffff';
  tctx.fillText(text, pad, pad + 1);

  const src = tctx.getImageData(0, 0, cw, ch);
  const mask = new Uint8Array(cw * ch);
  const threshold = bold ? 112 : 90;
  for (let i = 0; i < cw * ch; i += 1) {
    mask[i] = src.data[i * 4 + 3] >= threshold ? 1 : 0;
  }

  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  const octx = out.getContext('2d');
  if (!octx) return null;
  const dst = octx.createImageData(cw, ch);
  const [cr, cg, cb] = hexToRgb(options.color);
  const [sr, sg, sb] = shadow ? hexToRgb(shadow) : [0, 0, 0];
  const [or, og, ob] = outline ? hexToRgb(outline) : [0, 0, 0];

  const writePixel = (pxIdx: number, r: number, g: number, b: number): void => {
    const off = pxIdx * 4;
    dst.data[off] = r;
    dst.data[off + 1] = g;
    dst.data[off + 2] = b;
    dst.data[off + 3] = 255;
  };

  // Optional 4-neighbor crisp pixel outline
  if (outline) {
    for (let y = 0; y < ch; y += 1) {
      for (let x = 0; x < cw; x += 1) {
        const i = y * cw + x;
        if (mask[i]) continue;
        const near =
          (x > 0 && mask[i - 1]) ||
          (x + 1 < cw && mask[i + 1]) ||
          (y > 0 && mask[i - cw]) ||
          (y + 1 < ch && mask[i + cw]);
        if (near) writePixel(i, or, og, ob);
      }
    }
  } else if (shadow) {
    for (let y = 0; y < ch - 1; y += 1) {
      for (let x = 0; x < cw - 1; x += 1) {
        if (mask[y * cw + x] && !mask[(y + 1) * cw + (x + 1)]) {
          writePixel((y + 1) * cw + (x + 1), sr, sg, sb);
        }
      }
    }
  }

  for (let i = 0; i < cw * ch; i += 1) {
    if (mask[i]) writePixel(i, cr, cg, cb);
  }

  octx.putImageData(dst, 0, 0);

  if (pixelTextCache.size >= PIXEL_TEXT_CACHE_LIMIT) {
    const oldestKey = pixelTextCache.keys().next().value;
    if (oldestKey !== undefined) pixelTextCache.delete(oldestKey);
  }
  pixelTextCache.set(key, out);
  return out;
}

/**
 * Draws crisp 1-bit quantized pixel CJK / Kana / ASCII text directly onto a low-res pixel canvas.
 */
export function drawPixelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: PixelTextOptions,
): void {
  const stamp = rasterizePixelText(text, options);
  if (!stamp) return;
  const align = options.align ?? 'left';
  let drawX = Math.round(x);
  if (align === 'center') drawX = Math.round(x - stamp.width / 2);
  else if (align === 'right') drawX = Math.round(x - stamp.width);
  const drawY = Math.round(y);
  const prevSmooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(stamp, drawX, drawY);
  ctx.imageSmoothingEnabled = prevSmooth;
}

export function drawCornerBrackets(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  arm = 5,
  thick = 2,
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  // Top-left
  fillPx(ctx, rx, ry, arm, thick, color);
  fillPx(ctx, rx, ry, thick, arm, color);
  // Top-right
  fillPx(ctx, rx + rw - arm, ry, arm, thick, color);
  fillPx(ctx, rx + rw - thick, ry, thick, arm, color);
  // Bottom-left
  fillPx(ctx, rx, ry + rh - thick, arm, thick, color);
  fillPx(ctx, rx, ry + rh - arm, thick, arm, color);
  // Bottom-right
  fillPx(ctx, rx + rw - arm, ry + rh - thick, arm, thick, color);
  fillPx(ctx, rx + rw - thick, ry + rh - arm, thick, arm, color);
}

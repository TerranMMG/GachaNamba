# Content Expansion Guide / 机台与扭蛋内容扩展指南

<p>
  <strong>English</strong> &nbsp;·&nbsp; <a href="#中文">简体中文</a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="../README.md#english">README</a> &nbsp;·&nbsp;
  <a href="README.md#english">Docs</a>
</p>

## English

Adding a brand-new gachapon machine or replacing toy artwork takes only a few minutes — no engine edits needed.

### 1. Create a Machine Config File

Copy `src/content/machines/m05-skeleton-tech.ts` to a new file such as `src/content/machines/m01-rubber-wrestler.ts` and customize:

- `id`: unique machine identifier (e.g. `'m01-rubber-wrestler'`)
- `code`: display stamp matching the 3×9 wall code (e.g. `'A4'`, `'B2'`, `'B3'`, `'B4'`, `'B5'`, `'B6'`, `'B7'`, `'C4'`, `'C5'`, `'C6'`)
- `wallSlot` (optional): explicit `{ row: 0 | 1 | 2, col: 0..8 }` (`A`–`C`, `1`–`9`) on the 27-slot storefront wall
- `year`: `1982`–`1999`
- `priceYen`: `100`, `200`, or `300`
- `stockMode` (optional): `'fixed'` (default, exact `stockCount` per drum) or `'random'` (pure-random independent weighted draws with no pity or averaging)
- `drumCapacity` (required for `'random'`): total capsules sampled per fresh drum (`6`–`60`)
- `theme`: body/accent/DP sheet colors
- `title`, `subtitle`, `makerStamp`: `{ zhTW, ja }`
- `items`: array of capsules. In `'fixed'` mode, `stockCount` sets exact physical capsules per drum (total `6`–`60`). In `'random'` mode, set `stockCount: 0` and provide positive `dropWeight` values for each item.

### 2. Register It in `src/content/machines/index.ts`

```ts
import { m01RubberWrestler } from './m01-rubber-wrestler.ts';
import { m05SkeletonTech } from './m05-skeleton-tech.ts';
import { m06NambaKissaten } from './m06-namba-kissaten.ts';
import { umiusiGtMachine } from './umiusi-gt.ts';

export const MACHINES: MachineDefinition[] = [
  m01RubberWrestler,
  m05SkeletonTech,
  m06NambaKissaten,
  umiusiGtMachine,
];
```

The street wall, mobile carousel, physics drums, Mini-Booklet tabs, and save migration automatically pick up the new machine.

### 3. Supply Custom Pixel Art (Two Options)

- **Option A — Drop-in PNG (Easiest):** Place a crisp transparent pixel PNG (recommended `24×24` or `32×32`) inside `public/assets/items/my-toy.png`, and set `visual: { spriteId: 'my_toy', spriteUrl: './assets/items/my-toy.png', accentColor: '#ff70a6' }`. Always use `./assets/...` relative paths for GitHub Pages compatibility!
- **Option B — Procedural 24×24 Matrix:** Add a painter function under `PAINTERS` in `src/content/sprites.ts`. If neither is provided yet, a clean fallback capsule-toy sprite is rendered automatically so you can test odds & gameplay first.

### 4. Validate Your Changes

```bash
npm run typecheck && npm test && npm run build
```

`tests/machines.test.ts` automatically catches duplicate IDs, missing `zhTW`/`ja` labels, out-of-range years, invalid prices, and invalid drum totals.

---

<p>
  <a href="#english">English</a> &nbsp;·&nbsp; <strong>简体中文</strong>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="../README.md#中文">首页说明</a> &nbsp;·&nbsp;
  <a href="README.md#中文">文档索引</a>
</p>

## 中文

新增一台扭蛋机或替换扭蛋贴图只需几分钟，**无需改动渲染或物理引擎代码**。

### 1. 新建机台配置文件

复制 `src/content/machines/m05-skeleton-tech.ts` 为例如 `src/content/machines/m01-rubber-wrestler.ts`，按需修改：

- `id`：全局唯一机台 ID（如 `'m01-rubber-wrestler'`）
- `code`：对应 3×9 机台墙编号印章（如 `'A4'`、`'B2'`、`'B3'`、`'B4'`、`'B5'`、`'B6'`、`'B7'`、`'C4'`、`'C5'`、`'C6'`）
- `wallSlot`（可选）：显式指定 27 位机台墙坐标 `{ row: 0 | 1 | 2, col: 0..8 }`（行 `A`–`C`，列 `1`–`9`）
- `year`：年份（`1982`–`1999`）
- `priceYen`：单次价格（`100` / `200` / `300`）
- `stockMode`（可选）：`'fixed'`（默认，按 `stockCount` 固定配比装入）或 `'random'`（无保底、无平均处理的纯随机独立加权抽取）
- `drumCapacity`（`'random'` 模式必填）：单仓纯随机装入的总颗数（`6`–`60`）
- `theme`：机身与 DP 台纸配色
- `title`、`subtitle`、`makerStamp`：`{ zhTW, ja }` 双语字段
- `items`：扭蛋列表。`'fixed'` 模式下 `stockCount` 直接决定单仓实体蛋壳颗数（总数 `6`–`60`）；`'random'` 模式下可将 `stockCount` 设为 `0`，并用正数 `dropWeight` 指定各款相对权重。

### 2. 在 `src/content/machines/index.ts` 注册一行

```ts
import { m01RubberWrestler } from './m01-rubber-wrestler.ts';
import { m05SkeletonTech } from './m05-skeleton-tech.ts';
import { m06NambaKissaten } from './m06-namba-kissaten.ts';
import { umiusiGtMachine } from './umiusi-gt.ts';

export const MACHINES: MachineDefinition[] = [
  m01RubberWrestler,
  m05SkeletonTech,
  m06NambaKissaten,
  umiusiGtMachine,
];
```

保存后，街角全景、手机端滑动轮播、物理蛋仓、蛋纸图鉴页签与存档兼容会自动同步更新。

### 3. 替换自定义像素美术（两种方式）

- **方式 A — 直接放 PNG（最简单）：** 将透明背景像素图（推荐 `24×24` 或 `32×32`）放入 `public/assets/items/my-toy.png`，然后在 item 的 `visual` 里填 `spriteUrl: './assets/items/my-toy.png'`（务必使用 `./` 相对路径以兼容 GitHub Pages）。
- **方式 B — 代码矩阵精绘：** 在 `src/content/sprites.ts` 的 `PAINTERS` 中新增 `24×24` 绘制函数。若暂时还没画图，系统会自动使用占位像素精灵，方便你先测试手感和概率。

### 4. 自动校验

```bash
npm run typecheck && npm test && npm run build
```

`tests/machines.test.ts` 会自动检测重复 ID/编号、缺失繁日双语字段、非法年份/价格与单仓库存越界。

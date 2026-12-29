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
- `code`: display stamp (e.g. `'#01'`)
- `year`: `1982`–`1999`
- `priceYen`: `100`, `200`, or `300`
- `theme`: body/accent/DP sheet colors
- `title`, `subtitle`, `makerStamp`: `{ zhTW, ja }`
- `items`: array of capsules. `stockCount` directly sets how many physical capsules go into one fresh drum (total per drum must be `6`–`60`).

### 2. Register It in `src/content/machines/index.ts`

```ts
import { m01RubberWrestler } from './m01-rubber-wrestler.ts';
import { m05SkeletonTech } from './m05-skeleton-tech.ts';
import { m06NambaKissaten } from './m06-namba-kissaten.ts';

export const MACHINES: MachineDefinition[] = [
  m01RubberWrestler,
  m05SkeletonTech,
  m06NambaKissaten,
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
- `code`：机台编号印章（如 `'#01'`）
- `year`：年份（`1982`–`1999`）
- `priceYen`：单次价格（`100` / `200` / `300`）
- `theme`：机身与 DP 台纸配色
- `title`、`subtitle`、`makerStamp`：`{ zhTW, ja }` 双语字段
- `items`：扭蛋列表。`stockCount` 直接决定单仓装入的实体蛋壳颗数（单机总数范围 `6`–`60`），改爆率只需改数字。

### 2. 在 `src/content/machines/index.ts` 注册一行

```ts
import { m01RubberWrestler } from './m01-rubber-wrestler.ts';
import { m05SkeletonTech } from './m05-skeleton-tech.ts';
import { m06NambaKissaten } from './m06-namba-kissaten.ts';

export const MACHINES: MachineDefinition[] = [
  m01RubberWrestler,
  m05SkeletonTech,
  m06NambaKissaten,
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

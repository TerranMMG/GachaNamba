# Design & Architecture / 策划与技术方案

<p>
  <strong>English</strong> &nbsp;·&nbsp; <a href="#中文">简体中文</a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="../README.md#english">README</a> &nbsp;·&nbsp;
  <a href="README.md#english">Docs</a>
</p>

## English

### 1. Core Experience

GACHA NAMBA distills standing inside a 1992 Osaka Nipponbashi Den Den Town electronics hall into **3 immediate views**:

1. **Indoor Storefront Hall (`streetView.ts`):** `両替機` coin exchanger, a 3×9 numbered Bandai Station wall (`A1`–`C9`, 27 slots including reserved) with live-physics machines (`A4`, `B2`, `B3`, `B4`, `B5`, `B6`, `B7`, `C4`, `C5`, `C6`), a nostalgic `C7` `調整中` expansion slot, and an empty-capsule recycle bin. A 3-part bottom bar separates **`換幣 ¥1000` (left)**, **6-mood time-of-day cycling (center)**, and **`零用錢 +¥1000` allowance top-up (right, capped at 99 bills)**.
2. **Machine Close-Up (`machineView.ts`):** Full 4-step tactile ritual — insert coin (with working **`返却`** coin-return lever & auto-refund on exit) → 360° damped ratchet crank (with visible agitator churn & rare micro-jam) → 3-stage capsule drop, flap push & spoiler-free `pendingCapsules` chute → crack open, tiered arcade reveal VFX (`N` / `R` / `SR` / `SECRET`) + instant duplicate cashback (`重複換金 / ダブり買取`).
3. **Collection & Settings Overlay (`collectionOverlay.ts`):** Folded paper Mini-Booklet (`蛋紙圖鑑 / ミニブック`), 12-slot customizable Display Shelf (`昭和木架` / `壓克力階梯` / `電腦書桌`), 6 time-of-day moods, 3 screen modes, audio toggles, `無限投幣 / フリープレイ`, and SRAM JSON import/export/reset.

### 2. Dual Viewport & Hi-DPI Label Layer

- **Desktop Landscape (`640×360` logical, `1280×720` backing at `2×`):** Draws the full unified 16:9 `shop-bg.png` (`1280×720`) preserving both the left camera glass showcase and right console/plamo aisle. Machine close-up pairs the interactive cabinet with a zoomed **DP display sheet**.
- **Mobile Portrait (`360×640` logical at `1×`):** Uses a centered `9:16` crop of the same `shop-bg.png`, pairing a swipeable station carousel, bottom snap pills, and `前往 B3` entry button with a full-screen vertical cabinet and oversized thumb crank.
- **Synchronized Hi-DPI `LabelLayer` (`src/engine/labelLayer.ts`):** The base canvas draws crisp pixel-art imagery and physical capsules (`image-rendering: pixelated`), while a synchronized Hi-DPI overlay canvas renders sharp `繁體中文` / `日本語` signage directly **beneath `.crt-overlay`** so scanlines unify text and sprites without shipping multi-megabyte CJK bitmap fonts.

### 3. Physics, Crank, Atmosphere & Audio Engines

- **`capsulePhysics.ts`:** Normalized 2D circle-body simulation (`[-1, 1]`) with gravity, 4-pass collision separation, angled chute funnel, lower agitator sweep, 1:1 bottom-most capsule dispensing, `settled` sleep state (zero idle jitter or spin), and waterfall refill animation. Supports both `'fixed'` exact-count drums (`A4` / `B3` — 30 guaranteed capsules each, `C4` / `C5` — 24 capsules each) and pure-random `'random'` independent weighted drums (`B2` / `B4` / `B5` / `B6` / `B7` / `C6` — 30 capsules each, zero pity/averaging).
- **`crankInput.ts`:** Unified clockwise ratchet controller supporting pointer circle drag, scroll wheel, hold button, and keyboard (`Space`/`→`). Heavy torque resistance peaks across `90°–215°`, optional micro-jam triggers around `150°–170°` (cleared with a single cabinet tap), snap release fires at `218°`, and mobile triggers optional `navigator.vibrate` ticks.
- **Atmosphere & Screen Modes (`src/content/eras.ts`, `src/styles/app.css`):** Locked to the **1992 Golden** palette (`ERA_LIST = ['1992']`) with **6 time-of-day moods** (`morning`, `afternoon`, `sunset`, `dusk_neon`, `rain_night` default with rain & neon floor glow, `midnight`) and **3 screen modes** (`raw` default crisp pixels, `trinitron` subtle scanlines + soft vignette, `astro` denser arcade scanlines + subtle RGB phosphor triad).
- **`audioEngine.ts` + `lofiTracks.ts`:** Pure Web Audio synthesizer with **17 mechanical & UI foley cues**, **3 original 16-bar Lo-fi BGM compositions** (`電氣街の雨音 / でんでんタウンの雨` 74 BPM, `純喫茶クリームソーダ` 80 BPM, `深夜のシャッター街` 68 BPM) played via non-repeating shuffle-bag (`LofiPlaylist`) through a warm low-pass bus & tape delay, plus gentle West Japan 60Hz fluorescent hum, subtle vinyl air, and rain-night ambience. Zero external audio files.

### 4. Save Compatibility

State persists under `localStorage["gacha_namba_save_v1"]` with an in-memory fallback for restricted browsers. `reconcileState()` aligns loaded saves with the live `MACHINES` registry, preserves unopened `pendingCapsules` across refreshes, migrates legacy era values cleanly to `'1992'`, and defaults fresh saves to `crtMode: 'raw'` and `weather: 'rain_night'`.

---

<p>
  <a href="#english">English</a> &nbsp;·&nbsp; <strong>简体中文</strong>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="../README.md#中文">首页说明</a> &nbsp;·&nbsp;
  <a href="README.md#中文">文档索引</a>
</p>

## 中文

### 1. 核心体验与三界面收敛

《GACHA NAMBA：难波扭蛋馆》将 1992 年大阪日本桥电器街室内家电玩具卖场的扭蛋仪式感收敛为 **3 个直观界面**：

1. **难波电器街室内卖场（`streetView.ts`）：** 包含 `両替機` 换币机、统一编号的 3×9 机台墙（`A1`–`C9`，共 27 位含预留位）、实时物理蛋仓机台（当前 `A4` / `B2` / `B3` / `B4` / `B5` / `B6` / `B7` / `C4` / `C5` / `C6`）、`C7` `調整中` 扩展占位机台与空蛋壳回收箱；三段式底栏物理分隔 **`換幣 ¥1000`（左）**、**6 档时段光影切换（中）** 与 **`零用錢 +¥1000` 补充零花钱（右，上限 99 张）**。
2. **机台特写操作（`machineView.ts`）：** 完整还原四步流程——投币（含可用 **`返却` 退币杆** 与离开自动退币）→ 360° 阻尼棘轮旋钮（含蛋堆搅动与罕见轻拍解卡）→ 三段式滚落弹跳与防剧透 `pendingCapsules` 挡板取蛋 → 掰壳爆出分级街机演出（`N` / `R` / `SR` / `SECRET`）+ 结算卡一键 **`重複換金 / ダブり買取`**。
3. **收藏与设置弹层（`collectionOverlay.ts`）：** 折叠蛋纸图鉴（`蛋紙圖鑑 / ミニブック`）、12 格自定义展示柜（`昭和木架` / `壓克力階梯` / `電腦書桌`）、6 档时段光影、3 档画面模式、音效/音乐开关、`無限投幣 / フリープレイ` 与 SRAM JSON 导入导出/重置。

### 2. 双端视口与 Hi-DPI 清晰文字层

- **PC 横屏（逻辑 `640×360`，`2×` 即 `1280×720` 原生缓冲）：** 完整绘制统一母图 `shop-bg.png`（`1280×720`），保留左侧相机玻璃柜与右侧主机/模型通道；特写模式搭配放大版 **DP 台纸**展示。
- **手机竖屏（逻辑 `360×640`，`1×`）：** 从同一张 `shop-bg.png` 居中裁切 `9:16`，结合可滑动轮播、底部快捷编号与 `前往 B3` 入口按钮；特写模式为全屏竖向机台与大号拇指旋钮。
- **同步 Hi-DPI `LabelLayer`（`src/engine/labelLayer.ts`）：** 底层 Canvas 绘纯像素场景与物理蛋壳（`image-rendering: pixelated`），上层同步 Hi-DPI 叠加层绘制锐利的繁體中文与日本語招牌，并置于 **`.crt-overlay` 之下**，免加载数 MB 中文字体且让扫描线自然融合文字与像素。

### 3. 物理、旋钮、氛围与音频引擎

- **`capsulePhysics.ts`：** 归一化 2D 圆体物理模拟（`[-1, 1]`），含重力、4 次迭代碰撞分离、底部斜向漏斗、旋转拨片搅动、严格释放最靠近出口的实体蛋壳、`settled` 静止休眠态（零抖动、零空转自旋）与瀑布补货动画。同时支持 `'fixed'` 固定配比（`A4` / `B3` 各 30 颗保底、`C4` / `C5` 各 24 颗）与 `'random'` 无保底纯随机独立加权装入（`B2` / `B4` / `B5` / `B6` / `B7` / `C6` 各 30 颗）。
- **`crankInput.ts`：** 统一顺时针棘轮控制器，兼容鼠标/触控画圈拖拽、滚轮、长按按钮与键盘 `Space`/`→`。阻力峰值位于 `90°–215°`，`150°–170°` 可触发轻拍机身解卡小插曲，`218°` 咬合落蛋，移动端附带微震动反馈。
- **时段氛围与画面模式（`src/content/eras.ts`、`src/styles/app.css`）：** 固定 **1992 黃金** 色板（`ERA_LIST = ['1992']`），提供 **6 档时段光影**（`morning`、`afternoon`、`sunset`、`dusk_neon`、默认带雨幕与霓虹反光的 `rain_night`、`midnight`）与 **3 档画面模式**（`raw` 默认原始点阵、`trinitron` 映像管细腻扫描线与柔和暗角、`astro` 街机框体较密扫描线与轻微 RGB 荧光点阵）。
- **`audioEngine.ts` + `lofiTracks.ts`：** 纯 Web Audio 实时合成器，含 **17 种机械与交互拟音**、**3 首原创 16 小节 Lo-fi 曲目**（`電氣街の雨音 / でんでんタウンの雨` 74 BPM、`純喫茶クリームソーダ` 80 BPM、`深夜のシャッター街` 68 BPM），通过不连续重复的洗牌歌单（`LofiPlaylist`）经温暖低通总线与磁带延迟播放，叠加柔和的西日本 60Hz 荧光灯电流底噪、黑胶空气感与雨夜白噪，零外部音频文件。

### 4. 存档前向兼容

存档写入 `localStorage["gacha_namba_save_v1"]`（无痕模式下自动回退内存存储）。加载时通过 `reconcileState()` 与最新 `MACHINES` 注册表自动对齐，保留未拆封的 `pendingCapsules`，将旧版年代字段自动迁移至 `'1992'`，新存档默认使用 `crtMode: 'raw'` 与 `weather: 'rain_night'`。

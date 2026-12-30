# Design & Architecture / 策划与技术方案

<p>
  <strong>English</strong> &nbsp;·&nbsp; <a href="#中文">简体中文</a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="../README.md#english">README</a> &nbsp;·&nbsp;
  <a href="README.md#english">Docs</a>
</p>

## English

### 1. Core Experience

GACHA NAMBA 82-99 distills the joy of standing in an Osaka Nipponbashi Den Den Town alley into **3 immediate views**:

1. **Den Den Town Alley (`streetView.ts`):** `両替機` coin exchanger, a 3×9 numbered Bandai Station wall (`A1`–`C9`, 27 slots including reserved) with live-physics machines (`B4`, `B5`, `B6`), a nostalgic `B7` `調整中` expansion slot, and an empty-capsule recycle bin.
2. **Machine Close-Up (`machineView.ts`):** Full tactile pull sequence — insert coin → 360° damped ratchet crank (with visible agitator churn & rare micro-jam) → push flap → crack open → tiered arcade jackpot reveal + instant duplicate cashback (`重覆即換金 / ダブり買取`).
3. **Collection & Settings Overlay (`collectionOverlay.ts`):** Folded paper Mini-Booklet (`ミニブック`), 12-slot customizable Display Shelf, era/weather/CRT selectors, audio toggles, `FREE PLAY`, and SRAM JSON import/export.

### 2. Adaptive Dual Pixel Viewport

- **Desktop Landscape (`480×270`):** Full storefront alley on one screen; machine close-up pairs the interactive cabinet on the left with a live zoomed **DP display sheet** on the right.
- **Mobile Portrait (`270×480`):** Swipeable carousel on the alley view; full-screen vertical cabinet with an oversized thumb-friendly crank handle on close-up.
- **HUD Separation:** Pixel canvases draw pure crisp retro imagery, signage, numbers, and capsules (`image-rendering: pixelated`), while `繁體中文` / `日本語` labels sit in crisp pixel-framed DOM controls to avoid shipping multi-megabyte CJK bitmap fonts.

### 3. Physics, Crank & Audio Engines

- **`capsulePhysics.ts`:** Normalized 2D circle-body simulation (`[-1, 1]`) with gravity, 4-pass collision separation, angled chute funnel, lower agitator sweep, 1:1 bottom-most capsule dispensing, and waterfall refill animation.
- **`crankInput.ts`:** Unified clockwise ratchet controller supporting pointer circle drag, scroll wheel, hold button, and keyboard (`Space`/`→`). Heavy torque resistance peaks across `90°–215°`, snaps at `218°`, and fires optional mobile `navigator.vibrate` ticks.
- **`audioEngine.ts`:** Pure Web Audio synthesizer covering 15 mechanical foley cues, 3 era loops (`psg` 1985 / `fm` 1992 / `lofi` 1998), West Japan 60Hz fluorescent ballast hum, and filtered night-rain ambience.

### 4. Save Compatibility

State is stored under `localStorage["gacha_namba_save_v1"]` with an in-memory fallback for restricted browsers. `reconcileState()` merges loaded saves against the live `MACHINES` registry so adding or removing machines in the future preserves existing collections cleanly.

---

<p>
  <a href="#english">English</a> &nbsp;·&nbsp; <strong>简体中文</strong>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="../README.md#中文">首页说明</a> &nbsp;·&nbsp;
  <a href="README.md#中文">文档索引</a>
</p>

## 中文

### 1. 核心体验与三界面收敛

《GACHA NAMBA 82-99》将大阪日本桥电器街扭蛋店的真实仪式感收敛为 **3 个直观界面**：

1. **难波电器街街角（`streetView.ts`）：** 包含 `両替機` 换币机、统一编号的 3×9 机台墙（`A1`–`C9`，共 27 位含预留位）、实时物理蛋仓机台（当前 `B4` / `B5` / `B6`）、`B7` `調整中` 扩展占位机台与空蛋壳回收箱。
2. **机台特写操作（`machineView.ts`）：** 完整还原 投币 → 360° 阻尼棘轮旋钮（含蛋堆搅动与罕见轻拍解卡）→ 推开挡板 → 掰开蛋壳 → 分级街机爆奖演出 + 结算卡一键**重复即换金**。
3. **收藏与设置弹层（`collectionOverlay.ts`）：** 折叠蛋纸图鉴（`ミニブック`）、12 格自定义展示棚、年代/天气/CRT/音频切换、`FREE PLAY` 与 SRAM JSON 存档导入导出。

### 2. 双端自适应像素视口

- **PC 横屏（`480×270`）：** 一屏尽览整条街角；特写模式左机台实机交互、右放大版 **DP 台纸**展示。
- **手机竖屏（`270×480`）：** 街角支持单手滑动切换机台；特写模式为全屏竖向机台与大尺寸拇指旋钮。
- **文字清晰与极速首屏：** Canvas 负责纯像素场景、物理蛋壳与街机印章（`image-rendering: pixelated`）；繁體中文与日本語文案通过像素边框 HUD 层渲染，免去加载数 MB 中文字体，保障 GitHub Pages 手机端秒开。

### 3. 物理、旋钮与音频引擎

- **`capsulePhysics.ts`：** 归一化 2D 圆体物理模拟（`[-1, 1]`），包含重力、4 次迭代碰撞分离、底部斜向漏斗、旋转拨片搅动、严格释放最靠近出口的实体蛋壳及瀑布补货动画。
- **`crankInput.ts`：** 统一顺时针棘轮控制器，同时兼容鼠标/触控画圈拖拽、滚轮、长按按钮与键盘 `Space`/`→`。阻力峰值位于 `90°–215°`，`218°` 咬合落蛋，移动端附带微震动反馈。
- **`audioEngine.ts`：** 纯 Web Audio 实时合成器，提供 15 种机械拟音、三时代 BGM 循环（`psg` 1985 / `fm` 1992 / `lofi` 1998）、西日本 60Hz 荧光灯电流底噪与雨夜白噪过滤。

### 4. 存档前向兼容

存档写入 `localStorage["gacha_namba_save_v1"]`（无痕模式下自动回退内存存储）。加载时通过 `reconcileState()` 与最新 `MACHINES` 注册表自动对齐，未来新增或调整机台不会破坏既有收藏进度。

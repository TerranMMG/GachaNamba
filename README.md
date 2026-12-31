# GACHA NAMBA / 难波扭蛋馆（ガチャ難波）

<p align="center">
  <strong>English</strong> &nbsp;·&nbsp; <a href="#中文">简体中文</a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="https://terranmmg.github.io/GachaNamba/">Play Online</a> &nbsp;·&nbsp;
  <a href="docs/DESIGN.md#english">Design &amp; Architecture</a> &nbsp;·&nbsp;
  <a href="docs/CONTENT_GUIDE.md#english">Content Guide</a> &nbsp;·&nbsp;
  <a href="docs/ROADMAP.md#english">Roadmap</a> &nbsp;·&nbsp;
  <a href="docs/README.md#english">Docs</a> &nbsp;·&nbsp;
  <a href="NOTICE.md#english">Notices</a>
</p>

## English

**GACHA NAMBA** is a zero-dependency, pure-frontend pixel-art Japanese gachapon simulator set inside a 1992 Osaka Namba / Nipponbashi Den Den Town electronics hall. It pairs crisp arcade pixel scenes and a synchronized Hi-DPI CJK/Japanese label layer with a real 2D physical capsule drum, tactile 360° ratchet crank controls, a working coin-return lever, real-time Web Audio mechanical foley & original Lo-fi BGM, and adaptive Desktop + Mobile layouts hosted on GitHub Pages.

- **Play Online:** <https://terranmmg.github.io/GachaNamba/>
- **Genre:** Retro Arcade Gachapon Simulator (Zero Microtransactions)
- **Active Lineup:** `A4` World Modern Fighter Jets Egg-Plane (`¥200`, 8 items: 7 modern jets + 1 `SECRET` J-20 / 30 fixed guaranteed capsules), `B2` Heron Poses Guide (`1995 / ¥300`, 8 items: 7 Ardeidae poses + 1 `SECRET` Black Heron / 30 pure-random capsules with zero pity or averaging), `B3` World Seals Aquarium (`1994 / ¥200`, 8 items: 7 true seals + 1 `SECRET` orca / 30 fixed guaranteed capsules), `B4` Round Owls Guide (`1996 / ¥300`, 8 items: 7 ultra-round owl puffballs + 1 `SECRET` Blakiston's Fish Owl / 30 pure-random capsules with zero pity or averaging), `B5` Autumn Plump Famous Horses Guide (`1997 / ¥300`, 10 items: 9 Japan-introduced famous horse breeds including strawberry-muzzle white Thoroughbred + 1 `SECRET` Akhal-Teke / 30 pure-random capsules with zero pity or averaging), `B6` UmiusiGT Marine Squad (`1992 / ¥200`, 10 items: 8 `N` allies + 2 `SECRET` villains / 30 pure-random capsules with zero pity or averaging), `B7` Blocky Tropical Fish (`1992 / ¥100`, 3,072 procedural variants: 22 common `N` + 2,500 random `R` + 178 solid-color `SR` + 372 command-black `SECRET`, zero duplicate buyback / 30 pure-random capsules with zero pity or averaging), `B8` Blocky Copper Blocks (`1992 / ¥100`, 150 procedural variants: 16 non-oxidizing `N` + 64 unwaxed `R` + 64 waxed `SR` + 6 parody `SECRET`, zero duplicate buyback / 30 pure-random capsules with zero pity or averaging), `C4` Skeleton Tech Gadgets (`1996 / ¥200`, 7 items / 24 fixed capsules), and `C5` Namba Kissaten & Street Food (`1999 / ¥300`, 7 items / 24 fixed capsules) on the 3×9 numbered wall (`A1`–`C9`, 27 slots including reserved, `C6` `調整中` expansion slot)
- **In-Game Languages:** 繁體中文 / 日本語 (1-tap toggle)
- **Repository Docs:** English / 简体中文
- **Stack:** Vite 6 + TypeScript 5.7 + HTML5 Canvas 2D + Web Audio API (zero runtime dependencies, zero backend)
- **License:** MIT — see [LICENSE](LICENSE)

---

### Features

- **Real 2D Physical Capsule Drum:** Every dome physically stacks its exact remaining capsule inventory (`fixed` 24-capsule or pure-random `random` 30-capsule loading), tumbles as the lower agitator paddle spins, settles to a completely motionless rest when idle, releases the actual capsule nearest the chute mouth, plays a 3-stage drop-and-bounce animation, and supports waterfall refills.
- **Tactile Mechanical Ritual:** Start with `2 × ¥1000` bills and `5 × ¥100` coins. Exchange bills (`¥1000 → 10 × ¥100`) at the **両替機** (or top up with **`+¥1000` allowance**, capped at 99 bills), insert `¥100` coins, use the working **`返却`** coin-return lever (clears rare coin rejects, refunds unspent coins before cranking past `15°`, and auto-refunds on exit), turn the **360° damped ratchet crank** (`90°–215°` torque peak, rare micro-jam around `150°–170°` cleared by tapping the cabinet, snap dispense at `218°`), push the flap, crack open the shell (with spoiler-free `pendingCapsules` chute persistence), and trigger tiered reveal VFX (`N` / `R` / `SR` / `SECRET`)!
- **6 Time-of-Day Moods × 3 Screen Modes:** Set in the locked **1992 Golden** Den Den Town hall, cycle live between 6 lighting moods — **`清晨開店 / 朝の開店`**, **`晴朗午後 / 昼さがり`**, **`夕陽西下 / 夕暮れ`**, **`華燈初上 / 宵のネオン`**, **`霓虹雨夜 / 雨の夜`** (default, with rain & neon floor reflections), and **`深夜打烊 / 閉店間際`** — and toggle 3 screen modes in Settings: **`原始點陣 / ドット原画`** (`raw`, crisp default), **`映像管 / ブラウン管`** (`trinitron` scanlines + soft vignette), and **`街機框體 / 筐体モニター`** (`astro` denser scanlines + subtle RGB phosphor triad).
- **3-Track Lo-fi Web Audio Synthesizer:** Zero external audio files — 17 real-time mechanical & UI foley cues plus **3 original 16-bar Lo-fi BGM tracks** (`電氣街の雨音 / でんでんタウンの雨` 74 BPM, `純喫茶クリームソーダ` 80 BPM, `深夜のシャッター街` 68 BPM) on a non-repeating shuffle-bag rotation with a warm low-pass bus, tape delay, gentle West Japan 60Hz fluorescent ballast hum, subtle vinyl air, and night-rain ambience.
- **Zero-Friction Economy:** Instant **`重複換金 / ダブり買取`** cashback directly on duplicate reveal cards + a 1-tap **`無限投幣 / フリープレイ`** toggle in Settings.
- **Mini-Booklet & Display Shelf:** Folded paper **`蛋紙圖鑑 / ミニブック`** checklist with silhouettes, fixed counts or pure-random `%` odds, `初入手 / 初ゲット` & `全種類制霸！ / コンプリート！` stamps, plus a 12-slot customizable **`個人展示櫃 / マイ棚`** (`昭和木架` / `壓克力階梯` / `電腦書桌`).
- **Dual-Viewport & Hi-DPI Label Layer:** `640×360` logical desktop landscape (`1280×720` backing store at `2×` scale showing the full unified `1280×720` `shop-bg.png` storefront) and `360×640` mobile portrait (centered `9:16` crop with swipeable carousel, bottom snap pills, and haptic crank ticks), paired with a synchronized Hi-DPI `LabelLayer` beneath the screen-effect overlay for razor-sharp `繁體中文` / `日本語` canvas signage.
- **Easy Machine Expansion:** One config file per machine under `src/content/machines/` with automated schema validation and optional external PNG overrides in `public/assets/items/`. See [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md#english).

---

### Controls

| Action | Desktop (Mouse / Keyboard) | Mobile (Touch) |
| --- | --- | --- |
| **Navigate Storefront** | Click `両替機`, `A4`, `B2`, `B3`, `B4`, `B5`, `B6`, `B7`, `B8`, `C4`, `C5`, `C6` (`調整中`), or recycle bin | Swipe horizontally, tap bottom snap pills, then tap enter |
| **Mood / Allowance Bar** | Bottom bar: left **`換幣 ¥1000`**, center **6-mood cycle**, right **`零用錢 +¥1000`** | Same 3-part bar above the enter button |
| **Insert Coin / Return** | Click coin slot, click button, or press `C` / `Space`; click **`返却`** to refund or clear coin rejects | Tap coin slot / button, or tap **`返却`** |
| **Turn 360° Crank** | Drag handle clockwise, scroll wheel, or hold `Space` / `→` | Drag handle clockwise or hold `⟳` button |
| **Clear Micro-Jam** | Click cabinet or press `Space` | Tap cabinet or alert button |
| **Take & Pop Capsule** | Click flap / capsule or press `Space` | Tap flap / capsule or button |
| **Back to Storefront** | `回店內` button or `Esc` (auto-refunds unspent coins) | `回店內` button (auto-refunds unspent coins) |

---

### Local Development

```bash
npm ci
npm run dev        # Start Vite dev server
npm run typecheck  # Run TypeScript strict type check
npm test           # Run Node unit tests (tests/*.test.ts)
npm run build      # Type-check and build static bundle to dist/ (base: './')
npm run preview    # Preview production dist/
```

---

### GitHub Pages Deployment

Configured via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) using GitHub Actions and GitHub Pages (`base: './'`, compatible with `https://<user>.github.io/<repo>/` subpaths):

1. Push this repository to GitHub (`main` branch).
2. In **Settings → Pages → Source**, select **GitHub Actions**.
3. The workflow runs `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, and deploys `dist/`.

---

### Documentation

- [docs/README.md](docs/README.md#english) — Quick facts and documentation map
- [docs/DESIGN.md](docs/DESIGN.md#english) — Architecture, physics, crank torque, audio, atmosphere/screen modes, and dual-viewport design
- [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md#english) — How to add new machines, configure `fixed`/`random` drums, or swap custom PNG sprites
- [docs/ROADMAP.md](docs/ROADMAP.md#english) — Future machine lineup and polish roadmap
- [NOTICE.md](NOTICE.md#english) — Independence disclaimer and zero-dependency asset notices

---

<p>
  <a href="#english">English</a> &nbsp;·&nbsp; <strong>简体中文</strong>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="https://terranmmg.github.io/GachaNamba/">在线试玩</a> &nbsp;·&nbsp;
  <a href="docs/DESIGN.md#中文">策划与技术方案</a> &nbsp;·&nbsp;
  <a href="docs/CONTENT_GUIDE.md#中文">机台扩展指南</a> &nbsp;·&nbsp;
  <a href="docs/ROADMAP.md#中文">路线图</a> &nbsp;·&nbsp;
  <a href="docs/README.md#中文">文档索引</a> &nbsp;·&nbsp;
  <a href="NOTICE.md#中文">第三方声明</a>
</p>

## 中文

**《GACHA NAMBA：难波扭蛋馆（ガチャ難波）》** 是一款零运行时依赖、纯前端打造的像素风日式扭蛋机模拟器，舞台设定在 1992 年大阪难波·日本桥电器街（でんでんタウン）的室内家电玩具卖场。项目结合高锐度像素场景与同步 Hi-DPI 繁日文字叠加层、真 2D 物理蛋仓、360° 阻尼棘轮旋钮、可用退币杆、纯 Web Audio 实时合成机械拟音与原创 Lo-fi BGM，并针对 PC 横屏与手机竖屏做了自适应设计，托管于 GitHub Pages。

- **在线试玩：** <https://terranmmg.github.io/GachaNamba/>
- **游戏类型：** 复古街机扭蛋模拟器（零内购、纯解压体验）
- **当前上线机台：** `A4 世界現代戰機 蛋機圖鑑 / 世界の現用戦闘機 たまごモデル`（`¥200`，8 款：7 架现代战机 + 1 架 `SECRET` 歼-20、单仓 30 颗固定配比保底）、`B2 水邊鷺鳥百態圖鑑 / 水辺のサギ百態図鑑`（`1995 / ¥300`，8 款：7 种鹭科姿态 + 1 种 `SECRET` 黑鹭、单仓 30 颗无保底无平均纯随机封入）、`B3 世界海豹水族館 / 世界のアザラシ図鑑`（`1994 / ¥200`，8 款：7 种海豹 + 1 种 `SECRET` 虎鲸、单仓 30 颗固定配比保底）、`B4 圓滾滾貓頭鷹百態 / まんまるフクロウ百態`（`1996 / ¥300`，8 款：7 只圆润猫头鹰 + 1 只 `SECRET` 毛脚鱼鸮・岛枭、单仓 30 颗无保底无平均纯随机封入）、`B5 秋高馬肥・世界名馬圖鑑 / 天高く馬肥ゆる・世界の銘馬図鑑`（`1997 / ¥300`，10 款：9 款日本引进知名马种含白毛草莓大福鼻纯血马 + 1 款 `SECRET` 汗血宝马、单仓 30 颗无保底无平均纯随机封入）、`B6 UMIUSI GT 海洋小隊 / UMIUSI GT マスコット`（`1992 / ¥200`，10 款：8 友方普通款 `N` + 2 反派隐藏款 `SECRET`、单仓 30 颗无保底无平均纯随机封入）、`B7 方塊熱帶魚 / ブロック熱帯魚`（`1992 / ¥100`，3,072 款程序化换色变体：22 款常见 `N` + 2,500 款随机 `R` + 178 款纯色撞脸 `SR` + 372 款指令黑鱼 `SECRET`、重复不可换金、单仓 30 颗无保底无平均纯随机封入）、`B8 方塊銅製品大全 / ブロック銅製品大全`（`1992 / ¥100`，150 款程序化变体：16 款非氧化 `N` + 64 款未涂蜡 `R` + 64 款涂蜡 `SR` + 6 款整活 `SECRET`、重复不可换金、单仓 30 颗无保底无平均纯随机封入）、`C4 電腦半透明收藏組 / 電脳スケルトン小物`（`1996 / ¥200`，7 款、单仓 24 颗固定配比）与 `C5 難波純喫茶＆攤販吊飾 / 難波純喫茶＆屋台マスコット`（`1999 / ¥300`，7 款、单仓 24 颗固定配比）——陈列于统一编号的 3×9 机台墙（`A1`–`C9`，27 个位置含 `C6` `調整中` 预留位）
- **游戏内语言：** 繁體中文 / 日本語（一键实时切换）
- **仓库文档语言：** English / 简体中文
- **技术栈：** Vite 6 + TypeScript 5.7 + HTML5 Canvas 2D + Web Audio API（零运行时依赖、零后端）
- **开源协议：** MIT — 详见 [LICENSE](LICENSE)

---

### 核心特色

- **真物理 2D 蛋仓：** 每台机台透明仓内实时模拟准确余量（支持 `fixed` 24 颗固定配比与 `random` 30 颗纯随机装入），旋转旋钮时拨片搅动整堆蛋壳翻滚，静止后进入完全无抖动的休眠态，物理释放最靠近漏斗口的蛋壳，附带三段式滚落弹跳动画与瀑布式补货演出。
- **完整机械微仪式：** 初始持有 `2 × ¥1000` 纸币与 `5 × ¥100` 硬币；在 `両替機` 换币（`¥1000 → 10 枚百元硬币`）或通过右下角 **`零用錢 +¥1000`** 补充零花钱（纸币上限 99 张）→ 投币解锁（支持 **`返却` 退币杆** 处理偶发退币、旋转超过 `15°` 前手动退币及返回店内自动退还未使用硬币）→ **360° 分段阻尼棘轮旋钮**（阻力峰值 `90°–215°`，`150°–170°` 偶发轻拍解卡小插曲，`218°` 咬合落蛋）→ 推开挡板取蛋（未开壳前写入 `pendingCapsules` 防止提前剧透）→ 掰壳爆出分级街机演出（`N` / `R` / `SR` / `SECRET`）！
- **6 档时段光影 × 3 档画面模式：** 固定于 **1992 黃金** 电器街室内氛围，底栏与设置均可一键切换 6 档时段光影——**`清晨開店 / 朝の開店`**、**`晴朗午後 / 昼さがり`**、**`夕陽西下 / 夕暮れ`**、**`華燈初上 / 宵のネオン`**、**`霓虹雨夜 / 雨の夜`**（默认，含雨幕与霓虹地面反光）与 **`深夜打烊 / 閉店間際`**；设置内可切换 3 档画面模式：**`原始點陣 / ドット原画`**（`raw`，默认锐利像素）、**`映像管 / ブラウン管`**（`trinitron` 细腻扫描线与柔和暗角）与 **`街機框體 / 筐体モニター`**（`astro` 更密街机扫描线与轻微 RGB 荧光点阵）。
- **三首原创 Lo-fi BGM 与 Web Audio 实时合成：** 零外部音频文件——实时合成 17 种机械与交互拟音，内置 **3 首原创 16 小节 Lo-fi 曲目**（`電氣街の雨音 / でんでんタウンの雨` 74 BPM、`純喫茶クリームソーダ` 80 BPM、`深夜のシャッター街` 68 BPM），通过不连续重复的洗牌歌单轮播（配温暖低通总线与磁带延迟），叠加柔和的西日本 60Hz 荧光灯底噪、黑胶空气感与雨夜白噪。
- **零门槛经济闭环：** 重复款结算卡自带 **`重複換金 / ダブり買取`** 一键换币，设置内也可随时开启 **`無限投幣 / フリープレイ`** 无限投币。
- **蛋纸图鉴与展示柜：** 还原折叠纸质 **`蛋紙圖鑑 / ミニブック`**（未解锁剪影、固定封入或纯随机 `%` 概率标注、`初入手 / 初ゲット` 与 `全種類制霸！ / コンプリート！` 印章），以及 12 格三背景可自定义**个人展示柜**（`昭和木架` / `壓克力階梯` / `電腦書桌`）。
- **双端视口与 Hi-DPI 清晰文字层：** PC 端呈现 `640×360` 逻辑横屏（`2×` 即 `1280×720` 原生缓冲，完整展示统一母图 `shop-bg.png`），手机端切换为 `360×640` 竖屏（居中 `9:16` 裁切、滑动轮播与拇指旋钮触觉微震动）；Canvas 下层绘纯像素画面，同步的 Hi-DPI `LabelLayer` 位于屏幕特效层之下，确保繁體中文与日本語招牌锐利易读。
- **极易扩展机台：** 每台机台对应 `src/content/machines/` 下的单个配置模块，内置自动化校验测试，且支持在 `public/assets/items/` 投放自定义像素 PNG 覆盖贴图，详见 [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md#中文)。

---

### 操作方式

| 操作 | PC 端（鼠标 / 键盘） | 移动端（触控） |
| --- | --- | --- |
| **店内导航** | 点击 `両替機`、`A4`、`B2`、`B3`、`B4`、`B5`、`B6`、`B7`、`B8`、`C4`、`C5`、`C6`（`調整中`）或回收箱 | 左右滑动、点击底部快捷编号，再点进入按钮 |
| **换币 / 时段 / 零花钱** | 底栏左 **`換幣 ¥1000`**、中 **6 档时段切换**、右 **`零用錢 +¥1000`** | 同样三段式底栏（位于进入机台按钮上方） |
| **投币解锁 / 退币** | 点击投币口、底部按钮，或按 `C` / `Space`；点 **`返却`** 退币或解除卡币退回 | 点击投币口 / 按钮，或点 **`返却`** |
| **旋转 360° 旋钮** | 鼠标顺时针画圈拖拽、滚轮，或长按 `Space` / `→` | 手指顺时针画圈拖拽或长按 `⟳` 按钮 |
| **轻拍解卡** | 点击机身或按 `Space` | 点击机身或提示按钮 |
| **取蛋与掰壳** | 点击挡板 / 蛋壳，或按 `Space` | 点击挡板 / 蛋壳或底部按钮 |
| **返回店内** | 点击 `回店內` 或按 `Esc`（自动退还未使用硬币） | 点击 `回店內` 按钮（自动退还未使用硬币） |

---

### 本地开发

```bash
npm ci
npm run dev        # 启动 Vite 开发服务器
npm run typecheck  # 运行 TypeScript 严格类型检查
npm test           # 运行 Node 单元测试（tests/*.test.ts）
npm run build      # 类型检查并构建静态产物至 dist/（base: './'）
npm run preview    # 预览 dist/ 生产构建
```

---

### GitHub Pages 部署

已配置 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)，通过 GitHub Actions 自动构建并部署至 GitHub Pages（`base: './'`，兼容 `https://<user>.github.io/<repo>/` 子路径）：

1. 将仓库推送至 GitHub 的 `main` 分支；
2. 进入仓库 **Settings → Pages → Source**，选择 **GitHub Actions**；
3. 工作流自动执行 `npm ci`、`npm run typecheck`、`npm test`、`npm run build` 并发布 `dist/`。

---

### 文档导航

- [docs/README.md](docs/README.md#中文) — 项目概览与文档索引
- [docs/DESIGN.md](docs/DESIGN.md#中文) — 架构、物理蛋仓、棘轮阻尼、音频、时段/画面模式与双端视口设计
- [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md#中文) — 新增机台、配置 `fixed`/`random` 封入模式与替换自定义 PNG 的实操指南
- [docs/ROADMAP.md](docs/ROADMAP.md#中文) — 后续机台与打磨路线图
- [NOTICE.md](NOTICE.md#中文) — 独立声明与零依赖素材说明

# GACHA NAMBA 82-99 / 难波电街扭蛋模拟器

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

**GACHA NAMBA 82-99** is a zero-dependency, pure-frontend pixel-art Japanese gachapon simulator set in 1982–1999 Osaka Namba / Nipponbashi Den Den Town. It combines classic 80s–90s arcade visual punch, a real 2D physical capsule drum, tactile 360° ratchet crank controls, real-time Web Audio mechanical foley & era BGM, and adaptive Desktop + Mobile layouts ready for GitHub Pages.

- **Play Online:** <https://terranmmg.github.io/GachaNamba/>
- **Genre:** Retro Arcade Gachapon Simulator (Pure Dopamine, Zero Microtransactions)
- **Initial Test Lineup:** `B4` Skeleton Tech Gadgets (`1996 / ¥200`), `B5` Namba Kissaten & Street Food (`1999 / ¥300`), and `B6` UmiusiGT Marine Squad (`1992 / ¥200`, pure-random 30-capsule drum with 8 allies + 2 secret villains, no pity/averaging) — 24 pixel-art toys across a 3×9 numbered wall (`A1`–`C9`, 27 slots including reserved)
- **In-Game Languages:** 繁體中文 / 日本語 (1-tap toggle)
- **Repository Docs:** English / 简体中文
- **Stack:** Vite 6 + TypeScript 5.7 + HTML5 Canvas 2D + Web Audio API (zero runtime dependencies, zero backend)
- **License:** MIT — see [LICENSE](LICENSE)

---

### Features

- **Real 2D Physical Capsule Drum:** Every dome physically stacks its exact remaining capsule inventory (`stockCount`), tumbles as the lower agitator paddle spins, drops the actual capsule nearest the chute mouth, and supports cascading waterfall refills.
- **Tactile Mechanical Ritual:** Feed `¥1000` bills at the **両替機** exchanger (with instant `+¥3000` pocket-money top-up when empty), insert `¥100` coins (including authentic rare coin-reject lever moments), turn the **360° damped ratchet crank**, clear rare micro-jams with a cabinet tap, push the dispense flap, crack the shell open, and enjoy tiered arcade jackpot VFX (`N` / `R` / `SR` / `SECRET`)!
- **3-Era × 3-Weather × 3-CRT Atmosphere:** Switch live between **`1985 昭和` / `1992 黄金` / `1998 世紀末`**, **`午後` / `夕陽` / `深夜雨`**, and **`RAW PIXEL` / `1988 TRINITRON` / `1995 ASTRO CITY`**.
- **Zero-Friction Dopamine Economy:** Instant **`重覆即換金 / ダブり買取`** cashback directly on duplicate reveal cards + a 1-tap **`FREE PLAY`** toggle.
- **Mini-Booklet & Display Shelf:** Folded paper-style **Mini-Booklet (`ミニブック`)** checklist with silhouettes, `NEW!!` & `COMPLETE!!` stamps, plus a 12-slot customizable retro **Display Shelf** (`昭和木架` / `透明壓克力` / `CRT 電腦桌`).
- **PC & Mobile Dual Layout:** Crisp `480×270` arcade landscape view on desktop and `270×480` swipeable portrait view on phones with thumb-friendly crank controls and mobile haptic ticks.
- **Easy Machine Expansion:** One data file per machine under `src/content/machines/` with automated schema validation and optional external PNG overrides in `public/assets/items/`. See [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md#english).

---

### Controls

| Action | Desktop (Mouse / Keyboard) | Mobile (Touch) |
| --- | --- | --- |
| **Navigate Street** | Click exchanger, `B4`, `B5`, `B6`, `B7` (`調整中`), or recycle box | Swipe horizontally or tap bottom pills |
| **Insert Coin** | Click coin slot, click button, or press `C` / `Space` | Tap coin slot or button |
| **Turn 360° Crank** | Drag handle clockwise, scroll wheel, or hold `Space` / `→` | Drag handle clockwise or hold `⟳` button |
| **Clear Micro-Jam** | Click cabinet or press `Space` | Tap cabinet or alert button |
| **Take & Pop Capsule** | Click flap / capsule or press `Space` | Tap flap / capsule or button |
| **Back to Street** | `←` button or `Esc` | `←` button |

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
- [docs/DESIGN.md](docs/DESIGN.md#english) — Architecture, physics, crank torque, audio, and dual-viewport design
- [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md#english) — How to add new machines, adjust drop stocks, or swap custom PNG sprites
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

**《GACHA NAMBA 82-99：难波电街扭蛋模拟器》** 是一款零运行时依赖、纯前端打造的像素风日式扭蛋机模拟器，舞台设定在 1982–1999 年大阪难波·日本桥电器街（でんでんタウン）。项目融合复古街机美术、真实 2D 物理蛋仓、360° 阻尼棘轮旋钮、纯 Web Audio 实时合成音效与三时代 BGM，并针对 PC 横屏与手机竖屏做了自适应设计，可直接托管至 GitHub Pages。

- **在线试玩：** <https://terranmmg.github.io/GachaNamba/>
- **游戏类型：** 复古街机扭蛋模拟器（零内购、纯多巴胺解压体验）
- **首发测试机台：** `B4 電脳スケルトン小物`（`1996 / ¥200`）、`B5 難波純喫茶＆屋台マスコット`（`1999 / ¥300`）与 `B6 UMIUSI GT マスコット`（`1992 / ¥200`，8 友方普通款 + 2 反派隐藏款，单仓 30 颗无保底无平均纯随机封入）——3×9 机台墙全部 27 个位置统一编号（`A1`–`C9`，含预留位）
- **游戏内语言：** 繁體中文 / 日本語（一键实时切换）
- **仓库文档语言：** English / 简体中文
- **技术栈：** Vite 6 + TypeScript 5.7 + HTML5 Canvas 2D + Web Audio API（零运行时依赖、零后端）
- **开源协议：** MIT — 详见 [LICENSE](LICENSE)

---

### 核心特色

- **真物理 2D 蛋仓：** 每台机台透明仓内实时模拟准确余量（`stockCount`），旋转旋钮时拨片搅动整堆蛋壳翻滚，物理释放最靠近漏斗口的蛋壳；抽空后支持瀑布式补货演出。
- **完整机械微仪式：** 在 `両替機` 插入 ¥1000 纸币换 10 枚硬币（纸币用完可一键 `+¥3000` 补充零花钱）→ 投币解锁（含极低概率退币拨杆细节）→ **360° 分段阻尼棘轮旋钮**（含罕见轻拍解卡小插曲）→ 推开挡板取蛋 → 掰壳爆出分级街机演出（`N` / `R` / `SR` / `SECRET`）！
- **三时代 × 三天气 × 三档 CRT：** 实时切换 **`1985 昭和` / `1992 黃金` / `1998 世紀末`**、**`午後` / `夕陽` / `深夜雨`** 以及 **`RAW PIXEL` / `1988 TRINITRON` / `1995 ASTRO CITY`**。
- **零门槛多巴胺闭环：** 重复款结算卡自带 **`重覆即換金 / ダブり買取`** 一键换硬币，顶栏/设置内也可随时开启 **`FREE PLAY`** 无限投币。
- **蛋纸图鉴与展示棚：** 还原折叠纸质 **`ミニブック` 图鉴**（未解锁剪影、`NEW!!` / `COMPLETE!!` 印章），以及 12 格三背景可自定义**个人展示棚**（`昭和木架` / `透明壓克力` / `CRT 電腦桌`）。
- **PC 与移动端双布局：** 桌面端呈现 `480×270` 全景街机横屏，手机端切换为 `270×480` 可滑动竖屏，配备大号拇指旋钮与触觉微震动反馈。
- **极易扩展机台：** 每台机台对应 `src/content/machines/` 下的单个配置模块，内置自动化校验测试，且支持在 `public/assets/items/` 投放自定义像素 PNG 覆盖贴图，详见 [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md#中文)。

---

### 操作方式

| 操作 | PC 端（鼠标 / 键盘） | 移动端（触控） |
| --- | --- | --- |
| **街角导航** | 点击両替機、`B4`、`B5`、`B6`、`B7`（`調整中`）或回收箱 | 左右滑动或点击底部快捷按钮 |
| **投币解锁** | 点击投币口、底部按钮，或按 `C` / `Space` | 点击投币口或底部按钮 |
| **旋转 360° 旋钮** | 鼠标顺时针画圈拖拽、滚轮，或长按 `Space` / `→` | 手指顺时针画圈拖拽或长按 `⟳` 按钮 |
| **轻拍解卡** | 点击机身或按 `Space` | 点击机身或提示按钮 |
| **取蛋与掰壳** | 点击挡板 / 蛋壳，或按 `Space` | 点击挡板 / 蛋壳或底部按钮 |
| **返回街角** | 点击 `←` 或按 `Esc` | 点击 `←` 按钮 |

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
- [docs/DESIGN.md](docs/DESIGN.md#中文) — 架构、物理蛋仓、棘轮阻尼、音频与双端视口设计
- [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md#中文) — 新增机台、调整掉率与替换自定义 PNG 的实操指南
- [docs/ROADMAP.md](docs/ROADMAP.md#中文) — 后续机台与打磨路线图
- [NOTICE.md](NOTICE.md#中文) — 独立声明与零依赖素材说明

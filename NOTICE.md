# Third-Party Notices & Asset Declarations / 第三方声明与素材说明

<p>
  <strong>English</strong> &nbsp;·&nbsp; <a href="#中文">简体中文</a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="README.md#english">README</a> &nbsp;·&nbsp;
  <a href="docs/README.md#english">Docs</a> &nbsp;·&nbsp;
  <a href="LICENSE">License</a>
</p>

## English

### Independence Disclaimer

**GACHA NAMBA** is an independent, original retro-arcade gachapon simulator. It is not affiliated with, endorsed by, or sponsored by any toy manufacturer, vending machine brand, electronics retailer, or commercial game franchise. All in-game series — `B4` Skeleton Tech Gadgets, `B5` Namba Kissaten & Street Food, and `B6` UmiusiGT Marine Squad (original indie series by the same author) — are original creations.

### Dependencies

| Component | Version | License | Scope | Notes |
| --- | --- | --- | --- | --- |
| Runtime dependencies | — | — | Runtime | **None.** Pure TypeScript compiled to vanilla JS using native HTML5 Canvas 2D and Web Audio API; zero external fonts, CDN scripts, or runtime network calls. |
| `vite` | `^6.0.7` | MIT | Build / Dev | Development server and static bundler (build-time only). |
| `typescript` | `^5.7.2` | Apache-2.0 | Build / Dev | Static type checking and compilation tooling. |

### Artwork & Audio Assets

- **Pixel-art background, cabinet sprites & display cards (`public/assets/art/*.png`):** 18 original AI-assisted, palette-quantized retro arcade pixel-art PNGs (~2.2 MB total): unified `1280×720` indoor electronics-store master background (`shop-bg.png`), close-up capsule machine chassis cutout (`capsule-station-chassis.png`), 6 three-tier street cabinet sprites (`capsule-station-{upper,mid,lower}.png` and `-sm.png`), indoor coin exchanger & recycle bins (`changer-unit.png`, `recycle-bin.png`, `recycle-bin-sm.png`), 3 active machine display posters (`poster-m05.png`, `poster-m06.png`, `poster-b6-umiusi.png`), and 4 original neighbor decorative display cards (`poster-decor-1..4.png`). Zero watermarks or third-party logos are embedded.
- **Procedural Pixel Sprites & Hi-DPI Label Layer (`src/content/sprites.ts`, `src/engine/pixelRenderer.ts`, `src/engine/labelLayer.ts`):** All 24 miniature `24×24` item sprites (plus the fallback capsule-toy sprite), capsule shaders, and bitmap UI accents are original code-drawn pixel art licensed under MIT. In-canvas `繁體中文` / `日本語` labels render dynamically via system fonts on a synchronized Hi-DPI overlay (`LabelLayer`) with zero bundled font files.
- **Audio (`src/engine/audioEngine.ts`, `src/engine/lofiTracks.ts`):** All 17 mechanical/UI foley effects, 3 original 16-bar Lo-fi BGM tracks (`電氣街の雨音 / でんでんタウンの雨`, `純喫茶クリームソーダ`, `深夜のシャッター街`), 60Hz fluorescent hum, vinyl air, and rain ambience are synthesized at runtime using the Web Audio API with zero external audio files.

---

<p>
  <a href="#english">English</a> &nbsp;·&nbsp; <strong>简体中文</strong>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="README.md#中文">首页说明</a> &nbsp;·&nbsp;
  <a href="docs/README.md#中文">文档索引</a> &nbsp;·&nbsp;
  <a href="LICENSE">许可协议</a>
</p>

## 中文

### 独立声明

**《GACHA NAMBA：难波扭蛋馆》** 是一个独立原创的复古街机扭蛋模拟器项目，与任何玩具厂商、扭蛋机品牌、电器街商铺或商业游戏 IP 均无隶属、授权或赞助关系。当前收录的 `B4`、`B5` 以及 `B6`（同作者原创独立系列 `UMIUSI GT`）均为原创题材。

### 依赖项

| 组件 | 版本 | 许可协议 | 用途 | 说明 |
| --- | --- | --- | --- | --- |
| 运行时依赖 | — | — | 运行时 | **无。** 纯 TypeScript 编译为原生 JS，基于浏览器原生 HTML5 Canvas 2D 与 Web Audio API；零外部字体、零 CDN、零运行时网络请求。 |
| `vite` | `^6.0.7` | MIT | 构建 / 开发 | 本地开发服务器与静态资源打包工具。 |
| `typescript` | `^5.7.2` | Apache-2.0 | 构建 / 开发 | 静态类型检查与编译工具。 |

### 美术与音频资产

- **像素背景、机台精灵与广告台纸（`public/assets/art/*.png`）：** 共 18 张原创 AI 辅助生成并经调色板量化处理的复古街机像素 PNG（总计约 2.2 MB），含统一 `1280×720` 室内电器店母图背景（`shop-bg.png`）、特写扭蛋机镂空精灵（`capsule-station-chassis.png`）、6 张三层货架街景机台精灵（`capsule-station-{upper,mid,lower}.png` 及 `-sm.png`）、室内両替機与空壳回收箱（`changer-unit.png`、`recycle-bin.png`、`recycle-bin-sm.png`）、3 张上线机台广告台纸（`poster-m05.png`、`poster-m06.png`、`poster-b6-umiusi.png`）及 4 张原创邻机装饰台纸（`poster-decor-1..4.png`），均不含水印或第三方标识。
- **程序化像素美术与 Hi-DPI 文字层（`src/content/sprites.ts`、`src/engine/pixelRenderer.ts`、`src/engine/labelLayer.ts`）：** 全部 24 款 `24×24` 微缩模型精灵（及占位蛋壳精灵）、蛋壳着色与位图 UI 细节均为原创代码绘制，遵循 MIT 许可。画布内的繁體中文与日本語招牌通过同步 Hi-DPI 叠加层调用系统字体实时渲染，不打包任何外部字体文件。
- **实时音频合成（`src/engine/audioEngine.ts`、`src/engine/lofiTracks.ts`）：** 全部 17 种机械与交互拟音、3 首原创 16 小节 Lo-fi 背景音乐（`電氣街の雨音 / でんでんタウンの雨`、`純喫茶クリームソーダ`、`深夜のシャッター街`）、60Hz 荧光灯底噪、黑胶空气感与雨声底噪均由 Web Audio API 运行时实时合成，不含任何外部音频文件。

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

**GACHA NAMBA** is an independent, original retro-arcade gachapon simulator. It is not affiliated with, endorsed by, or sponsored by any toy manufacturer, vending machine brand, electronics retailer, or commercial game franchise. All in-game series — `A4` World Modern Fighter Jets Egg-Plane, `B2` Heron Poses Guide, `B3` World Seals Aquarium, `B4` Round Owls Guide, `B5` Autumn Plump Famous Horses Guide, `B6` UmiusiGT Marine Squad (original indie series by the same author), `B7` Blocky Tropical Fish (parodying voxel-game tropical fish color permutations), `B8` Blocky Copper Blocks (parodying voxel-game copper oxidation and waxing permutations), `C4` Skeleton Tech Gadgets, and `C5` Namba Kissaten & Street Food — are original creations.

### Dependencies

| Component | Version | License | Scope | Notes |
| --- | --- | --- | --- | --- |
| Runtime dependencies | — | — | Runtime | **None.** Pure TypeScript compiled to vanilla JS using native HTML5 Canvas 2D and Web Audio API; zero external fonts, CDN scripts, or runtime network calls. |
| `vite` | `^6.0.7` | MIT | Build / Dev | Development server and static bundler (build-time only). |
| `typescript` | `^5.7.2` | Apache-2.0 | Build / Dev | Static type checking and compilation tooling. |

### Artwork & Audio Assets

- **Pixel-art background, cabinet sprites & display cards (`public/assets/art/*.png`):** 25 original AI-assisted, 3D-rendered, and procedurally generated palette-quantized retro arcade pixel-art PNGs: unified `1280×720` indoor electronics-store master background (`shop-bg.png`), close-up capsule machine chassis cutout (`capsule-station-chassis.png`), 6 three-tier street cabinet sprites (`capsule-station-{upper,mid,lower}.png` and `-sm.png`), indoor coin exchanger & recycle bins (`changer-unit.png`, `recycle-bin.png`, `recycle-bin-sm.png`), 10 active machine display posters (`poster-a4-fighters.png`, `poster-b2-herons.png`, `poster-b3-seals.png`, `poster-b4-owls.png`, `poster-b5-horses.png`, `poster-m05.png`, `poster-m06.png`, `poster-b6-umiusi.png`, `poster-b7-fish.png`, `poster-b8-copper.png`), and 4 original neighbor decorative display cards (`poster-decor-1..4.png`). Zero watermarks or third-party logos are embedded.
- **External Item Pixel Sprites (`public/assets/items/a4-*.png`, `public/assets/items/b2-*.png`, `public/assets/items/b3-*.png`, `public/assets/items/b4-*.png`, `public/assets/items/b5-*.png`):** 8 crisp native `128×128` transparent pixel-art egg-plane fighter jet sprites for `A4` World Modern Fighter Jets (`F-15EX`, `A-10C`, `F-35B`, `F-22A`, `Su-34`, `Su-35`, `Su-57`, plus secret `J-20`), originally 3D-modeled & cel-toon rendered in local headless Blender and quantized with binary alpha and a crisp 1px ink outline; 8 crisp native `128×128` transparent pixel-art Ardeidae pose sprites for `B2` Heron Poses Guide (7 herons/egrets + 1 secret Black Heron), AI-assisted & locally chroma-keyed/quantized to binary alpha within 48 colors; 8 crisp native `128×128` transparent pixel-art sprites for `B3` World Seals Aquarium (7 true seals + 1 secret orca), derived from Wikimedia Commons public-domain/CC real-animal reference photographs and quantized via 1:1 grid extraction with zero semi-transparent fringe; 8 crisp native `128×128` transparent pixel-art owl puffball sprites for `B4` Round Owls Guide (7 owls + 1 secret Blakiston's Fish Owl), AI-assisted & locally chroma-keyed/quantized to binary alpha within 48 colors with crisp 1px charcoal outlines; plus 10 crisp native `128×128` transparent pixel-art plump Q-version horse sprites for `B5` Autumn Plump Famous Horses Guide (9 Japan-introduced famous breeds including strawberry-muzzle white Thoroughbred + 1 secret Akhal-Teke), AI-assisted & locally chroma-keyed/quantized to binary alpha within 48 colors with crisp 1px charcoal outlines.
- **Procedural Pixel Sprites & Hi-DPI Label Layer (`src/content/sprites.ts`, `src/content/tropicalFishSprites.ts`, `src/content/copperBlockSprites.ts`, `src/engine/pixelRenderer.ts`, `src/engine/labelLayer.ts`):** All 24 procedural miniature `24×24` item sprites (plus the fallback capsule-toy sprite), the 3,072 procedural `24×24` `B7` tropical fish variants (12 shape/pattern templates × 16 dye colors), the 150 procedural `24×24` `B8` copper block/item variants (isometric voxel projections + 4 oxidation stages + subtle honeycomb wax glints + parody overlays), external PNG silhouette rendering, capsule shaders, and bitmap UI accents are original code-drawn pixel art licensed under MIT. In-canvas `繁體中文` / `日本語` labels render dynamically via system fonts on a synchronized Hi-DPI overlay (`LabelLayer`) with zero bundled font files.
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

**《GACHA NAMBA：难波扭蛋馆》** 是一个独立原创的复古街机扭蛋模拟器项目，与任何玩具厂商、扭蛋机品牌、电器街商铺或商业游戏 IP 均无隶属、授权或赞助关系。当前收录的 `A4`、`B2`、`B3`、`B4`、`B5`、`B6`（同作者原创独立系列 `UMIUSI GT`）、`B7`（方塊熱帶魚，恶搞沙盒方块游戏热带鱼换色组合）、`B8`（方塊銅製品大全，恶搞沙盒方块游戏铜方块氧化与涂蜡组合）、`C4` 以及 `C5` 均为原创题材。

### 依赖项

| 组件 | 版本 | 许可协议 | 用途 | 说明 |
| --- | --- | --- | --- | --- |
| 运行时依赖 | — | — | 运行时 | **无。** 纯 TypeScript 编译为原生 JS，基于浏览器原生 HTML5 Canvas 2D 与 Web Audio API；零外部字体、零 CDN、零运行时网络请求。 |
| `vite` | `^6.0.7` | MIT | 构建 / 开发 | 本地开发服务器与静态资源打包工具。 |
| `typescript` | `^5.7.2` | Apache-2.0 | 构建 / 开发 | 静态类型检查与编译工具。 |

### 美术与音频资产

- **像素背景、机台精灵与广告台纸（`public/assets/art/*.png`）：** 共 25 张原创复古街机像素 PNG，含统一 `1280×720` 室内电器店母图背景（`shop-bg.png`）、特写扭蛋机镂空精灵（`capsule-station-chassis.png`）、6 张三层货架街景机台精灵（`capsule-station-{upper,mid,lower}.png` 及 `-sm.png`）、室内両替機与空壳回收箱（`changer-unit.png`、`recycle-bin.png`、`recycle-bin-sm.png`）、10 张上线机台广告台纸（`poster-a4-fighters.png`、`poster-b2-herons.png`、`poster-b3-seals.png`、`poster-b4-owls.png`、`poster-b5-horses.png`、`poster-m05.png`、`poster-m06.png`、`poster-b6-umiusi.png`、`poster-b7-fish.png`、`poster-b8-copper.png`）及 4 张原创邻机装饰台纸（`poster-decor-1..4.png`），均不含水印或第三方标识。
- **外部扭蛋像素精灵（`public/assets/items/a4-*.png`、`public/assets/items/b2-*.png`、`public/assets/items/b3-*.png`、`public/assets/items/b4-*.png`、`public/assets/items/b5-*.png`）：** `A4 世界現代戰機 蛋機圖鑑` 8 张原生 `128×128` 透明背景 Q 版蛋机像素画（`F-15EX`、`A-10C`、`F-35B`、`F-22A`、`Su-34`、`Su-35`、`Su-57` 与隐藏款 `歼-20`），采用本地无头 Blender 原创 3D 建模与赛璐璐着色渲染后量化提取，具硬二值透明通道与 1px 描边；`B2 水邊鷺鳥百態圖鑑` 8 张原生 `128×128` 透明背景鹭科姿态像素画（7 种鹭科鸟类 + 1 种隐藏款黑鹭），经 AI 辅助生成与本地色键去背、48 色以内保留焦点色量化，具硬二值透明通道；`B3 世界海豹水族館` 8 张原生 `128×128` 透明背景像素画（7 种真实海豹 + 1 种隐藏款虎鲸），基于 Wikimedia Commons 实拍参考图经 1:1 像素网格无损提取制作，零半透明杂边；`B4 圓滾滾貓頭鷹百態` 8 张原生 `128×128` 透明背景圆润猫头鹰团子像素画（7 种猫头鹰 + 1 种隐藏款毛脚鱼鸮・岛枭），经 AI 辅助生成与本地色键去背、48 色以内保留焦点色量化，具硬二值透明通道与 1px 深墨描边；`B5 秋高馬肥・世界名馬圖鑑` 10 张原生 `128×128` 透明背景圆润 Q 版名马像素画（9 款日本引进知名马种含白毛草莓大福鼻纯血马 + 1 款隐藏款汗血宝马），经 AI 辅助生成与本地色键去背、48 色以内量化，具硬二值透明通道与 1px 深炭描边。
- **程序化像素美术与 Hi-DPI 文字层（`src/content/sprites.ts`、`src/content/tropicalFishSprites.ts`、`src/content/copperBlockSprites.ts`、`src/engine/pixelRenderer.ts`、`src/engine/labelLayer.ts`）：** 24 款 `24×24` 代码精绘微缩模型精灵（及占位蛋壳精灵）、`B7` 全部 3,072 款程序化 `24×24` 热带鱼变体（12 套花纹模板 × 16 种染料色）、`B8` 全部 150 款程序化 `24×24` 铜制品变体（等轴测体素投影 + 4 阶氧化 + 细微蜂蜡反光 + 整活特效叠层）、外部 PNG 剪影生成、蛋壳着色与位图 UI 细节均为原创代码绘制，遵循 MIT 许可。画布内的繁體中文与日本語招牌通过同步 Hi-DPI 叠加层调用系统字体实时渲染，不打包任何外部字体文件。
- **实时音频合成（`src/engine/audioEngine.ts`、`src/engine/lofiTracks.ts`）：** 全部 17 种机械与交互拟音、3 首原创 16 小节 Lo-fi 背景音乐（`電氣街の雨音 / でんでんタウンの雨`、`純喫茶クリームソーダ`、`深夜のシャッター街`）、60Hz 荧光灯底噪、黑胶空气感与雨声底噪均由 Web Audio API 运行时实时合成，不含任何外部音频文件。

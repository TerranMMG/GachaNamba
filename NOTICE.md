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

**GACHA NAMBA 82-99** is an independent, original retro-arcade gachapon simulator. It is not affiliated with, endorsed by, or sponsored by any toy manufacturer, vending machine brand, electronics retailer, or game franchise. All in-game series (`#05` Skeleton Tech Gadgets and `#06` Namba Kissaten & Street Food) are original nostalgic tributes created from scratch.

### Dependencies

| Component | Version | License | Scope | Notes |
| --- | --- | --- | --- | --- |
| Runtime dependencies | — | — | Runtime | **None.** Pure TypeScript compiled to vanilla JS using native HTML5 Canvas 2D and Web Audio API; zero external fonts, CDN scripts, or runtime network calls. |
| `vite` | `^6.0.7` | MIT | Build / Dev | Development server and static bundler (build-time only). |
| `typescript` | `^5.7.2` | Apache-2.0 | Build / Dev | Static type checking and compilation tooling. |

### Artwork & Audio Assets

- **Pixel-art backgrounds, cabinet sprites & display cards (`public/assets/art/*.png`):** 11 original AI-assisted, palette-quantized retro arcade pixel-art PNGs (~706 KB total): indoor electronics-store backgrounds (`shop-bg-desktop.png`, `shop-bg-mobile.png`), capsule machine chassis cutout (`capsule-station-chassis.png`), indoor coin exchanger & recycle station (`changer-unit.png`, `recycle-bin.png`), `#05`/`#06` display posters (`poster-m05.png`, `poster-m06.png`), and 4 original neighbor decorative display cards (`poster-decor-1..4.png`). Zero text, watermarks, or third-party logos are embedded.
- **Procedural Pixel Sprites (`src/content/sprites.ts`, `src/engine/pixelRenderer.ts`):** All 14 miniature item sprites (`24×24`), capsule shaders, UI accents, and bitmap fonts are original code-drawn pixel art licensed under MIT.
- **Audio (`src/engine/audioEngine.ts`):** All mechanical foley effects, 3-era background music loops, 60Hz fluorescent hum, and rain ambience are synthesized at runtime using the Web Audio API with zero external audio files.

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

**《GACHA NAMBA 82-99》** 是一个独立原创的复古街机扭蛋模拟器项目，与任何玩具厂商、扭蛋机品牌、电器街商铺或第三方 IP 均无隶属、授权或赞助关系。当前收录的 `#05` 与 `#06` 均为完全原创的怀旧致敬题材。

### 依赖项

| 组件 | 版本 | 许可协议 | 用途 | 说明 |
| --- | --- | --- | --- | --- |
| 运行时依赖 | — | — | 运行时 | **无。** 纯 TypeScript 编译为原生 JS，基于浏览器原生 HTML5 Canvas 2D 与 Web Audio API；零外部字体、零 CDN、零运行时网络请求。 |
| `vite` | `^6.0.7` | MIT | 构建 / 开发 | 本地开发服务器与静态资源打包工具。 |
| `typescript` | `^5.7.2` | Apache-2.0 | 构建 / 开发 | 静态类型检查与编译工具。 |

### 美术与音频资产

- **像素背景、机台精灵与广告台纸（`public/assets/art/*.png`）：** 共 11 张原创 AI 辅助生成并经调色板量化处理的复古街机像素 PNG（总计约 706 KB），含室内电器店背景（`shop-bg-desktop.png`、`shop-bg-mobile.png`）、扭蛋机正视图镂空精灵（`capsule-station-chassis.png`）、室内両替機与空壳回收箱（`changer-unit.png`、`recycle-bin.png`）、`#05`/`#06` 广告台纸（`poster-m05.png`、`poster-m06.png`）及 4 张原创邻机装饰台纸（`poster-decor-1..4.png`），均不含文字、水印或第三方标识。
- **程序化像素美术（`src/content/sprites.ts`、`src/engine/pixelRenderer.ts`）：** 全部 14 款 `24×24` 微缩模型精灵、蛋壳着色与位图字体均为原创代码绘制，遵循 MIT 许可。
- **实时音频合成（`src/engine/audioEngine.ts`）：** 全部机械拟音、三时代背景音乐循环、60Hz 荧光灯电流声与雨声底噪均由 Web Audio API 运行时实时合成，不含任何外部音频文件。

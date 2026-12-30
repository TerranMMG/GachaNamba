import type { MachineDefinition } from './schema.ts';

export const b2HeronPoses: MachineDefinition = {
  id: 'b2-heron-poses',
  code: 'B2',
  wallSlot: { row: 1, col: 1 },
  year: 1995,
  priceYen: 300,
  chassis: 'station_99',
  stockMode: 'random',
  drumCapacity: 30,
  theme: {
    body: '#e8f3ea',
    bodyShade: '#8ab39e',
    bodyHi: '#ffffff',
    accent: '#2d8a6e',
    dpBgTop: '#14353d',
    dpBgBottom: '#2a6864',
    dpBorder: '#b8f2c8',
  },
  title: {
    zhTW: '水邊鷺鳥百態圖鑑',
    ja: '水辺のサギ百態図鑑',
  },
  subtitle: {
    zhTW: '全8種・無保底純隨機封入（含隱藏款1種）',
    ja: '全8種・天井なし完全ランダム（シークレット1種）',
  },
  makerStamp: {
    zhTW: '淀川野鳥模型社',
    ja: '淀川野鳥ホビー',
  },
  posterUrl: './assets/art/poster-b2-herons.png',
  items: [
    {
      id: 'b2_little_egret',
      no: '01',
      rarity: 'N',
      name: {
        zhTW: '小白鷺（單腳翹黃襪）',
        ja: 'コサギ（片足立ち）',
      },
      flavor: {
        zhTW: '雪白羽衣搭配黑長腿與亮黃腳丫的優雅代表，單腳站穩還不忘歪頭秀出招牌「黃襪子」。',
        ja: '純白の羽と黒い脚に真っ黄色の足袋がトレードマーク。片足立ちで首をかしげる優雅ポーズ。',
      },
      stockCount: 0,
      dropWeight: 17,
      sellPriceYen: 100,
      shell: {
        topColor: '#ffffff',
        bottomColor: '#f5d033',
        translucent: false,
      },
      visual: {
        spriteId: 'b2_little_egret',
        spriteUrl: './assets/items/b2-01-little-egret.png',
        accentColor: '#f5d033',
      },
    },
    {
      id: 'b2_grey_heron',
      no: '02',
      rarity: 'N',
      name: {
        zhTW: '蒼鷺（縮脖老等）',
        ja: 'アオサギ（首すくめ待機）',
      },
      flavor: {
        zhTW: '河岸邊最常見的「老等」雕塑，把長脖子縮進灰色大衣裡半瞇著眼，站到以為是擺設。',
        ja: '川辺でおなじみの待ちぼうけ名人。灰色のコートに首をすくめて微動だにせず水面を睨む。',
      },
      stockCount: 0,
      dropWeight: 17,
      sellPriceYen: 100,
      shell: {
        topColor: '#d8e4ec',
        bottomColor: '#5a7082',
        translucent: false,
      },
      visual: {
        spriteId: 'b2_grey_heron',
        spriteUrl: './assets/items/b2-02-grey-heron.png',
        accentColor: '#7a95ab',
      },
    },
    {
      id: 'b2_night_heron',
      no: '03',
      rarity: 'N',
      name: {
        zhTW: '夜鷺（縮脖企鵝態）',
        ja: 'ゴイサギ（ペンギンもふっ）',
      },
      flavor: {
        zhTW: '脖子完全離線的圓滾滾「本地企鵝」，緋紅大眼發著呆直視前方，腦後還飄著兩根白呆毛。',
        ja: '首が完全に消えたもちもちの「地元ペンギン」。真っ赤な瞳と2本の白い飾り羽がチャームポイント。',
      },
      stockCount: 0,
      dropWeight: 17,
      sellPriceYen: 100,
      shell: {
        topColor: '#eef4fa',
        bottomColor: '#223052',
        translucent: false,
      },
      visual: {
        spriteId: 'b2_night_heron',
        spriteUrl: './assets/items/b2-03-night-heron.png',
        accentColor: '#d63a49',
      },
    },
    {
      id: 'b2_great_egret',
      no: '04',
      rarity: 'R',
      name: {
        zhTW: '大白鷺（展翅踩水舞）',
        ja: 'ダイサギ（羽ばたき舞）',
      },
      flavor: {
        zhTW: '金黃長喙與全黑長腿的纖細仙子，展翅踩水瞬間宛如水上芭蕾，腳邊還濺起清透小水花。',
        ja: '黄色い嘴と真っ黒な脚のスリムな舞姫。大きな翼を広げて水しぶきを上げる華麗なダンス姿。',
      },
      stockCount: 0,
      dropWeight: 13,
      sellPriceYen: 200,
      shell: {
        topColor: '#ffffff',
        bottomColor: '#6cd4d8',
        translucent: true,
      },
      visual: {
        spriteId: 'b2_great_egret',
        spriteUrl: './assets/items/b2-04-great-egret.png',
        accentColor: '#6cd4d8',
      },
    },
    {
      id: 'b2_pond_heron',
      no: '05',
      rarity: 'R',
      name: {
        zhTW: '池鷺（低伏趴緣瞄魚）',
        ja: 'アカガシラサギ（フチ狙い）',
      },
      flavor: {
        zhTW: '換上栗紅繁殖羽與深藍披風的潛行高手，壓低身子扣緊邊緣緊盯水面，蓄勢待發只等小魚游過。',
        ja: '栗色の夏羽と藍色のマント姿のハンター。身を低く伏せてフチにつかまり、獲物をじっと狙う。',
      },
      stockCount: 0,
      dropWeight: 13,
      sellPriceYen: 200,
      shell: {
        topColor: '#e8c4b0',
        bottomColor: '#6e2934',
        translucent: false,
      },
      visual: {
        spriteId: 'b2_pond_heron',
        spriteUrl: './assets/items/b2-05-pond-heron.png',
        accentColor: '#a63f4c',
      },
    },
    {
      id: 'b2_cattle_egret',
      no: '06',
      rarity: 'SR',
      name: {
        zhTW: '牛背鷺（蓬鬆團子打盹）',
        ja: 'アマサギ（もふもふおねんね）',
      },
      flavor: {
        zhTW: '頭頂與胸前蓬滿暖杏橙夏羽的圓胖麻薯團子，把雙腳藏進肚子裡閉眼微笑打起安穩午覺。',
        ja: 'オレンジ色の夏羽がふっくら丸いおもち団子。あんよをしまってニコッと目を閉じすやすや昼寝。',
      },
      stockCount: 0,
      dropWeight: 9,
      sellPriceYen: 300,
      shell: {
        topColor: '#fff1d6',
        bottomColor: '#e88c38',
        translucent: false,
      },
      visual: {
        spriteId: 'b2_cattle_egret',
        spriteUrl: './assets/items/b2-06-cattle-egret.png',
        accentColor: '#f0a04b',
      },
    },
    {
      id: 'b2_striated_heron',
      no: '07',
      rarity: 'SR',
      name: {
        zhTW: '綠鷺（彈簧暴伸超長脖）',
        ja: 'ササゴイ（ビヨーン首のび）',
      },
      flavor: {
        zhTW: '明明身子小巧可愛，發現動靜時細長斑紋脖子卻會像彈簧一樣瞬間暴伸，驚恐眼神超有戲！',
        ja: '小柄な体とは裏腹に、警戒すると縦じまの首がビヨーンと驚きの長さに伸びるギャップ枠！',
      },
      stockCount: 0,
      dropWeight: 9,
      sellPriceYen: 300,
      shell: {
        topColor: '#bfe3d0',
        bottomColor: '#1f594c',
        translucent: true,
      },
      visual: {
        spriteId: 'b2_striated_heron',
        spriteUrl: './assets/items/b2-07-striated-heron.png',
        accentColor: '#3aa384',
      },
    },
    {
      id: 'b2_black_heron',
      no: 'SP',
      rarity: 'SECRET',
      name: {
        zhTW: '黑鷺（黑傘捕魚絕技）',
        ja: 'クロコサギ（傘広げ漁）',
      },
      flavor: {
        zhTW: '幻之隱藏款捕魚大師！把雙翅高拱圍成遮光黑傘，傘下閃著炯炯金眼與黃腳丫。無保底純隨機封入。',
        ja: '幻のシークレット漁師！翼を傘のように広げて影を作り、輝く金色の瞳で獲物を待つ。天井なし完全ランダム封入。',
      },
      stockCount: 0,
      dropWeight: 5,
      sellPriceYen: 700,
      shell: {
        topColor: '#ffe670',
        bottomColor: '#1d2336',
        translucent: true,
        glitter: true,
      },
      visual: {
        spriteId: 'b2_black_heron',
        spriteUrl: './assets/items/b2-08-black-heron.png',
        accentColor: '#ffe670',
      },
    },
  ],
};

import type { MachineDefinition } from './schema.ts';

export const a4EggFighters: MachineDefinition = {
  id: 'a4-egg-fighters',
  code: 'A4',
  wallSlot: { row: 0, col: 3 },
  priceYen: 200,
  chassis: 'station_99',
  stockMode: 'fixed',
  theme: {
    body: '#e4ebf2',
    bodyShade: '#8fa4bc',
    bodyHi: '#ffffff',
    accent: '#2c6eb5',
    dpBgTop: '#0d2240',
    dpBgBottom: '#1f5388',
    dpBorder: '#ffd166',
  },
  title: {
    zhTW: '世界現代戰機 蛋機圖鑑',
    ja: '世界の現用戦闘機 たまごモデル',
  },
  subtitle: {
    zhTW: '全8種・固定配比保底（含隱藏款1種）',
    ja: '全8種・固定アソート（シークレット1種）',
  },
  makerStamp: {
    zhTW: '浪速航空模型',
    ja: '浪速エアロ工房',
  },
  posterUrl: './assets/art/poster-a4-fighters.png',
  items: [
    {
      id: 'a4_f15ex',
      no: '01',
      rarity: 'N',
      name: {
        zhTW: 'F-15EX 鷹式 II',
        ja: 'F-15EX イーグルII',
      },
      flavor: {
        zhTW: '雙座大氣泡座艙與斜切方形進氣道濃縮進圓滾蛋身，搭配雙灰迷彩與紅橙垂尾頂條。',
        ja: '複座キャノピーと角型インテークを丸っこい胴体に凝縮。二色グレー迷彩と赤橙の尾翼帯が映える。',
      },
      stockCount: 5,
      sellPriceYen: 100,
      shell: {
        topColor: '#dce4ec',
        bottomColor: '#596a7d',
        translucent: false,
      },
      visual: {
        spriteId: 'a4_f15ex',
        spriteUrl: './assets/items/a4-01-f15ex.png',
        accentColor: '#6f7c8f',
      },
    },
    {
      id: 'a4_a10c',
      no: '02',
      rarity: 'N',
      name: {
        zhTW: 'A-10C 雷霆 II',
        ja: 'A-10C サンダーボルトII',
      },
      flavor: {
        zhTW: '平直厚機翼、高置雙發渦扇短艙與 H 形雙垂尾忠實重現，機鼻下方還伸出迷你多管機砲與鯊魚嘴彩繪。',
        ja: '直線翼に高置ツインエンジンと H 型尾翼を再現。機首下の回転式機関砲とシャークマウスも健在。',
      },
      stockCount: 5,
      sellPriceYen: 100,
      shell: {
        topColor: '#cfd6cc',
        bottomColor: '#545e56',
        translucent: false,
      },
      visual: {
        spriteId: 'a4_a10c',
        spriteUrl: './assets/items/a4-02-a10c.png',
        accentColor: '#6e7a72',
      },
    },
    {
      id: 'a4_f35b',
      no: '03',
      rarity: 'R',
      name: {
        zhTW: 'F-35B 閃電 II',
        ja: 'F-35B ライトニングII',
      },
      flavor: {
        zhTW: '天生胖萌的深炭灰匿蹤蛋身配上淺灰鋸齒膠帶線條，座艙後方的升力風扇背艙蓋更是半掀開啟狀態。',
        ja: 'むっちり体型の炭グレー塗装に明るい鋸歯ライン。操縦席うしろのリフトファン開閉ハッチが自慢。',
      },
      stockCount: 4,
      sellPriceYen: 100,
      shell: {
        topColor: '#b7c0cc',
        bottomColor: '#383e4a',
        translucent: true,
      },
      visual: {
        spriteId: 'a4_f35b',
        spriteUrl: './assets/items/a4-03-f35b.png',
        accentColor: '#7c8696',
      },
    },
    {
      id: 'a4_f22a',
      no: '04',
      rarity: 'SR',
      name: {
        zhTW: 'F-22A 猛禽',
        ja: 'F-22A ラプター',
      },
      flavor: {
        zhTW: '菱形梯形大翼、外傾雙垂尾與琥珀金無框座艙蓋，搭配銀灰幾何雙色金屬匿蹤塗裝與二元扁平雙噴口。',
        ja: '菱形翼と外傾双尾翼、琥珀ゴールドのキャノピーが際立つ。銀灰の幾何学迷彩と角型ノズル仕様。',
      },
      stockCount: 3,
      sellPriceYen: 200,
      shell: {
        topColor: '#d5dde8',
        bottomColor: '#4e5d73',
        translucent: true,
      },
      visual: {
        spriteId: 'a4_f22a',
        spriteUrl: './assets/items/a4-04-f22a.png',
        accentColor: '#c88e2e',
      },
    },
    {
      id: 'a4_su34',
      no: '05',
      rarity: 'N',
      name: {
        zhTW: 'Su-34 鴨嘴獸',
        ja: 'Su-34 フルバック',
      },
      flavor: {
        zhTW: '扁寬白色鴨嘴機鼻與並列雙座寬艙蓋一眼就認得出，經典海綠／藍綠三色迷彩配前鴨翼與長圓錐尾刺。',
        ja: '平たく広い白いカモノハシ機首と並列複座が特徴。伝統の青緑三色迷彩にカナードと長い尾刺を再現。',
      },
      stockCount: 5,
      sellPriceYen: 100,
      shell: {
        topColor: '#96d8c4',
        bottomColor: '#2d6a5c',
        translucent: false,
      },
      visual: {
        spriteId: 'a4_su34',
        spriteUrl: './assets/items/a4-05-su34.png',
        accentColor: '#46927a',
      },
    },
    {
      id: 'a4_su35',
      no: '06',
      rarity: 'R',
      name: {
        zhTW: 'Su-35 側衛-E',
        ja: 'Su-35 フランカーE',
      },
      flavor: {
        zhTW: '無鴨翼鵝頸機首配高聳水滴座艙，採現役俄空天軍藍灰迷彩與天藍機腹，尾端重現金屬裸鈦雙發噴口。',
        ja: 'カナード無しの機首と高い水滴キャノピー。現役空天軍の青灰迷彩に水色下面、無塗装金属ノズルを再現。',
      },
      stockCount: 4,
      sellPriceYen: 100,
      shell: {
        topColor: '#b4c2d1',
        bottomColor: '#47688a',
        translucent: true,
      },
      visual: {
        spriteId: 'a4_su35',
        spriteUrl: './assets/items/a4-06-su35.png',
        accentColor: '#5c82a8',
      },
    },
    {
      id: 'a4_su57',
      no: '07',
      rarity: 'SR',
      name: {
        zhTW: 'Su-57 重罪犯',
        ja: 'Su-57 フェロン',
      },
      flavor: {
        zhTW: '寬扁融合翼身飛餅蛋形與大幅外傾的小巧雙垂尾，標誌性藍灰數位像素迷彩與純白機翼外緣反差十足。',
        ja: '平たく幅広い翼胴一体シルエットと小ぶりな外傾双尾翼。青いデジタル迷彩と白い翼縁が目を引く。',
      },
      stockCount: 3,
      sellPriceYen: 200,
      shell: {
        topColor: '#eef5fc',
        bottomColor: '#2c4a6e',
        translucent: false,
      },
      visual: {
        spriteId: 'a4_su57',
        spriteUrl: './assets/items/a4-07-su57.png',
        accentColor: '#4a6f94',
      },
    },
    {
      id: 'a4_j20',
      no: 'SP',
      rarity: 'SECRET',
      name: {
        zhTW: '殲-20 威龍',
        ja: 'J-20 マイティ・ドラゴン',
      },
      flavor: {
        zhTW: '幻之隱藏款王牌！大上反鴨翼、切角三角翼與低可視灰銀割裂迷彩配上茶金座艙蓋，每倉30顆固定配比保底必入1顆。',
        ja: '幻のシークレット枠！大きな上反カナードとデルタ翼、灰銀の割裂迷彩に茶金キャノピー。1箱30個に必ず1個封入。',
      },
      stockCount: 1,
      sellPriceYen: 500,
      shell: {
        topColor: '#d8e0eb',
        bottomColor: '#1c2333',
        translucent: true,
        glitter: true,
      },
      visual: {
        spriteId: 'a4_j20',
        spriteUrl: './assets/items/a4-08-j20.png',
        accentColor: '#c89b3c',
      },
    },
  ],
};

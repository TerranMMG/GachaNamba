import type { MachineDefinition } from './schema.ts';

export const umiusiGtMachine: MachineDefinition = {
  id: 'umiusi-gt',
  code: 'B6',
  wallSlot: { row: 1, col: 5 },
  year: 1992,
  priceYen: 200,
  chassis: 'station_99',
  stockMode: 'random',
  drumCapacity: 30,
  theme: {
    body: '#e4eef8',
    bodyShade: '#94b2d8',
    bodyHi: '#ffffff',
    accent: '#3388ff',
    dpBgTop: '#120e24',
    dpBgBottom: '#1e173a',
    dpBorder: '#63f2ff',
  },
  title: {
    zhTW: 'UMIUSI GT 海洋小隊',
    ja: 'UMIUSI GT マスコット',
  },
  subtitle: {
    zhTW: '全10種・無保底純隨機封入（含隱藏2種）',
    ja: '全10種・天井なし完全ランダム（シークレット2種）',
  },
  makerStamp: {
    zhTW: '比鄰星街機玩具',
    ja: 'プロキシマ筐体ホビー',
  },
  posterUrl: './assets/art/poster-b6-umiusi.png',
  items: [
    {
      id: 'umiusi_captain',
      no: '01',
      rarity: 'N',
      name: {
        zhTW: '偉大海蛞蝓',
        ja: 'グレートウミウシ',
      },
      flavor: {
        zhTW: '踩著冰鎮可樂冰駛向4.24光年外比鄰星的藍色船長。頭頂雙嗅角與琥珀護目鏡細節忠實重現。',
        ja: 'キン冷えのコーラ氷で4.24光年先のプロキシマへ挑む青い船長。琥珀ゴーグルと触角まで細かく再現。',
      },
      stockCount: 0,
      dropWeight: 12,
      sellPriceYen: 100,
      shell: {
        topColor: '#78beff',
        bottomColor: '#2563eb',
        translucent: true,
      },
      visual: {
        spriteId: 'umiusi_captain',
        accentColor: '#3388ff',
      },
    },
    {
      id: 'umiusi_p2_slug',
      no: '02',
      rarity: 'N',
      name: {
        zhTW: '珊瑚副船長',
        ja: 'コーラル副船長',
      },
      flavor: {
        zhTW: '2P合作模式的粉紅副駕駛，薄荷綠裙邊搭配冰藍護目鏡，最擅長滑步撈起隊友。',
        ja: '2P協力プレイのピンク色副操縦士。ミントのひらひら裾と水色ゴーグルがチャームポイント。',
      },
      stockCount: 0,
      dropWeight: 12,
      sellPriceYen: 100,
      shell: {
        topColor: '#ff9ac5',
        bottomColor: '#32e6b7',
        translucent: true,
      },
      visual: {
        spriteId: 'umiusi_p2_slug',
        accentColor: '#ff66a6',
      },
    },
    {
      id: 'umiusi_pigeon',
      no: '03',
      rarity: 'N',
      name: {
        zhTW: '最優質的鴿子',
        ja: '最上級のハト',
      },
      flavor: {
        zhTW: '戴著復古耳麥與條紋圍巾的初始一號夥伴，據說「最優質」勳章是它自己頒發的。',
        ja: 'レトロヘッドセットと縞マフラー姿の初期相棒。「最上級」バッジは自称らしい。',
      },
      stockCount: 0,
      dropWeight: 12,
      sellPriceYen: 100,
      shell: {
        topColor: '#dce6f2',
        bottomColor: '#2bb39e',
        translucent: false,
      },
      visual: {
        spriteId: 'umiusi_pigeon',
        accentColor: '#2bb39e',
      },
    },
    {
      id: 'umiusi_jellyfish',
      no: '04',
      rarity: 'N',
      name: {
        zhTW: '海月水母',
        ja: 'ミズクラゲ',
      },
      flavor: {
        zhTW: '半透明淡紫傘蓋裡透出粉紅四葉草紋樣，大腦離線也能發射穩穩追蹤的螢光電弧。',
        ja: '透き通る薄紫の傘にピンクの四つ葉模様。のんびり漂いながら自動追尾アークを放つ。',
      },
      stockCount: 0,
      dropWeight: 12,
      sellPriceYen: 100,
      shell: {
        topColor: '#c4a1ff',
        bottomColor: '#63f2ff',
        translucent: true,
      },
      visual: {
        spriteId: 'umiusi_jellyfish',
        accentColor: '#c4a1ff',
      },
    },
    {
      id: 'umiusi_pufferfish',
      no: '05',
      rarity: 'N',
      name: {
        zhTW: '小河豚',
        ja: 'ハリセンボン',
      },
      flavor: {
        zhTW: '一聽說薯條賣完就會立刻膨脹成急凍氣囊的圓滾小刺魨，兩頰還帶有害羞粉暈。',
        ja: 'ポテト完売と聞くと即座に膨らむ丸っこい急冷エアバッグ。頬のチークも可愛い。',
      },
      stockCount: 0,
      dropWeight: 12,
      sellPriceYen: 100,
      shell: {
        topColor: '#ffe8a3',
        bottomColor: '#f59e3b',
        translucent: false,
      },
      visual: {
        spriteId: 'umiusi_pufferfish',
        accentColor: '#f59e3b',
      },
    },
    {
      id: 'umiusi_mantis',
      no: '06',
      rarity: 'N',
      name: {
        zhTW: '皮皮蝦砲手',
        ja: 'モンハナシャコ砲手',
      },
      flavor: {
        zhTW: '繫著紅色頭帶的翡翠裝甲砲手，收攏的掠足重鎚能一記擊碎厚厚芝士護盾。',
        ja: '赤い鉢巻が凛々しいエメラルド甲殻の砲手。剛腕パンチでチーズ盾を一撃粉砕！',
      },
      stockCount: 0,
      dropWeight: 12,
      sellPriceYen: 100,
      shell: {
        topColor: '#5cf0be',
        bottomColor: '#ff6e54',
        translucent: false,
      },
      visual: {
        spriteId: 'umiusi_mantis',
        accentColor: '#2ed8a3',
      },
    },
    {
      id: 'umiusi_heron',
      no: '07',
      rarity: 'N',
      name: {
        zhTW: '夜鷺哨兵',
        ja: 'ゴイサギ哨兵',
      },
      flavor: {
        zhTW: '縮著脖子值夜班的緋紅眼哨兵，單眼琥珀鏡片配上月亮領結，順嘴就能叼掉敵方彈幕。',
        ja: '首をすくめて夜勤する赤い瞳の見張り番。片眼鏡と月のリボンで飛んでくる弾をパクリ。',
      },
      stockCount: 0,
      dropWeight: 12,
      sellPriceYen: 100,
      shell: {
        topColor: '#eef4fa',
        bottomColor: '#2b3d66',
        translucent: false,
      },
      visual: {
        spriteId: 'umiusi_heron',
        accentColor: '#6a7b96',
      },
    },
    {
      id: 'umiusi_octopus',
      no: '08',
      rarity: 'N',
      name: {
        zhTW: '藍環章魚',
        ja: 'ヒョウモンダコ',
      },
      flavor: {
        zhTW: '閃耀電光藍環紋的星際夜班客服，耳麥上別著可愛紅蝴蝶結，微笑著勸搗蛋鬼退場。',
        ja: '光る青いリング模様の夜勤オペレーター。赤いリボン付きヘッドセットで丁寧に誘導する。',
      },
      stockCount: 0,
      dropWeight: 12,
      sellPriceYen: 100,
      shell: {
        topColor: '#7c9bff',
        bottomColor: '#2e4bb8',
        translucent: true,
      },
      visual: {
        spriteId: 'umiusi_octopus',
        accentColor: '#63f2ff',
      },
    },
    {
      id: 'umiusi_emperor',
      no: 'SP1',
      rarity: 'SECRET',
      name: {
        zhTW: '邪惡陸蛞蝓大帝',
        ja: '悪のナメクジ大帝',
      },
      flavor: {
        zhTW: '隱藏款反派！披著高領紅金斗篷、抱著單金拱門招牌的比鄰星總督。無保底純隨機封入。',
        ja: 'シークレット悪役！赤いマントを羽織り単一ゴールデンアーチを抱えた総督。天井なし完全ランダム封入。',
      },
      stockCount: 0,
      dropWeight: 2,
      sellPriceYen: 500,
      shell: {
        topColor: '#ffc928',
        bottomColor: '#c4243b',
        translucent: true,
        glitter: true,
      },
      visual: {
        spriteId: 'umiusi_emperor',
        accentColor: '#ffc928',
      },
    },
    {
      id: 'umiusi_chairman',
      no: 'SP2',
      rarity: 'SECRET',
      name: {
        zhTW: '得來速總董事長 Ω',
        ja: 'ドライブスルー総会長 Ω',
      },
      flavor: {
        zhTW: '隱藏款真最終首領！穩坐巨型單金拱門底座內的總董事長。每倉純隨機裝入，可能一顆都沒有。',
        ja: 'シークレット真ボス！巨大な単一ゴールデンアーチ台座に鎮座する総会長。毎回完全ランダムで0個のことも。',
      },
      stockCount: 0,
      dropWeight: 2,
      sellPriceYen: 500,
      shell: {
        topColor: '#fff4a6',
        bottomColor: '#d99116',
        translucent: true,
        glitter: true,
      },
      visual: {
        spriteId: 'umiusi_chairman',
        accentColor: '#ffd84d',
      },
    },
  ],
};

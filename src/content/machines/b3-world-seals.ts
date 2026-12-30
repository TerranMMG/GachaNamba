import type { MachineDefinition } from './schema.ts';

export const b3WorldSeals: MachineDefinition = {
  id: 'b3-world-seals',
  code: 'B3',
  wallSlot: { row: 1, col: 2 },
  year: 1994,
  priceYen: 200,
  chassis: 'station_99',
  stockMode: 'fixed',
  theme: {
    body: '#e6f5fa',
    bodyShade: '#8ebcd4',
    bodyHi: '#ffffff',
    accent: '#1896d6',
    dpBgTop: '#0d2b4e',
    dpBgBottom: '#165a8a',
    dpBorder: '#7ceeff',
  },
  title: {
    zhTW: '世界海豹水族館',
    ja: '世界のアザラシ図鑑',
  },
  subtitle: {
    zhTW: '全8種・固定配比保底（含隱藏款1種）',
    ja: '全8種・固定アソート（シークレット1種）',
  },
  makerStamp: {
    zhTW: '天保山海洋模型',
    ja: '天保山マリン工房',
  },
  posterUrl: './assets/art/poster-b3-seals.png',
  items: [
    {
      id: 'b3_spotted_seal',
      no: '01',
      rarity: 'N',
      name: {
        zhTW: '斑海豹',
        ja: 'ゴマフアザラシ',
      },
      flavor: {
        zhTW: '銀白肚皮灑滿芝麻斑點的人氣海豹，側趴著露出一臉無害的呆萌微笑。',
        ja: '銀白のおなかにゴマ模様が並ぶ人気者。横になりながらにっこり和み顔。',
      },
      stockCount: 5,
      sellPriceYen: 100,
      shell: {
        topColor: '#eef4f8',
        bottomColor: '#5a738a',
        translucent: false,
      },
      visual: {
        spriteId: 'b3_spotted_seal',
        spriteUrl: './assets/items/b3-01-spotted-seal.png',
        accentColor: '#7ea8c4',
      },
    },
    {
      id: 'b3_ringed_seal',
      no: '02',
      rarity: 'N',
      name: {
        zhTW: '環斑海豹',
        ja: 'ワモンアザラシ',
      },
      flavor: {
        zhTW: '把脖子整個縮進身體裡的圓滾滾麻薯團子，背上的淺色環紋與無辜眼神療癒滿分。',
        ja: '首まですっぽり埋もれたおもち体型。背中の輪模様とつぶらな瞳に癒やされる。',
      },
      stockCount: 5,
      sellPriceYen: 100,
      shell: {
        topColor: '#d8d5cc',
        bottomColor: '#6f6d6a',
        translucent: false,
      },
      visual: {
        spriteId: 'b3_ringed_seal',
        spriteUrl: './assets/items/b3-02-ringed-seal.png',
        accentColor: '#9e9b93',
      },
    },
    {
      id: 'b3_harp_seal_pup',
      no: '03',
      rarity: 'N',
      name: {
        zhTW: '豎琴海豹幼崽',
        ja: 'タテゴトアザラシ（白毛）',
      },
      flavor: {
        zhTW: '剛出生沒多久的雪白毛絨團子，圓溜溜黑珍珠大眼配上微吐的小粉舌頭超犯規。',
        ja: '生まれたての真っ白ふわふわベビー。まん丸の黒目とちび舌ペロが反則級。',
      },
      stockCount: 5,
      sellPriceYen: 100,
      shell: {
        topColor: '#ffffff',
        bottomColor: '#8fd4f5',
        translucent: true,
      },
      visual: {
        spriteId: 'b3_harp_seal_pup',
        spriteUrl: './assets/items/b3-03-harp-seal-pup.png',
        accentColor: '#8fd4f5',
      },
    },
    {
      id: 'b3_baikal_seal',
      no: '04',
      rarity: 'R',
      name: {
        zhTW: '貝加爾海豹',
        ja: 'バイカルアザラシ',
      },
      flavor: {
        zhTW: '全世界唯一棲息在純淡水湖的海豹，亮晶晶灰銀香蕉身與超大波霸眼超有喜感。',
        ja: '世界で唯一の純淡水アザラシ。つやつや銀灰ボディにびっくりサイズの黒目がチャームポイント。',
      },
      stockCount: 4,
      sellPriceYen: 100,
      shell: {
        topColor: '#b8d7eb',
        bottomColor: '#485d78',
        translucent: true,
      },
      visual: {
        spriteId: 'b3_baikal_seal',
        spriteUrl: './assets/items/b3-04-baikal-seal.png',
        accentColor: '#6a89ad',
      },
    },
    {
      id: 'b3_ribbon_seal',
      no: '05',
      rarity: 'R',
      name: {
        zhTW: '環帶海豹',
        ja: 'クラカケアザラシ',
      },
      flavor: {
        zhTW: '深炭灰毛皮上繞著醒目奶白色圓環帶，像穿了復古禮服一樣在浮冰上好奇張望。',
        ja: '濃いチャコールの体に白い帯模様がくっきり。レトロなタキシード姿できょとん顔。',
      },
      stockCount: 4,
      sellPriceYen: 100,
      shell: {
        topColor: '#f5f2ea',
        bottomColor: '#282d3d',
        translucent: false,
      },
      visual: {
        spriteId: 'b3_ribbon_seal',
        spriteUrl: './assets/items/b3-05-ribbon-seal.png',
        accentColor: '#4e597a',
      },
    },
    {
      id: 'b3_weddell_seal',
      no: '06',
      rarity: 'SR',
      name: {
        zhTW: '韋德爾海豹',
        ja: 'ウェッデルアザラシ',
      },
      flavor: {
        zhTW: '住在南極冰海附近的圓胖海豹，嘴角天生上揚成可愛的「:3」貓咪微笑，脾氣超溫順。',
        ja: '南極の氷にくらすむっちり体型。生まれつき「:3」みたいな猫スマイルが愛らしい。',
      },
      stockCount: 3,
      sellPriceYen: 200,
      shell: {
        topColor: '#e8e4d3',
        bottomColor: '#6b7568',
        translucent: false,
      },
      visual: {
        spriteId: 'b3_weddell_seal',
        spriteUrl: './assets/items/b3-06-weddell-seal.png',
        accentColor: '#909e8c',
      },
    },
    {
      id: 'b3_elephant_seal',
      no: '07',
      rarity: 'SR',
      name: {
        zhTW: '北象海豹',
        ja: 'キタゾウアザラシ',
      },
      flavor: {
        zhTW: '體型壯碩的溫柔大塊頭，層層褶皺粗脖子配上垂墜感十足的肉肉大鼻子，憨厚感滿點。',
        ja: 'どっしり巨体ののんびり屋さん。むっちり首まわりとたれ下がる大きな鼻がなんとも脱力系。',
      },
      stockCount: 3,
      sellPriceYen: 200,
      shell: {
        topColor: '#e6d2b5',
        bottomColor: '#8f6d52',
        translucent: false,
      },
      visual: {
        spriteId: 'b3_elephant_seal',
        spriteUrl: './assets/items/b3-07-elephant-seal.png',
        accentColor: '#c29b76',
      },
    },
    {
      id: 'b3_orca',
      no: 'SP',
      rarity: 'SECRET',
      name: {
        zhTW: '虎鯨',
        ja: 'シャチ',
      },
      flavor: {
        zhTW: '幻之隱藏款海洋霸主！黑白對比鮮明的圓潤微笑造型，每倉30顆固定配比保底必入1顆。',
        ja: '幻のシークレット枠！くっきり白黒の丸っこい笑顔モデル。1箱30個に必ず1個封入。',
      },
      stockCount: 1,
      sellPriceYen: 500,
      shell: {
        topColor: '#aef2ff',
        bottomColor: '#1b386b',
        translucent: true,
        glitter: true,
      },
      visual: {
        spriteId: 'b3_orca',
        spriteUrl: './assets/items/b3-08-orca.png',
        accentColor: '#63f2ff',
      },
    },
  ],
};

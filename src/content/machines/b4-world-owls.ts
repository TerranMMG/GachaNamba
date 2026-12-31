import type { MachineDefinition } from './schema.ts';

export const b4WorldOwls: MachineDefinition = {
  id: 'b4-world-owls',
  code: 'B4',
  wallSlot: { row: 1, col: 3 },
  year: 1996,
  priceYen: 300,
  chassis: 'station_99',
  stockMode: 'random',
  drumCapacity: 30,
  theme: {
    body: '#efeae0',
    bodyShade: '#9ea894',
    bodyHi: '#ffffff',
    accent: '#c98a2e',
    dpBgTop: '#111e2b',
    dpBgBottom: '#24423e',
    dpBorder: '#f5d57a',
  },
  title: {
    zhTW: '圓滾滾貓頭鷹百態',
    ja: 'まんまるフクロウ百態',
  },
  subtitle: {
    zhTW: '全8種・無保底純隨機封入（含隱藏款1種）',
    ja: '全8種・天井なし完全ランダム（シークレット1種）',
  },
  makerStamp: {
    zhTW: '淀川野鳥模型社',
    ja: '淀川野鳥ホビー',
  },
  posterUrl: './assets/art/poster-b4-owls.png',
  items: [
    {
      id: 'b4_snowy_owl',
      no: '01',
      rarity: 'N',
      name: {
        zhTW: '雪鴞（微笑雪球團子）',
        ja: 'シロフクロウ（にっこり雪だるま）',
      },
      flavor: {
        zhTW: '蓬成一顆雪白麻薯的極地小精靈，翅膀灑滿深褐新月斑紋，金黃雙眼半瞇成招牌微笑臉，連厚實腳掌都穿滿了雪白毛靴。',
        ja: '真っ白なおもちみたいに膨らんだ雪原の人気者。翼の三日月模様と細めた金色の瞳が「にっこり笑顔」に見える冬仕様。',
      },
      stockCount: 0,
      dropWeight: 17,
      sellPriceYen: 100,
      shell: {
        topColor: '#ffffff',
        bottomColor: '#bfe6f5',
        translucent: true,
      },
      visual: {
        spriteId: 'b4_snowy_owl',
        spriteUrl: './assets/items/b4-01-snowy-owl.png',
        accentColor: '#bfe6f5',
      },
    },
    {
      id: 'b4_barn_owl',
      no: '02',
      rarity: 'N',
      name: {
        zhTW: '倉鴞（愛心面盤歪頭）',
        ja: 'メンフクロウ（ハート顔かしげ）',
      },
      flavor: {
        zhTW: '肉桂金邊勾勒出純白愛心面盤，配上黑亮豆豆眼與蜂蜜金碎點披肩，一臉好奇歪著腦袋把毛茸茸小腳藏進肚皮底下。',
        ja: 'シナモン色の縁取りが映える純白のハート顔。真っ黒なつぶらな瞳でこてんと首をかしげ、金色の背中を丸めてひと休み。',
      },
      stockCount: 0,
      dropWeight: 17,
      sellPriceYen: 100,
      shell: {
        topColor: '#fff7e6',
        bottomColor: '#d99b4e',
        translucent: false,
      },
      visual: {
        spriteId: 'b4_barn_owl',
        spriteUrl: './assets/items/b4-02-barn-owl.png',
        accentColor: '#e0a458',
      },
    },
    {
      id: 'b4_ural_owl',
      no: '03',
      rarity: 'N',
      name: {
        zhTW: '長尾林鴞・蝦夷梟（冬羽團子打盹）',
        ja: 'エゾフクロウ（もふもふおねんね）',
      },
      flavor: {
        zhTW: '與北長尾山雀同住北海道森林的冬羽圓團，把圓滾滾的灰白羽毛蓬到極限，閉上雙眼進入與世無爭的安穩午覺模式。',
        ja: 'シマエナガと同じ北海道の森にくらす冬毛の丸玉。縦じまのお腹をふっくら丸め、目を閉じてすやすや極上のお昼寝中。',
      },
      stockCount: 0,
      dropWeight: 17,
      sellPriceYen: 100,
      shell: {
        topColor: '#f2efe6',
        bottomColor: '#8f887d',
        translucent: false,
      },
      visual: {
        spriteId: 'b4_ural_owl',
        spriteUrl: './assets/items/b4-03-ural-owl.png',
        accentColor: '#b5ada0',
      },
    },
    {
      id: 'b4_eagle_owl',
      no: '04',
      rarity: 'R',
      name: {
        zhTW: '雕鴞（威風雙耳胖團）',
        ja: 'ワシミミズク（もふもふ堂々立ち）',
      },
      flavor: {
        zhTW: '兩撮高聳上揚的 V 字羽角與熾烈橙琥珀大眼氣場滿點，脖子卻整個縮進毛領裡，配著雪白喉斑成為超厚實的霸氣圓球。',
        ja: 'ぴんと立ったV字の羽角と燃えるような橙の瞳が大迫力。それでも首は肩にすっぽり埋もれ、白い喉元がまぶしい堂々丸型。',
      },
      stockCount: 0,
      dropWeight: 13,
      sellPriceYen: 200,
      shell: {
        topColor: '#f5c678',
        bottomColor: '#6b3b1e',
        translucent: false,
      },
      visual: {
        spriteId: 'b4_eagle_owl',
        spriteUrl: './assets/items/b4-04-eagle-owl.png',
        accentColor: '#e67e22',
      },
    },
    {
      id: 'b4_little_owl',
      no: '05',
      rarity: 'R',
      name: {
        zhTW: '縱紋腹小鴞（瞪眼小肉球）',
        ja: 'コキンメフクロウ（きょとん丸玉）',
      },
      flavor: {
        zhTW: '戴著粗白倒八字眉的「臭臉小可愛」，巧克力褐背羽灑滿清晰白波點，還俏皮地抬起一隻毛茸茸小腳丫緊盯著你。',
        ja: 'きりっと白い眉毛の「おこ顔」がたまらない小型種。白の水玉模様と縦じまお腹が自慢で、片足をちょこんと浮かせて警戒中。',
      },
      stockCount: 0,
      dropWeight: 13,
      sellPriceYen: 200,
      shell: {
        topColor: '#f7e8b8',
        bottomColor: '#7d563c',
        translucent: false,
      },
      visual: {
        spriteId: 'b4_little_owl',
        spriteUrl: './assets/items/b4-05-little-owl.png',
        accentColor: '#d9c05b',
      },
    },
    {
      id: 'b4_great_grey_owl',
      no: '06',
      rarity: 'SR',
      name: {
        zhTW: '烏林鴞（巨圓臉盤雲團）',
        ja: 'カラフトフクロウ（大顔盤ふわっ）',
      },
      flavor: {
        zhTW: '幾乎整張臉都是一枚巨大同心圓雷達盤，小巧金黃眼與嘴下黑點白領結反差超強，蓬滿煙灰樹皮斑紋彷彿浮在林間的雲團。',
        ja: '同心円がぎっしり並ぶ巨大な丸顔盤が圧倒的。黄色い瞳とくちばし下の白い蝶ネクタイが際立つ、もこもこ灰色の雲だま。',
      },
      stockCount: 0,
      dropWeight: 9,
      sellPriceYen: 300,
      shell: {
        topColor: '#d9e2ec',
        bottomColor: '#4a5568',
        translucent: true,
      },
      visual: {
        spriteId: 'b4_great_grey_owl',
        spriteUrl: './assets/items/b4-06-great-grey-owl.png',
        accentColor: '#94a8bd',
      },
    },
    {
      id: 'b4_spectacled_owl',
      no: '07',
      rarity: 'SR',
      name: {
        zhTW: '眼鏡鴞（白框眼鏡圓糰）',
        ja: 'メガネフクロウ（白メガネの丸玉）',
      },
      flavor: {
        zhTW: '深濃縮咖啡褐兜帽上畫著醒目的純白眼鏡框與白領圈，下半身卻突然切成暖金蜂蜜色圓肚皮，撞色反差萌度爆表。',
        ja: '濃いエスプレッソ色の頭に真っ白なメガネ模様と首元の白帯。下半分はぽってり黄金色のお腹という大胆ツートンの丸玉。',
      },
      stockCount: 0,
      dropWeight: 9,
      sellPriceYen: 300,
      shell: {
        topColor: '#ffd685',
        bottomColor: '#3d251b',
        translucent: false,
      },
      visual: {
        spriteId: 'b4_spectacled_owl',
        spriteUrl: './assets/items/b4-07-spectacled-owl.png',
        accentColor: '#f2b950',
      },
    },
    {
      id: 'b4_fish_owl',
      no: 'SP',
      rarity: 'SECRET',
      name: {
        zhTW: '毛腳魚鴞・島梟（幻之森神大圓球）',
        ja: 'シマフクロウ（幻のコタンコロカムイ）',
      },
      flavor: {
        zhTW: '幻之隱藏款森林守護神！寬大蓬鬆向兩側橫展的羽角與深林褐披風式微張雙翅氣勢十足，閃耀著銳利檸檬金眼。無保底純隨機封入。',
        ja: '幻のシークレット森の守り神！大きく横に広がるふさふさの羽角と深い焦茶のマント姿、鋭く光るレモン金の瞳。天井なし完全ランダム封入。',
      },
      stockCount: 0,
      dropWeight: 5,
      sellPriceYen: 700,
      shell: {
        topColor: '#ffe87a',
        bottomColor: '#23302b',
        translucent: true,
        glitter: true,
      },
      visual: {
        spriteId: 'b4_fish_owl',
        spriteUrl: './assets/items/b4-08-fish-owl.png',
        accentColor: '#ffe05c',
      },
    },
  ],
};

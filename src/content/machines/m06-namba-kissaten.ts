import type { MachineDefinition } from './schema.ts';

export const m06NambaKissaten: MachineDefinition = {
  id: 'm06-namba-kissaten',
  code: '#06',
  year: 1999,
  priceYen: 300,
  chassis: 'slim_twin',
  theme: {
    body: '#f7ebd4',
    bodyShade: '#cca982',
    bodyHi: '#fffaf0',
    accent: '#e03e3e',
    dpBgTop: '#4f1526',
    dpBgBottom: '#291229',
    dpBorder: '#ffd452',
  },
  title: {
    zhTW: '難波純喫茶＆屋台掛件',
    ja: '難波純喫茶＆屋台マスコット',
  },
  subtitle: {
    zhTW: '全7種・內含純金章魚燒隱藏款',
    ja: '全7種・純金たこ焼き看板入り',
  },
  makerStamp: {
    zhTW: '大阪浪速食品模型 ' + "'99",
    ja: '浪速サンプル工房 ' + "'99",
  },
  posterUrl: './assets/art/poster-m06.png',
  items: [
    {
      id: 'm06_soda',
      no: '01',
      rarity: 'N',
      name: {
        zhTW: '哈密瓜冰淇淋蘇打',
        ja: 'メロンクリームソーダ',
      },
      flavor: {
        zhTW: '透明翡翠蘇打裡浮著微縮冰塊，頂端香草冰淇淋再配一顆鮮紅櫻桃。',
        ja: '氷の粒まで透き通るエメラルドグリーン。赤いさくらんぼが昭和の王道。',
      },
      stockCount: 5,
      sellPriceYen: 150,
      shell: {
        topColor: '#a6ffcf',
        bottomColor: '#1f9d6c',
        translucent: true,
      },
      visual: {
        spriteId: 'm06_soda',
        accentColor: '#3ef09e',
      },
    },
    {
      id: 'm06_takoyaki',
      no: '02',
      rarity: 'N',
      name: {
        zhTW: '難波章魚燒木舟',
        ja: '難波たこ焼き舟盛り',
      },
      flavor: {
        zhTW: '熱騰騰剛出爐 6 顆裝，淋滿濃郁醬汁、美乃滋與海苔粉，附兩根小竹籤。',
        ja: 'ソースとろ〜り、青のりたっぷり6個入り。道頓堀帰りのマストアイテム。',
      },
      stockCount: 5,
      sellPriceYen: 150,
      shell: {
        topColor: '#ffcf91',
        bottomColor: '#b55424',
        translucent: false,
      },
      visual: {
        spriteId: 'm06_takoyaki',
        accentColor: '#ff9d47',
      },
    },
    {
      id: 'm06_omurice',
      no: '03',
      rarity: 'N',
      name: {
        zhTW: '純喫茶老派蛋包飯',
        ja: '純喫茶オムライス',
      },
      flavor: {
        zhTW: '厚實蛋皮緊緊包住番茄炒飯，表面還擠了一道經典的閃亮波浪番茄醬。',
        ja: 'ケチャップの赤いラインが光る昔ながらの薄焼き卵スタイル。お皿の縁も再現。',
      },
      stockCount: 4,
      sellPriceYen: 150,
      shell: {
        topColor: '#fff199',
        bottomColor: '#d93838',
        translucent: false,
      },
      visual: {
        spriteId: 'm06_omurice',
        accentColor: '#ffe04d',
      },
    },
    {
      id: 'm06_toast',
      no: '04',
      rarity: 'R',
      name: {
        zhTW: '復古厚切吐司咖啡組',
        ja: 'モーニング厚切りトースト',
      },
      flavor: {
        zhTW: '烤到金黃酥脆的厚片奶油吐司，配上一杯溫熱的虹吸黑咖啡。',
        ja: 'じゅわっと溶けたバターと深煎りコーヒー。日曜の朝に通った駅前喫茶セット。',
      },
      stockCount: 4,
      sellPriceYen: 200,
      shell: {
        topColor: '#ffe8bd',
        bottomColor: '#6e4228',
        translucent: false,
      },
      visual: {
        spriteId: 'm06_toast',
        accentColor: '#ffd485',
      },
    },
    {
      id: 'm06_pudding',
      no: '05',
      rarity: 'R',
      name: {
        zhTW: '昭和鮮奶油布丁聖代',
        ja: '昭和プリン・ア・ラ・モード',
      },
      flavor: {
        zhTW: '口感紮實微苦焦糖布丁，銀色高腳船盤裡擠滿鮮奶油與蜜漬櫻桃。',
        ja: '固めクラシックプリンに銀の舟皿、ほろ苦カラメルが大人なご褒美。',
      },
      stockCount: 3,
      sellPriceYen: 200,
      shell: {
        topColor: '#ffd86b',
        bottomColor: '#7a341d',
        translucent: false,
      },
      visual: {
        spriteId: 'm06_pudding',
        accentColor: '#ffbf3b',
      },
    },
    {
      id: 'm06_neon',
      no: '06',
      rarity: 'SR',
      name: {
        zhTW: '發光「純喫茶」微縮燈牌',
        ja: '光る「純喫茶」ミニ看板',
      },
      flavor: {
        zhTW: '彷彿能在雨夜巷口看見的霓虹招牌鑰匙圈，側面還刻有舊式店號。',
        ja: '雨上がりの路地裏でほっとするレトロ看板。スイッチを入れると温かく光る。',
      },
      stockCount: 2,
      sellPriceYen: 350,
      shell: {
        topColor: '#ff96bf',
        bottomColor: '#6b256e',
        translucent: true,
      },
      visual: {
        spriteId: 'm06_neon',
        accentColor: '#ff6ca8',
      },
    },
    {
      id: 'm06_gold_tako',
      no: '07',
      rarity: 'SECRET',
      name: {
        zhTW: '純金章魚燒看板鑰匙圈',
        ja: '純金たこ焼き看板チャーム',
      },
      flavor: {
        zhTW: '金光閃閃的大阪招財神級隱藏款！聽說轉到的那天扭蛋運會暴漲。',
        ja: '眩しいゴールドメッキ仕上げの幸運チャーム！引き当てた日は大当たり確定。',
      },
      stockCount: 1,
      sellPriceYen: 700,
      shell: {
        topColor: '#fff599',
        bottomColor: '#d99116',
        translucent: false,
        glitter: true,
      },
      visual: {
        spriteId: 'm06_gold_tako',
        accentColor: '#ffd84d',
      },
    },
  ],
};

import type { MachineDefinition } from './schema.ts';

export const m06NambaKissaten: MachineDefinition = {
  id: 'm06-namba-kissaten',
  code: 'B5',
  wallSlot: { row: 1, col: 4 },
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
    zhTW: '難波純喫茶＆攤販吊飾',
    ja: '難波純喫茶＆屋台マスコット',
  },
  subtitle: {
    zhTW: '全7種・另收錄隱藏版',
    ja: '全7種・シークレット入り',
  },
  makerStamp: {
    zhTW: '浪速食品模型',
    ja: '浪速サンプル工房',
  },
  posterUrl: './assets/art/poster-m06.png',
  items: [
    {
      id: 'm06_soda',
      no: '01',
      rarity: 'N',
      name: {
        zhTW: '哈密瓜漂浮蘇打',
        ja: 'メロンクリームソーダ',
      },
      flavor: {
        zhTW: '翠綠透明蘇打裡飄著細小冰塊，香草冰淇淋頂端點綴著一顆紅櫻桃。',
        ja: '細かい氷まで透き通る緑のソーダに、バニラアイスと真っ赤なさくらんぼ。',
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
        zhTW: '難波章魚燒木船',
        ja: '難波たこ焼き舟盛り',
      },
      flavor: {
        zhTW: '淋滿醬汁與海苔粉的六顆裝章魚燒，附帶兩根迷你竹籤。',
        ja: 'ソースと青のりたっぷりの6個入り。小さな爪楊枝2本付き。',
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
        zhTW: '喫茶店蛋包飯',
        ja: '純喫茶オムライス',
      },
      flavor: {
        zhTW: '薄燒蛋皮包著番茄炒飯，上頭那條閃亮的波浪番茄醬很有老店味道。',
        ja: '薄焼き卵に赤いケチャップが映える昔ながらのオムライス。お皿の縁まで再現。',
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
        zhTW: '厚片奶油吐司組',
        ja: '厚切りトーストセット',
      },
      flavor: {
        zhTW: '烤得微焦的厚切吐司與熱黑咖啡，重現老喫茶店的早晨套餐。',
        ja: '溶けかけバターの厚切りトーストと深煎りコーヒー。日曜朝の喫茶店モーニング。',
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
        zhTW: '昭和布丁聖代',
        ja: '昭和プリン・ア・ラ・モード',
      },
      flavor: {
        zhTW: '銀色船型高腳盤盛著紮實焦糖布丁，一旁擠滿鮮奶油與糖漬櫻桃。',
        ja: '固めプリンにほろ苦カラメル。銀の舟皿にクリームとさくらんぼを添えて。',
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
        zhTW: '發光「純喫茶」招牌',
        ja: '光る「純喫茶」看板',
      },
      flavor: {
        zhTW: '雨夜巷口總會亮起的復古霓虹看板造型，側面還印著舊式店號。',
        ja: '雨上がりの路地裏で灯るレトロな袖看板。側面には旧店舗番号入り。',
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
        zhTW: '純金章魚燒看板',
        ja: '純金たこ焼き看板',
      },
      flavor: {
        zhTW: '金燦燦電鍍塗裝的難波名物招財吊飾，是整組裡最稀有的隱藏款式。',
        ja: 'まぶしい金メッキ仕上げの難波名物チャーム。シリーズ一番の当たり枠。',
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

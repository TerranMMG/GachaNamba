import type { MachineDefinition } from './schema.ts';

export const m05SkeletonTech: MachineDefinition = {
  id: 'm05-skeleton-tech',
  code: '#05',
  year: 1996,
  priceYen: 200,
  chassis: 'station_99',
  theme: {
    body: '#e6ebf7',
    bodyShade: '#a6b1d1',
    bodyHi: '#ffffff',
    accent: '#7a52ff',
    dpBgTop: '#24184d',
    dpBgBottom: '#133b6e',
    dpBorder: '#47f0ff',
  },
  title: {
    zhTW: '電腦半透明小物館',
    ja: '電脳スケルトン小物館',
  },
  subtitle: {
    zhTW: '全7種・內含極光隱藏款',
    ja: '全7種・シークレット蓄光入り',
  },
  makerStamp: {
    zhTW: '難波電脳玩具 ' + "'96",
    ja: '難波電脳ホビー ' + "'96",
  },
  posterUrl: './assets/art/poster-m05.png',
  items: [
    {
      id: 'm05_pet',
      no: '01',
      rarity: 'N',
      name: {
        zhTW: '透紫電子寵物蛋',
        ja: 'スケルトン育成たまご',
      },
      flavor: {
        zhTW: '1996年人手一顆的口袋奇蹟，隱約看得到裡面綠油油的圓形電路板。',
        ja: '96年の大ブームを呼んだ携帯育成トイ。うっすら透ける緑の基板がたまらない。',
      },
      stockCount: 5,
      sellPriceYen: 100,
      shell: {
        topColor: '#c9a6ff',
        bottomColor: '#7a42db',
        translucent: true,
      },
      visual: {
        spriteId: 'm05_pet',
        accentColor: '#b788ff',
      },
    },
    {
      id: 'm05_pager',
      no: '02',
      rarity: 'N',
      name: {
        zhTW: '湖綠迷你 BB 機',
        ja: 'アクアポケットベル',
      },
      flavor: {
        zhTW: '放學後奔向公用電話按「0840」的小秘密，按鍵是果凍橡膠材質。',
        ja: '公衆電話でメッセージを打った放課後の思い出。液晶には謎の数字列が表示。',
      },
      stockCount: 5,
      sellPriceYen: 100,
      shell: {
        topColor: '#9cf6ec',
        bottomColor: '#1f9e9e',
        translucent: true,
      },
      visual: {
        spriteId: 'm05_pager',
        accentColor: '#47f0ff',
      },
    },
    {
      id: 'm05_md',
      no: '03',
      rarity: 'N',
      name: {
        zhTW: '琥珀透明迷你 MD',
        ja: 'アンバーミニMD',
      },
      flavor: {
        zhTW: '陽光下閃閃發亮的碟片護殼，彷彿已經聽到 90 年代電氣街的主題曲。',
        ja: '光にかざすと中の銀ディスクがキラリ。お気に入りの深夜ラジオ録音済み。',
      },
      stockCount: 4,
      sellPriceYen: 100,
      shell: {
        topColor: '#ffd485',
        bottomColor: '#d97724',
        translucent: true,
      },
      visual: {
        spriteId: 'm05_md',
        accentColor: '#ffb347',
      },
    },
    {
      id: 'm05_pad',
      no: '04',
      rarity: 'R',
      name: {
        zhTW: '冰藍透明手把掛件',
        ja: 'クリアブルーコントローラー',
      },
      flavor: {
        zhTW: '看得到內部矽膠墊的經典雙蘑菇頭手把，十字鍵真的能微微按動。',
        ja: '中の接点ゴムまで再現した透明パッド。十字キーはカチッと控えめに押せる。',
      },
      stockCount: 4,
      sellPriceYen: 150,
      shell: {
        topColor: '#8ad8ff',
        bottomColor: '#2563eb',
        translucent: true,
      },
      visual: {
        spriteId: 'm05_pad',
        accentColor: '#56c2ff',
      },
    },
    {
      id: 'm05_tape',
      no: '05',
      rarity: 'R',
      name: {
        zhTW: '透綠迷你卡帶鑰匙圈',
        ja: 'ネオングリーンカセット',
      },
      flavor: {
        zhTW: '透明螢光殼配上兩顆黑色轉軸齒輪，貼紙上留著手寫曲目空白欄。',
        ja: '蛍光グリーンの半透明ボディに白い歯車入り。手書きラベル風シール付き。',
      },
      stockCount: 3,
      sellPriceYen: 150,
      shell: {
        topColor: '#a2ff96',
        bottomColor: '#279e54',
        translucent: true,
      },
      visual: {
        spriteId: 'm05_tape',
        accentColor: '#5cff7d',
      },
    },
    {
      id: 'm05_handheld',
      no: '06',
      rarity: 'SR',
      name: {
        zhTW: '煙灰掌上電玩模型',
        ja: 'スモーク携帯ゲーム機',
      },
      flavor: {
        zhTW: '日本橋二手店櫥窗永遠放在最顯眼位置的傳說機種，附雙色微縮卡匣。',
        ja: '日本橋のショーケースで輝いていた名機の1/4モデル。電池蓋まで精密成形。',
      },
      stockCount: 2,
      sellPriceYen: 250,
      shell: {
        topColor: '#d0d5e8',
        bottomColor: '#4e5575',
        translucent: true,
      },
      visual: {
        spriteId: 'm05_handheld',
        accentColor: '#a8b7ff',
      },
    },
    {
      id: 'm05_aurora',
      no: '07',
      rarity: 'SECRET',
      name: {
        zhTW: '極光夜光全透明主機',
        ja: 'オーロラ蓄光スケルトン本体',
      },
      flavor: {
        zhTW: '關燈就會散發青綠夜光的幻之隱藏版！整箱 24 顆裡只有唯一 1 顆。',
        ja: '暗闇で淡く発光する幻のシークレット！1ドラム24個中たった1個の奇跡。',
      },
      stockCount: 1,
      sellPriceYen: 500,
      shell: {
        topColor: '#fff2a6',
        bottomColor: '#7cf7e4',
        translucent: true,
        glitter: true,
      },
      visual: {
        spriteId: 'm05_aurora',
        accentColor: '#7cf7e4',
      },
    },
  ],
};

import type { MachineDefinition } from './schema.ts';

export const m05SkeletonTech: MachineDefinition = {
  id: 'm05-skeleton-tech',
  code: 'B4',
  wallSlot: { row: 1, col: 3 },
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
    zhTW: '電腦半透明收藏組',
    ja: '電脳スケルトン小物',
  },
  subtitle: {
    zhTW: '全7種・另收錄隱藏版',
    ja: '全7種・シークレット入り',
  },
  makerStamp: {
    zhTW: '難波電腦玩具',
    ja: '難波電脳ホビー',
  },
  posterUrl: './assets/art/poster-m05.png',
  items: [
    {
      id: 'm05_pet',
      no: '01',
      rarity: 'N',
      name: {
        zhTW: '半透明電子雞',
        ja: 'スケルトン育成たまご',
      },
      flavor: {
        zhTW: '風靡大街小巷的掌上育成玩具，透過紫殼能窺見裡頭的綠色電路板。',
        ja: '大流行した携帯育成トイ。うっすら透ける緑の基板がポイント。',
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
        zhTW: '水藍呼叫器',
        ja: 'クリアポケベル',
      },
      flavor: {
        zhTW: '放學後常在公用電話前輸入暗號的隨身呼叫器，軟質橡膠按鍵忠實重現。',
        ja: '放課後に公衆電話から打った思い出の一台。押し心地も柔らかいゴムボタン仕様。',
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
        zhTW: '琥珀色迷你MD',
        ja: 'アンバーミニMD',
      },
      flavor: {
        zhTW: '對著光線就能看見透明殼內的銀色碟片，令人懷念的隨身聽名作。',
        ja: '光にかざすと中の銀ディスクがきらり。深夜ラジオの録音用ラベル付き。',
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
        zhTW: '冰藍透明手把',
        ja: 'クリアブルーパッド',
      },
      flavor: {
        zhTW: '連內部導電橡膠都一覽無遺的半透明控制器，十字鈕還可輕按。',
        ja: '中の接点ゴムまで見える半透明コントローラー。十字キーも小さく押せる。',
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
        zhTW: '螢光綠卡帶',
        ja: 'ネオングリーンカセット',
      },
      flavor: {
        zhTW: '鮮豔螢光綠的半透明外殼與白色捲帶輪，並附有手寫風曲目標籤。',
        ja: '蛍光グリーンのスケルトンボディに白い歯車入り。手書き風ラベルシール付き。',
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
        zhTW: '煙燻灰掌上機',
        ja: 'スモーク携帯ゲーム機',
      },
      flavor: {
        zhTW: '日本橋中古店櫥窗裡總是擺在正中央的名機縮小版，連電池蓋都有做出來。',
        ja: '日本橋のショーケースで憧れた名機の縮小モデル。電池蓋まで細かく再現。',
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
        zhTW: '夜光極光透明機',
        ja: 'オーロラ蓄光スケルトン本体',
      },
      flavor: {
        zhTW: '關燈後會透出淡淡藍綠微光的幻之隱藏版。一箱24顆之中僅收錄1顆。',
        ja: '暗いところで淡く光る幻のシークレット。1箱24個につき1個だけ封入。',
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

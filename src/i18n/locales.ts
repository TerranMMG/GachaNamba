import type { CrtMode, LocaleCode, Rarity, ShelfBackdrop } from '../content/machines/schema.ts';

export interface UiStrings {
  appTitle: string;
  appSubtitle: string;
  pressStart: string;
  pressStartHint: string;
  tabStreet: string;
  tabBooklet: string;
  tabShelf: string;
  settings: string;
  freePlay: string;
  freePlayOn: string;
  freePlayOff: string;
  eraLabel: string;
  weatherLabel: string;
  crtLabel: string;
  audioLabel: string;
  langToggle: string;
  sfxLabel: string;
  bgmLabel: string;
  exportSave: string;
  importSave: string;
  resetSave: string;
  resetConfirm: string;
  close: string;
  backToStreet: string;
  changerTitle: string;
  changerHint: string;
  exchangeBtn: string;
  topUpBtn: string;
  topUpToast: string;
  exchangeToast: string;
  emptyBinLabel: string;
  emptyBinToast: string;
  comingSoonTitle: string;
  comingSoonDesc: string;
  stockLeft: (left: number, total: number) => string;
  lowStock: string;
  soldOut: string;
  insertCoinBtn: (needed: number, price: number) => string;
  freeUnlockBtn: string;
  coinRejected: string;
  returnLeverBtn: string;
  crankHint: string;
  holdToTurnBtn: string;
  jamAlert: string;
  tapToUnjamBtn: string;
  needCoinsHint: string;
  goChangerBtn: string;
  openFlapBtn: string;
  popCapsuleBtn: string;
  pullAgainBtn: string;
  keepBtn: string;
  sellDupBtn: (yen: number) => string;
  soldToast: (yen: number) => string;
  refillBtn: (total: number) => string;
  refillingHint: string;
  newStamp: string;
  dupBadge: (owned: number) => string;
  bookletTitle: string;
  completeStamp: string;
  lockedName: string;
  ownedCount: (n: number) => string;
  stockOdds: (stock: number, total: number) => string;
  shelfTitle: string;
  shelfHint: string;
  shelfClearSlot: string;
  shelfEmpty: string;
  shelfPickTitle: string;
  shelfBackdrops: Record<ShelfBackdrop, string>;
  crtNames: Record<CrtMode, string>;
  rarityNames: Record<Rarity, string>;
  totalPullsLabel: (n: number) => string;
  saveImported: string;
  saveImportFail: string;
  stationChanger: string;
  stationSoon: string;
  noOwnedForShelf: string;
  billsUnit: (n: number) => string;
  coinsUnit: (n: number) => string;
}

const ZH_TW: UiStrings = {
  appTitle: 'GACHA NAMBA 82-99',
  appSubtitle: '大阪難波・日本橋電氣街 扭蛋模擬器',
  pressStart: '點擊入店 / PRESS START',
  pressStartHint: '零課金・真物理蛋倉・PC＆手機雙端對應',
  tabStreet: '街角',
  tabBooklet: '蛋紙圖鑑',
  tabShelf: '展示棚',
  settings: '設定',
  freePlay: 'FREE PLAY',
  freePlayOn: 'FREE PLAY 開啟',
  freePlayOff: '一般投幣模式',
  eraLabel: '年代',
  weatherLabel: '天氣',
  crtLabel: '螢幕濾鏡',
  audioLabel: '聲音',
  langToggle: '日本語',
  sfxLabel: '音效 SFX',
  bgmLabel: '音樂 BGM',
  exportSave: '匯出存檔',
  importSave: '匯入存檔',
  resetSave: '重置存檔',
  resetConfirm: '確定要清空所有扭蛋收藏與進度嗎？',
  close: '關閉',
  backToStreet: '回街角',
  changerTitle: '両替機（換幣機）',
  changerHint: '¥1000 紙鈔 → 嘩啦啦 10 枚 ¥100 硬幣',
  exchangeBtn: '換幣 ¥1000→10枚',
  topUpBtn: '零用錢補充 +¥3000',
  topUpToast: '領到零用錢 +¥3,000！',
  exchangeToast: '換到 10 枚 ¥100 硬幣！',
  emptyBinLabel: '空蛋殼回收箱',
  emptyBinToast: '喀啦喀啦！空蛋殼已投進回收箱',
  comingSoonTitle: '調整中（準備中）',
  comingSoonDesc: '預留擴展槽位，可隨時於 src/content/machines/ 新增機台！',
  stockLeft: (left, total) => `剩餘 ${left}/${total}`,
  lowStock: '所剩無幾！',
  soldOut: '已售完 SOLD OUT',
  insertCoinBtn: (needed, price) => `投幣 ¥100 (${price - needed}/${price})`,
  freeUnlockBtn: 'FREE PLAY 解鎖旋鈕',
  coinRejected: '哎呀，舊硬幣退幣了！按撥桿重新投入',
  returnLeverBtn: '壓返卻撥桿重投',
  crankHint: '順時針轉動旋鈕（拖曳 / 滾輪 / 長按）',
  holdToTurnBtn: '按住旋轉',
  jamAlert: '微微卡蛋！輕拍機身右側就能震落',
  tapToUnjamBtn: '輕拍機身！',
  needCoinsHint: '硬幣不足！點這裡一鍵換幣或開 FREE PLAY',
  goChangerBtn: '回両替機',
  openFlapBtn: '推開擋板取蛋！',
  popCapsuleBtn: '點擊掰開蛋殼！',
  pullAgainBtn: '再扭一次！',
  keepBtn: '收進收藏',
  sellDupBtn: (yen) => `重覆即換金 +¥${yen}`,
  soldToast: (yen) => `已換金 +¥${yen}！`,
  refillBtn: (total) => `店員補充（${total}顆瀑布補貨）`,
  refillingHint: '喀啦喀啦補貨中…',
  newStamp: 'NEW!!',
  dupBadge: (owned) => `已持有 ×${owned}`,
  bookletTitle: '折疊蛋紙圖鑑（ミニブック）',
  completeStamp: 'COMPLETE!!',
  lockedName: '？？？',
  ownedCount: (n) => `×${n}`,
  stockOdds: (stock, total) => `單倉 ${stock}/${total}`,
  shelfTitle: '個人收藏展示棚',
  shelfHint: '點擊格子可自由擺放或更換已入手的像素玩具',
  shelfClearSlot: '清空這格',
  shelfEmpty: '空位',
  shelfPickTitle: '選擇要擺放的扭蛋',
  shelfBackdrops: {
    wood: '昭和木架',
    acrylic: '透明壓克力',
    crt_desk: 'CRT 電腦桌',
  },
  crtNames: {
    raw: 'RAW PIXEL',
    trinitron: '1988 TRINITRON',
    astro: '1995 ASTRO CITY',
  },
  rarityNames: {
    N: '普通',
    R: '稀有',
    SR: '超稀有',
    SECRET: '隱藏',
  },
  totalPullsLabel: (n) => `累計轉蛋 ${n} 次`,
  saveImported: '存檔已匯入！',
  saveImportFail: '存檔格式無效',
  stationChanger: '両替機',
  stationSoon: '調整中',
  noOwnedForShelf: '還沒有扭蛋喔，先去轉一顆吧！',
  billsUnit: (n) => `${n}張`,
  coinsUnit: (n) => `${n}枚`,
};

const JA: UiStrings = {
  appTitle: 'GACHA NAMBA 82-99',
  appSubtitle: '大阪難波・日本橋でんでんタウン ガチャシミュレーター',
  pressStart: 'タップして入店 / PRESS START',
  pressStartHint: '完全無料・物理ドラム再現・PC＆スマホ対応',
  tabStreet: '路地裏',
  tabBooklet: 'ミニブック',
  tabShelf: 'マイ棚',
  settings: '設定',
  freePlay: 'FREE PLAY',
  freePlayOn: 'FREE PLAY 中',
  freePlayOff: '通常コイン式',
  eraLabel: '時代',
  weatherLabel: '天気',
  crtLabel: '画面モード',
  audioLabel: 'サウンド',
  langToggle: '繁體中文',
  sfxLabel: '効果音 SFX',
  bgmLabel: 'BGM',
  exportSave: 'セーブ出力',
  importSave: 'セーブ読込',
  resetSave: '初期化',
  resetConfirm: 'コレクションとセーブデータをすべて初期化しますか？',
  close: '閉じる',
  backToStreet: '街角へ',
  changerTitle: '両替機',
  changerHint: '¥1000 紙幣 → ¥100 硬貨 10枚に両替',
  exchangeBtn: '両替 ¥1000→10枚',
  topUpBtn: 'お小遣い補充 +¥3000',
  topUpToast: 'お小遣い +¥3,000 を受け取った！',
  exchangeToast: '¥100 硬貨が 10枚 ジャラジャラ！',
  emptyBinLabel: '空カプセル回収BOX',
  emptyBinToast: 'カラカラッ！空カプセルを回収BOXへ投入',
  comingSoonTitle: '調整中（準備中）',
  comingSoonDesc: '拡張用スロットです。src/content/machines/ に追加できます。',
  stockLeft: (left, total) => `残 ${left}/${total}`,
  lowStock: '残りわずか！',
  soldOut: 'SOLD OUT',
  insertCoinBtn: (needed, price) => `コイン投入 ¥100 (${price - needed}/${price})`,
  freeUnlockBtn: 'FREE PLAY ロック解除',
  coinRejected: 'おっと、硬貨が戻ってきた！返却レバーで再投入',
  returnLeverBtn: '返却レバーを押す',
  crankHint: '時計回りにハンドルを回そう（ドラッグ / ホイール / 長押し）',
  holdToTurnBtn: '長押しで回す',
  jamAlert: '少し引っかかった！本体をトントン叩こう',
  tapToUnjamBtn: '本体をトントン！',
  needCoinsHint: 'コイン不足！両替するか FREE PLAY をオンにしよう',
  goChangerBtn: '両替機へ',
  openFlapBtn: 'フタを押して取り出す！',
  popCapsuleBtn: 'タップでパカッと開封！',
  pullAgainBtn: 'もう一回！',
  keepBtn: 'コレクションへ',
  sellDupBtn: (yen) => `ダブり買取 +¥${yen}`,
  soldToast: (yen) => `買取成立 +¥${yen}！`,
  refillBtn: (total) => `店員補充（${total}個ガラガラ補給）`,
  refillingHint: '補充中…',
  newStamp: 'NEW!!',
  dupBadge: (owned) => `所持 ×${owned}`,
  bookletTitle: 'ミニブック図鑑',
  completeStamp: 'コンプリート!!',
  lockedName: '？？？',
  ownedCount: (n) => `×${n}`,
  stockOdds: (stock, total) => `封入 ${stock}/${total}`,
  shelfTitle: 'コレクション棚',
  shelfHint: '枠をタップして入手したミニチュアを自由に飾れます',
  shelfClearSlot: 'この枠を空にする',
  shelfEmpty: '空き',
  shelfPickTitle: '飾るアイテムを選択',
  shelfBackdrops: {
    wood: '昭和木製ラック',
    acrylic: 'アクリルひな壇',
    crt_desk: 'CRTデスク',
  },
  crtNames: {
    raw: 'RAW PIXEL',
    trinitron: '1988 TRINITRON',
    astro: '1995 ASTRO CITY',
  },
  rarityNames: {
    N: 'ノーマル',
    R: 'レア',
    SR: '激レア',
    SECRET: 'シークレット',
  },
  totalPullsLabel: (n) => `通算ガチャ ${n} 回`,
  saveImported: 'セーブを読み込みました！',
  saveImportFail: 'セーブ形式が無効です',
  stationChanger: '両替機',
  stationSoon: '調整中',
  noOwnedForShelf: 'まだアイテムがありません。ガチャを回そう！',
  billsUnit: (n) => `${n}枚`,
  coinsUnit: (n) => `${n}枚`,
};

export function detectDefaultLocale(): LocaleCode {
  if (typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('ja')) {
    return 'ja';
  }
  return 'zh-TW';
}

export function getStrings(locale: LocaleCode): UiStrings {
  return locale === 'ja' ? JA : ZH_TW;
}

import type { CrtMode, EraId, LocaleCode, Rarity, ShelfBackdrop } from '../content/machines/schema.ts';

export interface UiStrings {
  pageTitle: string;
  brandShort: string;
  appTitle: string;
  appEraLine: string;
  appSubtitle: string;
  pressStart: string;
  pressStartHint: string;
  tabStreet: string;
  tabBooklet: string;
  tabShelf: string;
  settings: string;
  freePlay: string;
  freePlayChip: string;
  freePlayOn: string;
  freePlayOff: string;
  langModeGroup: string;
  saveGroup: string;
  weatherLabel: string;
  crtLabel: string;
  audioLabel: string;
  langToggle: string;
  sfxLabel: string;
  bgmLabel: string;
  toggleOn: string;
  toggleOff: string;
  exportSave: string;
  importSave: string;
  resetSave: string;
  resetConfirm: string;
  close: string;
  backToStreet: string;
  changerTitle: string;
  changerHint: string;
  exchangeBtn: string;
  exchangeShortBtn: string;
  topUpBtn: string;
  topUpShortBtn: string;
  topUpToast: string;
  needBillsForExchangeToast: string;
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
  returnCoinsBtn: (yen: number) => string;
  coinsReturnedToast: (yen: number, count: number) => string;
  coinRejectClearedToast: string;
  noCoinsToReturnToast: string;
  cantReturnTurningToast: string;
  autoRefundToast: (yen: number) => string;
  hudCoinsLabel: (n: number) => string;
  hudBillsLabel: (n: number) => string;
  walletTrayTitle: string;
  walletInsertedLabel: (paid: number, total: number) => string;
  walletNeedCoinsShort: string;
  walletQuickExchange: string;
  crankHint: string;
  holdToTurnBtn: string;
  jamAlert: string;
  jamClearedToast: string;
  tapToUnjamBtn: string;
  needCoinsHint: string;
  goChangerBtn: string;
  openFlapBtn: string;
  popCapsuleBtn: string;
  droppingHint: string;
  pendingResumeHint: string;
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
  stepLabels: [string, string, string, string];
  shopHoverHint: string;
  shopEnterBtn: (code: string, price: number) => string;
  signShopTitle: string;
  signEraSub: Record<EraId, string>;
  canvasChanger: string;
  canvasChangerSub: string;
  canvasTopUp: string;
  canvasNoBills: string;
  canvasBin: string;
  canvasSoon: string;
  canvasSoonSub: string;
  canvasCoinOnly: string;
  canvasReturnBtn: string;
  canvasTurn: string;
  canvasPush: string;
  canvasTake: string;
  canvasPop: string;
  canvasSoldOut: string;
  canvasLowStock: string;
  canvasLineupTitle: string;
  canvasAllDone: string;
  canvasAllSeries: (count: number) => string;
  canvasSetWord: string;
  canvasStockWord: string;
  canvasFlagPopular: string;
  canvasFlagNew: string;
  canvasCoinSlotArrow: string;
  canvasBannerSub: string;
  canvasBannerDeal: string;
  canvasApplianceSign: string;
  canvasCaution: string;
  canvasTurnGuide: string;
  canvasCoinUnit: string;
}

const ZH_TW: UiStrings = {
  pageTitle: '難波扭蛋館 82-99',
  brandShort: '難波扭蛋館',
  appTitle: '難波扭蛋館 82-99',
  appEraLine: '1982–1999 · 大阪難波日本橋',
  appSubtitle: '日本橋電氣街 扭蛋專門店模擬器',
  pressStart: '點擊入店',
  pressStartHint: '零課金 · 真物理蛋倉 · 日繁雙語',
  tabStreet: '店內',
  tabBooklet: '蛋紙圖鑑',
  tabShelf: '展示棚',
  settings: '設定',
  freePlay: '無限投幣',
  freePlayChip: '無限投幣 ∞',
  freePlayOn: '無限投幣：開',
  freePlayOff: '一般投幣模式',
  langModeGroup: '語言與模式',
  saveGroup: '存檔管理',
  weatherLabel: '時間氛圍',
  crtLabel: '螢幕濾鏡',
  audioLabel: '聲音',
  langToggle: '日本語',
  sfxLabel: '音效',
  bgmLabel: '背景音樂',
  toggleOn: '開',
  toggleOff: '關',
  exportSave: '匯出存檔',
  importSave: '匯入存檔',
  resetSave: '重置存檔',
  resetConfirm: '確定要清空所有扭蛋收藏與進度嗎？',
  close: '關閉',
  backToStreet: '回店內',
  changerTitle: '両替機（換幣機）',
  changerHint: '¥1000 紙鈔 → 嘩啦啦 10 枚 ¥100 硬幣',
  exchangeBtn: '換幣 ¥1000→10枚',
  exchangeShortBtn: '換幣 ¥1000',
  topUpBtn: '領零用錢 +¥1000',
  topUpShortBtn: '領 +¥1000',
  topUpToast: '領到零用錢 +¥1,000！',
  needBillsForExchangeToast: '沒有 ¥1000 紙鈔！請點「領零用錢」補充',
  exchangeToast: '換到 10 枚 ¥100 硬幣！',
  emptyBinLabel: '空蛋殼回收箱',
  emptyBinToast: '喀啦喀啦！空蛋殼已投進回收箱',
  comingSoonTitle: '調整中（準備中）',
  comingSoonDesc: '預留擴展機位，後續可隨時新增系列！',
  stockLeft: (left, total) => `剩餘 ${left}/${total}`,
  lowStock: '所剩無幾！',
  soldOut: '已售完',
  insertCoinBtn: (needed, price) => `投幣 ¥100（${price - needed}/${price}）`,
  freeUnlockBtn: '直接解鎖旋鈕',
  coinRejected: '舊硬幣退幣了！請按「返却」按鈕重投',
  returnLeverBtn: '按返却重投',
  returnCoinsBtn: (yen) => `退幣 ¥${yen}`,
  coinsReturnedToast: (yen, count) => `已退還 ¥${yen}（${count} 枚百円硬幣）`,
  coinRejectClearedToast: '已退出舊硬幣，請重新投幣！',
  noCoinsToReturnToast: '目前尚未投入硬幣',
  cantReturnTurningToast: '旋鈕已開始轉動，無法退幣',
  autoRefundToast: (yen) => `已自動退還未使用的 ¥${yen}`,
  hudCoinsLabel: (n) => `百円硬幣 ×${n}`,
  hudBillsLabel: (n) => `千円鈔 ×${n}`,
  walletTrayTitle: '手邊零錢',
  walletInsertedLabel: (paid, total) => `已投 ${paid}/${total}枚`,
  walletNeedCoinsShort: '硬幣不足',
  walletQuickExchange: '立即換幣',
  crankHint: '順時針轉動旋鈕（拖曳 / 滾輪 / 長按）',
  holdToTurnBtn: '按住旋轉',
  jamAlert: '微微卡蛋！輕拍機身就能震落',
  jamClearedToast: '喀啦！已排除卡蛋',
  tapToUnjamBtn: '輕拍機身！',
  needCoinsHint: '硬幣不足！請先換幣或開啟無限投幣',
  goChangerBtn: '去両替機',
  openFlapBtn: '擋板取蛋！',
  popCapsuleBtn: '點擊掰開蛋殼',
  droppingHint: '扭蛋滾落中…',
  pendingResumeHint: '取出口還有 1 顆未拆封的扭蛋喔！',
  pullAgainBtn: '再扭一次！',
  keepBtn: '收進收藏',
  sellDupBtn: (yen) => `重覆即換金 +¥${yen}`,
  soldToast: (yen) => `已換金 +¥${yen}！`,
  refillBtn: (total) => `店員補充（${total}顆補貨）`,
  refillingHint: '喀啦喀啦補貨中…',
  newStamp: '新入手！',
  dupBadge: (owned) => `已持有 ×${owned}`,
  bookletTitle: '折疊蛋紙圖鑑',
  completeStamp: '全套集齊！',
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
    crt_desk: '映像管電腦桌',
  },
  crtNames: {
    raw: '純淨像素',
    trinitron: '88 映像管',
    astro: '95 街機框',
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
  stepLabels: ['① 投幣', '② 旋轉', '③ 取蛋', '④ 開封'],
  shopHoverHint: '點選機台即可拉近遊玩，右側有空殼回收箱',
  shopEnterBtn: (code, price) => `進入 ${code}（¥${price}）`,
  signShopTitle: '難波扭蛋館',
  signEraSub: {
    '1992': '黃金電氣街',
  },
  canvasChanger: '両替機',
  canvasChangerSub: '千円→百円',
  canvasTopUp: '領零用錢',
  canvasNoBills: '請補鈔',
  canvasBin: '空殼回收',
  canvasSoon: '調整中',
  canvasSoonSub: '近日入荷',
  canvasCoinOnly: '百円専用',
  canvasReturnBtn: '返却',
  canvasTurn: '旋轉',
  canvasPush: '押す',
  canvasTake: '點此取蛋',
  canvasPop: '點擊掰開蛋殼',
  canvasSoldOut: '已售完',
  canvasLowStock: '剩',
  canvasLineupTitle: '本機台陣容',
  canvasAllDone: '全套集齊',
  canvasAllSeries: (count) => `全${count}種`,
  canvasSetWord: '進度',
  canvasStockWord: '剩餘',
  canvasFlagPopular: '人氣！',
  canvasFlagNew: '新入荷！',
  canvasCoinSlotArrow: '投幣口→',
  canvasBannerSub: '難波扭蛋叢林',
  canvasBannerDeal: '高價收購・免稅・樓上玩具館',
  canvasApplianceSign: '家電',
  canvasCaution: '注意',
  canvasTurnGuide: '投幣後右轉',
  canvasCoinUnit: '枚',
};

const JA: UiStrings = {
  pageTitle: 'ガチャ難波 82-99',
  brandShort: 'ガチャ難波',
  appTitle: 'ガチャ難波 82-99',
  appEraLine: '1982–1999 · 大阪難波日本橋',
  appSubtitle: 'でんでんタウン ガチャ専門店シミュレーター',
  pressStart: '入店する',
  pressStartHint: '完全無料 · 物理ドラム · 日繁切替',
  tabStreet: '店内',
  tabBooklet: 'ミニ図鑑',
  tabShelf: 'マイ棚',
  settings: '設定',
  freePlay: 'フリープレイ',
  freePlayChip: 'フリー ∞',
  freePlayOn: 'フリープレイ：入',
  freePlayOff: '通常コイン式',
  langModeGroup: '言語・モード',
  saveGroup: 'セーブ管理',
  weatherLabel: '時間帯ムード',
  crtLabel: '画面モード',
  audioLabel: 'サウンド',
  langToggle: '繁體中文',
  sfxLabel: '効果音',
  bgmLabel: '音楽',
  toggleOn: '入',
  toggleOff: '切',
  exportSave: 'セーブ出力',
  importSave: 'セーブ読込',
  resetSave: '初期化',
  resetConfirm: 'コレクションとセーブデータをすべて初期化しますか？',
  close: '閉じる',
  backToStreet: '店内へ',
  changerTitle: '両替機',
  changerHint: '¥1000 紙幣 → ¥100 硬貨 10枚に両替',
  exchangeBtn: '両替 ¥1000→10枚',
  exchangeShortBtn: '両替 ¥1000',
  topUpBtn: 'お小遣い +¥1000',
  topUpShortBtn: '補充 +¥1000',
  topUpToast: 'お小遣い +¥1,000 を受け取った！',
  needBillsForExchangeToast: '千円札がありません！「お小遣い」で補充してね',
  exchangeToast: '¥100 硬貨が 10枚 ジャラジャラ！',
  emptyBinLabel: '空カプセル回収BOX',
  emptyBinToast: 'カラカラッ！空カプセルを回収箱へ投入',
  comingSoonTitle: '調整中（準備中）',
  comingSoonDesc: '拡張用スロットです。今後の追加をお楽しみに！',
  stockLeft: (left, total) => `残 ${left}/${total}`,
  lowStock: '残りわずか！',
  soldOut: 'うりきれ',
  insertCoinBtn: (needed, price) => `コイン投入 ¥100（${price - needed}/${price}）`,
  freeUnlockBtn: 'ロック解除して回す',
  coinRejected: '硬貨が戻ってきた！「返却」ボタンで再投入',
  returnLeverBtn: '返却ボタンを押す',
  returnCoinsBtn: (yen) => `返却 ¥${yen}`,
  coinsReturnedToast: (yen, count) => `¥${yen}（${count}枚）返却しました`,
  coinRejectClearedToast: '硬貨を取り出しました。もう一度投入してね！',
  noCoinsToReturnToast: 'まだコインが投入されていません',
  cantReturnTurningToast: '回転中は返却できません',
  autoRefundToast: (yen) => `未使用の ¥${yen} を返却しました`,
  hudCoinsLabel: (n) => `100円玉 ×${n}`,
  hudBillsLabel: (n) => `千円札 ×${n}`,
  walletTrayTitle: '手持ちコイン',
  walletInsertedLabel: (paid, total) => `投入 ${paid}/${total}枚`,
  walletNeedCoinsShort: 'コイン不足',
  walletQuickExchange: 'すぐ両替',
  crankHint: '時計回りにハンドルを回そう（ドラッグ / ホイール / 長押し）',
  holdToTurnBtn: '長押し回転',
  jamAlert: '少し引っかかった！本体を軽くトントンしよう',
  jamClearedToast: 'カチッ！引っかかり解消',
  tapToUnjamBtn: '軽くトントン！',
  needCoinsHint: 'コイン不足！両替するかフリープレイを入にしてね',
  goChangerBtn: '両替機へ',
  openFlapBtn: '取り出す！',
  popCapsuleBtn: 'タップで開封',
  droppingHint: 'カプセル落下中…',
  pendingResumeHint: '取出口に未開封カプセルが残っています！',
  pullAgainBtn: 'もう一回！',
  keepBtn: 'コレクションへ',
  sellDupBtn: (yen) => `ダブり買取 +¥${yen}`,
  soldToast: (yen) => `買取成立 +¥${yen}！`,
  refillBtn: (total) => `店員補充（${total}個補給）`,
  refillingHint: '補充中…',
  newStamp: '初ゲット！',
  dupBadge: (owned) => `所持 ×${owned}`,
  bookletTitle: 'ミニブック図鑑',
  completeStamp: 'コンプリート！',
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
    crt_desk: 'ブラウン管デスク',
  },
  crtNames: {
    raw: 'ドット原画',
    trinitron: '88 トリニトロン',
    astro: '95 アストロ',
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
  stepLabels: ['① 投入', '② 回す', '③ 取出', '④ 開封'],
  shopHoverHint: 'マシンを選んでアップで遊べます（右端に回収箱）',
  shopEnterBtn: (code, price) => `${code} で遊ぶ（¥${price}）`,
  signShopTitle: 'ガチャ難波',
  signEraSub: {
    '1992': '黄金電気街',
  },
  canvasChanger: '両替機',
  canvasChangerSub: '千円→百円',
  canvasTopUp: 'お小遣い',
  canvasNoBills: '札不足',
  canvasBin: '空カプセル',
  canvasSoon: '調整中',
  canvasSoonSub: '近日入荷',
  canvasCoinOnly: '百円専用',
  canvasReturnBtn: '返却',
  canvasTurn: '回す',
  canvasPush: '押す',
  canvasTake: '取り出す',
  canvasPop: 'タップで開封',
  canvasSoldOut: 'うりきれ',
  canvasLowStock: '残',
  canvasLineupTitle: 'ラインナップ',
  canvasAllDone: 'コンプ！',
  canvasAllSeries: (count) => `全${count}種`,
  canvasSetWord: '図鑑',
  canvasStockWord: '残',
  canvasFlagPopular: '人気！',
  canvasFlagNew: '新入荷！',
  canvasCoinSlotArrow: 'コイン投入口→',
  canvasBannerSub: '難波ガチャジャングル',
  canvasBannerDeal: '高額買取・免税・上階ホビー館',
  canvasApplianceSign: '家電',
  canvasCaution: '注意',
  canvasTurnGuide: '右へ回す',
  canvasCoinUnit: 'まい',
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

import type { CrtMode, EraId, LocaleCode, Rarity, ShelfBackdrop } from '../content/machines/schema.ts';

export interface UiStrings {
  pageTitle: string;
  brandShort: string;
  appTitle: string;
  appEraLine: string;
  pressStart: string;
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
  walletInsertedLabel: (paid: number, total: number) => string;
  walletNeedCoinsShort: string;
  walletQuickExchange: string;
  holdToTurnBtn: string;
  jamAlert: string;
  jamClearedToast: string;
  tapToUnjamBtn: string;
  needCoinsHint: string;
  openFlapBtn: string;
  popCapsuleBtn: string;
  droppingHint: string;
  pendingResumeHint: string;
  pullAgainBtn: string;
  keepBtn: string;
  sellDupBtn: (yen: number) => string;
  noBuybackTag: string;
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
  randomOdds: (pct: string) => string;
  shelfTitle: string;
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
  canvasMegaPoolOmitted: (total: number, omitted: number) => string;
  canvasMegaPoolRate: (pct: string) => string;
  bookletFilterAll: (n: number) => string;
  bookletFilterOwned: (n: number) => string;
  bookletPageInfo: (page: number, totalPages: number) => string;
  bookletEmptyFilter: string;
  canvasApplianceSign: string;
  canvasCaution: string;
  canvasTurnGuide: string;
  canvasYenUnit: string;
  canvasCoinUnit: string;
}

const ZH_TW: UiStrings = {
  pageTitle: '難波扭蛋館',
  brandShort: '難波扭蛋館',
  appTitle: '難波扭蛋館',
  appEraLine: '大阪・日本橋',
  pressStart: '進入店內',
  tabStreet: '店內',
  tabBooklet: '蛋紙圖鑑',
  tabShelf: '展示櫃',
  settings: '設定',
  freePlay: '無限投幣',
  freePlayChip: '無限投幣 ∞',
  freePlayOn: '無限投幣：開',
  freePlayOff: '一般模式',
  langModeGroup: '語言・模式',
  saveGroup: '存檔管理',
  weatherLabel: '時段',
  crtLabel: '畫面模式',
  audioLabel: '音效與音樂',
  langToggle: '日本語',
  sfxLabel: '音效',
  bgmLabel: '音樂',
  toggleOn: '開',
  toggleOff: '關',
  exportSave: '匯出存檔',
  importSave: '匯入存檔',
  resetSave: '清除存檔',
  resetConfirm: '要將所有收藏與存檔資料初始化嗎？',
  close: '關閉',
  backToStreet: '回店內',
  changerTitle: '兌幣機',
  exchangeBtn: '換幣 ¥1000→10枚',
  exchangeShortBtn: '換幣 ¥1000',
  topUpBtn: '零用錢 +¥1000',
  topUpShortBtn: '領 +¥1000',
  topUpToast: '獲得零用錢 ¥1,000！',
  needBillsForExchangeToast: '手邊沒有千圓鈔了。',
  exchangeToast: '兌換了 10 枚百圓硬幣。',
  emptyBinLabel: '空殼回收箱',
  emptyBinToast: '空蛋殼投入回收箱了。',
  comingSoonTitle: '本機台調整中。',
  stockLeft: (left, total) => `剩 ${left}/${total}`,
  lowStock: '所剩不多',
  soldOut: '售罄',
  insertCoinBtn: (needed, price) => `投入 ¥100（${price - needed}/${price}）`,
  freeUnlockBtn: '免費投幣',
  coinRejected: '硬幣被退回了，按「返却」重投。',
  returnLeverBtn: '按返却重投',
  returnCoinsBtn: (yen) => `退幣 ¥${yen}`,
  coinsReturnedToast: (yen, count) => `退還 ¥${yen}（${count}枚）。`,
  coinRejectClearedToast: '已取出退幣，請重新投幣。',
  noCoinsToReturnToast: '尚未投入硬幣。',
  cantReturnTurningToast: '旋轉中無法退幣。',
  autoRefundToast: (yen) => `已退還未使用的 ¥${yen}。`,
  hudCoinsLabel: (n) => `百圓幣 ×${n}`,
  hudBillsLabel: (n) => `千圓鈔 ×${n}`,
  walletInsertedLabel: (paid, total) => `已投 ${paid}/${total}枚`,
  walletNeedCoinsShort: '硬幣不足',
  walletQuickExchange: '立即換幣',
  holdToTurnBtn: '按住旋轉',
  jamAlert: '好像卡住了！輕拍機身試試。',
  jamClearedToast: '咔噠！卡蛋排除了。',
  tapToUnjamBtn: '輕拍機身',
  needCoinsHint: '百圓硬幣不足。',
  openFlapBtn: '取出扭蛋',
  popCapsuleBtn: '掰開蛋殼',
  droppingHint: '滾落中…',
  pendingResumeHint: '取出口還留著一顆蛋。',
  pullAgainBtn: '再轉一次',
  keepBtn: '收進收藏',
  sellDupBtn: (yen) => `重複換金 +¥${yen}`,
  noBuybackTag: '中古拒收（無法換金）',
  soldToast: (yen) => `換得 ¥${yen}。`,
  refillBtn: (total) => `店員補貨（${total}顆）`,
  refillingHint: '補貨中…',
  newStamp: '初入手',
  dupBadge: (owned) => `持有 ×${owned}`,
  bookletTitle: '蛋紙圖鑑',
  completeStamp: '全種類制霸！',
  lockedName: '？？？',
  ownedCount: (n) => `×${n}`,
  stockOdds: (stock, total) => `封入 ${stock}/${total}`,
  randomOdds: (pct) => `純隨機 約${pct}%`,
  shelfTitle: '個人展示櫃',
  shelfClearSlot: '清空',
  shelfEmpty: '空位',
  shelfPickTitle: '選擇擺放的收藏',
  shelfBackdrops: {
    wood: '昭和木架',
    acrylic: '壓克力階梯',
    crt_desk: '電腦書桌',
  },
  crtNames: {
    raw: '原始點陣',
    trinitron: '映像管',
    astro: '街機框體',
  },
  rarityNames: {
    N: '普通',
    R: '稀有',
    SR: '超稀有',
    SECRET: '秘藏',
  },
  totalPullsLabel: (n) => `累計 ${n} 回`,
  saveImported: '已讀入存檔。',
  saveImportFail: '存檔格式無效。',
  stationChanger: '兌幣機',
  stationSoon: '調整中',
  noOwnedForShelf: '尚未入手任何扭蛋。',
  stepLabels: ['① 投幣', '② 旋轉', '③ 取蛋', '④ 開封'],
  shopEnterBtn: (code, price) => `前往 ${code}（¥${price}）`,
  signShopTitle: '難波扭蛋館',
  signEraSub: {
    '1992': '大阪・日本橋電氣街',
  },
  canvasChanger: '両替機',
  canvasChangerSub: '千圓→百圓',
  canvasTopUp: '零用錢',
  canvasNoBills: '缺紙鈔',
  canvasBin: '空殼回收',
  canvasSoon: '調整中',
  canvasSoonSub: '近日入荷',
  canvasCoinOnly: '百圓専用',
  canvasReturnBtn: '返却',
  canvasTurn: '旋轉',
  canvasPush: '押す',
  canvasTake: '點此取蛋',
  canvasPop: '點擊掰開',
  canvasSoldOut: '售罄',
  canvasLowStock: '剩',
  canvasLineupTitle: '本機陣容',
  canvasAllDone: '全套制霸',
  canvasAllSeries: (count) => `全${count}種`,
  canvasSetWord: '進度',
  canvasStockWord: '剩餘',
  canvasFlagPopular: '人氣！',
  canvasFlagNew: '新入荷！',
  canvasCoinSlotArrow: '投幣口→',
  canvasBannerSub: '難波扭蛋館',
  canvasBannerDeal: '中古收購・玩具樓層',
  canvasMegaPoolOmitted: (total, omitted) => `全${total}種（其餘${omitted}種省略）`,
  canvasMegaPoolRate: (pct) => `達成率 ${pct}% · 詳見蛋紙圖鑑`,
  bookletFilterAll: (n) => `全部 (${n})`,
  bookletFilterOwned: (n) => `已入手 (${n})`,
  bookletPageInfo: (page, totalPages) => `第 ${page} / ${totalPages} 頁`,
  bookletEmptyFilter: '此分類尚無收藏。',
  canvasApplianceSign: '家電',
  canvasCaution: '注意',
  canvasTurnGuide: '投幣右轉',
  canvasYenUnit: '圓',
  canvasCoinUnit: '枚',
};

const JA: UiStrings = {
  pageTitle: 'ガチャ難波',
  brandShort: 'ガチャ難波',
  appTitle: 'ガチャ難波',
  appEraLine: '大阪・日本橋',
  pressStart: '店内へ',
  tabStreet: '店内',
  tabBooklet: 'ミニブック',
  tabShelf: 'マイ棚',
  settings: '設定',
  freePlay: 'フリープレイ',
  freePlayChip: 'フリー ∞',
  freePlayOn: 'フリープレイ：入',
  freePlayOff: '通常モード',
  langModeGroup: '言語・モード',
  saveGroup: 'セーブ管理',
  weatherLabel: '時間帯',
  crtLabel: '画面',
  audioLabel: 'サウンド',
  langToggle: '繁體中文',
  sfxLabel: '効果音',
  bgmLabel: '音楽',
  toggleOn: '入',
  toggleOff: '切',
  exportSave: '書き出し',
  importSave: '読み込み',
  resetSave: '初期化',
  resetConfirm: 'コレクションとセーブデータをすべて初期化しますか？',
  close: '閉じる',
  backToStreet: '店内へ',
  changerTitle: '両替機',
  exchangeBtn: '両替 ¥1000→10枚',
  exchangeShortBtn: '両替 ¥1000',
  topUpBtn: 'おこづかい +¥1000',
  topUpShortBtn: '補充 +¥1000',
  topUpToast: 'おこづかい ¥1,000 をもらった！',
  needBillsForExchangeToast: '千円札がありません。',
  exchangeToast: '100円玉10枚に両替した！',
  emptyBinLabel: '空カプセル回収箱',
  emptyBinToast: '空カプセルを回収箱に入れた。',
  comingSoonTitle: 'ただいま調整中です。',
  stockLeft: (left, total) => `残 ${left}/${total}`,
  lowStock: '残りわずか',
  soldOut: 'うりきれ',
  insertCoinBtn: (needed, price) => `100円投入（${price - needed}/${price}）`,
  freeUnlockBtn: 'フリー投入',
  coinRejected: '硬貨が戻った。「返却」を押して入れ直そう。',
  returnLeverBtn: '返却を押す',
  returnCoinsBtn: (yen) => `返却 ¥${yen}`,
  coinsReturnedToast: (yen, count) => `¥${yen}（${count}枚）返却した。`,
  coinRejectClearedToast: '戻った硬貨を取り出した。',
  noCoinsToReturnToast: '硬貨が入っていません。',
  cantReturnTurningToast: '回転中は返却できません。',
  autoRefundToast: (yen) => `未使用の ¥${yen} を返却した。`,
  hudCoinsLabel: (n) => `100円玉 ×${n}`,
  hudBillsLabel: (n) => `千円札 ×${n}`,
  walletInsertedLabel: (paid, total) => `投入 ${paid}/${total}枚`,
  walletNeedCoinsShort: 'コイン不足',
  walletQuickExchange: 'すぐ両替',
  holdToTurnBtn: '長押しで回す',
  jamAlert: '詰まったみたい！本体を軽く叩こう。',
  jamClearedToast: 'カタン！詰まりが直った。',
  tapToUnjamBtn: '軽く叩く',
  needCoinsHint: '100円玉が足りません。',
  openFlapBtn: '取り出す',
  popCapsuleBtn: 'カプセルを開ける',
  droppingHint: '落下中…',
  pendingResumeHint: '取出口にカプセルが残っています。',
  pullAgainBtn: 'もう一回',
  keepBtn: 'しまう',
  sellDupBtn: (yen) => `ダブり買取 +¥${yen}`,
  noBuybackTag: 'ダブり買取不可',
  soldToast: (yen) => `¥${yen} で買い取ってもらった。`,
  refillBtn: (total) => `店員に補充を頼む（${total}個）`,
  refillingHint: '補充中…',
  newStamp: '初ゲット',
  dupBadge: (owned) => `所持 ×${owned}`,
  bookletTitle: 'ミニブック',
  completeStamp: 'コンプリート！',
  lockedName: '？？？',
  ownedCount: (n) => `×${n}`,
  stockOdds: (stock, total) => `封入 ${stock}/${total}`,
  randomOdds: (pct) => `完全ランダム 約${pct}%`,
  shelfTitle: 'マイ棚',
  shelfClearSlot: '外す',
  shelfEmpty: '空き',
  shelfPickTitle: '飾るアイテムを選択',
  shelfBackdrops: {
    wood: '昭和木製ラック',
    acrylic: 'アクリルひな壇',
    crt_desk: 'ブラウン管デスク',
  },
  crtNames: {
    raw: 'ドット原画',
    trinitron: 'ブラウン管',
    astro: '筐体モニター',
  },
  rarityNames: {
    N: 'ノーマル',
    R: 'レア',
    SR: '激レア',
    SECRET: 'シークレット',
  },
  totalPullsLabel: (n) => `通算 ${n} 回`,
  saveImported: 'セーブを読み込みました。',
  saveImportFail: 'セーブ形式が無効です。',
  stationChanger: '両替機',
  stationSoon: '調整中',
  noOwnedForShelf: 'まだ飾れるアイテムがありません。',
  stepLabels: ['① 投入', '② 回す', '③ 取出', '④ 開封'],
  shopEnterBtn: (code, price) => `${code} で遊ぶ（¥${price}）`,
  signShopTitle: 'ガチャ難波',
  signEraSub: {
    '1992': '大阪・日本橋でんでんタウン',
  },
  canvasChanger: '両替機',
  canvasChangerSub: '千円→百円',
  canvasTopUp: 'おこづかい',
  canvasNoBills: '札なし',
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
  canvasCoinSlotArrow: '投入口→',
  canvasBannerSub: 'ガチャ難波',
  canvasBannerDeal: '中古買取・ホビー売場',
  canvasMegaPoolOmitted: (total, omitted) => `全${total}種（他${omitted}種省略）`,
  canvasMegaPoolRate: (pct) => `達成率 ${pct}%・ミニブック参照`,
  bookletFilterAll: (n) => `すべて (${n})`,
  bookletFilterOwned: (n) => `入手済み (${n})`,
  bookletPageInfo: (page, totalPages) => `${page} / ${totalPages} 頁`,
  bookletEmptyFilter: '該当するコレクションがありません。',
  canvasApplianceSign: '家電',
  canvasCaution: '注意',
  canvasTurnGuide: '右へ回す',
  canvasYenUnit: '円',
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

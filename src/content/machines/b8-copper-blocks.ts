import type { CapsuleItemDefinition, LocaleText, MachineDefinition } from './schema.ts';
import {
  COPPER_NON_OX_SHAPES,
  COPPER_OXIDIZABLE_SHAPES,
  COPPER_OX_STAGES,
} from '../copperBlockSprites.ts';
import type { CopperOxStage, CopperShapeDef } from '../copperBlockSprites.ts';

const NON_OX_FLAVORS: Record<string, LocaleText> = {
  ingot: {
    zhTW: '九個合成成塊，挖一次礦就能堆滿整座倉庫。中古店門口掛著牌子：「銅錠多到當磚頭墊桌腳，拒收。」',
    ja: '9個でブロック化。洞窟を1周するだけでチェストが埋まるため、中古屋は「銅インゴット買取不可」の張り紙を出した。',
  },
  raw_block: {
    zhTW: '九顆粗銅壓成一塊，長得像發霉的柑橘奶油蛋糕。因為不能氧化所以塞在 N 池當守門員。',
    ja: '銅の原石9個を固めた謎の塊。見た目はちょっとカビたミカン。酸化しないのでノーマル枠の門番を担当中。',
  },
  torch: {
    zhTW: '1.21.9 銅器時代登場的綠色火焰火把！看起來很帥，但在 ¥100 扭蛋池裡跟銅錠一樣常駐堵門。',
    ja: '1.21.9で追加された緑の炎の松明。見た目はカッコいいが、¥100ガチャの底を埋める常連でもある。',
  },
  axe: {
    zhTW: '本來是用來給銅方塊刮蠟除鏽的功臣，結果工廠連斧頭本人也塞進扭蛋機裡湊數了。',
    ja: '本来は錆止めを剥がしたり酸化を削るための功労者。なのに工場は斧までカプセルに詰めて水増ししてきた。',
  },
  ore_stone: {
    zhTW: '一鎬下去噴出一整把粗銅，讓所有想挖鐵礦的玩家都發出失望的嘆息。',
    ja: '鉄かと思って掘ったら大量の原石が飛び出し、世界中のクラフターに静かな溜息をつかせた名物鉱石。',
  },
  ore_deepslate: {
    zhTW: '換了深色石頭底皮的銅礦石。背景變暗了，但掉出來的東西還是同樣廉價。',
    ja: '下地が深層岩になっただけの銅鉱石。背景はシブくなったが、出てくる銅の価値は変わらない。',
  },
  raw_copper: {
    zhTW: '連燒都還沒燒過的粗銅塊。店內附註：沒有熔爐，不接受退換貨。',
    ja: 'まだ精錬すらしていない生の原石。なお店内にカマドは置いていないので各自で焼いてください。',
  },
  nugget: {
    zhTW: '九分之一錠銅錠，價值大概比裝它的塑膠扭蛋殼還便宜一點點。',
    ja: '銅インゴットの9分の1。たぶん包んでいるプラスチックのカプセルの方が製造コストは高い。',
  },
  spyglass: {
    zhTW: '拿銅錠跟紫水晶做出來的望遠鏡，適合用來確認對面那顆「塗蠟款」到底跟未塗蠟的有什麼差別。',
    ja: '紫水晶と銅で作る望遠鏡。遠くの銅ブロックに錆止めが塗ってあるか凝視するためにどうぞ。',
  },
  brush: {
    zhTW: '考古專用的小刷子，可惜拿它刷這台扭蛋機不會刷出鑽石，只會刷出更多銅階梯。',
    ja: '考古学用のブラシ。残念ながらこのガチャを払ってもダイヤは出ず、出てくるのは銅の階段だけ。',
  },
  sword: {
    zhTW: '介於石劍跟鐵劍之間的尷尬戰力。如果剛好缺三顆鐵錠，勉強能先頂著用五分鐘。',
    ja: '石と鉄のあいだに滑り込んだ微妙な強さ。鉄がどうしても足りない最初の5分間だけ輝く剣。',
  },
  pickaxe: {
    zhTW: '雖然亮度閃亮亮，但遇到鑽石礦還是只能乾瞪眼。建議拿去繼續挖更多銅礦石。',
    ja: 'ピカピカだがダイヤ鉱石は掘れない悲しきツルハシ。せめて周りの銅鉱石でも掘っておこう。',
  },
  shovel: {
    zhTW: '用來挖沙子的銅鍬，聽說把沙子燒成玻璃就能看到外面滿滿都是氧化的銅方塊。',
    ja: '砂を掘る銅のシャベル。砂を焼いてガラス窓にすれば、外で錆びていく銅の海を眺められる。',
  },
  hoe: {
    zhTW: '連在方塊世界都很少人認真合成的銅鋤，轉出來的那一刻整個賣場都安靜了兩秒。',
    ja: '本家でもまず作られない銅のクワ。カプセルが開いた瞬間、売場が一瞬だけ静まり返った。',
  },
  helmet: {
    zhTW: '亮橘色銅頭盔，戴出門很容易在雷雨天成為整條街最顯眼的目標。',
    ja: '鮮やかなオレンジ色の銅兜。雷雨の日にかぶって出歩くと、とても目立つらしい。',
  },
  horse_armor: {
    zhTW: '連馬都有銅鎧甲了，但中古回收箱依然冷酷地寫著：「本店拒收一切銅製品。」',
    ja: '馬まで銅装備を着る時代。しかし中古買取カウンターは「銅製品一切不可」のままだった。',
  },
};

const UNWAXED_STAGE_FLAVORS: readonly LocaleText[] = [
  {
    zhTW: '剛出廠的亮橘色原銅，還沒有塗蠟！擺在展示櫃裡總覺得明天起床就會自己長出綠斑。',
    ja: '工場出荷直後のピカピカな未酸化状態。ただし錆止めなし。明日になったら勝手に緑色になっている気がする。',
  },
  {
    zhTW: '第一階段「斑駁」！開始泛出幾顆說不清是霉斑還是復古感的小點點，依然沒有塗蠟。',
    ja: '酸化第1段階の「風化」。サビなのか味なのか微妙な斑点が出始めたが、まだ錆止めは塗っていない。',
  },
  {
    zhTW: '第二階段「鏽蝕」！青綠色已經快蓋過橘棕色了。沒塗蠟的下場就是離完全變綠只剩一步。',
    ja: '酸化第2段階の「錆び」。青緑が半分以上を占領した。このまま放置すれば立派な緑色の置物になる。',
  },
  {
    zhTW: '完全體「氧化」青綠銅！恭喜它終於不用擔心再變色了——因為已經沒辦法更綠了。',
    ja: '完全体「酸化」。ついに青緑色になりきった。もうこれ以上錆びないという意味では実質永久保証。',
  },
];

const WAXED_SR_FLAVORS: readonly LocaleText[] = [
  {
    zhTW: '閃過超稀有金光！結果只是在未塗蠟款右上角多塗了 3 像素蜜脾反光，公式還硬算成另一格圖鑑☆',
    ja: '激レア金演出！……でも中身は未塗装版の右上にハニカムの艶を3ドット足しただけ。しっかり別枠です☆',
  },
  {
    zhTW: '爆出 SR！工廠師傅刷了一層蜂蠟就敢直接升格超稀有，不湊到螢幕十公分內根本分不出差別。',
    ja: 'SR当選！ハニカムをひと塗りしただけで激レア昇格。画面に顔を近づけないと違いが分からない問題作。',
  },
  {
    zhTW: '官方「×8 注水大法」的傑作！名稱多了一整串前綴，外觀幾乎零變化，圖鑑格數卻堂堂 +1。',
    ja: '公式「×8 水増し術」の結晶！名前だけ異様に長くなって見た目はほぼ同じ。でも図鑑は+1進みます。',
  },
  {
    zhTW: '給已經完全氧化、原本就不會再變色的銅再塗上一層蠟！這份多此一舉的堅持令人肅然起敬。',
    ja: 'もう完全に酸化して二度と錆びない銅に、あえて錆止めを塗布！その無駄な几帳面さに敬礼。',
  },
];

function buildOxidizableName(
  shape: CopperShapeDef,
  oxStage: CopperOxStage,
  waxed: boolean,
): LocaleText {
  const stage = COPPER_OX_STAGES[oxStage];
  if (shape.id === 'block') {
    if (oxStage === 0) {
      return {
        zhTW: waxed ? '塗蠟的銅方塊' : '銅方塊',
        ja: waxed ? '錆止めされた銅ブロック' : '銅ブロック',
      };
    }
    const baseZh = `${stage.zhTWPrefix}銅`;
    const baseJa = `${stage.jaPrefix}銅`;
    return {
      zhTW: waxed ? `塗蠟的${baseZh.replace(/的$/, '')}銅` : baseZh,
      ja: waxed ? `錆止めされた${baseJa}` : baseJa,
    };
  }

  const zhPrefix = waxed
    ? `塗蠟的${stage.zhTWPrefix.replace(/的$/, '')}`
    : stage.zhTWPrefix;
  return {
    zhTW: `${zhPrefix}${shape.zhTW}`,
    ja: `${waxed ? '錆止めされた' : ''}${stage.jaPrefix}${shape.ja}`,
  };
}

function buildOxidizableFlavor(
  shape: CopperShapeDef,
  oxStage: CopperOxStage,
  waxed: boolean,
): LocaleText {
  if (shape.id === 'cut_stairs') {
    if (waxed && oxStage === 1) {
      return {
        zhTW: '名震方塊界的最長名稱常規形態！英文原版曾經長達 41 字元，日文更是念到讓人缺氧的 22 字「錆止めされた風化した切り込み入りの銅の階段」。',
        ja: '界隈を震撼させた伝説の激長ブロック名！一度息を吸わないと読み切れない22文字の暴力。しかも見た目は未塗装とほぼ一緒。',
      };
    }
    if (!waxed && oxStage === 0) {
      return {
        zhTW: '所有「×8 注水」傳說的起點。它現在名字還很短，但在接下來的 7 個變體裡會越長越失控。',
        ja: 'すべてはここから始まった。今はまだ普通の長さだが、残り7種のバリエーションで名前が暴走していく。',
      };
    }
  }

  if (shape.id === 'bulb_lit') {
    const levels = [15, 12, 8, 4] as const;
    const lv = levels[oxStage];
    return {
      zhTW: `點亮狀態的${waxed ? '塗蠟' : ''}銅燈！亮度會隨著氧化從 15 掉到 4，這顆目前是亮度 ${lv}${waxed ? '，用蜜脾鎖住這份亮度了！' : '，不塗蠟的話遲早會暗到像停電。'}`,
      ja: `点灯中の${waxed ? '錆止め済み' : ''}銅の電球！酸化するほど光量が15→4へ落ちる厄介仕様（現在は明るさ${lv}）。${waxed ? 'ハニカムでこの明るさを固定済み。' : '放置するとどんどん暗くなる。'}`,
    };
  }

  if (shape.id === 'lightning_rod') {
    return waxed
      ? {
          zhTW: '1.21.9 之後連避雷針都能生鏽塗蠟了！不過雷劈下來的瞬間還是會把周圍的銅一口氣除鏽歸零。',
          ja: '1.21.9からは避雷針まで錆びて錆止め可能に！ただし雷が落ちると周囲の酸化は容赦なくリセットされる。',
        }
      : {
          zhTW: '本來是替建築擋雷的功臣，後來官方突然決定「乾脆也讓避雷針一起氧化×8 湊圖鑑吧」。',
          ja: '建物へ雷が落ちるのを防ぐ名設備。なのに公式が「ついでに避雷針も8種類に増やそう」と決めてしまった。',
        };
  }

  if (shape.id === 'golem_statue') {
    return {
      zhTW: waxed
        ? '給已經僵成雕像的銅魔像再刷上一層蜜脾。它永遠不會再幫你整理箱子了，但至少綠得很安詳。'
        : '忘記塗蠟的銅魔像最終命運——原地徹底氧化，變成一尊靜靜站在角落的復古銅像。',
      ja: waxed
        ? 'すでに像として固まったカッパーゴーレムに念のため錆止めを塗布。もう仕分けはしないが保存状態は完璧。'
        : '錆止めを塗り忘れたカッパーゴーレムの末路。もうチェストを整理することなく、静かな緑の置物となった。',
    };
  }

  const pool = waxed ? WAXED_SR_FLAVORS : UNWAXED_STAGE_FLAVORS;
  return pool[oxStage];
}

function formatNo(index: number): string {
  return String(index).padStart(3, '0');
}

function buildCopperBlockItems(): CapsuleItemDefinition[] {
  const items: CapsuleItemDefinition[] = [];

  // 1. N (16 items, weight 325 each = 5,200 / 52.00%): non-oxidizing copper gear & ore junk
  for (const shape of COPPER_NON_OX_SHAPES) {
    items.push({
      id: `b8_copper_${shape.id}`,
      no: formatNo(items.length + 1),
      rarity: 'N',
      name: { zhTW: shape.zhTW, ja: shape.ja },
      flavor: NON_OX_FLAVORS[shape.id],
      stockCount: 0,
      dropWeight: 325,
      sellPriceYen: 0,
      shell: {
        topColor: '#d97343',
        bottomColor: '#444b57',
        translucent: true,
      },
      visual: {
        spriteId: `mc_copper:${shape.id}:0:0:none`,
        accentColor: '#d97343',
      },
    });
  }

  // 2. R (64 items, weight 52 each = 3,328 / 33.28%): 16 oxidizable shapes × 4 stages (unwaxed)
  for (const shape of COPPER_OXIDIZABLE_SHAPES) {
    for (const stage of COPPER_OX_STAGES) {
      items.push({
        id: `b8_r_${shape.id}_${stage.id}`,
        no: formatNo(items.length + 1),
        rarity: 'R',
        name: buildOxidizableName(shape, stage.index, false),
        flavor: buildOxidizableFlavor(shape, stage.index, false),
        stockCount: 0,
        dropWeight: 52,
        sellPriceYen: 0,
        shell: {
          topColor: stage.shellHex,
          bottomColor: '#444b57',
          translucent: true,
        },
        visual: {
          spriteId: `mc_copper:${shape.id}:${stage.index}:0:none`,
          accentColor: stage.shellHex,
        },
      });
    }
  }

  // 3. SR (64 items, weight 20 each = 1,280 / 12.80%): 16 oxidizable shapes × 4 stages (waxed)
  for (const shape of COPPER_OXIDIZABLE_SHAPES) {
    for (const stage of COPPER_OX_STAGES) {
      items.push({
        id: `b8_sr_${shape.id}_${stage.id}_waxed`,
        no: formatNo(items.length + 1),
        rarity: 'SR',
        name: buildOxidizableName(shape, stage.index, true),
        flavor: buildOxidizableFlavor(shape, stage.index, true),
        stockCount: 0,
        dropWeight: 20,
        sellPriceYen: 0,
        shell: {
          topColor: stage.shellHex,
          bottomColor: '#f2b938',
          translucent: true,
        },
        visual: {
          spriteId: `mc_copper:${shape.id}:${stage.index}:1:none`,
          accentColor: '#f2b938',
        },
      });
    }
  }

  // 4. SECRET (6 items, weight 32 each = 192 / 1.92%): retired snapshot legend & parody memes
  const secrets: readonly {
    id: string;
    spriteId: string;
    topColor: string;
    name: LocaleText;
    flavor: LocaleText;
  }[] = [
    {
      id: 'b8_secret_wlwccs',
      spriteId: 'mc_copper:cut_stairs:1:1:snapshot',
      topColor: '#b58468',
      name: {
        zhTW: '塗蠟的輕度風化切製銅階梯',
        ja: '錆止めされた少し風化した切り込み入りの銅の階段',
      },
      flavor: {
        zhTW: '傳說中快照 20w45a 絕版原典！英文原名「Waxed Lightly Weathered Cut Copper Stairs」足足 41 字元，後來連官方都嫌太長才改短。',
        ja: '幻の20w45a原典！「Waxed Lightly Weathered Cut Copper Stairs」の41文字は後に公式自身も長すぎると諦めて改名した聖遺物。',
      },
    },
    {
      id: 'b8_secret_polished_waxed_slab',
      spriteId: 'mc_copper:cut_slab:0:1:polished',
      topColor: '#e07a4f',
      name: {
        zhTW: '拋光的塗蠟的銅製台階',
        ja: '磨かれた錆止めされた銅のハーフブロック',
      },
      flavor: {
        zhTW: '點菜玩家指定夢幻逸品！工匠錯把安山岩拋光機拿去磨銅半磚，閃到能當鏡子照，臨走前還順手補抹了一層蜜脾。',
        ja: 'リクエスト直撃の幻の逸品！職人がうっかり安山岩用の研磨機で銅ハーフブロックを鏡面仕上げし、仕上げにハニカムまで塗った一作。',
      },
    },
    {
      id: 'b8_secret_double_waxed_stairs',
      spriteId: 'mc_copper:cut_stairs:2:1:double_wax',
      topColor: '#6ca689',
      name: {
        zhTW: '雙重塗蠟的鏽蝕切製銅階梯',
        ja: '二重錆止めされた錆びた切り込み入りの銅の階段',
      },
      flavor: {
        zhTW: '蜂蜜蠟厚到都從階梯邊緣滴下來了！就算拿銅斧刮蠟也要揮兩次，物理意義上的「雙倍保險」。',
        ja: 'ハニカムを塗りすぎて階段の縁から滴り落ちている！斧で剥がすのも2回必要そうな、過剰な二重コーティング。',
      },
    },
    {
      id: 'b8_secret_lightning_reset',
      spriteId: 'mc_copper:cut_block:0:0:lightning',
      topColor: '#e07a4f',
      name: {
        zhTW: '遭雷劈瞬間除鏽的氧化切製銅方塊',
        ja: '落雷で一瞬だけ新品に戻った酸化した切り込み入りの銅',
      },
      flavor: {
        zhTW: '原本綠得發亮，結果出廠前一毫秒劈了道雷直接還原成亮橘色，標籤機卻來不及改名只好硬塞進秘藏格。',
        ja: '出荷0.001秒前に落雷を受けて新品のオレンジに戻ってしまったが、ラベルを印刷し直すのが面倒なのでシークレット扱い。',
      },
    },
    {
      id: 'b8_secret_golem_star',
      spriteId: 'mc_copper:golem_statue:3:1:star_pose',
      topColor: '#4fa78b',
      name: {
        zhTW: '塗蠟的氧化銅魔像雕像（星形姿勢）',
        ja: '錆止めされた酸化したカッパーゴーレムの像（スター）',
      },
      flavor: {
        zhTW: '大字型定格的銅魔像！主人忘記塗蠟讓它綠透石化後，才慌慌張張補刷一層蠟留念，堪稱年度最遲來的亡羊補牢。',
        ja: '大の字ポーズで完全硬直したカッパーゴーレム。完全に緑になってから慌てて錆止めを塗った、今年一番遅すぎる保護処置。',
      },
    },
    {
      id: 'b8_secret_ultimate_buff',
      spriteId: 'mc_copper:cut_stairs:1:1:ultimate',
      topColor: '#b58468',
      name: {
        zhTW: '平滑裂紋雕紋苔蘚拋光塗蠟輕度風化切製銅階梯壓力板',
        ja: '滑らかなひび割れ模様入り苔むした磨かれた錆止め軽度風化切込銅階段感圧板',
      },
      flavor: {
        zhTW: '定語疊滿接龍的終極 Boss！把所有工藝前綴全部硬縫在同一塊銅階梯上，名字長到連蛋紙都快撐爆了。',
        ja: '修飾語しりとりの最終ボス！思いつく限りの加工名を1つの階段にねじ込んだ結果、ミニブックの枠から文字が飛び出しそう。',
      },
    },
  ];

  for (const s of secrets) {
    items.push({
      id: s.id,
      no: formatNo(items.length + 1),
      rarity: 'SECRET',
      name: s.name,
      flavor: s.flavor,
      stockCount: 0,
      dropWeight: 32,
      sellPriceYen: 0,
      shell: {
        topColor: s.topColor,
        bottomColor: '#ffd84d',
        translucent: true,
        glitter: true,
      },
      visual: {
        spriteId: s.spriteId,
        accentColor: '#ffd84d',
      },
    });
  }

  return items;
}

export const b8CopperBlocks: MachineDefinition = {
  id: 'b8-copper-blocks',
  code: 'B8',
  wallSlot: { row: 1, col: 7 },
  year: 1992,
  priceYen: 100,
  chassis: 'station_99',
  stockMode: 'random',
  drumCapacity: 30,
  theme: {
    body: '#f2decb',
    bodyShade: '#b87654',
    bodyHi: '#fff6ec',
    accent: '#4fa78b',
    dpBgTop: '#4a2518',
    dpBgBottom: '#23594d',
    dpBorder: '#f2c94c',
  },
  title: {
    zhTW: '方塊銅製品大全',
    ja: 'ブロック銅製品大全',
  },
  subtitle: {
    zhTW: '全150種・¥100不退不換氧化塗蠟地獄（含絕版最長名聖物）',
    ja: '全150種・¥100買取不可の酸化×錆止め地獄（幻の最長名含）',
  },
  makerStamp: {
    zhTW: '無限氧化重工',
    ja: '無限酸化重工',
  },
  posterUrl: './assets/art/poster-b8-copper.png',
  items: buildCopperBlockItems(),
};

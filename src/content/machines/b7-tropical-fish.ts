import type { CapsuleItemDefinition, LocaleText, MachineDefinition } from './schema.ts';
import { MC_DYE_COLORS, MC_FISH_PATTERNS } from '../tropicalFishSprites.ts';

interface PresetFishSpec {
  patternId: string;
  baseIdx: number;
  patIdx: number;
  name: LocaleText;
  flavor?: LocaleText;
}

/**
 * Exact bit-verified 22 Minecraft Java Edition COMMON_VARIANTS presets.
 * Ordered with the 4 most iconic colorful fish first for showcase & Page 1.
 */
const COMMON_FISH_PRESETS: readonly PresetFishSpec[] = [
  {
    patternId: 'kob',
    baseIdx: 1,
    patIdx: 0,
    name: { zhTW: '小丑魚', ja: 'クマノミ' },
    flavor: {
      zhTW: '橘白相間的人氣常客，不過因為出現率太高，轉十顆可能會拿到半桶都在找爸爸。',
      ja: '橙と白の定番アイドル。ただし排出率が高すぎて、回すたびにバケツの中がこの子だらけになる。',
    },
  },
  {
    patternId: 'flopper',
    baseIdx: 7,
    patIdx: 11,
    name: { zhTW: '藍唐王魚', ja: 'ナンヨウハギ' },
    flavor: {
      zhTW: '灰色身體配上藍色翅翼的經典名種，據說記憶力只有三秒，忘了自己其實是扭蛋常駐門神。',
      ja: '灰色の体に青いヒレが映える人気種。記憶力3秒らしく、自分が常連ハズレ枠なのを毎回忘れる。',
    },
  },
  {
    patternId: 'spotty',
    baseIdx: 6,
    patIdx: 3,
    name: { zhTW: '棉花糖鬥魚', ja: 'ベタ' },
    flavor: {
      zhTW: '粉紅底色配淺藍斑點，甜度高到讓人懷疑塗裝部是不是打翻了汽水糖漿。',
      ja: '桃色ボディに空色スポット。塗装班がクリームソーダのシロップをこぼしたみたいな甘口配色。',
    },
  },
  {
    patternId: 'brinely',
    baseIdx: 5,
    patIdx: 3,
    name: { zhTW: '女王神仙魚', ja: 'クイーンエンゼル' },
    flavor: {
      zhTW: '淺綠與淺藍交織的清爽派常客，雖然叫「女王」，但實際上是跟小丑魚一起排班的常見臉。',
      ja: '黄緑と空色のさわやか常連種。名前に「クイーン」と付くけど、実態はクマノミと同率の普段着枠。',
    },
  },
  {
    patternId: 'stripey',
    baseIdx: 1,
    patIdx: 7,
    name: { zhTW: '海葵魚', ja: 'アネモネ' },
  },
  {
    patternId: 'flopper',
    baseIdx: 7,
    patIdx: 7,
    name: { zhTW: '黑刺尾魚', ja: 'ヒレナガハギ' },
    flavor: {
      zhTW: '官方名明明寫著「黑」刺尾魚，實際配色卻是灰底＋灰紋！連一點黑色都沒有的傳奇命名詐欺。',
      ja: '英名は「Black Tang」なのに、実際は灰色×灰色の同色仕様。黒を一滴も使っていない伝説の命名詐欺。',
    },
  },
  {
    patternId: 'clayfish',
    baseIdx: 0,
    patIdx: 7,
    name: { zhTW: '蝴蝶魚', ja: 'チョウチョウウオ' },
  },
  {
    patternId: 'sunstreak',
    baseIdx: 11,
    patIdx: 7,
    name: { zhTW: '慈鯛', ja: 'シクリッド' },
  },
  {
    patternId: 'blockfish',
    baseIdx: 10,
    patIdx: 4,
    name: { zhTW: '紫黃雀鯛', ja: 'ルリスズメダイ' },
  },
  {
    patternId: 'clayfish',
    baseIdx: 0,
    patIdx: 14,
    name: { zhTW: '皇帝紅鯛', ja: 'フエダイ' },
  },
  {
    patternId: 'spotty',
    baseIdx: 0,
    patIdx: 4,
    name: { zhTW: '鬚鯛', ja: 'ヒメジ' },
  },
  {
    patternId: 'glitter',
    baseIdx: 0,
    patIdx: 7,
    name: { zhTW: '角蝶魚', ja: 'ツノダシ' },
  },
  {
    patternId: 'clayfish',
    baseIdx: 0,
    patIdx: 1,
    name: { zhTW: '華麗蝴蝶魚', ja: 'ハナグロチョウチョウウオ' },
  },
  {
    patternId: 'dasher',
    baseIdx: 9,
    patIdx: 6,
    name: { zhTW: '鸚哥魚', ja: 'ブダイ' },
  },
  {
    patternId: 'betty',
    baseIdx: 14,
    patIdx: 0,
    name: { zhTW: '赤慈鯛', ja: 'レッドシクリッド' },
  },
  {
    patternId: 'snooper',
    baseIdx: 7,
    patIdx: 14,
    name: { zhTW: '紅唇鳚', ja: 'アカメアマダイ' },
  },
  {
    patternId: 'blockfish',
    baseIdx: 14,
    patIdx: 0,
    name: { zhTW: '紅鯛魚', ja: 'レッドスナッパー' },
  },
  {
    patternId: 'flopper',
    baseIdx: 0,
    patIdx: 4,
    name: { zhTW: '馬鮁', ja: 'ツバメコノシロ' },
  },
  {
    patternId: 'kob',
    baseIdx: 14,
    patIdx: 0,
    name: { zhTW: '番茄小丑魚', ja: 'トマトクマノミ' },
    flavor: {
      zhTW: '把小丑魚的橘色模具直接浸進紅油漆桶的懶人量產款，連廠長都分不清誰才是原版。',
      ja: 'クマノミの金型をそのまま赤いペンキ缶にドボンした省エネ量産型。工場長も違いが分からない。',
    },
  },
  {
    patternId: 'sunstreak',
    baseIdx: 7,
    patIdx: 0,
    name: { zhTW: '鱗魨', ja: 'モンガラカワハギ' },
  },
  {
    patternId: 'dasher',
    baseIdx: 9,
    patIdx: 4,
    name: { zhTW: '黃尾鸚哥魚', ja: 'キビレブダイ' },
  },
  {
    patternId: 'flopper',
    baseIdx: 4,
    patIdx: 4,
    name: { zhTW: '黃刺尾魚', ja: 'キイロハギ' },
    flavor: {
      zhTW: '黃底配黃紋的純黃魚塊。塗裝部表示「省了一道印刷工序，但還是算進名種喔」。',
      ja: '黄色ボディに黄色模様の純イエロー仕様。塗装班曰く「1工程サボれたけど、ちゃんと名種扱いです」。',
    },
  },
];

const RANDOM_FLAVOR_TEMPLATES: readonly LocaleText[] = [
  {
    zhTW: '無名隨機變體！連官方都懶得取名字，只能在 3,072 格圖鑑裡多點亮 +0.03%。',
    ja: '名無しのランダム個体。公式も名前を付けるのを諦めたけど、図鑑はちゃんと +0.03% 進みます。',
  },
  {
    zhTW: '塗裝部把昨晚剩下的兩桶染料隨手倒在一起的奇蹟配色，建議裝進水桶當傳家寶。',
    ja: '塗装班が余り塗料2缶を勢いで混ぜた奇跡の配色。バケツに入れて家宝にしてください。',
  },
  {
    zhTW: '全圖鑑地獄裡的一粒沙。要是有人真的在現實或方塊世界集齊全部，請受本店一拜。',
    ja: 'コンプ地獄を構成する一粒の砂。もし本気で全部そろえた人がいたら店長が土下座します。',
  },
  {
    zhTW: '看起來好像在哪轉過類似的？錯覺啦，把色票放大三倍看，牠的魚尾確實差了一點點。',
    ja: 'さっき出たのと似てる気がする？気のせいです。よく見ればヒレの色が1トーン違いますよ、たぶん。',
  },
  {
    zhTW: '同一套模具換色再出發！無限換色商會今天也在用 12 副模子挑戰塑膠產能極限。',
    ja: '同じ金型でカラバリ無限出荷！無限カラバリ商会は今日も12個の型だけで限界に挑んでいます。',
  },
];

function formatNo(index: number): string {
  return String(index).padStart(4, '0');
}

function buildTropicalFishItems(): CapsuleItemDefinition[] {
  const items: CapsuleItemDefinition[] = [];
  const emittedKeys = new Set<string>();
  const patternMap = new Map(MC_FISH_PATTERNS.map((p) => [p.id, p]));

  // 1. First emit the 22 bit-verified predefined Minecraft varieties as N (~60% total pool weight)
  for (const preset of COMMON_FISH_PRESETS) {
    const pattern = patternMap.get(preset.patternId)!;
    const base = MC_DYE_COLORS[preset.baseIdx];
    const pat = MC_DYE_COLORS[preset.patIdx];
    const key = `${pattern.id}:${base.index}:${pat.index}`;
    emittedKeys.add(key);

    const flavor: LocaleText = preset.flavor ?? {
      zhTW: `自然界 22 種常見具名魚之一（${base.zhTW}底×${pat.zhTW}紋 ${pattern.zhTW}）。雖然長得體面，但常常堵在抽獎池門口。`,
      ja: `自然界に多い22種の名前付き熱帯魚のひとつ（${base.ja}×${pat.ja} ${pattern.ja}）。見た目は正統派だがよくダブる。`,
    };

    items.push({
      id: `b7_fish_${pattern.id}_${base.index}_${pat.index}`,
      no: formatNo(items.length + 1),
      rarity: 'N',
      name: preset.name,
      flavor,
      stockCount: 0,
      dropWeight: 2727,
      sellPriceYen: 100,
      shell: {
        topColor: base.hex,
        bottomColor: pat.hex,
        translucent: true,
      },
      visual: {
        spriteId: `mc_fish:${pattern.id}:${base.index}:${pat.index}`,
        accentColor: base.hex,
      },
    });
  }

  // 2. Emit the remaining 3,050 combinations across 12 patterns × 16 base × 16 pattern colors
  let randomFlavorIdx = 0;
  for (const pattern of MC_FISH_PATTERNS) {
    for (let baseIdx = 0; baseIdx < MC_DYE_COLORS.length; baseIdx += 1) {
      for (let patIdx = 0; patIdx < MC_DYE_COLORS.length; patIdx += 1) {
        const key = `${pattern.id}:${baseIdx}:${patIdx}`;
        if (emittedKeys.has(key)) continue;
        emittedKeys.add(key);

        const base = MC_DYE_COLORS[baseIdx];
        const pat = MC_DYE_COLORS[patIdx];
        const isBlack = baseIdx === 15 || patIdx === 15;
        const isSameColor = baseIdx === patIdx;

        let rarity: CapsuleItemDefinition['rarity'];
        let dropWeight: number;
        let sellPriceYen: number;
        let flavor: LocaleText;

        if (isBlack) {
          rarity = 'SECRET';
          dropWeight = 4;
          sellPriceYen = 500;
          flavor =
            baseIdx === 15 && patIdx === 15
              ? {
                  zhTW: '禁忌純黑指令種！野生海洋根本刷不出來，黑底黑紋加上黑眼睛，根本分不清哪邊是頭哪邊是尾巴。',
                  ja: '禁断の真っ黒コマンド種！自然には絶対に湧かず、黒×黒×黒目のせいでどっちが頭かもう判別不能。',
                }
              : {
                  zhTW: '禁忌黑色指令種！因為魚眼也是黑的，官方刻意不讓黑色魚在自然海洋生成。恭喜抽中傳說級隱身魚！',
                  ja: '禁断の黒色コマンド種！黒い目が見えなくなるため自然界では封印された幻の配色。おめでとう大当たり！',
                };
        } else if (isSameColor) {
          rarity = 'SR';
          dropWeight = 19;
          sellPriceYen = 200;
          flavor = {
            zhTW: `爆金光！結果是「${base.zhTW}底×${pat.zhTW}紋」純色魚，花紋等於白印。同一體型6種撞臉，但圖鑑算不同編號喔☆`,
            ja: `激レア演出！……なのに${base.ja}×${pat.ja}の完全単色。模様の印刷代は浮いたけど図鑑は6種別枠です☆`,
          };
        } else {
          rarity = 'R';
          dropWeight = 14;
          sellPriceYen = 100;
          flavor = RANDOM_FLAVOR_TEMPLATES[randomFlavorIdx % RANDOM_FLAVOR_TEMPLATES.length];
          randomFlavorIdx += 1;
        }

        items.push({
          id: `b7_fish_${pattern.id}_${baseIdx}_${patIdx}`,
          no: formatNo(items.length + 1),
          rarity,
          name: {
            zhTW: `${base.zhTW}×${pat.zhTW} ${pattern.zhTW}`,
            ja: `${base.ja}×${pat.ja} ${pattern.ja}`,
          },
          flavor,
          stockCount: 0,
          dropWeight,
          sellPriceYen,
          shell: {
            topColor: base.hex,
            bottomColor: pat.hex,
            translucent: true,
            ...(isBlack ? { glitter: true } : {}),
          },
          visual: {
            spriteId: `mc_fish:${pattern.id}:${baseIdx}:${patIdx}`,
            accentColor: base.hex,
          },
        });
      }
    }
  }

  return items;
}

export const b7TropicalFish: MachineDefinition = {
  id: 'b7-tropical-fish',
  code: 'B7',
  wallSlot: { row: 1, col: 6 },
  year: 1992,
  priceYen: 200,
  chassis: 'station_99',
  stockMode: 'random',
  drumCapacity: 30,
  theme: {
    body: '#e3f6f5',
    bodyShade: '#7ec4c8',
    bodyHi: '#ffffff',
    accent: '#169c9c',
    dpBgTop: '#0d3b4c',
    dpBgBottom: '#146273',
    dpBorder: '#6cf0e8',
  },
  title: {
    zhTW: '方塊熱帶魚',
    ja: 'ブロック熱帯魚',
  },
  subtitle: {
    zhTW: '全3,072種・無保底無限換色地獄（含禁忌黑魚372種）',
    ja: '全3,072種・天井なし無限カラバリ地獄（黒魚372種含）',
  },
  makerStamp: {
    zhTW: '無限換色商會',
    ja: '無限カラバリ商会',
  },
  posterUrl: './assets/art/poster-b7-fish.png',
  items: buildTropicalFishItems(),
};

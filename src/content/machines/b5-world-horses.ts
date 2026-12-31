import type { MachineDefinition } from './schema.ts';

export const b5WorldHorses: MachineDefinition = {
  id: 'b5-world-horses',
  code: 'B5',
  wallSlot: { row: 1, col: 4 },
  year: 1997,
  priceYen: 300,
  chassis: 'station_99',
  stockMode: 'random',
  drumCapacity: 30,
  theme: {
    body: '#f5efe2',
    bodyShade: '#b8a484',
    bodyHi: '#ffffff',
    accent: '#2e7d4f',
    dpBgTop: '#233b2e',
    dpBgBottom: '#5c6e38',
    dpBorder: '#f2c96b',
  },
  title: {
    zhTW: '秋高馬肥・世界名馬圖鑑',
    ja: '天高く馬肥ゆる・世界の銘馬図鑑',
  },
  subtitle: {
    zhTW: '全10種・無保底純隨機封入（含隱藏款1種）',
    ja: '全10種・天井なし完全ランダム（シークレット1種）',
  },
  makerStamp: {
    zhTW: '阪神名馬工房',
    ja: '阪神ホース工房',
  },
  posterUrl: './assets/art/poster-b5-horses.png',
  items: [
    {
      id: 'b5_thoroughbred_bay',
      no: '01',
      rarity: 'N',
      name: {
        zhTW: '純血馬・經典鹿毛',
        ja: 'サラブレッド（鹿毛の秋太り）',
      },
      flavor: {
        zhTW: '賽馬場上最經典的亮棗紅鹿毛配醒目直流星，休賽期一不小心把秋膘吃成了圓滾滾棗團子，卻仍抬起白襪前蹄隨時準備出閘。',
        ja: '競馬場でおなじみの艶やかな鹿毛とくっきり流星。オフシーズンに秋太りしてもちもち団子体型になっても、白い靴下の前脚はゲート待機中。',
      },
      stockCount: 0,
      dropWeight: 13,
      sellPriceYen: 100,
      shell: {
        topColor: '#b84a2c',
        bottomColor: '#241f1e',
        translucent: false,
      },
      visual: {
        spriteId: 'b5_thoroughbred_bay',
        spriteUrl: './assets/items/b5-01-thoroughbred-bay.png',
        accentColor: '#c45b39',
      },
    },
    {
      id: 'b5_haflinger',
      no: '02',
      rarity: 'N',
      name: {
        zhTW: '哈弗林格馬（雪鬃小胖）',
        ja: 'ハフリンガー（雪たてがみ小太り）',
      },
      flavor: {
        zhTW: '擁有蜂蜜金栗毛與雪白瀑布大長鬃的阿爾卑斯人氣小胖，厚實白劉海下藏著一臉好脾氣微笑，光看就軟綿綿的肉桂大福鼻超療癒。',
        ja: 'ハチミツ色の栗毛と真っ白ふわふわ長いたてがみが自慢の牧場アイドル。分厚い前髪の下でにっこり笑う、シナモン大福鼻のもちもち小馬。',
      },
      stockCount: 0,
      dropWeight: 13,
      sellPriceYen: 100,
      shell: {
        topColor: '#fff6e0',
        bottomColor: '#d98a36',
        translucent: false,
      },
      visual: {
        spriteId: 'b5_haflinger',
        spriteUrl: './assets/items/b5-02-haflinger.png',
        accentColor: '#e09b48',
      },
    },
    {
      id: 'b5_arabian',
      no: '03',
      rarity: 'N',
      name: {
        zhTW: '阿拉伯馬（海馬凹臉菊花青）',
        ja: 'アラブ種（しゃくれ顔の菊花青）',
      },
      flavor: {
        zhTW: '招牌深度凹鼻梁「海馬臉」與內彎月牙小耳一眼難忘！銀灰菊花青毛色襯出烏黑絲絨大福鼻，高高翹起羽扇尾自信邁著輕快小碎步。',
        ja: '深くくぼんだしゃくれ顔と内向き三日月耳が唯一無二の砂漠の貴公子。菊花模様の鉄青毛に真っ黒ベルベットの大福鼻、高く掲げた尻尾が優雅。',
      },
      stockCount: 0,
      dropWeight: 13,
      sellPriceYen: 100,
      shell: {
        topColor: '#dde5ed',
        bottomColor: '#5a6778',
        translucent: true,
      },
      visual: {
        spriteId: 'b5_arabian',
        spriteUrl: './assets/items/b5-03-arabian.png',
        accentColor: '#9fb0c4',
      },
    },
    {
      id: 'b5_quarter_horse',
      no: '04',
      rarity: 'N',
      name: {
        zhTW: '美國夸特馬（蜜桃臀引導馬）',
        ja: 'クォーターホース（桃尻誘導馬）',
      },
      flavor: {
        zhTW: '身披少見冷藍霜沙毛、活躍於地方競馬場的溫柔引導馬！短圓楔形臉配菱形作星超可愛，還不忘秀出短途衝刺練就的渾圓蜜桃臀。',
        ja: '珍しい青粕毛をまとった頼れる誘導馬兼スプリンター！丸い顔にひし形の星、短距離ダッシュで鍛えたぷりぷり桃尻が自慢。',
      },
      stockCount: 0,
      dropWeight: 13,
      sellPriceYen: 100,
      shell: {
        topColor: '#9bb0c9',
        bottomColor: '#293242',
        translucent: false,
      },
      visual: {
        spriteId: 'b5_quarter_horse',
        spriteUrl: './assets/items/b5-04-quarter-horse.png',
        accentColor: '#7d97b8',
      },
    },
    {
      id: 'b5_thoroughbred_white',
      no: '05',
      rarity: 'R',
      name: {
        zhTW: '純血馬・珍稀白毛（草莓大福鼻）',
        ja: 'サラブレッド（白毛のいちご鼻）',
      },
      flavor: {
        zhTW: '數萬分之一的奇蹟天生白毛！不同於黑皮膚的蘆毛，粉紅皮膚讓它擁有全系列最軟糯的「草莓大福鼻」與透亮奶油琥珀小圓蹄。',
        ja: '数万頭に一頭の奇跡の生まれつき白毛！芦毛と違いピンクの皮膚を持つため、ぷにぷにの「いちご大福鼻」とクリーム琥珀色の蹄が反則級の愛らしさ。',
      },
      stockCount: 0,
      dropWeight: 9,
      sellPriceYen: 200,
      shell: {
        topColor: '#ffffff',
        bottomColor: '#ffa8c2',
        translucent: true,
      },
      visual: {
        spriteId: 'b5_thoroughbred_white',
        spriteUrl: './assets/items/b5-05-thoroughbred-white.png',
        accentColor: '#ff9ebb',
      },
    },
    {
      id: 'b5_appaloosa',
      no: '06',
      rarity: 'R',
      name: {
        zhTW: '阿帕盧薩馬（芝麻豹斑糯米糰）',
        ja: 'アパルーサ（ヒョウ柄ごま大福）',
      },
      flavor: {
        zhTW: '像把奧利奧碎灑在奶白團子上的斑點選美精靈！自帶呆萌白眼圈、馬界獨一份粉黑花皮芝麻大福鼻，以及超罕見黑白豎條紋斑馬蹄。',
        ja: 'ミルク団子にチョコチップを散らしたようなヒョウ柄美人！くりっと白目が覗く瞳に、ぶち模様のごま大福鼻、縦じま模様のゼブラ蹄まで完全再現。',
      },
      stockCount: 0,
      dropWeight: 9,
      sellPriceYen: 200,
      shell: {
        topColor: '#f7f2e8',
        bottomColor: '#4a372c',
        translucent: false,
      },
      visual: {
        spriteId: 'b5_appaloosa',
        spriteUrl: './assets/items/b5-06-appaloosa.png',
        accentColor: '#9c7e68',
      },
    },
    {
      id: 'b5_breton',
      no: '07',
      rarity: 'R',
      name: {
        zhTW: '布列塔尼重輓馬（輓曳秋肥重種）',
        ja: 'ブルトン（ばんえい秋肥え重種）',
      },
      flavor: {
        zhTW: '北海道輓曳競馬引進的重量級大力士，酒紅毛色灑滿銀霜如同糖霜紅豆團！寬臉短脖配上雙瓣巨無霸肌肉圓屁股，名副其實的秋高馬肥。',
        ja: '北海道ばんえい競馬の血を引く力持ち重種！砂糖をまぶしたような赤粕毛に、どっしり広いお顔と迫力満点のまんまる二重尻がまさに馬肥ゆる秋。',
      },
      stockCount: 0,
      dropWeight: 9,
      sellPriceYen: 200,
      shell: {
        topColor: '#f2c6c2',
        bottomColor: '#8c3b36',
        translucent: false,
      },
      visual: {
        spriteId: 'b5_breton',
        spriteUrl: './assets/items/b5-07-breton.png',
        accentColor: '#c76b65',
      },
    },
    {
      id: 'b5_friesian',
      no: '08',
      rarity: 'SR',
      name: {
        zhTW: '弗里斯蘭馬（黑珍珠盛裝舞步）',
        ja: 'フリージアンホース（黒真珠の舞）',
      },
      flavor: {
        zhTW: '泛著藍紫冷光的盛裝舞步黑珍珠！極度高昂的肥厚天鵝弓頸配及地波浪黑長鬃，連四蹄都裹著飄逸黑紗距毛，胖成球仍堅持走優雅正步。',
        ja: '青紫に艶めく馬場馬術の黒真珠！高く弓なりな首と波打つ黒髪、足首のふさふさ黒ブーツまで気品たっぷり。丸々太ってもステップは完璧。',
      },
      stockCount: 0,
      dropWeight: 8,
      sellPriceYen: 300,
      shell: {
        topColor: '#7385a8',
        bottomColor: '#151824',
        translucent: true,
      },
      visual: {
        spriteId: 'b5_friesian',
        spriteUrl: './assets/items/b5-08-friesian.png',
        accentColor: '#5c729c',
      },
    },
    {
      id: 'b5_shire',
      no: '09',
      rarity: 'SR',
      name: {
        zhTW: '夏爾馬（雪白長靴溫柔巨人）',
        ja: 'シャイヤー（白い長靴の優しい巨人）',
      },
      flavor: {
        zhTW: '世界最大級的溫柔巨型選美王！筆直寬大雪白流星收尾在超厚實粉嫩大福鼻上，腳踩四隻蓬鬆雪白毛靴與湯碗大圓蹄，氣場穩重又憨萌。',
        ja: '世界最大級の優しい巨人！くっきり幅広の流星とふっくら大きな大福鼻、湯呑み級の大きな蹄を包む真っ白ふわふわ毛ブーツが圧巻。',
      },
      stockCount: 0,
      dropWeight: 8,
      sellPriceYen: 300,
      shell: {
        topColor: '#f4f1ea',
        bottomColor: '#3d281f',
        translucent: false,
      },
      visual: {
        spriteId: 'b5_shire',
        spriteUrl: './assets/items/b5-09-shire.png',
        accentColor: '#8c6954',
      },
    },
    {
      id: 'b5_akhal_teke',
      no: 'SP',
      rarity: 'SECRET',
      name: {
        zhTW: '汗血寶馬・阿哈爾捷金馬（黃金天馬）',
        ja: 'アハルテケ（幻の黄金天馬）',
      },
      flavor: {
        zhTW: '幻之隱藏款傳說黃金天馬！如液態流沙般閃耀金屬光澤的香檳金被毛，配上深邃冰藍杏仁眼與珍珠粉大福鼻，吃成黃金糯米糍依然仙氣逼人。無保底純隨機封入。',
        ja: '幻のシークレット黄金天馬！金属のように艶めくシャンパンゴールドの毛並みに澄んだアイスブルーの瞳、真珠ピンクの大福鼻。天井なし完全ランダム封入。',
      },
      stockCount: 0,
      dropWeight: 5,
      sellPriceYen: 700,
      shell: {
        topColor: '#ffe885',
        bottomColor: '#9e6b24',
        translucent: true,
        glitter: true,
      },
      visual: {
        spriteId: 'b5_akhal_teke',
        spriteUrl: './assets/items/b5-10-akhal-teke.png',
        accentColor: '#ffd954',
      },
    },
  ],
};

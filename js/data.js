/* =========================================================
   js/data.js — 遊戲核心資料字典（100% 純架空修仙迷因世界觀）
   嚴格遵守白皮書最高原則：無真實公司/硬體資料、無無關劇本混入
   ========================================================= */

window.GAME_DATA = {
  BASE_PLAYER_ATK: 24,

  // 全部可自動掛載的圖資清單（方便「圖資狀態」檢視與日後覆蓋）
  ASSET_MANIFEST: [
    { label: "水墨背景底圖", path: "assets/bg.jpg", category: "背景" },
    { label: "主角大頭貼 (v董)", path: "assets/portraits/avatar.png", category: "主角" },
    { label: "主角低血量危急警示圖", path: "assets/portraits/low_hp_alert.png", category: "主角" },
    { label: "二週目和董特寫", path: "assets/portraits/cutin_hedong.png", category: "二週目" },
    { label: "二週目和董救援神技圖", path: "assets/cg/hedong_rescue_beam.png", category: "二週目" },

    { label: "合歡宗夫人（未解鎖）", path: "assets/portraits/wife_hehuan_locked.png", category: "人妻" },
    { label: "合歡宗夫人（已解鎖）", path: "assets/portraits/wife_hehuan_unlocked.png", category: "人妻" },
    { label: "萬花谷少婦（未解鎖）", path: "assets/portraits/wife_wanhua_locked.png", category: "人妻" },
    { label: "萬花谷少婦（已解鎖）", path: "assets/portraits/wife_wanhua_unlocked.png", category: "人妻" },
    { label: "發財山情婦（未解鎖）", path: "assets/portraits/wife_facai_locked.png", category: "人妻" },
    { label: "發財山情婦（已解鎖）", path: "assets/portraits/wife_facai_unlocked.png", category: "人妻" },

    { label: "關卡1 小怪・掃地雙修童子", path: "assets/portraits/enemy_s1_normal.png", category: "敵人" },
    { label: "關卡1 菁英・缺愛的外門師妹", path: "assets/portraits/enemy_s1_elite1.png", category: "敵人" },
    { label: "關卡1 菁英・縱慾過度的執事", path: "assets/portraits/enemy_s1_elite2.png", category: "敵人" },
    { label: "關卡1 Boss・合歡宗長老", path: "assets/portraits/enemy_s1_boss.png", category: "敵人" },
    { label: "關卡2 小怪・綠茶小師妹", path: "assets/portraits/enemy_s2_normal.png", category: "敵人" },
    { label: "關卡2 菁英・暈船的護衛犬", path: "assets/portraits/enemy_s2_elite1.png", category: "敵人" },
    { label: "關卡2 菁英・查勤的恐怖正宮", path: "assets/portraits/enemy_s2_elite2.png", category: "敵人" },
    { label: "關卡2 Boss・萬花谷護法", path: "assets/portraits/enemy_s2_boss.png", category: "敵人" },
    { label: "關卡3 小怪・外包催債道童", path: "assets/portraits/enemy_s3_normal.png", category: "敵人" },
    { label: "關卡3 菁英・畫大餅的股神長老", path: "assets/portraits/enemy_s3_elite1.png", category: "敵人" },
    { label: "關卡3 菁英・查帳的冷血女財務", path: "assets/portraits/enemy_s3_elite2.png", category: "敵人" },
    { label: "關卡3 Boss・發財山掌門", path: "assets/portraits/enemy_s3_boss.png", category: "敵人" },

    { label: "卡牌・抓奶龍爪手", path: "assets/cards/card_grab.png", category: "卡牌" },
    { label: "卡牌・基礎防禦", path: "assets/cards/card_defend.png", category: "卡牌" },
    { label: "卡牌・采補精氣", path: "assets/cards/card_qi.png", category: "卡牌" },
    { label: "卡牌・莫忘人妻苦", path: "assets/cards/card_sorrow.png", category: "卡牌" },
    { label: "卡牌・我就爛", path: "assets/cards/card_invincible.png", category: "卡牌" },
    { label: "卡牌・啊不就好棒棒", path: "assets/cards/card_reflect.png", category: "卡牌" },
    { label: "卡牌・人生好難", path: "assets/cards/card_ultimate.png", category: "卡牌" },

    { label: "第1・2關 BOSS 擊破獎勵圖", path: "assets/cg/boss_clear_kiss.png", category: "結局CG" },
    { label: "一週目真結局 CG", path: "assets/cg/ending_true_harem.png", category: "結局CG" },
    { label: "一週目普通結局 CG", path: "assets/cg/ending_normal_debt.png", category: "結局CG" },
    { label: "一週目壞結局 CG", path: "assets/cg/ending_bad_gameover.png", category: "結局CG" },
    { label: "二週目真結局 CG", path: "assets/cg/ending_true_ng2.png", category: "結局CG" },
    { label: "二週目和董救援過高吐槽 CG", path: "assets/cg/ending_ng2_hedong_roast.png", category: "結局CG" },
    { label: "二週目普通結局 CG", path: "assets/cg/ending_normal_ng2.png", category: "結局CG" },
    { label: "二週目壞結局 CG", path: "assets/cg/ending_bad_ng2.png", category: "結局CG" }
  ],

  // 7 大白爛神技卡牌池
  CARD_POOL: [
    {
      id: "grab",
      name: "🖐️ 抓奶龍爪手",
      emoji: "🖐️",
      type: "attack",
      dmgMult: 1.0,
      cost: 5,
      heal: 0,
      cd: 0,
      special: "stun",
      image: "assets/cards/card_grab.png",
      desc: "造成 1.0× 傷害，55%（Boss 35%）機率令敵人《羞恥震懾》1 回合無法出招。"
    },
    {
      id: "defend",
      name: "🛡️ 基礎防禦",
      emoji: "🛡️",
      type: "defend",
      dmgMult: 0.45,
      cost: 5,
      heal: 12,
      cd: 0,
      special: "guard",
      image: "assets/cards/card_defend.png",
      desc: "造成 0.45× 傷害、回復 12 HP，並在本回合額外獲得 35% 護盾減傷。"
    },
    {
      id: "qi",
      name: "💰 采補精氣",
      emoji: "💰",
      type: "skill",
      dmgMult: 1.2,
      cost: 15,
      heal: 15,
      cd: 0,
      special: "lifesteal",
      image: "assets/cards/card_qi.png",
      desc: "造成 1.2× 傷害、回復 15 HP，額外吸取 35% 傷害轉化為精氣並順手摸走 8 靈石。"
    },
    {
      id: "sorrow",
      name: "💔 莫忘人妻苦",
      emoji: "💔",
      type: "attack",
      dmgMult: 1.8,
      cost: 20,
      heal: 0,
      cd: 0,
      special: "cuck_rage",
      image: "assets/cards/card_sorrow.png",
      desc: "造成 1.8× 重擊；對男性敵人 100% 觸發《綠帽發狂》2 回合（防禦歸零、易傷 +30%，但敵攻 +20%）。"
    },
    {
      id: "invincible",
      name: "🛡️ 【我就爛】",
      emoji: "🛌",
      type: "ultimate",
      dmgMult: 0.5,
      cost: 10,
      heal: 0,
      cd: 3,
      special: "invincible",
      image: "assets/cards/card_invincible.png",
      desc: "造成 0.5× 敷衍傷害，直接躺平獲得【無敵】1 回合（本回合完全免疫敵方攻擊）。"
    },
    {
      id: "reflect",
      name: "👏 【啊不就好棒棒】",
      emoji: "👏",
      type: "ultimate",
      dmgMult: 0.8,
      cost: 8,
      heal: 0,
      cd: 3,
      special: "reflect",
      image: "assets/cards/card_reflect.png",
      desc: "造成 0.8× 陰陽怪氣傷害，本回合受擊減半並將 120% 原始傷害狠狠反彈給敵人！"
    },
    {
      id: "ultimate",
      name: "💥 【人生好難】",
      emoji: "💥",
      type: "ultimate",
      dmgMult: 2.5,
      cost: 25,
      heal: 0,
      cd: 4,
      special: "true_dmg",
      image: "assets/cards/card_ultimate.png",
      desc: "自殘扣除 20% 最大 HP，無視防禦造成 2.5× 倍率＋固定 80 點毀滅真實傷害！"
    }
  ],

  // 關卡順序與 12 隻完整敵人庫
  STAGES: [
    {
      id: "s1",
      name: "合歡宗 (新手村)",
      shortName: "合歡宗",
      wifeKey: "hehuan",
      bossBanner: "「哎呀呀... 真是個沒用的老東西，連個年輕人都打不過。這位俊俏的少俠，妾身剛泡好了一壺雨前靈茶，若不嫌棄，來後院坐坐可好？」",
      enemies: [
        {
          id: "s1_normal",
          name: "掃地雙修童子",
          rank: "normal",
          gender: "male",
          hp: 80,
          atk: 12,
          image: "assets/portraits/enemy_s1_normal.png",
          quotes: [
            "只要我掃地掃得夠快，夫人總有一天會多看我一眼的！看招！",
            "別把這裡弄髒了，長老等一下還要跟夫人... 嘿嘿嘿。"
          ]
        },
        {
          id: "s1_elite1",
          name: "缺愛的外門師妹",
          rank: "elite",
          gender: "female",
          hp: 112,
          atk: 16,
          image: "assets/portraits/enemy_s1_elite1.png",
          quotes: [
            "長老整天只會圍著夫人轉！既然你闖進來了，就乖乖當我的鼎爐洩洩火吧！",
            "你這模樣... 勉強能用！今晚的雙修對象就是你了！"
          ]
        },
        {
          id: "s1_elite2",
          name: "縱慾過度的執事",
          rank: "elite",
          gender: "male",
          hp: 128,
          atk: 18,
          image: "assets/portraits/enemy_s1_elite2.png",
          quotes: [
            "咳咳... 最近腰有點痠... 但為了解決你這點體力還是有的！",
            "夫人的洗澡水... 阿斯... 抱歉，我走神了，受死吧！"
          ]
        },
        {
          id: "s1_boss",
          name: "合歡宗長老",
          rank: "boss",
          gender: "male",
          hp: 250,
          ngHp: 500,
          atk: 25,
          ngAtk: 35,
          image: "assets/portraits/enemy_s1_boss.png",
          quotes: [
            "哪來的野小子？別打擾老夫與夫人雙修的良辰吉時！納命來！",
            "老夫可是剛吞了十顆『十全大補丸』，今晚誰也別想阻止我！"
          ],
          ngQuotes: [
            "你小子怎麼又回來了？！還帶了個戴墨鏡的怪人？！快把夫人還給老夫！",
            "別用那種評鑑舊世代黃油的眼神看老夫的肌肉啊！！"
          ]
        }
      ]
    },
    {
      id: "s2",
      name: "萬花谷 (後宮別院)",
      shortName: "萬花谷",
      wifeKey: "wanhua",
      bossBanner: "「討厭，那群護衛整天像舔狗一樣黏著人家... 還是少俠懂得憐香惜玉。今晚別院的門沒鎖，記得帶著靈石來找妾身喔～」",
      enemies: [
        {
          id: "s2_normal",
          name: "綠茶小師妹",
          rank: "normal",
          gender: "female",
          hp: 145,
          atk: 22,
          image: "assets/portraits/enemy_s2_normal.png",
          quotes: [
            "哎喲，哥哥這是在做什麼呀？少婦姐姐知道了不會生氣吧～",
            "人家只是想要一點點靈石買包包嘛，哥哥你怎麼這麼小氣？"
          ]
        },
        {
          id: "s2_elite1",
          name: "暈船的護衛犬",
          rank: "elite",
          gender: "male",
          hp: 175,
          atk: 26,
          image: "assets/portraits/enemy_s2_elite1.png",
          quotes: [
            "不准你靠近少婦半步！她昨天對我笑了，她心裡絕對有我！",
            "只要我當好一隻舔狗，總有一天能舔到最後的！汪！"
          ]
        },
        {
          id: "s2_elite2",
          name: "查勤的恐怖正宮",
          rank: "elite",
          gender: "female",
          hp: 195,
          atk: 29,
          image: "assets/portraits/enemy_s2_elite2.png",
          quotes: [
            "說！你剛才是不是多看了那個狐狸精一眼？！渣男受死！",
            "男人的嘴騙人的鬼！看我今天不把你這採花賊給閹了！"
          ]
        },
        {
          id: "s2_boss",
          name: "萬花谷護法",
          rank: "boss",
          gender: "male",
          hp: 400,
          ngHp: 750,
          atk: 38,
          ngAtk: 50,
          image: "assets/portraits/enemy_s2_boss.png",
          quotes: [
            "本護法為少婦豪擲千金，怎能讓你這小白臉橫刀奪愛！",
            "你以為長得帥就能為所欲為嗎？吃我一記『沸羊羊神拳』！"
          ],
          ngQuotes: [
            "少婦天天給你加吸血 Buff，連正眼都不看本護法！今天我要把你們兩個一起做成化肥！",
            "旁邊那個黃油天尊不要一直喊著要裝破衣補丁啊！本護法是男的！"
          ]
        }
      ]
    },
    {
      id: "s3",
      name: "發財山 (正派大殿)",
      shortName: "發財山",
      wifeKey: "facai",
      bossBanner: "「掌門整天只會畫大餅談 KPI，無聊死了～少俠這麼有本事，人家購物車裡那幾件法寶，就靠你刷靈石買單囉💋」",
      enemies: [
        {
          id: "s3_normal",
          name: "外包催債道童",
          rank: "normal",
          gender: "male",
          hp: 215,
          atk: 30,
          image: "assets/portraits/enemy_s3_normal.png",
          quotes: [
            "少俠，您上個月分期購買的『飛劍零利率』已逾期三日，請配合強制執行！",
            "別跟我談修仙大義，我只領外包抽成，打斷腿算績效！"
          ]
        },
        {
          id: "s3_elite1",
          name: "畫大餅的股神長老",
          rank: "elite",
          gender: "male",
          hp: 260,
          atk: 35,
          image: "assets/portraits/enemy_s3_elite1.png",
          quotes: [
            "這檔『靈石概念股』明年肯定翻十倍！什麼？套牢了？那是你格局不夠！",
            "老夫的內線消息從不失準，失準的都是接盤的散修！"
          ]
        },
        {
          id: "s3_elite2",
          name: "查帳的冷血女師妹財務",
          rank: "elite",
          gender: "female",
          hp: 280,
          atk: 38,
          image: "assets/portraits/enemy_s3_elite2.png",
          quotes: [
            "這筆交際費沒有發票憑證！合歡宗茶水費一律不予核銷，受死吧！",
            "你身上這股萬花谷香水味是怎麼回事？查帳兼斬桃花！"
          ]
        },
        {
          id: "s3_boss",
          name: "發財山掌門",
          rank: "boss",
          gender: "male",
          hp: 800,
          ngHp: 1500,
          atk: 50,
          ngAtk: 66,
          image: "assets/portraits/enemy_s3_boss.png",
          quotes: [
            "本座窮得只剩下錢了！看我用『鈔能力』把你活活砸死！",
            "區區散修也敢動本座的情婦？先還完這八億仙界概念股呆帳再說！"
          ],
          ngQuotes: [
            "你們這對損友又來白嫖了？！看看情婦的購物車帳單，今天就把你們抓去牛郎會所 996 抵債！",
            "什麼黑心抽卡機率？本座這叫商業模式創新！吃我一記『資本鐵拳』！"
          ]
        }
      ]
    }
  ],

  // 三大人妻雙面刃資料
  WIVES: {
    hehuan: {
      key: "hehuan",
      name: "合歡宗夫人",
      stageName: "合歡宗・新手村",
      lockedImg: "assets/portraits/wife_hehuan_locked.png",
      unlockedImg: "assets/portraits/wife_hehuan_unlocked.png",
      buffText: "精氣上限 +50 HP、每次出招額外調息 +5 HP",
      debuffText: "無嚴重負面效果（新手村貼心保底）",
      unlockQuote: "「面紗既落，從今往後少俠的精氣，就由妾身好好照料了～」"
    },
    wanhua: {
      key: "wanhua",
      name: "萬花谷少婦",
      stageName: "萬花谷・後宮別院",
      lockedImg: "assets/portraits/wife_wanhua_locked.png",
      unlockedImg: "assets/portraits/wife_wanhua_unlocked.png",
      buffText: "每次攻擊附加 +15 柔情固定傷、並附帶 10% 戰鬥吸血",
      debuffText: "遭遇含「師妹／正宮／谷」的女性敵人時，敵方反擊傷害 ×1.2 倍（若被擊殺觸發柴刀壞結局）",
      unlockQuote: "「少俠可要專一喔，若是惹上別的女人，妾身可不保證她們不會拿柴刀追你呢～」"
    },
    facai: {
      key: "facai",
      name: "發財山情婦",
      stageName: "發財山・正派大殿",
      lockedImg: "assets/portraits/wife_facai_locked.png",
      unlockedImg: "assets/portraits/wife_facai_unlocked.png",
      buffText: "靈力上限 +30 MP、戰鬥靈石獲取 ×1.5 倍",
      debuffText: "每次出牌強制扣 5 靈石清空購物車（靈石 < 0 立刻觸發【破產牛郎】壞結局！）",
      unlockQuote: "「人家可是很貴的喔～少俠每出一招都要記得幫我清空購物車，不然就把你賣去當牛郎！」"
    }
  },

  // 動態裝備品階、詞綴與基底法寶庫
  RARITIES: {
    inferior:  { key: "inferior",  label: "劣質", mult: 0.75, salvage: 6,  color: "#9ca3af" },
    normal:    { key: "normal",    label: "一般", mult: 1.0,  salvage: 12, color: "#38bdf8" },
    rare:      { key: "rare",      label: "稀有", mult: 1.45, salvage: 20, color: "#a855f7" },
    legendary: { key: "legendary", label: "傳說 SSR", mult: 2.1, salvage: 35, color: "#f59e0b" }
  },

  PREFIXES: [
    { name: "開光的",     bonusMult: 1.15 },
    { name: "原味未洗的", bonusMult: 1.05 },
    { name: "課金抽到的", bonusMult: 1.25 },
    { name: "長老私藏的", bonusMult: 1.2 },
    { name: "被退貨的",   bonusMult: 0.85 },
    { name: "4K無碼的",   bonusMult: 1.3 },
    { name: "社畜怨念的", bonusMult: 1.1 },
    { name: "隔壁老王的", bonusMult: 1.18 }
  ],

  EQUIP_BASES: {
    s1: [
      { name: "米酒頭",           stat: "atk",      val: 0.9, label: "攻擊倍率" },
      { name: "沾滿香氣的帕子",   stat: "hp_regen", val: 1.2, label: "調息回血" },
      { name: "破洞黑絲襪",       stat: "def",      val: 0.8, label: "防禦減傷" },
      { name: "過期威而鋼",       stat: "hp",       val: 1.0, label: "精氣上限" },
      { name: "雙修秘戲圖",       stat: "mp",       val: 1.1, label: "靈力上限" },
      { name: "用過的衛生紙",     stat: "penetrate",val: 1.0, label: "破防真傷" }
    ],
    s2: [
      { name: "催情薰香",         stat: "atk",      val: 1.25, label: "攻擊倍率" },
      { name: "私密肚兜",         stat: "hp",       val: 1.4,  label: "精氣上限" },
      { name: "綠茶婊的眼淚",     stat: "mp",       val: 1.35, label: "靈力上限" },
      { name: "渣男語錄大全",     stat: "penetrate",val: 1.6,  label: "破防真傷" },
      { name: "備用門鑰匙",       stat: "gold",     val: 1.3,  label: "靈石倍率" },
      { name: "丈母娘的冷眼",     stat: "def",      val: 1.25, label: "防禦減傷" }
    ],
    s3: [
      { name: "道德經（偽）",     stat: "def",      val: 1.65, label: "防禦減傷" },
      { name: "假道學的拂塵",     stat: "atk",      val: 1.65, label: "攻擊倍率" },
      { name: "純金綠帽",         stat: "penetrate",val: 2.2,  label: "破防真傷" },
      { name: "掌門私房黑卡",     stat: "gold",     val: 1.85, label: "靈石倍率" },
      { name: "離婚協議書",       stat: "hp",       val: 1.8,  label: "精氣上限" },
      { name: "長老的加密D槽",    stat: "mp",       val: 1.75, label: "靈力上限" },
      { name: "推鍋神盾",         stat: "def",      val: 1.9,  label: "防禦減傷" },
      { name: "藍色小藥丸",       stat: "hp_regen", val: 1.9,  label: "調息回血" }
    ]
  },

  // 二週目和董 4 大自動支援神技
  HEDONG_SKILLS: [
    {
      id: "beam",
      name: "🌸【紳士光束】",
      quote: "「4K60FPS 無碼衝擊！看招！」",
      desc: "50% 機率讓敵方《羞恥震懾》1 回合，並造成額外精神衝擊傷害！"
    },
    {
      id: "rescue",
      name: "🚗【車牌救援】",
      quote: "「v董你手氣也太臭了！神秘磁力鏈接番號支援！」",
      desc: "幫 v董 免費洗牌重抽並回復 15 MP！"
    },
    {
      id: "water",
      name: "💊【黃油聖水】",
      quote: "「快喝下這瓶催情解毒劑，別在這裡倒下丟本天尊的臉！」",
      desc: "幫 v董 回復 50 HP！"
    },
    {
      id: "patch",
      name: "💥【補丁解鎖】",
      quote: "「這王血條太厚了，看本天尊一鍵安裝 R18 破衣補丁！」",
      desc: "強制觸發敵方《破衣/破防》（防禦 -30%）並追加破甲真傷！"
    }
  ],

  // 多重結局資料
  ENDINGS: {
    TRUE_ENDING: {
      title: "🌟 真結局：修仙界第一海王／後宮大滿貫",
      isGood: true,
      canStartNGPlus: true,
      cg: "assets/cg/ending_true_harem.png",
      emoji: "👑🌸💸",
      story: "你成功擊敗發財山掌門，並集齊合歡宗夫人、萬花谷少婦與發財山情婦三位絕世人妻！原以為從此左擁右抱、傲視修仙界——結果隔天清晨，三位夫人聯手把你堵在別院裡擰耳朵、逼你清空三倍購物車，還排班要求早中晚輪流雙修。望著歸零的精氣條，你含淚明白：這哪是海王，根本是全年無休的受難打工仔！"
    },
    NORMAL_ENDING: {
      title: "💰 普通結局：發財山首席負債王／發財仙尊",
      isGood: true,
      canStartNGPlus: true,
      cg: "assets/cg/ending_normal_debt.png",
      emoji: "💼📉😭",
      story: "你打爆了發財山掌門，順利接管正派大殿！然而因為沒集齊三大人妻幫你撐腰，翻開帳本才發現發財山帳上全是「八億仙界概念股呆帳」。孤家寡人的你從此被迫每天 996 批閱催債公文，成為修仙界最有名的過勞負債王。"
    },
    BE_HP: {
      title: "💀 壞結局：精盡人亡／被沒收工具的掃地散修",
      isGood: false,
      canStartNGPlus: false,
      cg: "assets/cg/ending_bad_gameover.png",
      emoji: "⚰️🧹",
      story: "你的精氣徹底耗盡、雙腿發軟倒在宗門石階上。長老冷笑一聲沒收了你的柴刀與米酒頭，把你發配回新手村當終身掃地太監。看來採花之路，體力還是要顧啊..."
    },
    BE_BANKRUPT: {
      title: "💀 壞結局：破產牛郎・靈石透支抵債",
      isGood: false,
      canStartNGPlus: false,
      cg: "assets/cg/ending_bad_gameover.png",
      emoji: "💳⛓️",
      story: "發財山情婦的購物車強制扣款讓你的靈石徹底跌破負數！情婦翻臉比翻書還快，當場叫來地下靈石錢莊把你五花大綁，賣到合歡宗後巷男模會所接客還債，直到天荒地老..."
    },
    BE_FEMALE: {
      title: "💀 壞結局：被醋罈子淹死／柴刀連擊反殺",
      isGood: false,
      canStartNGPlus: false,
      cg: "assets/cg/ending_bad_gameover.png",
      emoji: "🔪💢",
      story: "你身上濃烈的萬花谷少婦香水味徹底點燃了敵方女修的怒火！「好哇你這腳踏多條船的負心渣男！」在漫天飛舞的柴刀與醋意連擊下，採花仙尊一代傳奇就此謝幕。"
    },
    NG2_TRUE: {
      title: "🌟 二週目真結局：紳士聯盟與無碼新世界",
      isGood: true,
      canStartNGPlus: false,
      cg: "assets/cg/ending_true_ng2.png",
      fallbackCg: "assets/cg/ending_true_harem.png",
      emoji: "🕶️💿👑",
      story: "在【黃油天尊・和董】全程高能輔助下，你們以極致紳士之姿橫掃二週目三大宗門！結局畫面裡，v董依舊跪地流淚被三位夫人圍剿擰耳朵，而一旁的和董戴著墨鏡高舉一張金光閃閃的「4K60FPS 無碼光碟」，對著鏡頭大喊：『這才是修仙界真正的終極真理！』"
    },
    NG2_NORMAL: {
      title: "💰 二週目普通結局：4K60FPS 負債牛郎會所",
      isGood: true,
      canStartNGPlus: false,
      cg: "assets/cg/ending_normal_ng2.png",
      fallbackCg: "assets/cg/ending_normal_debt.png",
      emoji: "🥂🕺📉",
      story: "雖然打贏了二週目掌門，但不是後宮沒收齊，就是紳士評價沒達標！你與和董被迫換上奢華閃亮的公關西裝，合開「修仙界 4K60FPS 男模會所」996 還八億呆帳——和董甚至順勢開直播推銷「黃油概念股」，竟然還賣爆了。"
    },
    NG2_BAD: {
      title: "💀 二週目壞結局：補丁過載・BSOD 藍屏死機",
      isGood: false,
      canStartNGPlus: false,
      isBsod: true,
      cg: "assets/cg/ending_bad_ng2.png",
      fallbackCg: "assets/cg/ending_bad_gameover.png",
      emoji: "💻💥",
      story: "CRITICAL_GENTLEMAN_DIED (0x00000404) — v董精盡倒地，和董跪在旁邊雙手捧著碎裂的『404 Not Found』光碟仰天長嘯，整個修仙界因 R18 破衣補丁過載而直接觸發藍屏死機！請重新開機再戰。"
    }
  }
};

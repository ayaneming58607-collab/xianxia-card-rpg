/* =========================================================
   js/engine.js — 核心遊戲狀態機、戰鬥邏輯、裝備衍生、二週目 AI 與存檔
   ========================================================= */

window.GameEngine = (() => {
  const SAVE_KEY = "evo_xianxia_card_rpg_v1";
  const D = window.GAME_DATA;

  let state = null;
  let listeners = [];

  function createInitialState(preserveNG = null) {
    const isNG = Boolean(preserveNG);
    // 二週目三位夫人好感度歸零重追，避免無痛繼承全滿加成
    const wives = {
      hehuan: { affection: 0, unlocked: false },
      wanhua: { affection: 0, unlocked: false },
      facai:  { affection: 0, unlocked: false }
    };

    const s = {
      isNGPlus: isNG,
      stageIndex: 0,
      enemyIndex: 0,
      turn: 1,
      phase: "battle", // battle | chest | loot_reveal | victory_step | ending | ng_transition

      baseMaxHp: 100,
      baseMaxMp: 50,
      hp: 100,
      maxHp: 100,
      mp: 50,
      maxMp: 50,
      spiritStones: isNG ? Math.max(120, preserveNG.spiritStones) : 100,

      equipmentSlots: isNG ? JSON.parse(JSON.stringify(preserveNG.equipmentSlots)) : [null, null, null, null, null],
      pendingLoot: null,
      lootRarityPreview: null,

      wives,
      activeHaremBanner: null,

      // 玩家冷卻與短期狀態
      cdDict: { invincible: 0, reflect: 0, ultimate: 0 },
      playerStatus: { invincible: false, reflect: false, guard: false },

      // 手牌
      handCards: [],

      // 當前敵人實例
      enemy: null,

      // 戰鬥日誌（最新在 index 0，最多 15 筆）
      logs: [],

      // 結局資訊
      endingKey: null,
      endingGrade: null,

      // 二週目後台統計（終極紳士評價用）
      ngStats: {
        totalTurns: 0,
        rescueCount: 0,
        selfHarmCount: 0,
        invincibleCount: 0,
        cartDeducted: 0
      },
      hedongCooldown: 0,
      hedongMood: "「v董別發呆了，本天尊已經準備好 4K60FPS 支援了！」"
    };

    recalcDerivedStats(s, true);
    spawnCurrentEnemy(s);
    drawHand(s);
    addLog(
      s,
      isNG
        ? "🔥 二週目開啟！【黃油天尊・和董】組隊降臨！保留隨身法寶，三位夫人好感度已歸零重追，全 Boss 血量翻倍！"
        : "🎴 巡修開始！你手持柴刀踏入《合歡宗》，目標成為修仙界傳奇！",
      isNG ? "hedong" : "system"
    );
    return s;
  }

  // ---------- 裝備與人妻衍生屬性計算 ----------
  function getEquipBonus(s, statKey) {
    return s.equipmentSlots.reduce((sum, item) => {
      if (item && item.stat === statKey) return sum + item.value;
      return sum;
    }, 0);
  }

  function getDerived(s) {
    const wifeHehuan = s.wives.hehuan.unlocked;
    const wifeWanhua = s.wives.wanhua.unlocked;
    const wifeFacai  = s.wives.facai.unlocked;

    const maxHp = s.baseMaxHp + Math.floor(getEquipBonus(s, "hp") * 25) + (wifeHehuan ? 50 : 0);
    const maxMp = s.baseMaxMp + Math.floor(getEquipBonus(s, "mp") * 20) + (wifeFacai ? 30 : 0);
    const atkMult = Math.min(1.0 + getEquipBonus(s, "atk") * 0.35, 4.0);
    const defReduction = Math.min(0.7, getEquipBonus(s, "def") * 0.12);
    const penetrate = Math.floor(getEquipBonus(s, "penetrate") * 5);
    const hpRegen = 5 + Math.floor(getEquipBonus(s, "hp_regen") * 4) + (wifeHehuan ? 5 : 0);
    const goldMult = (1.0 + getEquipBonus(s, "gold") * 0.2) * (wifeFacai ? 1.5 : 1.0);
    const wanhuaFlatDmg = wifeWanhua ? 15 : 0;
    const wanhuaLifesteal = wifeWanhua ? 0.1 : 0;

    return {
      maxHp, maxMp, atkMult, defReduction, penetrate,
      hpRegen, goldMult, wanhuaFlatDmg, wanhuaLifesteal
    };
  }

  function recalcDerivedStats(s, fullRestore = false) {
    const d = getDerived(s);
    const hpDelta = d.maxHp - s.maxHp;
    const mpDelta = d.maxMp - s.maxMp;
    s.maxHp = d.maxHp;
    s.maxMp = d.maxMp;
    if (fullRestore) {
      s.hp = s.maxHp;
      s.mp = s.maxMp;
    } else {
      if (hpDelta > 0) s.hp += hpDelta;
      if (mpDelta > 0) s.mp += mpDelta;
      s.hp = Math.min(s.hp, s.maxHp);
      s.mp = Math.min(s.mp, s.maxMp);
    }
  }

  // ---------- 敵人生成與狀態 ----------
  function spawnCurrentEnemy(s) {
    const stage = D.STAGES[s.stageIndex];
    const tpl = stage.enemies[s.enemyIndex];
    const isNgBoss = s.isNGPlus && tpl.rank === "boss";
    const maxHp = isNgBoss && tpl.ngHp ? tpl.ngHp : (s.isNGPlus ? Math.round(tpl.hp * 1.45) : tpl.hp);
    const atk = isNgBoss && tpl.ngAtk ? tpl.ngAtk : (s.isNGPlus ? Math.round(tpl.atk * 1.35) : tpl.atk);
    const quotes = isNgBoss && tpl.ngQuotes ? tpl.ngQuotes : tpl.quotes;

    s.enemy = {
      id: tpl.id,
      name: s.isNGPlus && tpl.rank === "boss" ? `${tpl.name}（二週目強化）` : tpl.name,
      rawName: tpl.name,
      rank: tpl.rank,
      gender: tpl.gender,
      hp: maxHp,
      maxHp,
      atk,
      image: tpl.image,
      quotes,
      quote: quotes[Math.floor(Math.random() * quotes.length)],
      stunTurns: 0,
      cuckTurns: 0,
      brokenLevel: 0,
      stageId: stage.id
    };
  }

  function isFemaleJealousTarget(enemy) {
    if (!enemy) return false;
    return enemy.gender === "female" || /師妹|正宮|谷/.test(enemy.rawName);
  }

  // ---------- 抽牌 ----------
  function drawHand(s) {
    const pool = [...D.CARD_POOL];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    s.handCards = pool.slice(0, 3).map(c => c.id);
  }

  function addLog(s, text, type = "system") {
    s.logs.unshift({ text, type, id: Date.now() + Math.random() });
    if (s.logs.length > 15) s.logs.length = 15;
  }

  // ---------- 動態裝備掉落 ----------
  function rollLoot(s) {
    const isBoss = s.enemy.rank === "boss";
    const r = Math.random() * 100;
    let rarityKey = null;
    if (isBoss) {
      if (r < 18) rarityKey = "legendary";
      else if (r < 55) rarityKey = "rare";
      else rarityKey = "normal";
    } else {
      if (r < 3) rarityKey = "legendary";
      else if (r < 11) rarityKey = "rare";
      else if (r < 24) rarityKey = "normal";
      else if (r < 61) rarityKey = "inferior";
      else return null;
    }

    const stageId = D.STAGES[s.stageIndex].id;
    const basePool = D.EQUIP_BASES[stageId];
    const base = basePool[Math.floor(Math.random() * basePool.length)];
    const prefix = D.PREFIXES[Math.floor(Math.random() * D.PREFIXES.length)];
    const rarity = D.RARITIES[rarityKey];

    const finalVal = Number((base.val * rarity.mult * prefix.bonusMult * (0.9 + Math.random() * 0.2)).toFixed(2));
    return {
      id: `eq_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      name: `${prefix.name}${base.name}`,
      rarity: rarityKey,
      rarityLabel: rarity.label,
      stat: base.stat,
      statLabel: base.label,
      value: finalVal,
      salvage: rarity.salvage
    };
  }

  function formatEquipEffect(item) {
    switch (item.stat) {
      case "atk":       return `攻擊倍率 +${Math.round(item.value * 35)}%`;
      case "def":       return `防禦減傷 +${Math.round(item.value * 12)}%`;
      case "hp":        return `精氣上限 +${Math.floor(item.value * 25)}`;
      case "mp":        return `靈力上限 +${Math.floor(item.value * 20)}`;
      case "penetrate": return `破防真傷 +${Math.floor(item.value * 5)}`;
      case "hp_regen":  return `調息回血 +${Math.floor(item.value * 4)}`;
      case "gold":      return `靈石倍率 +${Math.round(item.value * 20)}%`;
      default:          return `+${item.value}`;
    }
  }

  // ---------- 二週目終極紳士評價 ----------
  function computeNGGrade(s) {
    const st = s.ngStats;
    if (st.totalTurns <= 14 && st.selfHarmCount >= 3) {
      return {
        grade: "S 級：極致紳士天尊",
        tier: "S",
        comment: "「太狂了！靠自殘斬殺速通！你比本天尊還像個狠角色！」"
      };
    }
    if (st.rescueCount >= 3) {
      return {
        grade: "A 級：吃軟飯靠損友",
        tier: "A",
        comment: "「要不是本天尊一直拋車牌救你卡手，你早就在新手村當掃地太監了！」"
      };
    }
    if (st.invincibleCount >= 5) {
      return {
        grade: "C 級：極限抖 M 受難者",
        tier: "C",
        comment: "「整場只會喊『我就爛』躲無敵，你的紳士魂去哪了？！」"
      };
    }
    return {
      grade: "B 級：清空購物車冤大頭",
      tier: "B",
      comment: "「打個架靈石都被情婦扣光了，你簡直是仙界第一工具人！」"
    };
  }

  function triggerEnding(s, endingKey) {
    s.phase = "ending";
    s.endingKey = endingKey;
    if (s.isNGPlus) {
      s.endingGrade = computeNGGrade(s);
    }
  }

  function emit(events = []) {
    saveGame();
    listeners.forEach(fn => fn(state, events));
  }

  function saveGame() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.enemy && parsed.wives && Array.isArray(parsed.equipmentSlots)) {
          if (typeof parsed.hedongCooldown !== "number") parsed.hedongCooldown = 0;
          state = parsed;
          return;
        }
      }
    } catch (_) {}
    state = createInitialState();
  }

  // ---------- 核心玩家操作：出牌 ----------
  function playCard(cardId) {
    const s = state;
    if (s.phase !== "battle") return;
    const card = D.CARD_POOL.find(c => c.id === cardId);
    if (!card) return;
    if (s.cdDict[card.id] > 0) return;
    if (s.mp < card.cost) return;

    const events = [];
    const derived = getDerived(s);

    s.mp = Math.max(0, s.mp - card.cost);
    if (card.cd > 0) s.cdDict[card.id] = card.cd;

    s.turn += 1;
    if (s.isNGPlus) {
      s.ngStats.totalTurns += 1;
      if (card.special === "invincible") s.ngStats.invincibleCount += 1;
    }

    // 發財山情婦 debuff：每次出牌扣 5 靈石
    if (s.wives.facai.unlocked) {
      s.spiritStones -= 5;
      if (s.isNGPlus) s.ngStats.cartDeducted += 5;
      addLog(s, "💳 【發財山情婦】強制清空購物車：靈石 -5！", "enemy");
      if (s.spiritStones < 0) {
        triggerEnding(s, s.isNGPlus ? "NG2_BAD" : "BE_BANKRUPT");
        events.push({ type: "ending", key: s.endingKey });
        emit(events);
        return;
      }
    }

    // 自殘（人生好難）
    if (card.special === "true_dmg") {
      const selfDmg = Math.max(1, Math.floor(s.maxHp * 0.2));
      s.hp = Math.max(1, s.hp - selfDmg);
      if (s.isNGPlus) s.ngStats.selfHarmCount += 1;
      events.push({ type: "float", target: "hero", text: `-${selfDmg} 自殘`, style: "hero-hit" });
    }

    // 計算對敵人傷害
    let rawDmg = D.BASE_PLAYER_ATK * card.dmgMult * derived.atkMult + derived.penetrate + derived.wanhuaFlatDmg;
    if (card.special === "true_dmg") {
      rawDmg += 80;
    }
    if (s.enemy.cuckTurns > 0) rawDmg *= 1.3;
    if (s.enemy.brokenLevel > 0) rawDmg *= (1 + 0.3 * s.enemy.brokenLevel);

    let finalDmg = Math.max(1, Math.round(rawDmg));

    // 二週目 Boss 單次受傷上限 40% MaxHP
    let capped = false;
    if (s.isNGPlus && s.enemy.rank === "boss") {
      const cap = Math.floor(s.enemy.maxHp * 0.4);
      if (finalDmg > cap) {
        finalDmg = cap;
        capped = true;
      }
    }

    s.enemy.hp = Math.max(0, s.enemy.hp - finalDmg);
    const isCrit = card.special === "true_dmg" || finalDmg >= 70;
    events.push({ type: "enemy_hit", dmg: finalDmg, crit: isCrit, cardName: card.name });
    events.push({
      type: "float",
      target: "enemy",
      text: capped ? `-${finalDmg} (鎖血上限)` : `-${finalDmg}`,
      style: isCrit ? "crit" : "dmg"
    });

    addLog(
      s,
      `🎴 你施展 ${card.name}，對 ${s.enemy.name} 造成 ${finalDmg} 點傷害！${capped ? "（觸發二週目 Boss 40% 鎖血上限）" : ""}`,
      "player"
    );

    let totalHeal = card.heal + derived.hpRegen;
    if (card.special === "lifesteal") {
      totalHeal += Math.floor(finalDmg * 0.35);
      const bonusGold = Math.round(8 * derived.goldMult);
      s.spiritStones += bonusGold;
      addLog(s, `💰 順手采補摸走 ${bonusGold} 靈石！`, "loot");
    }
    if (derived.wanhuaLifesteal > 0) {
      totalHeal += Math.floor(finalDmg * derived.wanhuaLifesteal);
    }
    if (totalHeal > 0) {
      s.hp = Math.min(s.maxHp, s.hp + totalHeal);
      events.push({ type: "float", target: "hero", text: `+${totalHeal} HP`, style: "heal" });
    }

    s.mp = Math.min(s.maxMp, s.mp + 8);

    s.playerStatus = { invincible: false, reflect: false, guard: false };
    if (card.special === "invincible") {
      s.playerStatus.invincible = true;
      events.push({ type: "shield" });
      addLog(s, "🛡️ 進入【我就爛】躺平無敵狀態 1 回合！", "player");
    } else if (card.special === "reflect") {
      s.playerStatus.reflect = true;
      events.push({ type: "shield" });
      addLog(s, "👏 架起【啊不就好棒棒】陰陽反傷護鏡！", "player");
    } else if (card.special === "guard") {
      s.playerStatus.guard = true;
      events.push({ type: "shield" });
    } else if (card.special === "stun" && s.enemy.hp > 0) {
      const chance = s.enemy.rank === "boss" ? 0.35 : 0.55;
      if (Math.random() < chance) {
        s.enemy.stunTurns = 1;
        addLog(s, `😳 ${s.enemy.name} 陷入《羞恥震懾》，下回合無法行動！`, "player");
      }
    } else if (card.special === "cuck_rage" && s.enemy.hp > 0 && s.enemy.gender === "male") {
      s.enemy.cuckTurns = 2;
      addLog(s, `💚 ${s.enemy.name} 陷入《綠帽發狂》2 回合（易傷 +30%、敵攻 +20%）！`, "player");
    }

    checkNgBossBroken(s, events);

    if (s.enemy.hp <= 0) {
      handleEnemyDefeated(s, events);
      emit(events);
      return;
    }

    if (s.isNGPlus) {
      runHedongSupport(s, events);
      if (s.enemy.hp <= 0) {
        handleEnemyDefeated(s, events);
        emit(events);
        return;
      }
    }

    runEnemyTurn(s, events);

    if (s.phase === "battle") {
      tickCooldowns(s, card.id);
      drawHand(s);
    }

    emit(events);
  }

  function meditate() {
    const s = state;
    if (s.phase !== "battle") return;
    const events = [];

    s.turn += 1;
    if (s.isNGPlus) s.ngStats.totalTurns += 1;
    s.mp = Math.min(s.maxMp, s.mp + 18);
    s.hp = Math.min(s.maxHp, s.hp + 8);
    s.playerStatus = { invincible: false, reflect: false, guard: true };

    addLog(s, "⚡ 你運轉【絕境調息】，回復 18 MP、8 HP 並進入防禦架勢！", "system");
    events.push({ type: "heal" });
    events.push({ type: "float", target: "hero", text: "+18 MP / +8 HP", style: "heal" });

    if (s.isNGPlus) {
      runHedongSupport(s, events);
      if (s.enemy.hp <= 0) {
        handleEnemyDefeated(s, events);
        emit(events);
        return;
      }
    }

    runEnemyTurn(s, events);

    if (s.phase === "battle") {
      tickCooldowns(s, null);
      drawHand(s);
    }
    emit(events);
  }

  function rerollHand() {
    const s = state;
    if (s.phase !== "battle" || s.mp < 5) return;
    s.mp -= 5;
    drawHand(s);
    addLog(s, "🎲 花費 5 MP 重新洗牌！", "system");
    emit([{ type: "click" }]);
  }

  function tickCooldowns(s, justUsedId) {
    Object.keys(s.cdDict).forEach(k => {
      if (k !== justUsedId && s.cdDict[k] > 0) {
        s.cdDict[k] -= 1;
      }
    });
  }

  function checkNgBossBroken(s, events) {
    if (!s.isNGPlus || s.enemy.rank !== "boss" || s.enemy.hp <= 0) return;
    const ratio = s.enemy.hp / s.enemy.maxHp;
    if (ratio <= 0.3 && s.enemy.brokenLevel < 2) {
      s.enemy.brokenLevel = 2;
      addLog(s, `💥 ${s.enemy.name} 血量跌破 30%！觸發二階段《全面破衣／破防》（易傷 +60%）！`, "hedong");
      events.push({ type: "float", target: "enemy", text: "💥 終極破防！", style: "crit" });
    } else if (ratio <= 0.7 && s.enemy.brokenLevel < 1) {
      s.enemy.brokenLevel = 1;
      addLog(s, `💥 ${s.enemy.name} 血量跌破 70%！觸發《破衣／破防》（易傷 +30%）！`, "hedong");
      events.push({ type: "float", target: "enemy", text: "💥 破衣破防！", style: "crit" });
    }
  }

  function runHedongSupport(s, events) {
    // 援護冷卻檢查：每次救援後至少冷卻 5 回合，讓和董只在關鍵時刻偶爾出手
    if (typeof s.hedongCooldown !== "number") s.hedongCooldown = 0;
    if (s.hedongCooldown > 0) {
      s.hedongCooldown -= 1;
      return;
    }

    // 判定手牌是否真的全卡死（MP 低於可用手牌最低消耗）
    const playableCards = s.handCards
      .map(id => D.CARD_POOL.find(c => c.id === id))
      .filter(c => c && !(s.cdDict[c.id] > 0));
    const minCardCost = playableCards.length ? Math.min(...playableCards.map(c => c.cost)) : 5;
    const isTrulyStuck = s.mp < minCardCost;

    let skill = null;
    if (isTrulyStuck) {
      skill = D.HEDONG_SKILLS[1]; // 保底車牌救援
    } else if (s.hp < s.maxHp * 0.25 && Math.random() < 0.30) {
      skill = D.HEDONG_SKILLS[2]; // 瀕死才 30% 機率給一口聖水吊命
    } else if (Math.random() < 0.12) {
      // 平時僅 12% 機率出手（紳士光束或破衣補丁）
      skill = Math.random() < 0.55 ? D.HEDONG_SKILLS[0] : D.HEDONG_SKILLS[3];
    }
    if (!skill) return;

    // 觸發後進入 5 回合冷卻，並累計和董救援次數
    s.hedongCooldown = 5;
    s.ngStats.rescueCount += 1;
    s.hedongMood = skill.quote;
    events.push({ type: "hedong_rescue", skill });

    if (skill.id === "beam") {
      const dmg = 28;
      s.enemy.hp = Math.max(0, s.enemy.hp - dmg);
      let stunned = false;
      if (Math.random() < 0.35 && s.enemy.hp > 0) {
        s.enemy.stunTurns = 1;
        stunned = true;
      }
      addLog(
        s,
        `🕶️ 和董發動 ${skill.name}！造成 ${dmg} 精神傷害${stunned ? "並令敵方《羞恥震懾》1 回合" : ""}！`,
        "hedong"
      );
      events.push({ type: "float", target: "enemy", text: `-${dmg} 光束`, style: "crit" });
    } else if (skill.id === "rescue") {
      s.mp = Math.min(s.maxMp, s.mp + 12);
      drawHand(s);
      addLog(s, `🚗 和董發動 ${skill.name}！免費重抽手牌並回復 v董 12 MP！`, "hedong");
      events.push({ type: "float", target: "hero", text: "+12 MP 救援", style: "heal" });
    } else if (skill.id === "water") {
      s.hp = Math.min(s.maxHp, s.hp + 30);
      addLog(s, `💊 和董發動 ${skill.name}！幫 v董 吊一口氣補回 30 HP！`, "hedong");
      events.push({ type: "float", target: "hero", text: "+30 HP 聖水", style: "heal" });
    } else if (skill.id === "patch") {
      if (s.enemy.brokenLevel < 2) s.enemy.brokenLevel += 1;
      const dmg = 38;
      s.enemy.hp = Math.max(0, s.enemy.hp - dmg);
      addLog(s, `💥 和董發動 ${skill.name}！硬裝破衣補丁造成 ${dmg} 真傷並疊加破防！`, "hedong");
      events.push({ type: "float", target: "enemy", text: `-${dmg} 破衣補丁`, style: "crit" });
    }
    checkNgBossBroken(s, events);
  }

  function runEnemyTurn(s, events) {
    const e = s.enemy;
    if (e.stunTurns > 0) {
      e.stunTurns -= 1;
      addLog(s, `💫 ${e.name} 處於《羞恥震懾》狀態，本回合羞得不敢出招！`, "system");
      if (e.cuckTurns > 0) e.cuckTurns -= 1;
      return;
    }

    const derived = getDerived(s);
    let rawAtk = e.atk;
    if (e.cuckTurns > 0) rawAtk = Math.round(rawAtk * 1.2);
    const jealousTriggered = s.wives.wanhua.unlocked && isFemaleJealousTarget(e);
    if (jealousTriggered) rawAtk = Math.round(rawAtk * 1.2);

    e.quote = e.quotes[Math.floor(Math.random() * e.quotes.length)];

    if (s.playerStatus.invincible) {
      addLog(s, `🛡️ ${e.name} 猛烈襲來，但你使出【我就爛】完全免疫了 ${rawAtk} 點傷害！`, "player");
      events.push({ type: "float", target: "hero", text: "MISS 無敵！", style: "block" });
    } else {
      let reduction = derived.defReduction;
      if (s.playerStatus.guard) reduction = Math.min(0.85, reduction + 0.35);
      if (s.playerStatus.reflect) reduction = Math.min(0.85, reduction + 0.5);

      const taken = Math.max(1, Math.round(rawAtk * (1 - reduction)));
      s.hp = Math.max(0, s.hp - taken);
      events.push({ type: "hero_hit", dmg: taken });
      events.push({ type: "float", target: "hero", text: `-${taken} HP`, style: "hero-hit" });
      addLog(
        s,
        `💢 ${e.name} 反擊造成 ${taken} 點傷害${jealousTriggered ? "（觸發萬花谷醋意 ×1.2！）" : ""}！`,
        "enemy"
      );

      if (s.playerStatus.reflect && e.hp > 0) {
        const reflected = Math.max(5, Math.round(rawAtk * 1.2));
        e.hp = Math.max(0, e.hp - reflected);
        addLog(s, `👏 【啊不就好棒棒】反彈 ${reflected} 點傷害給 ${e.name}！`, "player");
        events.push({ type: "float", target: "enemy", text: `-${reflected} 反傷`, style: "crit" });
        if (e.hp <= 0) {
          handleEnemyDefeated(s, events);
          return;
        }
      }
    }

    if (e.cuckTurns > 0) e.cuckTurns -= 1;

    if (s.hp <= 0) {
      if (s.isNGPlus) {
        triggerEnding(s, "NG2_BAD");
      } else if (jealousTriggered) {
        triggerEnding(s, "BE_FEMALE");
      } else {
        triggerEnding(s, "BE_HP");
      }
      events.push({ type: "ending", key: s.endingKey });
    }
  }

  function handleEnemyDefeated(s, events) {
    const derived = getDerived(s);
    const stage = D.STAGES[s.stageIndex];
    const isBoss = s.enemy.rank === "boss";

    s.hp = Math.min(s.maxHp, s.hp + 40);
    s.mp = Math.min(s.maxMp, s.mp + 40);
    const baseReward = isBoss ? 65 : 30;
    const goldGain = Math.round(baseReward * derived.goldMult);
    s.spiritStones += goldGain;

    addLog(s, `🏆 擊敗 ${s.enemy.name}！調息回補 HP+40 / MP+40，獲得 ${goldGain} 靈石！`, "loot");

    if (isBoss) {
      s.activeHaremBanner = `${D.WIVES[stage.wifeKey].name}：${stage.bossBanner}`;
      events.push({ type: "boss_banner" });
      if (s.stageIndex === 0 || s.stageIndex === 1) {
        events.push({ type: "boss_clear_cg", stageName: stage.shortName });
      }
    }

    const isFinalBoss = s.stageIndex === D.STAGES.length - 1 && isBoss;
    if (isFinalBoss) {
      const allWives = s.wives.hehuan.unlocked && s.wives.wanhua.unlocked && s.wives.facai.unlocked;
      if (s.isNGPlus) {
        const g = computeNGGrade(s);
        s.endingGrade = g;
        const key = allWives && (g.tier === "S" || g.tier === "A") ? "NG2_TRUE" : "NG2_NORMAL";
        triggerEnding(s, key);
      } else {
        triggerEnding(s, allWives ? "TRUE_ENDING" : "NORMAL_ENDING");
      }
      events.push({ type: "ending", key: s.endingKey });
      return;
    }

    const loot = rollLoot(s);
    if (loot) {
      s.pendingLoot = loot;
      s.phase = "chest";
      addLog(s, "🎁 戰場掉落一只神秘法寶盲盒！點擊解封查看。", "loot");
    } else {
      s.phase = "victory_step";
    }
  }

  function openChest() {
    const s = state;
    if (s.phase !== "chest" || !s.pendingLoot) return;
    s.phase = "loot_reveal";
    const isLeg = s.pendingLoot.rarity === "legendary";
    addLog(
      s,
      `✨ 解封寶箱獲得【${s.pendingLoot.rarityLabel}】${s.pendingLoot.name}（${formatEquipEffect(s.pendingLoot)}）！`,
      "loot"
    );
    emit([{ type: "chest_open", legendary: isLeg }]);
  }

  function equipLoot(slotIndex = -1) {
    const s = state;
    if (s.phase !== "loot_reveal" || !s.pendingLoot) return;
    const item = s.pendingLoot;

    if (slotIndex === -1) {
      const emptyIdx = s.equipmentSlots.findIndex(x => x === null);
      if (emptyIdx === -1) return;
      s.equipmentSlots[emptyIdx] = item;
      addLog(s, `🎒 已自動裝備【${item.name}】至法寶槽 ${emptyIdx + 1}！`, "loot");
    } else {
      const old = s.equipmentSlots[slotIndex];
      s.equipmentSlots[slotIndex] = item;
      addLog(s, `🔄 以【${item.name}】替換槽位 ${slotIndex + 1} 的【${old ? old.name : "空位"}】！`, "loot");
    }
    s.pendingLoot = null;
    recalcDerivedStats(s, false);
    advanceToNextEnemy(s);
    emit([{ type: "click" }]);
  }

  function discardLoot() {
    const s = state;
    if (s.phase !== "loot_reveal" || !s.pendingLoot) return;
    const salvage = s.pendingLoot.salvage || 10;
    s.spiritStones += salvage;
    addLog(s, `🗑️ 分解【${s.pendingLoot.name}】換得 ${salvage} 靈石。`, "system");
    s.pendingLoot = null;
    advanceToNextEnemy(s);
    emit([{ type: "click" }]);
  }

  function nextBattle() {
    const s = state;
    if (s.phase !== "victory_step") return;
    advanceToNextEnemy(s);
    emit([{ type: "click" }]);
  }

  function advanceToNextEnemy(s) {
    const stage = D.STAGES[s.stageIndex];
    if (s.enemyIndex + 1 < stage.enemies.length) {
      s.enemyIndex += 1;
    } else if (s.stageIndex + 1 < D.STAGES.length) {
      s.stageIndex += 1;
      s.enemyIndex = 0;
      addLog(s, `🗺️ 踏入全新區域：【${D.STAGES[s.stageIndex].name}】！`, "system");
    }
    s.phase = "battle";
    s.playerStatus = { invincible: false, reflect: false, guard: false };
    spawnCurrentEnemy(s);
    drawHand(s);
  }

  function giftWife(wifeKey) {
    const s = state;
    const w = s.wives[wifeKey];
    const info = D.WIVES[wifeKey];
    if (!w || !info || w.unlocked) return;
    const COST = 20;
    if (s.spiritStones < COST) return;

    s.spiritStones -= COST;
    w.affection = Math.min(50, w.affection + 17);
    const events = [];

    if (w.affection >= 50) {
      w.unlocked = true;
      recalcDerivedStats(s, false);
      s.activeHaremBanner = `${info.name}：${info.unlockQuote}`;
      addLog(s, `🌸 恭喜！揭開【${info.name}】的面紗，成功解鎖常駐雙面刃 Buff！`, "loot");
      events.push({ type: "wife_unlock", wifeKey });
    } else {
      addLog(s, `🎁 贈送靈石禮盒給【${info.name}】，好感度提升至 ${w.affection}/50！`, "system");
      events.push({ type: "heal" });
    }
    emit(events);
  }

  function showNGTransition() {
    state.phase = "ng_transition";
    emit([{ type: "hedong_cutin", skill: { name: "🕶️ 黃油天尊降臨", quote: "「一週目打得太慢了！二週目由本天尊帶你飛！」" } }]);
  }

  function startNGPlus() {
    const prev = state;
    state = createInitialState(prev);
    emit([{ type: "chest_open", legendary: true }]);
  }

  function dismissBanner() {
    state.activeHaremBanner = null;
    emit([]);
  }

  function restartGame() {
    state = createInitialState(null);
    emit([{ type: "click" }]);
  }

  loadGame();

  return {
    getState: () => state,
    getDerived: () => getDerived(state),
    formatEquipEffect,
    isFemaleJealousTarget,
    subscribe(fn) {
      listeners.push(fn);
      fn(state, []);
    },
    playCard,
    meditate,
    rerollHand,
    openChest,
    equipLoot,
    discardLoot,
    nextBattle,
    giftWife,
    showNGTransition,
    startNGPlus,
    dismissBanner,
    restartGame
  };
})();

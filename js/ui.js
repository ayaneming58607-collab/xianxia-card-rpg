/* =========================================================
   js/ui.js — DOM 渲染、動畫特效調度、圖資自動掛載偵測
   ========================================================= */

(() => {
  const D = window.GAME_DATA;
  const E = window.GameEngine;
  const SFX = window.SoundFX;

  const assetStatus = {};
  const $ = id => document.getElementById(id);
  let wasLowHp = false;
  let lowHpHideTimer = null;
  let bossClearHideTimer = null;
  let hedongRescueHideTimer = null;

  function probeImage(path) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        assetStatus[path] = true;
        resolve(true);
      };
      img.onerror = () => {
        assetStatus[path] = false;
        resolve(false);
      };
      img.src = `${path}?v=15`;
    });
  }

  async function probeAllAssets() {
    await Promise.all(D.ASSET_MANIFEST.map(item => probeImage(item.path)));

    if (assetStatus["assets/bg.jpg"]) {
      const bg = $("bg-layer");
      bg.style.backgroundImage = `url('assets/bg.jpg?v=15')`;
      bg.classList.add("has-custom-bg");
    }

    if (assetStatus["assets/portraits/avatar.png"]) {
      const img = $("hero-avatar-img");
      img.src = "assets/portraits/avatar.png";
      img.classList.remove("hidden");
      $("hero-avatar-fallback").classList.add("hidden");
    }

    if (assetStatus["assets/portraits/cutin_hedong.png"]) {
      $("hedong-avatar").innerHTML = `<img src="assets/portraits/cutin_hedong.png" alt="和董" />`;
    }

    render(E.getState(), []);
  }

  function spawnParticles(color, count = 26) {
    const overlay = $("fx-overlay");
    const cx = window.innerWidth * 0.56;
    const cy = window.innerHeight * 0.44;

    for (let i = 0; i < count; i++) {
      const p = document.createElement("div");
      p.className = "fx-particle";
      const size = 6 + Math.random() * 10;
      const angle = Math.random() * Math.PI * 2;
      const dist = 70 + Math.random() * 210;
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      p.style.background = color;
      p.style.boxShadow = `0 0 12px ${color}`;
      p.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      p.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      overlay.appendChild(p);
      setTimeout(() => p.remove(), 950);
    }
  }

  function spawnFloatText(target, text, style, orderIndex = 0) {
    const container = $("stage-floats");
    if (!container) return;
    setTimeout(() => {
      const el = document.createElement("div");
      el.className = `float-num ${style}`;
      el.textContent = text;
      if (target === "enemy") {
        el.style.left = `${105 + (orderIndex % 2) * 28}px`;
        el.style.top = `${56 + (orderIndex % 3) * 30}px`;
      } else {
        el.style.left = `${72 + (orderIndex % 2) * 8}%`;
        el.style.top = `${42 + (orderIndex % 3) * 32}px`;
      }
      container.appendChild(el);
      setTimeout(() => el.remove(), 960);
    }, orderIndex * 180);
  }

  function triggerShake(el, className) {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
  }

  function showHedongCutin(skill) {
    const el = $("hedong-cutin");
    $("cutin-skill-name").textContent = skill.name;
    $("cutin-quote").textContent = skill.quote;
    const wrap = $("cutin-portrait-wrap");
    if (assetStatus["assets/portraits/cutin_hedong.png"]) {
      wrap.innerHTML = `<img src="assets/portraits/cutin_hedong.png" alt="黃油天尊・和董" />`;
    } else {
      wrap.textContent = "🕶️";
    }
    el.classList.remove("hidden");
    SFX.hedongCutin();
    spawnParticles("#f472b6", 28);
    setTimeout(() => el.classList.add("hidden"), 1550);
  }

  function triggerLowHpAlert() {
    const popup = $("low-hp-popup");
    const bar = $("low-hp-timer-bar");
    if (!popup || !bar) return;

    if (lowHpHideTimer) clearTimeout(lowHpHideTimer);
    popup.classList.remove("hidden");
    bar.classList.remove("running");
    void bar.offsetWidth;
    bar.classList.add("running");

    if (SFX.lowHpAlarm) SFX.lowHpAlarm();

    lowHpHideTimer = setTimeout(() => {
      popup.classList.add("hidden");
      lowHpHideTimer = null;
    }, 5000);
  }

  function hideLowHpAlert() {
    const popup = $("low-hp-popup");
    if (popup) popup.classList.add("hidden");
    if (lowHpHideTimer) {
      clearTimeout(lowHpHideTimer);
      lowHpHideTimer = null;
    }
  }

  function showBossClearCG(stageName) {
    const popup = $("boss-clear-popup");
    const title = $("boss-clear-title");
    if (!popup) return;
    if (title) title.textContent = `🏆 擊敗【${stageName}】關卡 BOSS`;
    if (bossClearHideTimer) clearTimeout(bossClearHideTimer);
    popup.classList.remove("hidden");
    bossClearHideTimer = setTimeout(() => {
      popup.classList.add("hidden");
      bossClearHideTimer = null;
    }, 5000);
  }

  function hideBossClearCG() {
    const popup = $("boss-clear-popup");
    if (popup) popup.classList.add("hidden");
    if (bossClearHideTimer) {
      clearTimeout(bossClearHideTimer);
      bossClearHideTimer = null;
    }
  }

  function showHedongRescueCG(skill) {
    const popup = $("hedong-rescue-popup");
    const vig = $("hedong-rescue-vignette");
    const bar = $("hedong-rescue-timer-bar");
    const title = $("hedong-rescue-title");
    const quote = $("hedong-rescue-quote");
    if (!popup || !bar) return;

    if (title) title.textContent = `⚡ 和董救援成功！${skill.name}`;
    if (quote) quote.textContent = skill.quote;

    if (hedongRescueHideTimer) clearTimeout(hedongRescueHideTimer);
    popup.classList.remove("hidden");
    if (vig) vig.classList.remove("hidden");

    bar.classList.remove("running");
    void bar.offsetWidth;
    bar.classList.add("running");

    SFX.hedongCutin();
    spawnParticles("#fde047", 45);
    triggerShake($("game-shell"), "shake-hit");

    hedongRescueHideTimer = setTimeout(() => {
      hideHedongRescueCG();
    }, 5000);
  }

  function hideHedongRescueCG() {
    const popup = $("hedong-rescue-popup");
    const vig = $("hedong-rescue-vignette");
    if (popup) popup.classList.add("hidden");
    if (vig) vig.classList.add("hidden");
    if (hedongRescueHideTimer) {
      clearTimeout(hedongRescueHideTimer);
      hedongRescueHideTimer = null;
    }
  }

  function render(s, events) {
    const derived = E.getDerived();

    let floatIdx = 0;
    (events || []).forEach(ev => {
      if (ev.type === "click") SFX.click();
      if (ev.type === "heal") SFX.heal();
      if (ev.type === "shield") SFX.shield();
      if (ev.type === "enemy_hit") {
        ev.crit ? SFX.critHit() : SFX.cardPlay();
        triggerShake($("enemy-portrait-box"), "enemy-hit-flash");
        if (ev.crit) {
          triggerShake($("battle-stage"), "shake-hit");
          spawnParticles("#fbbf24", 22);
        }
      }
      if (ev.type === "hero_hit") {
        SFX.enemyHit();
        triggerShake($("game-shell"), "shake-hit");
      }
      if (ev.type === "float") {
        spawnFloatText(ev.target, ev.text, ev.style, floatIdx++);
      }
      if (ev.type === "chest_open") {
        SFX.chestOpen(ev.legendary);
        spawnParticles(ev.legendary ? "#fde047" : "#38bdf8", ev.legendary ? 42 : 18);
      }
      if (ev.type === "wife_unlock") {
        SFX.wifeUnlock();
        spawnParticles("#f472b6", 34);
      }
      if (ev.type === "hedong_cutin") {
        showHedongCutin(ev.skill);
      }
      if (ev.type === "hedong_rescue") {
        showHedongRescueCG(ev.skill);
      }
      if (ev.type === "boss_clear_cg") {
        showBossClearCG(ev.stageName);
      }
      if (ev.type === "ending") {
        const end = D.ENDINGS[ev.key];
        if (end && end.isBsod) SFX.bsod();
        else if (end && end.isGood) {
          SFX.chestOpen(true);
          spawnParticles("#fde047", 45);
        } else {
          SFX.enemyHit();
        }
      }
    });

    $("ng-badge").classList.toggle("hidden", !s.isNGPlus);
    const track = $("stage-track");
    track.innerHTML = D.STAGES.map((st, idx) => {
      let cls = "stage-pill";
      if (idx < s.stageIndex) cls += " done";
      else if (idx === s.stageIndex) cls += " active";
      const progressText = idx === s.stageIndex ? ` (${s.enemyIndex + 1}/${st.enemies.length})` : "";
      const arrow = idx < D.STAGES.length - 1 ? `<span class="stage-arrow">➔</span>` : "";
      return `<span class="${cls}">${st.shortName}${progressText}</span>${arrow}`;
    }).join("");

    const banner = $("harem-banner");
    if (s.activeHaremBanner) {
      banner.classList.remove("hidden");
      $("harem-banner-text").textContent = s.activeHaremBanner;
    } else {
      banner.classList.add("hidden");
    }

    const stonePill = $("spirit-stones-display");
    stonePill.textContent = `💎 ${s.spiritStones} 靈石`;
    stonePill.classList.toggle("low-warning", s.wives.facai.unlocked && s.spiritStones <= 20);

    $("hero-location").textContent = `📍 ${D.STAGES[s.stageIndex].name} · 第 ${s.enemyIndex + 1}/${D.STAGES[s.stageIndex].enemies.length} 戰`;

    const hpPct = Math.max(0, Math.min(100, (s.hp / s.maxHp) * 100));
    const mpPct = Math.max(0, Math.min(100, (s.mp / s.maxMp) * 100));
    $("hero-hp-text").textContent = `${s.hp} / ${s.maxHp}`;
    $("hero-hp-fill").style.width = `${hpPct}%`;
    $("hero-mp-text").textContent = `${s.mp} / ${s.maxMp}`;
    $("hero-mp-fill").style.width = `${mpPct}%`;

    // FPS 低血量警示：當 HP > 0 且低於總血量 1/3 時紅邊脈動；剛跌破 1/3 時跳出 5 秒危急圖
    const isLowHp = s.hp > 0 && s.hp < s.maxHp / 3 && s.phase !== "ending";
    const vig = $("low-hp-vignette");
    if (vig) vig.classList.toggle("hidden", !isLowHp);
    if (isLowHp && !wasLowHp) {
      triggerLowHpAlert();
    } else if (!isLowHp) {
      hideLowHpAlert();
    }
    wasLowHp = isLowHp;

    const buffs = [];
    if (s.wives.hehuan.unlocked) buffs.push(`<span class="buff-chip">🌸 合歡夫人 (+50HP/回血)</span>`);
    if (s.wives.wanhua.unlocked) buffs.push(`<span class="buff-chip">🌹 萬花少婦 (+15傷/10%吸血)</span>`);
    if (s.wives.facai.unlocked)  buffs.push(`<span class="buff-chip">💎 發財情婦 (靈石×1.5/-5/招)</span>`);
    if (s.playerStatus.invincible) buffs.push(`<span class="buff-chip status-invincible">🛡️ 我就爛無敵</span>`);
    if (s.playerStatus.reflect)    buffs.push(`<span class="buff-chip status-reflect">👏 反傷護鏡</span>`);
    $("hero-buffs").innerHTML = buffs.join("");

    $("derived-stats").innerHTML = `
      <div class="derived-item">⚔️ 攻擊倍率：<strong>${derived.atkMult.toFixed(2)}×</strong></div>
      <div class="derived-item">🛡️ 防禦減傷：<strong>${Math.round(derived.defReduction * 100)}%</strong></div>
      <div class="derived-item">🗡️ 破防真傷：<strong>+${derived.penetrate}</strong></div>
      <div class="derived-item">🌿 調息回血：<strong>+${derived.hpRegen}/招</strong></div>
      <div class="derived-item">💰 靈石倍率：<strong>${derived.goldMult.toFixed(2)}×</strong></div>
      <div class="derived-item">🌸 已收人妻：<strong>${Object.values(s.wives).filter(w => w.unlocked).length} / 3</strong></div>
    `;

    const hdPanel = $("hedong-panel");
    hdPanel.classList.toggle("hidden", !s.isNGPlus);
    if (s.isNGPlus) {
      $("hedong-mood").textContent = s.hedongMood;
      const cdText = s.hedongCooldown > 0 ? `⏳ 冷卻 ${s.hedongCooldown} 回合` : "⚡ 援護就緒";
      $("ng-metrics").innerHTML = `
        <span class="ng-metric-pill">${cdText}</span>
        <span class="ng-metric-pill">回合: ${s.ngStats.totalTurns}</span>
        <span class="ng-metric-pill">🚗 救援: ${s.ngStats.rescueCount}</span>
        <span class="ng-metric-pill">💥 自殘: ${s.ngStats.selfHarmCount}</span>
        <span class="ng-metric-pill">🛡️ 無敵: ${s.ngStats.invincibleCount}</span>
        <span class="ng-metric-pill">💳 購物車: ${s.ngStats.cartDeducted}</span>
      `;
    }

    const filledCount = s.equipmentSlots.filter(Boolean).length;
    $("slot-count").textContent = `(${filledCount}/5)`;
    $("equip-grid").innerHTML = s.equipmentSlots.map((item, idx) => {
      if (!item) {
        return `<div class="equip-slot"><span class="equip-empty-text">槽位 ${idx + 1} · 空置法寶位</span></div>`;
      }
      return `
        <div class="equip-slot filled rarity-${item.rarity}">
          <div>
            <div class="equip-name">${idx + 1}. [${item.rarityLabel}] ${item.name}</div>
          </div>
          <span class="equip-stat-tag">${E.formatEquipEffect(item)}</span>
        </div>
      `;
    }).join("");

    const enemy = s.enemy;
    const portraitBox = $("enemy-portrait-box");
    portraitBox.classList.toggle("is-boss", enemy.rank === "boss");
    portraitBox.classList.toggle("is-broken", enemy.brokenLevel > 0);
    $("enemy-broken-tag").classList.toggle("hidden", enemy.brokenLevel === 0);
    if (enemy.brokenLevel > 0) {
      $("enemy-broken-tag").textContent = `💥 破衣破防 (易傷 +${enemy.brokenLevel * 30}%)`;
    }

    const eImg = $("enemy-img");
    const eFallback = $("enemy-fallback");
    if (assetStatus[enemy.image] === false) {
      eImg.classList.add("hidden");
      eFallback.classList.remove("hidden");
      $("enemy-fallback-name").textContent = enemy.rawName;
    } else {
      eImg.classList.remove("hidden");
      eFallback.classList.add("hidden");
      if (eImg.getAttribute("src") !== enemy.image) {
        eImg.src = enemy.image;
        eImg.onerror = () => {
          assetStatus[enemy.image] = false;
          eImg.classList.add("hidden");
          eFallback.classList.remove("hidden");
          $("enemy-fallback-name").textContent = enemy.rawName;
        };
      }
    }

    const rankBadge = $("enemy-rank-badge");
    rankBadge.className = `rank-badge ${enemy.rank}`;
    rankBadge.textContent = enemy.rank === "boss" ? "👑 關卡 BOSS" : (enemy.rank === "elite" ? "⚡ 菁英" : "小怪");

    $("enemy-name").textContent = enemy.name;

    const intentEl = $("enemy-intent");
    if (enemy.stunTurns > 0) {
      intentEl.className = "enemy-intent stunned";
      intentEl.textContent = "💫 羞恥震懾・下回合無法行動";
    } else {
      let predAtk = enemy.atk;
      if (enemy.cuckTurns > 0) predAtk = Math.round(predAtk * 1.2);
      const jealous = s.wives.wanhua.unlocked && E.isFemaleJealousTarget(enemy);
      if (jealous) predAtk = Math.round(predAtk * 1.2);
      intentEl.className = "enemy-intent";
      intentEl.textContent = jealous
        ? `💢 醋意反擊・預計 ${predAtk} 傷害 (×1.2)`
        : `⚔️ 預計攻擊・${predAtk} 傷害`;
    }

    const eTags = [];
    if (enemy.stunTurns > 0) eTags.push(`<span class="status-pill stun">😳 震懾 (${enemy.stunTurns})</span>`);
    if (enemy.cuckTurns > 0) eTags.push(`<span class="status-pill cuck">💚 綠帽發狂 (${enemy.cuckTurns})</span>`);
    if (enemy.brokenLevel > 0) eTags.push(`<span class="status-pill broken">💥 破防 Lv.${enemy.brokenLevel}</span>`);
    $("enemy-status-tags").innerHTML = eTags.length ? eTags.join("") : `<span style="color:#94a3b8;font-size:13px;">狀態：正常</span>`;

    const safeEnemyHp = Math.max(0, enemy.hp);
    $("enemy-hp-text").textContent = `${safeEnemyHp} / ${enemy.maxHp}`;
    $("enemy-hp-fill").style.width = `${Math.max(0, (safeEnemyHp / enemy.maxHp) * 100)}%`;
    $("enemy-quote-text").textContent = enemy.quote;

    $("hand-view").classList.toggle("hidden", s.phase !== "battle");
    $("chest-view").classList.toggle("hidden", s.phase !== "chest");
    $("loot-reveal-view").classList.toggle("hidden", s.phase !== "loot_reveal");
    $("victory-step-view").classList.toggle("hidden", s.phase !== "victory_step");

    if (s.phase === "battle") {
      renderHandCards(s);
    } else if (s.phase === "loot_reveal" && s.pendingLoot) {
      renderLootReveal(s);
    }

    $("turn-counter").textContent = `第 ${s.turn} 回合`;
    $("combat-log").innerHTML = s.logs
      .map(l => `<li class="log-${l.type}">${l.text}</li>`)
      .join("");

    renderWives(s);
    renderModal(s);
  }

  function renderHandCards(s) {
    const cards = s.handCards.map(id => D.CARD_POOL.find(c => c.id === id)).filter(Boolean);
    const minPlayableCost = Math.min(
      ...cards.filter(c => !(s.cdDict[c.id] > 0)).map(c => c.cost),
      999
    );
    const outOfMp = s.mp < minPlayableCost;

    const medBtn = $("btn-meditate");
    medBtn.classList.toggle("urgent", outOfMp);
    medBtn.textContent = outOfMp ? "⚡ 靈力見底！點此絕境調息 (+18 MP)" : "⚡ 絕境調息 (+18 MP)";
    $("btn-reroll").disabled = s.mp < 5;

    $("hand-cards").innerHTML = cards.map(c => {
      const cd = s.cdDict[c.id] || 0;
      const cantAfford = s.mp < c.cost;
      const disabled = cd > 0 || cantAfford;
      const hasArt = assetStatus[c.image] === true;
      return `
        <button class="battle-card type-${c.type}" data-card="${c.id}" ${disabled ? "disabled" : ""}>
          <div class="card-top">
            <span class="card-title">${c.name}</span>
            <span class="card-cost ${cantAfford ? "cant-afford" : ""}">${c.cost} MP</span>
          </div>
          <div class="card-art-strip">
            ${hasArt ? `<img src="${c.image}" alt="${c.name}" />` : `<span class="card-art-emoji">${c.emoji}</span>`}
          </div>
          <p class="card-desc">${c.desc}</p>
          <div class="card-footer-meta">
            <span>倍率 ${c.dmgMult}×</span>
            <span>${c.cd > 0 ? `冷卻 ${c.cd} 回合` : "無冷卻"}</span>
          </div>
          ${cd > 0 ? `<div class="cd-overlay">⏳ 冷卻中 (${cd})</div>` : ""}
        </button>
      `;
    }).join("");

    $("hand-cards").querySelectorAll(".battle-card").forEach(btn => {
      btn.addEventListener("click", () => E.playCard(btn.dataset.card));
    });
  }

  function renderLootReveal(s) {
    const item = s.pendingLoot;
    const display = $("loot-card-display");
    display.className = `loot-reveal-card rarity-${item.rarity}`;
    display.innerHTML = `
      <div class="loot-rarity-label" style="color:${D.RARITIES[item.rarity].color}">✨ ${item.rarityLabel}法寶 ✨</div>
      <div class="loot-item-name">${item.name}</div>
      <div class="loot-item-stat">${E.formatEquipEffect(item)}</div>
    `;

    const hasEmpty = s.equipmentSlots.some(x => x === null);
    const actions = $("loot-action-area");
    if (hasEmpty) {
      actions.innerHTML = `
        <button class="primary-cta" id="btn-auto-equip">🎒 自動裝入空槽並繼續</button>
        <button class="discard-btn" id="btn-discard-loot">🗑️ 分解換 +${item.salvage} 靈石</button>
      `;
      $("btn-auto-equip").addEventListener("click", () => E.equipLoot(-1));
      $("btn-discard-loot").addEventListener("click", () => E.discardLoot());
    } else {
      const slotButtons = s.equipmentSlots.map((old, i) => `
        <button class="replace-btn" data-slot="${i}" title="替換：${old.name}">
          🔄 換槽 ${i + 1} (${old.name.slice(0, 6)}…)
        </button>
      `).join("");
      actions.innerHTML = `
        ${slotButtons}
        <button class="discard-btn" id="btn-discard-loot">🗑️ 放棄並分解 (+${item.salvage} 靈石)</button>
      `;
      actions.querySelectorAll(".replace-btn").forEach(b => {
        b.addEventListener("click", () => E.equipLoot(Number(b.dataset.slot)));
      });
      $("btn-discard-loot").addEventListener("click", () => E.discardLoot());
    }
  }

  function renderWives(s) {
    const canGiftAny = Object.values(s.wives).some(w => !w.unlocked) && s.spiritStones >= 20;
    $("harem-notify-dot").classList.toggle("hidden", !canGiftAny);

    $("wives-grid").innerHTML = Object.keys(D.WIVES).map(key => {
      const info = D.WIVES[key];
      const st = s.wives[key];
      const imgSrc = st.unlocked ? info.unlockedImg : info.lockedImg;
      const pct = Math.min(100, (st.affection / 50) * 100);
      return `
        <article class="wife-card ${st.unlocked ? "unlocked" : ""}">
          <div class="wife-img-wrap">
            <img src="${imgSrc}" alt="${info.name}" />
            <span class="wife-status-pill">${st.unlocked ? "🌸 已解鎖羈絆" : "🔒 面紗未解"}</span>
          </div>
          <div class="wife-body">
            <div class="wife-name">${info.name}</div>
            <div class="wife-effect">
              <div class="effect-buff">✅ 增益：${info.buffText}</div>
              <div class="effect-debuff">⚠️ 代價：${info.debuffText}</div>
            </div>
            <div>
              <div class="stat-bar-label" style="font-size:12.5px;">
                <span>💖 好感度</span>
                <span>${st.affection} / 50</span>
              </div>
              <div class="affection-bar-track">
                <div class="affection-bar-fill" style="width:${pct}%"></div>
              </div>
            </div>
            <button class="gift-btn" data-wife="${key}" ${st.unlocked || s.spiritStones < 20 ? "disabled" : ""}>
              ${st.unlocked ? "💞 雙面刃 Buff 生效中" : (s.spiritStones < 20 ? "💎 靈石不足 (需 20)" : "🎁 贈送靈石禮盒 (-20 靈石 / +17 好感)")}
            </button>
          </div>
        </article>
      `;
    }).join("");

    $("wives-grid").querySelectorAll(".gift-btn").forEach(btn => {
      btn.addEventListener("click", () => E.giftWife(btn.dataset.wife));
    });
  }

  function renderModal(s) {
    const overlay = $("modal-overlay");
    const card = $("modal-card");
    card.classList.remove("bsod-mode");

    if (s.phase === "ng_transition") {
      overlay.classList.remove("hidden");
      card.innerHTML = `
        <h2 class="ending-title">🕶️ 二週目轉場：黃油天尊・和董 強行入隊！</h2>
        <div class="ending-cg-box">
          ${assetStatus["assets/portraits/cutin_hedong.png"]
            ? `<img src="assets/portraits/cutin_hedong.png" alt="和董" />`
            : `<div style="font-size:64px;">🕶️💿🔥</div><div style="color:#fde68a;font-weight:800;margin-top:8px;">【黃油天尊・和董】破牆降臨</div>`}
        </div>
        <p class="ending-story">
          「喂 v董！我看你一週目打得有夠磨蹭，選牌又爛、軟飯還吃得不夠徹底！<br/>
          二週目全 Boss 血量直接翻倍（500 / 750 / 1500 HP），還多了單次 40% 鎖血跟破衣機制——不過別怕，本天尊會全程 AI 自動支援你 <strong>紳士光束、車牌救援、黃油聖水、R18 破衣補丁</strong>，最後還會給你打分喔！」
        </p>
        <div class="modal-actions">
          <button class="primary-cta" id="btn-confirm-ng">🔥 與 和董 組隊衝入二週目！</button>
        </div>
      `;
      $("btn-confirm-ng").addEventListener("click", () => E.startNGPlus());
      return;
    }

    if (s.phase === "ending" && s.endingKey) {
      const end = D.ENDINGS[s.endingKey];
      overlay.classList.remove("hidden");
      if (end.isBsod) card.classList.add("bsod-mode");

      let cgPath = null;
      const isHedongRoast = s.isNGPlus && s.endingKey !== "NG2_BAD" && s.endingGrade && s.endingGrade.tier === "A";
      if (isHedongRoast && assetStatus["assets/cg/ending_ng2_hedong_roast.png"]) {
        cgPath = "assets/cg/ending_ng2_hedong_roast.png";
      } else if (assetStatus[end.cg]) {
        cgPath = end.cg;
      } else if (end.fallbackCg && assetStatus[end.fallbackCg]) {
        cgPath = end.fallbackCg;
      }

      const gradeHtml = s.isNGPlus && s.endingGrade ? `
        <div class="grade-card">
          <div class="grade-badge">🏆 終極紳士評價：${s.endingGrade.grade}</div>
          <div class="grade-comment">和董毒舌點評：${s.endingGrade.comment}</div>
        </div>
      ` : "";

      card.innerHTML = `
        ${end.isBsod ? `<div class="bsod-face">:(</div>` : ""}
        <h2 class="ending-title">${end.title}</h2>
        <div class="ending-cg-box">
          ${cgPath
            ? `<img src="${cgPath}?v=15" alt="${end.title}" />`
            : `<div style="font-size:58px;">${end.emoji || "🎴"}</div>
               <div style="color:#fde68a;font-weight:800;margin-top:8px;">結局 CG 預留槽</div>
               <div style="color:#94a3b8;font-size:13px;margin-top:4px;">將舊圖放至 <code>${end.cg}</code> 即可自動顯示</div>`}
        </div>
        ${gradeHtml}
        <p class="ending-story">${end.story}</p>
        <div class="modal-actions">
          ${end.canStartNGPlus ? `<button class="primary-cta" id="btn-open-ng">🔥 開啟二週目：黃油天尊降臨</button>` : ""}
          <button class="icon-btn" id="btn-ending-restart">🔄 重新開一局一週目</button>
        </div>
      `;

      if (end.canStartNGPlus) {
        $("btn-open-ng").addEventListener("click", () => E.showNGTransition());
      }
      $("btn-ending-restart").addEventListener("click", () => E.restartGame());
      return;
    }

    overlay.classList.add("hidden");
  }

  function openAssetsModal() {
    const list = $("assets-checklist");
    const loadedCount = D.ASSET_MANIFEST.filter(i => assetStatus[i.path]).length;
    list.innerHTML = D.ASSET_MANIFEST.map(item => {
      const ok = assetStatus[item.path] === true;
      return `
        <div class="asset-row ${ok ? "loaded" : "missing"}">
          <div>
            <strong>${ok ? "✅" : "⬜"} [${item.category}] ${item.label}</strong>
            <div class="asset-path">${item.path}</div>
          </div>
          <span style="font-size:12px;color:${ok ? "#6ee7b7" : "#fbbf24"};white-space:nowrap;">
            ${ok ? "已掛載" : "待補圖"}
          </span>
        </div>
      `;
    }).join("");
    $("assets-modal").querySelector("h3").textContent =
      `🖼️ 圖資掛載狀態（已就位 ${loadedCount} / ${D.ASSET_MANIFEST.length} 張）`;
    $("assets-modal").classList.remove("hidden");
  }

  function bindStaticEvents() {
    document.querySelectorAll(".tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        SFX.click();
        document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
        document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
        btn.classList.add("active");
        $(`tab-${btn.dataset.tab}`).classList.add("active");
      });
    });

    $("btn-meditate").addEventListener("click", () => E.meditate());
    $("btn-reroll").addEventListener("click", () => E.rerollHand());
    $("btn-open-chest").addEventListener("click", () => E.openChest());
    $("chest-trigger").addEventListener("click", e => {
      if (e.target.id !== "btn-open-chest") E.openChest();
    });
    $("btn-next-battle").addEventListener("click", () => E.nextBattle());
    $("btn-close-banner").addEventListener("click", () => E.dismissBanner());
    const closeLowHpBtn = $("btn-close-low-hp");
    if (closeLowHpBtn) closeLowHpBtn.addEventListener("click", () => hideLowHpAlert());
    const closeBossClearBtn = $("btn-close-boss-clear");
    if (closeBossClearBtn) closeBossClearBtn.addEventListener("click", () => hideBossClearCG());
    const closeHedongRescueBtn = $("btn-close-hedong-rescue");
    if (closeHedongRescueBtn) closeHedongRescueBtn.addEventListener("click", () => hideHedongRescueCG());

    $("btn-sound").addEventListener("click", () => {
      const on = SFX.toggle();
      $("btn-sound").textContent = on ? "🔊 音效：開" : "🔇 音效：關";
    });

    const bgmBtn = $("btn-bgm");
    if (bgmBtn) {
      bgmBtn.addEventListener("click", () => {
        const on = SFX.toggleBgm();
        bgmBtn.textContent = on ? "🎵 古風BGM：開" : "🎵 古風BGM：關";
      });
    }

    const themeBtn = $("btn-theme");
    if (themeBtn) {
      const savedTheme = localStorage.getItem("evo_xianxia_theme") || "ink";
      if (savedTheme === "dark") {
        document.body.classList.add("theme-dark");
        themeBtn.textContent = "🌙 暗夜武俠";
      }
      themeBtn.addEventListener("click", () => {
        SFX.click();
        const isDark = document.body.classList.toggle("theme-dark");
        localStorage.setItem("evo_xianxia_theme", isDark ? "dark" : "ink");
        themeBtn.textContent = isDark ? "🌙 暗夜武俠" : "🎨 水墨宣紙";
      });
    }

    $("btn-assets").addEventListener("click", () => {
      SFX.click();
      openAssetsModal();
    });
    $("btn-close-assets").addEventListener("click", () => {
      $("assets-modal").classList.add("hidden");
    });

    $("btn-restart").addEventListener("click", () => {
      if (confirm("確定要清空目前進度並重新開一局嗎？")) {
        E.restartGame();
      }
    });
  }

  bindStaticEvents();
  E.subscribe(render);
  probeAllAssets();
})();

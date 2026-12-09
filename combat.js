window.TuTien = window.TuTien || {};

TuTien.Combat = {
  auto: false,
  _autoT: null,
  farm: false,
  _farmT: null,
  _farmDg: null,
  _farmWait: 0,
  farmN: 0,

  _esc(v) { return TuTien.UI && TuTien.UI.escapeHtml ? TuTien.UI.escapeHtml(v) : String(v ?? ''); },

  getAdvantage(atkEl, defEl) {
    const D = TuTien.DATA;
    if (!D.ELEMENTS[atkEl] || !D.ELEMENTS[defEl]) return { mult: 1.0, label: 'Bình hòa' };
    if (D.ELEMENTS[atkEl].beats === defEl) return { mult: 1.35, label: 'Tương khắc (+35%)' };
    if (D.ELEMENTS[atkEl].weakTo === defEl) return { mult: 0.8, label: 'Bị khắc (-20%)' };
    return { mult: 1.0, label: 'Bình hòa' };
  },

  bestiaryMult(name) {
    const s = TuTien.State.data;
    const cnt = (s && s.stats && s.stats.bestiary && s.stats.bestiary[name]) || 0;
    let bonus = 0;
    if (cnt >= 10) bonus += 0.05;
    if (cnt >= 50) bonus += 0.05;
    if (cnt >= 200) bonus += 0.05;
    return 1 + bonus;
  },

  startDungeon(dungeonId, isBoss = false, tpl = null, meta = null) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const dg = D.DUNGEONS.find(x => x.id === dungeonId);
    if (!dg) return;
    this.stopAuto('', true);
    if (s.hp < 15 && !s.custom.godMode) {
      TuTien.UI.toast('Sinh lực quá thấp, hãy hồi phục trước!', 'rose');
      return;
    }

    const template = tpl ? tpl : isBoss
      ? dg.boss
      : dg.enemies[Math.floor(Math.random() * dg.enemies.length)];

    TuTien.State.activeBattle = {
      dungeonId: dg.id,
      dungeonName: dg.name + (isBoss ? ' (Thủ Lĩnh)' : ''),
      isBoss,
      src: meta && meta.src,
      towerFloor: meta && meta.towerFloor,
      enemy: { ...template, maxHp: template.hp },
      playerStatus: { poison: 0, burn: 0, freeze: 0, stun: 0 },
      enemyStatus: { poison: 0, burn: 0, freeze: 0, stun: 0 },
      turn: 1,
      finished: false,
      victory: false,
      logs: [`Chạm trán <b>${this._esc(template.name)}</b> (Hệ ${D.ELEMENTS[template.element].name})!`]
    };
    TuTien.UI.renderCurrentTab();
  },

  // 16. Thí Luyện Tháp 50 tầng (tối đa 10 tầng/ngày)
  startTower() {
    const D = TuTien.DATA, s = TuTien.State.data, U = TuTien.UI;
    const floor = Math.max(1, Math.min(50, s.towerFloor || 1));
    const today = TuTien.Time ? TuTien.Time.todayKey() : 'today';
    if (!s.towerDaily || s.towerDaily.date !== today) s.towerDaily = { date: today, count: 0 };
    if (s.towerDaily.count >= 10 && !(s.custom && s.custom.godMode)) {
      U.toast('Hôm nay đã leo đủ 10 tầng Thí Luyện Tháp! Mai quay lại nhé.', 'rose');
      return;
    }
    const isBoss = floor % 10 === 0;
    const els = Object.keys(D.ELEMENTS);
    const el = els[floor % els.length];
    const scale = Math.pow(1.22, floor - 1) * (isBoss ? 1.75 : 1);
    const tpl = {
      name: (isBoss ? 'Tháp Chủ Tầng ' : 'Khôi Lỗi Tầng ') + floor,
      element: el,
      hp: Math.round(120 * scale),
      atk: Math.round(16 * Math.pow(1.17, floor - 1) * (isBoss ? 1.35 : 1)),
      def: Math.round(6 * Math.pow(1.16, floor - 1) * (isBoss ? 1.3 : 1)),
      rewardStone: [Math.round(35 * floor * 0.5), Math.round(55 * floor * 0.6)],
      rewardXp: Math.round(80 * scale * 0.35),
      drop: floor >= 25 ? 'ngoc_tuy' : floor >= 10 ? 'huyet_sam' : 'linh_thao',
      dropRate: isBoss ? 1 : 0.65,
      drop2: isBoss ? 'linh_tinh' : null,
      dropRate2: isBoss ? 0.9 : 0
    };
    s.towerDaily.count += 1;
    TuTien.State.save();
    this.startDungeon(D.DUNGEONS[0].id, isBoss, tpl, { src: 'tower', towerFloor: floor });
    if (TuTien.State.activeBattle) {
      TuTien.State.activeBattle.dungeonName = `Thí Luyện Tháp · Tầng ${floor}/50`;
      TuTien.UI.renderCurrentTab();
    }
  },

  cureStatus() {
    const s = TuTien.State.data, b = TuTien.State.activeBattle, U = TuTien.UI;
    if (!b || b.finished) return;
    if ((s.bag.giai_doc_dan || 0) <= 0) { U.toast('Hết Giải Độc Đan!', 'rose'); return; }
    s.bag.giai_doc_dan -= 1;
    b.playerStatus = { poison: 0, burn: 0, freeze: 0, stun: 0 };
    b.logs.unshift('<span class="text-emerald-300">Dùng Giải Độc Đan, giải trừ mọi trạng thái xấu!</span>');
    TuTien.State.save(); U.renderAll();
  },

  applyElStatus(el, targetStatus, targetName, logs) {
    if (Math.random() > 0.24) return;
    if (el === 'moc' && !targetStatus.poison) { targetStatus.poison = 3; logs.unshift(`${targetName} bị <b>Trúng Độc</b> (3 lượt)!`); }
    else if (el === 'hoa' && !targetStatus.burn) { targetStatus.burn = 3; logs.unshift(`${targetName} bị <b>Bỏng</b> (3 lượt)!`); }
    else if (el === 'thuy' && !targetStatus.freeze) { targetStatus.freeze = 1; logs.unshift(`${targetName} bị <b>Đóng Băng</b> (mất 1 lượt)!`); }
    else if ((el === 'kim' || el === 'tho') && !targetStatus.stun) { targetStatus.stun = 1; logs.unshift(`${targetName} bị <b>Choáng</b> (mất 1 lượt)!`); }
  },

  // Hồi chiêu theo uy lực: chiêu càng mạnh càng chờ lâu (0 = không hồi).
  skillCd(sk) { return sk.cd != null ? sk.cd : (sk.mult >= 7 ? 5 : sk.mult >= 4 ? 4 : sk.mult >= 2.3 ? 3 : sk.mult >= 1.6 ? 2 : 0); },
  // ATB: tốc độ quái ước theo tốc độ gốc của cảnh giới (không tính trang bị) nhân hệ số riêng từng quái.
  enemySpd(enemy, b, stats) {
    if (enemy.spd) return enemy.spd;
    let h = 0; for (const ch of String(enemy.name)) h = (h * 31 + ch.charCodeAt(0)) % 997;
    return Math.max(1, (stats.realm.spd || 10) * (0.8 + (h % 7) * 0.07) * (b.isBoss ? 1.1 : 1));
  },

  useSkill(skillId) {
    const D = TuTien.DATA;
    const b = TuTien.State.activeBattle;
    const s = TuTien.State.data;
    if (!b || b.finished) return;

    const stats = TuTien.Stats.getDerived();
    const enemy = b.enemy;
    const ps = b.playerStatus || (b.playerStatus = { poison: 0, burn: 0, freeze: 0, stun: 0 });
    const es = b.enemyStatus || (b.enemyStatus = { poison: 0, burn: 0, freeze: 0, stun: 0 });

    // Trạng thái đầu lượt của người chơi
    if (ps.poison > 0) {
      const pd = Math.max(1, Math.round(stats.maxHp * 0.03));
      if (!s.custom.godMode) s.hp = Math.max(1, s.hp - pd);
      ps.poison--; b.logs.unshift(`Lượt ${b.turn}: Trúng độc mất <span class="text-emerald-400">${pd}</span> Sinh lực.`);
    }
    if (ps.burn > 0) {
      const bd = Math.max(1, Math.round(stats.maxHp * 0.03));
      if (!s.custom.godMode) s.hp = Math.max(1, s.hp - bd);
      ps.burn--; b.logs.unshift(`Lượt ${b.turn}: Bỏng mất <span class="text-rose-400">${bd}</span> Sinh lực.`);
    }

    let playerSkipped = false;
    if (ps.freeze > 0) { ps.freeze--; playerSkipped = true; b.logs.unshift(`Lượt ${b.turn}: Bị <b>Đóng Băng</b>, mất lượt!`); }
    else if (ps.stun > 0) { ps.stun--; playerSkipped = true; b.logs.unshift(`Lượt ${b.turn}: Bị <b>Choáng</b>, mất lượt!`); }

    if (!playerSkipped) {
      let mult = 1.0, skillName = 'Công Kích Thường', skillEl = s.element, fxColor = D.ELEMENTS[s.element].hex, fx = 'burst';
      if (skillId !== 'normal') {
        const sk = D.SKILLS.find(x => x.id === skillId);
        if (!sk || sk.cat === 'bi_dong') return;
        const cdLeft = (b.cd && b.cd[skillId]) || 0;
        if (cdLeft > 0 && !s.custom.godMode) { TuTien.UI.toast(`${sk.name} còn hồi ${cdLeft} lượt!`, 'amber'); return; }
        if (s.mp < sk.mpCost && !s.custom.godMode) { TuTien.UI.toast(`Không đủ Linh lực (cần ${sk.mpCost})!`, 'rose'); return; }
        if (!s.custom.godMode) s.mp -= sk.mpCost;
        const cdT = this.skillCd(sk); if (cdT) (b.cd || (b.cd = {}))[skillId] = cdT + 1;
        mult = sk.mult; skillName = sk.name; skillEl = sk.el; fxColor = sk.fxColor; fx = sk.fx || 'burst';
      } else {
        s.mp = Math.min(stats.maxMp, s.mp + Math.round(stats.maxMp * 0.08));
      }

      const adv = this.getAdvantage(skillEl, enemy.element);
      const bestMult = this.bestiaryMult(enemy.name);
      const natalSkillMult = (stats.natalSkill && stats.natalSkill.id === 'tru_tien_kiem_bp' && skillId !== 'normal') ? 1.12 : 1.0;
      const isCrit = Math.random() < (0.1 + s.luck * 0.003 + (stats.talent.critBonus || 0));
      const rawDmg = Math.max(4, stats.atk * mult - enemy.def * 0.5);
      const finalDmg = Math.round(rawDmg * adv.mult * bestMult * natalSkillMult * (isCrit ? 1.55 : 1.0));

      enemy.hp = Math.max(0, enemy.hp - finalDmg);
      TuTien.Audio.playTone(skillId === 'normal' ? 320 : 620, 0.14, 'sawtooth', 0.07);
      TuTien.Scene3D.skillFx(fx, fxColor);
      b.logs.unshift(`Lượt ${b.turn}: Thi triển <b>${this._esc(skillName)}</b> gây <span class="text-amber-300 font-bold">${finalDmg.toLocaleString('vi-VN')}</span> sát thương${isCrit ? ' (Bạo Kích!)' : ''}.`);
      this.applyElStatus(skillEl, es, this._esc(enemy.name), b.logs);

      // 24. Đạo lữ hỗ trợ
      if (s.companions && s.companions.active && Math.random() < 0.35 && enemy.hp > 0) {
        const cp = (D.COMPANIONS || []).find(c => c.id === s.companions.active);
        if (cp) {
          if (TuTien.Scene3D && TuTien.Scene3D.companionFx) TuTien.Scene3D.companionFx(cp);
          if (cp.skillType === 'heal') {
            const h = Math.round(stats.maxHp * cp.val); s.hp = Math.min(stats.maxHp, s.hp + h);
            b.logs.unshift(`<span class="text-sky-300">${cp.name} thi triển ${cp.skillName}: hồi +${h} Sinh lực!</span>`);
          } else if (cp.skillType === 'atk') {
            const ed = Math.round(finalDmg * cp.val); enemy.hp = Math.max(0, enemy.hp - ed);
            b.logs.unshift(`<span class="text-rose-300">${cp.name} thi triển ${cp.skillName}: đánh thêm ${ed} sát thương!</span>`);
          } else if (cp.skillType === 'mp') {
            const m = Math.round(stats.maxMp * cp.val); s.mp = Math.min(stats.maxMp, s.mp + m);
            b.logs.unshift(`<span class="text-emerald-300">${cp.name} thi triển ${cp.skillName}: hồi +${m} Linh lực!</span>`);
          }
        }
      }
    }

    // Độc/bỏng trên quái
    if (enemy.hp > 0 && es.poison > 0) {
      const epd = Math.max(1, Math.round(enemy.maxHp * 0.03));
      enemy.hp = Math.max(0, enemy.hp - epd); es.poison--;
      b.logs.unshift(`${enemy.name} trúng độc mất ${epd} Sinh lực.`);
    }
    if (enemy.hp > 0 && es.burn > 0) {
      const ebd = Math.max(1, Math.round(enemy.maxHp * 0.03));
      enemy.hp = Math.max(0, enemy.hp - ebd); es.burn--;
      b.logs.unshift(`${enemy.name} bị bỏng mất ${ebd} Sinh lực.`);
    }

    if (b.logs.length > 40) b.logs.length = 40;

    if (enemy.hp <= 0) {
      this.handleVictory(b, s, stats, D);
      return;
    }

    // ATB: tỉ lệ tốc độ quái/bạn quyết định số lần quái ra đòn sau mỗi hành động của bạn (0, 1 hoặc 2)
    b.eAtb = (b.eAtb || 0) + Math.min(2, Math.max(0.34, this.enemySpd(enemy, b, stats) / Math.max(1, stats.spd)));
    const eActs = Math.min(2, Math.floor(b.eAtb)); b.eAtb -= eActs;
    if (eActs === 0) b.logs.unshift(`Lượt ${b.turn}: Thân pháp nhanh hơn, ${enemy.name} chưa kịp ra đòn!`);
    for (let ea = 0; ea < eActs; ea++) {
    if (s.hp <= 0) break;
    let enemySkipped = false;
    if (es.freeze > 0) { es.freeze--; enemySkipped = true; b.logs.unshift(`${enemy.name} bị Đóng Băng, không thể phản công!`); }
    else if (es.stun > 0) { es.stun--; enemySkipped = true; b.logs.unshift(`${enemy.name} bị Choáng, bỏ qua lượt!`); }

    if (!enemySkipped) {
      const passiveUnlocked = (s.arts.bat_diet_than || 0) > 0 || s.custom.godMode;
      let dmgReduce = passiveUnlocked ? 0.85 : 1.0;
      if (stats.natalSkill && stats.natalSkill.id === 'hon_don_chung') dmgReduce *= 0.85;
      const advEnemy = this.getAdvantage(enemy.element, s.element);
      const dodged = !s.custom.godMode && Math.random() < Math.min(0.4, stats.spd / (stats.spd + 250));
      const eDmg = (s.custom.godMode || dodged) ? 0 : Math.max(1, Math.round((enemy.atk - stats.def * 0.48) * advEnemy.mult * dmgReduce));
      s.hp = Math.max(0, s.hp - eDmg);
      b.logs.unshift(dodged ? `Lượt ${b.turn}: Thân pháp phiêu dật, né được đòn của ${enemy.name}!` : `Lượt ${b.turn}: ${enemy.name} phản công gây <span class="text-rose-400 font-bold">${eDmg}</span> sát thương.`);
      if (!dodged && eDmg > 0) this.applyElStatus(enemy.element, ps, 'Bạn', b.logs);
    }
    }

    if (s.hp <= 0) {
      s.hp = Math.max(16, Math.round(stats.maxHp * 0.15));
      b.finished = true;
      b.victory = false;
      b.logs.unshift('<span class="text-rose-400 font-bold">Trọng thương! Bạn rút lui khỏi bí cảnh.</span>');
      this.stopFarm('Trọng thương, đã dừng tự cày.', true);
    }

    if (b.logs.length > 40) b.logs.length = 40;
    if (b.cd) for (const k in b.cd) if (b.cd[k] > 0) b.cd[k]--;
    b.turn += 1;
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  handleVictory(b, s, stats, D) {
    const enemy = b.enemy;
    b.finished = true; b.victory = true;
    const multDrop = s.custom.dropMult || 1.0;
    const stonesWon = Math.round((enemy.rewardStone[0] + Math.floor(Math.random() * (enemy.rewardStone[1] - enemy.rewardStone[0] + 1))) * multDrop * (b.src === 'tide' ? 2 : 1));
    s.stones += stonesWon;
    s.xp = Math.min(stats.realm.reqXp, s.xp + enemy.rewardXp);
    s.stats.kills = (s.stats.kills || 0) + 1;

    // 13. Yêu Thú Phổ (bestiary)
    if (!s.stats.bestiary) s.stats.bestiary = {};
    if (!s.bestiaryClaimed) s.bestiaryClaimed = {};
    const bCnt = (s.stats.bestiary[enemy.name] = (s.stats.bestiary[enemy.name] || 0) + 1);
    const claimed = s.bestiaryClaimed[enemy.name] || (s.bestiaryClaimed[enemy.name] = []);
    [10, 50, 200].forEach(m => {
      if (bCnt >= m && !claimed.includes(m)) {
        claimed.push(m);
        const rew = m * 8;
        s.stones += rew;
        TuTien.UI.toast(`Yêu Thú Phổ [${enemy.name}] đạt ${m} con: +5% sát thương & +${rew} Đá!`, 'amber');
        if (m === 200) TuTien.State.addLog(`Yêu Thú Phổ: Hạ 200 ${enemy.name}, mở danh hiệu Săn Yêu!`, 'good');
      }
    });

    // 17. Bản Mệnh Pháp Bảo ôn dưỡng
    if (s.natalTreasure && s.natalTreasure.lv < 10) {
      s.natalTreasure.xp = (s.natalTreasure.xp || 0) + (b.isBoss ? 35 : 12);
      const req = s.natalTreasure.lv * 100;
      if (s.natalTreasure.xp >= req) {
        s.natalTreasure.xp -= req;
        s.natalTreasure.lv += 1;
        TuTien.UI.toast(`Bản Mệnh Pháp Bảo thăng cấp ${s.natalTreasure.lv}!`, 'amber');
      }
    }

    // 16. Thí Luyện Tháp
    if (b.src === 'tower' && b.towerFloor) {
      s.stats.towerBest = Math.max(s.stats.towerBest || 0, b.towerFloor);
      if ((s.towerFloor || 1) === b.towerFloor && b.towerFloor < 50) s.towerFloor = b.towerFloor + 1;
    }

    // 12. Bắt quái lang thang thành linh thú (8%)
    if (b.src === 'wander' && Math.random() < 0.08) {
      if (!s.capturedPets) s.capturedPets = {};
      const slug = String(enemy.name || 'pet')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, 'd')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
      let pid = 'cap_' + (slug || 'pet');
      if (s.capturedPets[pid] && s.capturedPets[pid].name !== enemy.name + ' (Thu Phục)') pid += '_' + (enemy.element || 'x');
      if (!s.capturedPets[pid]) {
        const elHex = (D.ELEMENTS[enemy.element] || {}).hex || 0x38bdf8;
        s.capturedPets[pid] = {
          id: pid, name: enemy.name + ' (Thu Phục)', el: enemy.element, color: elHex,
          atk: Math.max(15, Math.round(enemy.atk * 0.45)),
          def: Math.max(10, Math.round(enemy.def * 0.45)),
          xpPct: 0.14, desc: `Linh thú thu phục từ hoang dã (Hệ ${D.ELEMENTS[enemy.element].name}).`
        };
        s.ownedPets[pid] = true;
        TuTien.UI.toast(`Thu phục thành công ${enemy.name} làm Linh Thú!`, 'emerald');
        TuTien.State.addLog(`Thu phục ${enemy.name} thành Linh Thú đồng hành!`, 'good');
      }
    }

    if (TuTien.World && TuTien.World.onWin) TuTien.World.onWin(b);
    if (s.sect) s.sectContribution += b.isBoss ? 30 : 8;

    let dropMsg = '';
    [[enemy.drop, enemy.dropRate], [enemy.drop2, enemy.dropRate2]].forEach(([id, rate]) => {
      if (!id || !(Math.random() <= rate + s.luck * 0.004)) return;
      s.bag[id] = (s.bag[id] || 0) + 1;
      dropMsg += ` + 1 ${(D.ITEMS[id] || {}).name || id}`;
    });
    b.logs.unshift(`<span class="text-emerald-300 font-bold">Chiến thắng! +${stonesWon} Linh thạch, +${enemy.rewardXp} Tu vi${dropMsg}.</span>`);
    TuTien.State.addLog(`Chiến thắng ${enemy.name}, nhận +${stonesWon} Linh thạch${dropMsg}.`, 'good');
    TuTien.State.save();
    TuTien.UI.renderAll();
    if (this.farm) this.scheduleFarm();
  },

  toggleAuto() {
    if (this.auto) { this.stopAuto('Đã dừng tự động chiến.'); return; }
    const b = TuTien.State.activeBattle;
    if (!b || b.finished) return;
    this.auto = true;
    this._autoT = setInterval(() => this.autoStep(), 900);
    TuTien.UI.renderCurrentTab();
    this.autoStep();
  },

  stopAuto(msg, quiet) {
    const was = this.auto;
    this.auto = false;
    if (this._autoT) { clearInterval(this._autoT); this._autoT = null; }
    if (!was) return;
    if (msg) TuTien.UI.toast(msg, 'amber');
    if (!quiet && TuTien.State.currentTab === 'world') TuTien.UI.renderCurrentTab();
  },

  autoStep() {
    try {
      const b = TuTien.State.activeBattle;
      const s = TuTien.State.data;
      if (!b || b.finished) { this.stopAuto('', true); return; }
      const stats = TuTien.Stats.getDerived();
      if (!s.custom.godMode && s.hp < stats.maxHp * 0.25) {
        this.stopFarm('', true);
        this.stopAuto('Sinh lực dưới 25%, đã dừng tự động chiến. Hãy dùng đan hồi phục!');
        return;
      }
      const usable = sk => sk.cat !== 'bi_dong'
        && (!sk.reqArt || (s.arts[sk.reqArt] || 0) > 0 || s.custom.godMode)
        && (s.mp >= sk.mpCost || s.custom.godMode)
        && !(b.cd && b.cd[sk.id] > 0);
      const effMult = sk => (sk.mult || 1) * this.getAdvantage(sk.el, b.enemy.element).mult;
      const best = TuTien.DATA.SKILLS.filter(usable).sort((a, c) => effMult(c) - effMult(a))[0];
      const normEff = this.getAdvantage(s.element, b.enemy.element).mult;
      this.useSkill(best && effMult(best) >= normEff ? best.id : 'normal');
    } catch (e) { console.error(e); this.stopAuto('', true); }
  },

  toggleFarm() {
    if (this.farm) { this.stopFarm('Đã dừng tự cày.'); return; }
    const b = TuTien.State.activeBattle;
    if (!b || (b.finished && !b.victory)) return;
    this.farm = true; this.farmN = 0; this._farmWait = 0;
    this._farmDg = { id: b.dungeonId, boss: !!b.isBoss };
    TuTien.UI.toast('Tự cày: đánh liên tục, nghỉ hồi sức khi sinh lực dưới 70%.', 'emerald');
    if (!b.finished) { if (!this.auto) this.toggleAuto(); } else this.scheduleFarm();
    TuTien.UI.renderCurrentTab();
  },

  stopFarm(msg, quiet) {
    const was = this.farm;
    this.farm = false;
    if (this._farmT) { clearTimeout(this._farmT); this._farmT = null; }
    if (!was) return;
    if (msg) TuTien.UI.toast(msg, 'amber');
    if (!quiet && TuTien.State.currentTab === 'world') TuTien.UI.renderCurrentTab();
  },

  scheduleFarm() {
    const b = TuTien.State.activeBattle;
    if (b) this._farmDg = { id: b.dungeonId, boss: !!b.isBoss };
    if (this._farmT) clearTimeout(this._farmT);
    this._farmT = setTimeout(() => this.farmNext(), 1300);
  },

  farmNext() {
    this._farmT = null;
    if (!this.farm) return;
    try {
      const s = TuTien.State.data, g = this._farmDg, b = TuTien.State.activeBattle;
      if (!g || (TuTien.Main && TuTien.Main.rebirthing)) { this.stopFarm('', true); return; }
      if (b && !b.finished) { if (!this.auto) this.toggleAuto(); return; }
      const st = TuTien.Stats.getDerived();
      if (!s.custom.godMode && s.hp < st.maxHp * 0.7) {
        if (++this._farmWait > 90) { this.stopFarm('Chờ hồi sức quá lâu, đã dừng tự cày.'); return; }
        this._farmT = setTimeout(() => this.farmNext(), 1000);
        return;
      }
      this._farmWait = 0;
      this.startDungeon(g.id, g.boss);
      const nb = TuTien.State.activeBattle;
      if (!nb || nb.finished) { this.stopFarm('', true); return; }
      this.farmN += 1;
      this.toggleAuto();
    } catch (e) { console.error(e); this.stopFarm('', true); }
  },

  exitBattle() {
    this.stopFarm('', true);
    this.stopAuto('', true);
    TuTien.State.activeBattle = null;
    TuTien.UI.renderCurrentTab();
  }
};

window.TuTien = window.TuTien || {};

TuTien.Combat = {
  auto: false,   // đang tự động chiến (không lưu vào save)
  _autoT: null,
  farm: false,   // đang tự cày: thắng xong tự nghỉ hồi sức rồi vào trận kế (không lưu vào save)
  _farmT: null,
  _farmDg: null,
  _farmWait: 0,
  farmN: 0,

  getAdvantage(atkEl, defEl) {
    const D = TuTien.DATA;
    if (!D.ELEMENTS[atkEl] || !D.ELEMENTS[defEl]) return { mult: 1.0, label: 'Bình hòa' };
    if (D.ELEMENTS[atkEl].beats === defEl) return { mult: 1.35, label: 'Tương khắc (+35%)' };
    if (D.ELEMENTS[atkEl].weakTo === defEl) return { mult: 0.8, label: 'Bị khắc (-20%)' };
    return { mult: 1.0, label: 'Bình hòa' };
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
      src: meta && meta.src, // 1.12.0: nguồn trận từ khu rộng (wander, boss, tide)
      enemy: { ...template, maxHp: template.hp },
      turn: 1,
      finished: false,
      victory: false,
      logs: [`Chạm trán <b>${template.name}</b> (Hệ ${D.ELEMENTS[template.element].name})!`]
    };
    TuTien.UI.renderCurrentTab();
  },

  useSkill(skillId) {
    const D = TuTien.DATA;
    const b = TuTien.State.activeBattle;
    const s = TuTien.State.data;
    if (!b || b.finished) return;

    const stats = TuTien.Stats.getDerived();
    const enemy = b.enemy;

    let mult = 1.0;
    let skillName = 'Công Kích Thường';
    let skillEl = s.element;
    let fxColor = D.ELEMENTS[s.element].hex;
    let fx = 'burst';

    if (skillId !== 'normal') {
      const sk = D.SKILLS.find(x => x.id === skillId);
      if (!sk || sk.cat === 'bi_dong') return;
      if (s.mp < sk.mpCost && !s.custom.godMode) {
        TuTien.UI.toast(`Không đủ Linh lực (cần ${sk.mpCost})!`, 'rose');
        return;
      }
      if (!s.custom.godMode) s.mp -= sk.mpCost;
      mult = sk.mult;
      skillName = sk.name;
      skillEl = sk.el;
      fxColor = sk.fxColor;
      fx = sk.fx || 'burst';
    } else {
      s.mp = Math.min(stats.maxMp, s.mp + Math.round(stats.maxMp * 0.08));
    }

    const adv = this.getAdvantage(skillEl, enemy.element);
    const critChance = 0.1 + s.luck * 0.003 + (stats.talent.critBonus || 0);
    const isCrit = Math.random() < critChance;
    const rawDmg = Math.max(4, stats.atk * mult - enemy.def * 0.5);
    const finalDmg = Math.round(rawDmg * adv.mult * (isCrit ? 1.55 : 1.0));

    enemy.hp = Math.max(0, enemy.hp - finalDmg);
    TuTien.Audio.playTone(skillId === 'normal' ? 320 : 620, 0.14, 'sawtooth', 0.07);
    TuTien.Scene3D.skillFx(fx, fxColor);

    b.logs.unshift(`Lượt ${b.turn}: Thi triển <b>${skillName}</b> gây <span class="text-amber-300 font-bold">${finalDmg.toLocaleString('vi-VN')}</span> sát thương${isCrit ? ' (Bạo Kích!)' : ''}.`);
    if (b.logs.length > 40) b.logs.length = 40;

    if (enemy.hp <= 0) {
      b.finished = true;
      b.victory = true;
      const multDrop = s.custom.dropMult || 1.0;
      const stonesWon = Math.round((enemy.rewardStone[0] + Math.floor(Math.random() * (enemy.rewardStone[1] - enemy.rewardStone[0] + 1))) * multDrop * (b.src === 'tide' ? 2 : 1)); // Thú Triều: linh thạch gấp đôi
      s.stones += stonesWon;
      s.xp = Math.min(stats.realm.reqXp, s.xp + enemy.rewardXp);
      s.stats.kills = (s.stats.kills || 0) + 1;
      if (TuTien.World && TuTien.World.onWin) TuTien.World.onWin(b);
      if (s.sect) s.sectContribution += b.isBoss ? 30 : 8;

      // Mỗi quái rơi tối đa hai món: drop/dropRate và (bí cảnh cảnh giới cao) drop2/dropRate2.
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
      return;
    }

    // Quái phản công (có tính kỹ năng bị động Hộ Thể Linh Quang)
    const passiveUnlocked = (s.arts.bat_diet_than || 0) > 0 || s.custom.godMode;
    const dmgReduce = passiveUnlocked ? 0.85 : 1.0;
    const advEnemy = this.getAdvantage(enemy.element, s.element);
    // Tốc độ quyết định khả năng né đòn (tối đa 40%)
    const dodged = !s.custom.godMode && Math.random() < Math.min(0.4, stats.spd / (stats.spd + 250));
    const eDmg = (s.custom.godMode || dodged) ? 0 : Math.max(1, Math.round((enemy.atk - stats.def * 0.48) * advEnemy.mult * dmgReduce));
    s.hp = Math.max(0, s.hp - eDmg);
    b.logs.unshift(dodged ? `Lượt ${b.turn}: Thân pháp phiêu dật, né được đòn của ${enemy.name}!` : `Lượt ${b.turn}: ${enemy.name} phản công gây <span class="text-rose-400 font-bold">${eDmg}</span> sát thương.`);

    if (s.hp <= 0) {
      s.hp = Math.max(16, Math.round(stats.maxHp * 0.15));
      b.finished = true;
      b.victory = false;
      b.logs.unshift('<span class="text-rose-400 font-bold">Trọng thương! Bạn rút lui khỏi bí cảnh.</span>');
      this.stopFarm('Trọng thương, đã dừng tự cày.', true);
    }

    if (b.logs.length > 40) b.logs.length = 40;
    b.turn += 1;
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  // Tự động chiến: mỗi 0,9 giây dùng kỹ năng mạnh nhất còn đủ Linh lực, hết Linh lực thì đánh thường (hồi MP).
  // Tự dừng khi trận kết thúc hoặc Sinh lực dưới 25% để không tự đưa mình vào chỗ chết.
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
        && (s.mp >= sk.mpCost || s.custom.godMode);
      const best = TuTien.DATA.SKILLS.filter(usable).sort((a, c) => (c.mult || 0) - (a.mult || 0))[0];
      this.useSkill(best ? best.id : 'normal');
    } catch (e) {
      console.error(e);
      this.stopAuto('', true);
    }
  },

  // Tự cày: đang trong trận thì bật tự chiến; thắng xong nghỉ cho sinh lực hồi tự nhiên (>= 70%) rồi vào trận kế ở cùng bí cảnh.
  // Tự dừng khi thua, sinh lực xuống dưới 25% giữa trận, rút lui, Luân Hồi, hoặc chờ hồi sức quá 90 giây.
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
      if (b && !b.finished) { if (!this.auto) this.toggleAuto(); return; } // người chơi đã tự vào trận mới thì tiếp tục tự chiến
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
    } catch (e) {
      console.error(e);
      this.stopFarm('', true);
    }
  },

  exitBattle() {
    this.stopFarm('', true);
    this.stopAuto('', true);
    TuTien.State.activeBattle = null;
    TuTien.UI.renderCurrentTab();
  }
};

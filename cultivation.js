window.TuTien = window.TuTien || {};

TuTien.Cultivation = {
  tapCultivate(ev) {
    const s = TuTien.State.data;
    const stats = TuTien.Stats.getDerived();
    if (s.xp >= stats.realm.reqXp) {
      TuTien.UI.toast('Tu vi đã viên mãn! Hãy Đột Phá bình cảnh.', 'amber');
      return;
    }
    const gain = Math.max(4, Math.round(stats.xpPerSec * 1.6));
    s.xp = Math.min(stats.realm.reqXp, s.xp + gain);
    s.stats.taps = (s.stats.taps || 0) + 1;

    if (Math.random() < 0.12 + s.luck * 0.002) {
      const stGain = 2 + Math.floor(s.realmIdx * 0.5);
      s.stones += stGain;
      TuTien.UI.toast(`Vận công +${gain} Tu vi, cảm ứng +${stGain} Linh thạch!`, 'sky');
    }

    TuTien.Audio.playTone(580, 0.09, 'sine', 0.05);
    TuTien.Scene3D.triggerBurst(TuTien.DATA.ELEMENTS[s.element].hex, 1.9);
    if (ev && ev.clientX) TuTien.UI.floatText(ev.clientX, ev.clientY, `+${gain} Tu vi`, '#34d399');
    TuTien.UI.updateHUD();
  },

  toggleMeditate() {
    const s = TuTien.State.data;
    s.isMeditating = !s.isMeditating;
    TuTien.State.addLog(s.isMeditating ? 'Nhập định bế quan hấp thu linh khí.' : 'Rời trạng thái bế quan.');
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  enlighten() {
    const s = TuTien.State.data;
    const stats = TuTien.Stats.getDerived();
    const mpCost = Math.max(20, Math.round(stats.maxMp * 0.35));
    if (s.mp < mpCost && !s.custom.godMode) {
      TuTien.UI.toast(`Cần ${mpCost} Linh lực để Ngộ Đạo!`, 'rose');
      return;
    }
    if (!s.custom.godMode) s.mp -= mpCost;
    s.stats.enlightens = (s.stats.enlightens || 0) + 1;

    const compRoll = Math.random();
    const xpGain = Math.round(stats.realm.reqXp * 0.08);
    s.xp = Math.min(stats.realm.reqXp, s.xp + xpGain);

    if (compRoll < 0.45 + s.luck * 0.005) {
      s.comprehension += 1;
      TuTien.State.addLog(`Ngộ đạo thành công! Ngộ tính +1, Tu vi +${xpGain.toLocaleString('vi-VN')}.`, 'good');
      TuTien.UI.toast(`Đốn ngộ đại đạo! +1 Ngộ tính, +${xpGain} Tu vi`, 'amber');
    } else {
      TuTien.State.addLog(`Tĩnh tâm ngộ đạo, thu được +${xpGain.toLocaleString('vi-VN')} Tu vi.`, 'good');
      TuTien.UI.toast(`Ngộ đạo +${xpGain} Tu vi!`, 'emerald');
    }

    TuTien.Audio.playTone(740, 0.2, 'triangle', 0.07);
    TuTien.Scene3D.triggerBurst(0x38bdf8, 2.5);
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  suppressDemon() {
    const s = TuTien.State.data;
    if (s.karma <= 0) {
      TuTien.UI.toast('Đạo tâm thanh tịnh, không có Tâm ma!', 'sky');
      return;
    }
    const cost = 20;
    if (s.stones < cost && !s.custom.godMode) {
      TuTien.UI.toast(`Cần ${cost} Linh thạch để tịnh hóa Tâm ma!`, 'rose');
      return;
    }
    if (!s.custom.godMode) s.stones -= cost;
    s.karma = Math.max(0, s.karma - 10);
    TuTien.State.addLog('Vận chuyển tâm pháp trấn áp Tâm ma (-10%).', 'good');
    TuTien.UI.toast('Tâm ma giảm 10%!', 'emerald');
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  breakthrough() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const stats = TuTien.Stats.getDerived();

    if (s.realmIdx >= D.REALMS.length - 1) {
      TuTien.UI.toast('Đạo hữu đã đạt đỉnh cao Độ Kiếp Phi Thăng!', 'amber');
      return;
    }
    if (s.xp < stats.realm.reqXp && !s.custom.godMode) {
      TuTien.UI.toast('Tu vi chưa viên mãn, không thể đột phá!', 'rose');
      return;
    }

    const nextRealm = D.REALMS[s.realmIdx + 1];
    // Kiểm tra Độ Kiếp khi lên Đại Cảnh Giới
    if (nextRealm.tribulation > 0 && !s.custom.godMode) {
      const bolts = nextRealm.tribulation;
      const dmgPerBolt = Math.max(10, Math.round(nextRealm.atk * 0.48 - stats.def * 0.38));
      const totalDmg = bolts * dmgPerBolt;
      TuTien.Audio.playThunder();
      TuTien.Scene3D.triggerBurst(0xa855f7, 3.6);

      if (s.hp <= totalDmg) {
        const lostXp = Math.floor(s.xp * 0.35);
        s.xp = Math.max(0, s.xp - lostXp);
        s.hp = Math.max(15, Math.round(stats.maxHp * 0.15));
        const karmaAdd = Math.round(8 * (stats.talent.karmaResist || 1));
        s.karma = Math.min(50, s.karma + karmaAdd);
        TuTien.State.addLog(`Độ kiếp ${bolts} đạo Thiên Lôi thất bại! Tổn hao ${lostXp.toLocaleString('vi-VN')} Tu vi.`, 'bad');
        TuTien.UI.openModal('Độ Kiếp Thất Bại', `
          <p class="text-rose-300 text-xs">${bolts} đạo Cửu Tiêu Thần Lôi giáng xuống gây tổng <b>${totalDmg.toLocaleString('vi-VN')}</b> sát thương, vượt quá Sinh lực hiện tại!</p>
          <p class="text-slate-300 text-xs mt-2">Hãy cường hóa Giáp Y, luyện Bất Diệt Kim Thân và hồi đầy Sinh lực trước khi độ kiếp lại.</p>
        `);
        TuTien.State.save();
        TuTien.UI.renderAll();
        return;
      }
      s.hp = Math.max(10, s.hp - totalDmg);
    }

    const success = s.custom.godMode || (Math.random() * 100 <= stats.breakRate);
    if (success) {
      s.realmIdx += 1;
      s.xp = 0;
      s.breakBonus = 0;
      s.stats.breaks = (s.stats.breaks || 0) + 1;
      const newRealm = D.REALMS[s.realmIdx];
      s.maxAge += newRealm.lifespanAdd;

      // Tự động mở khóa danh hiệu mới nhất
      const eligibleTitles = D.TITLES.filter(t => s.realmIdx >= t.minRealm);
      if (eligibleTitles.length) {
        s.titleId = eligibleTitles[eligibleTitles.length - 1].id;
      }

      const newStats = TuTien.Stats.getDerived();
      s.hp = newStats.maxHp;
      s.mp = newStats.maxMp;

      TuTien.Audio.playBreakthrough();
      TuTien.Scene3D.triggerBurst(0xfacc15, 3.8);
      TuTien.State.addLog(`Đột phá thành công lên ${newRealm.name}!`, 'good');
      TuTien.UI.openModal('Đột Phá Thành Công!', `
        <div class="text-center space-y-2">
          <div class="han text-lg font-bold text-amber-400">${newRealm.name}</div>
          <p class="text-xs text-slate-300">Chân khí lột xác, toàn bộ thuộc tính tăng vọt!</p>
          <div class="grid grid-cols-2 gap-2 text-xs bg-[#070c10] p-2.5 rounded-xl border border-slate-700">
            <div>Sinh lực: <b class="text-rose-300">${newStats.maxHp.toLocaleString('vi-VN')}</b></div>
            <div>Linh lực: <b class="text-sky-300">${newStats.maxMp.toLocaleString('vi-VN')}</b></div>
            <div>Công kích: <b class="text-amber-300">${newStats.atk.toLocaleString('vi-VN')}</b></div>
            <div>Phòng ngự: <b class="text-emerald-300">${newStats.def.toLocaleString('vi-VN')}</b></div>
          </div>
        </div>
      `);
    } else {
      const lostXp = Math.floor(s.xp * 0.28);
      const dmg = Math.floor(stats.maxHp * 0.3);
      s.xp = Math.max(0, s.xp - lostXp);
      s.hp = Math.max(10, s.hp - dmg);
      const karmaAdd = Math.round(6 * (stats.talent.karmaResist || 1));
      s.karma = Math.min(50, s.karma + karmaAdd);
      s.breakBonus = 0;
      TuTien.Audio.playThunder();
      TuTien.State.addLog(`Đột phá thất bại! Mất ${lostXp.toLocaleString('vi-VN')} Tu vi, Tâm ma +${karmaAdd}%.`, 'bad');
      TuTien.UI.toast('Đột phá thất bại! Tâm ma tăng.', 'rose');
    }

    TuTien.State.save();
    TuTien.UI.renderAll();
  }
};

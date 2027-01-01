/* Thư Linh: bộ kỹ năng hành động (chạy offline) */
(() => {
  const T = window.TuTien = window.TuTien || {};
  const n = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const S = () => T.State.data, D = () => T.DATA, max = () => T.Stats.getDerived();
  const nameOf = id => (D().ITEMS[id] || {}).name || id;
  const have = () => Object.entries(S().bag || {}).filter(e => e[1] > 0);
  const use = id => (S().bag[id] > 0 ? (T.Systems.useItem(id), true) : false);
  let auto = null;

  function heal() {
    const s = S(), m = max(), done = [];
    if (s.hp < m.maxHp * 0.5 && use('hoi_xuan_dan')) done.push(nameOf('hoi_xuan_dan'));
    if (s.mp < m.maxMp * 0.3 && use('ho_linh_dan')) done.push(nameOf('ho_linh_dan'));
    return done.length ? 'Đã dùng: ' + done.join(', ') : 'Chưa cần hồi phục, hoặc đã hết đan.';
  }
  function claim() {
    const s = S(), Y = T.Systems, today = T.Time.todayKey(), before = s.stones;
    const run = f => { try { f(); } catch (e) {} };
    if (!s.checkin || s.checkin.lastDate !== today) run(() => Y.claimCheckin());
    run(() => { Y.ensureDailyWeekly(); s.dailyQuests.list.forEach(q => Y.claimDaily(q.id)); Y.claimDailyChest(); Y.claimWeekly(); });
    D().QUESTS.forEach(q => run(() => Y.claimQuest(q.id)));
    D().ACHIEVEMENTS.forEach(a => run(() => Y.claimAchievement(a.id)));
    if (s.sect && s.sectSalaryDate !== today) run(() => Y.claimSectSalary());
    return `Đã quét phần thưởng. Linh thạch tăng ${Math.max(0, Math.round(s.stones - before))}.`;
  }
  const meditate = on => { if (!!S().isMeditating !== on) T.Cultivation.toggleMeditate(); return on ? 'Đã bật bế quan.' : 'Đã tắt bế quan.'; };
  const fly = on => {
    if (!!T.World.fly !== on) T.World.toggleFly();
    return !!T.World.fly === on ? (on ? 'Đã ngự kiếm.' : 'Đã hạ kiếm.') : 'Chưa ngự kiếm được (chưa đủ cảnh giới hoặc đang bận).';
  };
  function setAuto(on, say) {
    if (auto) clearInterval(auto.id); auto = null;
    if (!on) return 'Đã tắt trợ thủ tự động.';
    const timer = setInterval(() => {
      try {
        if (T.State.activeBattle) return;
        const s = S(), m = max();
        if (s.hp < m.maxHp * 0.4) use('hoi_xuan_dan');
        if (s.mp < m.maxMp * 0.2) use('ho_linh_dan');
        if (s.karma >= 25 && s.stones >= 20) T.Cultivation.suppressDemon();
        if (!s.isMeditating && !T.World.fly) T.Cultivation.toggleMeditate();
        if (s.xp >= D().REALMS[s.realmIdx].reqXp && !auto.told) { auto.told = 1; say('Tu vi đã đầy, gõ **đột phá** khi bạn sẵn sàng.'); }
      } catch (e) {}
    }, 5000);
    auto = { id: timer, told: 0 };
    return 'Đã bật tự động: hồi phục, trấn tâm ma, bế quan, báo khi đột phá được. Gõ **tắt tự động** để dừng.';
  }

  const HELP = '**Kỹ năng của mình:**\n• `bật/tắt bế quan`, `đột phá`, `trấn ma`\n• `hồi phục`, `dùng [tên đan]`, `luyện [tên đan] 3`\n• `nhận thưởng`, `xem túi`\n• `ngự kiếm`, `hạ kiếm`, `mở [tên mục]`\n• `bật/tắt tự động`\n• `bao lâu nữa đột phá`\n• `nhắc tôi 10 phút [việc]`\n• `ghi nhớ [nội dung]`, `xem ghi nhớ`';

  function run(raw, say) {
    const q = n(raw).replace(/^((hay|giup toi|giup minh|thu linh|toi muon) )+/, '').replace(/( (di|ngay|nhe|giup toi|giup minh))+$/, '');
    let m;
    const r = (text, topic = 'Kỹ năng') => ({ text, topic });
    if (/^(ky nang|tro giup|lenh|help)$/.test(q)) return r(HELP);
    if (!T.State || !T.State.data) return null;
    if ((m = q.match(/^(bat|tat) (be quan|thien)$/))) return r(meditate(m[1] === 'bat'));
    if ((m = q.match(/^(bat|tat) tu dong$/))) { return r(setAuto(m[1] === 'bat', say)); }
    if (q === 'dot pha') { T.Cultivation.breakthrough(); return r('Đã thực hiện lệnh đột phá, xem kết quả trên màn hình.'); }
    if (/^(tran|diet|tinh hoa) (tam )?ma$/.test(q)) { T.Cultivation.suppressDemon(); return r('Tâm ma hiện tại: ' + Math.round(S().karma)); }
    if (/^(hoi phuc|hoi mau|tri thuong)$/.test(q)) return r(heal());
    if (/^(nhan (het |tat ca )?(thuong|qua)|diem danh)$/.test(q)) return r(claim());
    if (/^(xem |kiem tra )?(tui|tui do|kho do)$/.test(q)) return r(have().map(([id, c]) => `• ${nameOf(id)}: ${c}`).join('\n') || 'Túi đang trống.');
    if (/^(ngu kiem|bay|phi hanh)$/.test(q)) return r(fly(true));
    if (/^(ha kiem|ha canh|dung bay)$/.test(q)) return r(fly(false));
    if ((m = q.match(/^(?:dung|uong|an) (.+)$/))) {
      const it = have().find(([id]) => n(nameOf(id)).includes(m[1]));
      return r(it && use(it[0]) ? 'Đã dùng ' + nameOf(it[0]) : 'Trong túi không có vật phẩm đó.');
    }
    if ((m = q.match(/^(?:luyen|che) (?!the nao)(.+?)(?: (\d+))?$/))) {
      const rc = D().ALCHEMY_RECIPES.find(x => n(x.name).replace(/^luyen /, '').includes(m[1]));
      if (rc) { const k = Math.min(20, +m[2] || 1); T.Systems.craftPill(rc.id, k); return r(`Đã khai lò ${nameOf(rc.output)} × ${k}, xem thông báo để biết kết quả.`); }
      return null;
    }
    if ((m = q.match(/^mo (.+)$/))) {
      const b = [...document.querySelectorAll('[data-tab]')].find(e => n(e.textContent + ' ' + e.dataset.tab).includes(m[1]));
      if (!b) return r('Không thấy mục đó.');
      b.click(); return r('Đã mở mục ' + b.textContent.trim());
    }
    if (/^bao lau.*dot pha|^du doan dot pha/.test(q)) {
      const x = S().xp;
      setTimeout(() => {
        const rate = (S().xp - x) / 10, left = D().REALMS[S().realmIdx].reqXp - S().xp;
        say(left <= 0 ? 'Tu vi đã đầy, đột phá được rồi.' : rate > 0 ? `Với tốc độ hiện tại, còn khoảng ${Math.ceil(left / rate / 60)} phút.` : 'Tu vi chưa tăng, hãy bật bế quan rồi hỏi lại.');
      }, 10000);
      return r('Mình đo tốc độ tu luyện trong 10 giây…');
    }
    if ((m = q.match(/^nhac (?:toi |minh )?(?:sau )?(\d+) phut ?(.*)$/))) {
      const note = String(raw).split(/ph[uú]t/i)[1] || '';
      setTimeout(() => say('⏰ Đến giờ rồi! ' + note.trim()), Math.min(720, +m[1]) * 60000);
      return r(`Sẽ nhắc sau ${m[1]} phút (khi game còn mở).`);
    }
    const key = 'vanco_ai_notes';
    let notes = []; try { notes = JSON.parse(localStorage.getItem(key)) || []; } catch (e) {}
    if (/^ghi nho /.test(q)) {
      notes.push(String(raw).replace(/^.*?ghi nh[ớo]\s*/i, ''));
      try { localStorage.setItem(key, JSON.stringify(notes.slice(-20))); } catch (e) { return r('Không lưu được.'); }
      return r('Đã ghi nhớ.');
    }
    if (q === 'xem ghi nho') return r(notes.map(x => '• ' + x).join('\n') || 'Chưa có ghi nhớ nào.');
    return null;
  }
  T.AISkills = { run };
})();

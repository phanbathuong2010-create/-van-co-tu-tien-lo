window.TuTien = window.TuTien || {};

TuTien.UI = {
  subFilters: {
    arts: 'all',
    bag: 'pill'
  },

  escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  toast(msg, color = 'emerald') {
    const wrap = document.getElementById('toast-container');
    if (!wrap) return;
    const clsMap = {
      emerald: 'bg-emerald-950/95 border-emerald-500/60 text-emerald-200',
      amber:   'bg-amber-950/95 border-amber-500/60 text-amber-200',
      rose:    'bg-rose-950/95 border-rose-500/60 text-rose-200',
      sky:     'bg-sky-950/95 border-sky-500/60 text-sky-200'
    };
    const div = document.createElement('div');
    div.className = `px-3.5 py-2 rounded-xl border text-xs font-medium shadow-lg transition-all duration-300 ${clsMap[color] || clsMap.emerald}`;
    div.textContent = msg;
    wrap.appendChild(div);
    setTimeout(() => {
      div.style.opacity = '0';
      setTimeout(() => div.remove(), 300);
    }, 2400);
  },

  floatText(x, y, text, color = '#34d399') {
    const d = document.createElement('div');
    d.className = 'float-text';
    d.textContent = text;
    d.style.left = `${x - 16}px`;
    d.style.top = `${y - 24}px`;
    d.style.color = color;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 950);
  },

  openModal(title, bodyHtml, actions = []) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHtml;
    const actWrap = document.getElementById('modal-actions');
    actWrap.innerHTML = '';
    const list = actions.length ? actions : [{ label: 'Đóng', cls: 'bg-slate-700 text-white', onClick: () => this.closeModal() }];
    list.forEach(a => {
      const btn = document.createElement('button');
      btn.className = `px-3.5 py-2 rounded-lg text-xs font-semibold ${a.cls}`;
      btn.textContent = a.label;
      btn.addEventListener('click', a.onClick);
      actWrap.appendChild(btn);
    });
    const ov = document.getElementById('modal-overlay');
    ov.classList.remove('hidden');
    ov.classList.add('flex');
  },

  closeModal() {
    const ov = document.getElementById('modal-overlay');
    ov.classList.add('hidden');
    ov.classList.remove('flex');
  },

  // Mở một tab (điểm tương tác 3D dùng hàm này), cuộn tới mục có id `anchorId` nếu có.
  openTab(tab, anchorId) {
    TuTien.State.currentTab = tab;
    this.updateNav();
    this.renderCurrentTab();
    const main = document.getElementById('main-content');
    if (!main) return;
    main.scrollTop = 0;
    const el = anchorId ? document.getElementById(anchorId) : null;
    if (el) main.scrollTop = Math.max(0, el.getBoundingClientRect().top - main.getBoundingClientRect().top - 6);
  },

  // Nơi kiếm một nguyên liệu: bí cảnh có rơi, điểm hái/đào trong cảnh 3D, hoặc mua bằng Linh thạch.
  matSource(id) {
    const D = TuTien.DATA, out = [];
    D.DUNGEONS.forEach(d => { if ([].concat(d.enemies || [], d.boss ? [d.boss] : []).some(e => e.drop === id || e.drop2 === id)) out.push(d.name); });
    const spots = Array.isArray(D.WORLD_SPOTS) ? D.WORLD_SPOTS : [];
    if (spots.some(sp => sp.item === id || (Array.isArray(sp.bonus) ? sp.bonus : []).some(b => b.item === id))) out.push('hái/đào trong cảnh 3D');
    const it = D.ITEMS[id];
    if (it && it.price > 0) out.push(`mua ${it.price.toLocaleString('vi-VN')} đá`);
    return this.escapeHtml(out.slice(0, 3).join(', ') || 'chưa rõ nguồn');
  },

  // Cẩm nang: tóm tắt cách điều khiển và các hệ thống chính.
  openHelp() {
    const sec = (t, body) => `<div><div class="text-xs font-bold text-amber-400">${t}</div><div class="text-[11px] text-slate-300 leading-relaxed">${body}</div></div>`;
    this.openModal('Cẩm Nang Chơi Game', `<div class="space-y-2.5">
      ${sec('Đi lại và camera', 'Cần điều khiển ở góc dưới trái sân khấu, phím W A S D hoặc mũi tên, hoặc chạm một điểm trên nền để đi tới. Kéo để xoay, chụm hai ngón (hoặc lăn chuột) để phóng to, thu nhỏ.')}
      ${sec('Khu rộng và cổng', 'Mỗi địa điểm là một khu rộng. Cổng tím ở hai bên đưa sang địa điểm trước hoặc sau (cần đủ cảnh giới). Nút 歸 về sân giữa. Bản đồ nhỏ ở góc trên phải, chạm để phóng to.')}
      ${sec('Điểm tương tác', 'Đi tới gần bụi Linh Thảo, mỏ quặng thì hiện nút hành động ở góc dưới phải sân khấu (hoặc phím E). Đan Lô, Lò Rèn, Cổng Bí Cảnh ở sân giữa. Điểm vừa hái sẽ hồi sau một lúc, có thể xem trên bản đồ.')}
      ${sec('Quái và nguy hiểm', 'Chấm đỏ trên bản đồ là quái lang thang, chạm vào là vào trận. Vùng màu trên nền: Đầm Độc và Nham Nóng trừ sinh lực mỗi giây, Băng Trơn làm nhân vật trượt.')}
      ${sec('Ngự kiếm', 'Từ cảnh giới Trúc Cơ có nút 飛 (phím F): bay nhanh, xuyên vật cản, quái không chạm được, tốn linh lực mỗi giây.')}
      ${sec('Điểm bất ngờ', 'Chấm hồng trên bản đồ: Rương Cổ (linh thạch, nguyên liệu), Linh Tuyền (hồi đầy sinh lực và linh lực), Bia Đá (cộng tu vi bằng 3 phút tu luyện). Dùng xong hồi sau 20 phút.')}
      ${sec('Thủ lĩnh và Thú Triều', 'Hạ 10 quái lang thang trong một khu thì thủ lĩnh xuất hiện (chấm vàng lớn trên bản đồ, rơi nhiều nguyên liệu hơn). Mỗi 6–8 phút có Thú Triều 90 giây: 12 quái đổ ra từ cổng, thắng thì linh thạch gấp đôi.')}
      ${sec('Tu luyện', 'Thanh Pháp Quyết dưới khung nhân vật: Bế Quan, Vận Công, Ngộ Đạo, Đột Phá, Trấn Ma, Hồi Huyết, Hồi Linh. Chấm đỏ trên thanh tab nghĩa là có việc cần làm.')}
      ${sec('Chiến đấu', 'Tự Động Chiến đánh hết một trận. Tự Cày đánh liên tục: thắng xong nghỉ cho sinh lực hồi tới 70% rồi vào trận kế, tự dừng khi thua, rút lui hoặc sinh lực dưới 25% giữa trận.')}
      ${sec('Luân Hồi', 'Hết thọ nguyên thì về Luyện Khí Tầng 1, nhận Đạo Vận và giữ lại công pháp đã chọn. Mua bonus vĩnh viễn ở Luân Hồi Các (tab Tông & Thú). Diên Thọ Đan kéo dài thọ nguyên.')}
    </div>`, [{ label: 'Đã Hiểu', cls: 'bg-amber-500 text-slate-950', onClick: () => this.closeModal() }]);
  },

  // Tên các nguyên liệu rơi từ một bí cảnh (quái thường và thủ lĩnh), để người chơi biết đi đâu lấy gì.
  dropNames(d) {
    const D = TuTien.DATA, seen = [];
    [].concat(d.enemies || [], d.boss ? [d.boss] : []).forEach(e => {
      [e.drop, e.drop2].forEach(id => {
        if (id && id !== 'yeu_dan_co' && !seen.includes(id)) seen.push(id);
      });
    });
    return seen.map(id => this.escapeHtml((D.ITEMS[id] || {}).name || id)).join(', ') || 'Yêu Đan Thượng Cổ';
  },

  // Giá trị hiện có của một bonus Đạo Vận ở cấp n.
  dvText(b, n) {
    const v = (Number(b.per) || 0) * n;
    if (b.fmt === 'pct') return `+${Math.round(v * 100)}%`;
    if (b.fmt === 'pt') return `+${Math.round(v)}%`;
    if (b.fmt === 'yr') return `+${Math.round(v)} năm`;
    return `+${Math.round(v)}`;
  },

  // Luân Hồi Các: màn hình mua bonus vĩnh viễn bằng Đạo Vận.
  renderLuanHoi() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const lvMap = s.daoVanLv || {};
    const keepN = TuTien.Stats.keepSlots(s);
    const best = D.REALMS[Math.min(D.REALMS.length - 1, Math.max(s.bestRealm || 0, s.realmIdx))] || D.REALMS[0];
    const rebirths = (s.stats && s.stats.rebirths) || 0;
    return `
      <section id="sec-luanhoi" class="jade-card gold-border p-3.5 space-y-2.5">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <h2 class="han text-sm font-bold text-amber-400">Luân Hồi Các</h2>
            <p class="text-[11px] text-slate-400">Kiếp thứ ${rebirths + 1} · Đã Luân Hồi ${rebirths} lần · Cao nhất: ${this.escapeHtml(best.name)}</p>
          </div>
          <div class="text-right shrink-0">
            <div class="text-[10px] text-slate-400">Đạo Vận</div>
            <div class="text-base font-bold text-amber-300">${(s.daoVan || 0).toLocaleString('vi-VN')}</div>
          </div>
        </div>
        <p class="text-[11px] text-slate-400">Khi thọ nguyên cạn, đạo hữu về Luyện Khí Tầng 1, nhận Đạo Vận theo cảnh giới đạt được và chỉ giữ lại <b class="text-amber-300">${keepN}</b> công pháp (các công pháp khác phải tu lại). Nếu hết thọ lúc này: <b class="text-amber-300">+${TuTien.Stats.daoVanGain(s.realmIdx)} Đạo Vận</b>. Bonus mua ở đây giữ vĩnh viễn qua mọi kiếp.</p>
        <div class="space-y-1.5">
          ${(D.REBIRTH_BONUSES || []).map(b => {
            const lv = Math.min(b.maxLv, lvMap[b.id] || 0);
            const isMax = lv >= b.maxLv;
            const cost = TuTien.Systems.daoVanCost(b, lv);
            const can = s.custom.godMode || (s.daoVan || 0) >= cost;
            return `
              <div class="bg-[#070c10] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
                <div class="min-w-0">
                  <div class="text-xs font-bold text-slate-100">${this.escapeHtml(b.name)} <span class="text-emerald-400">(${lv}/${b.maxLv})</span></div>
                  <div class="text-[10px] text-slate-400">${this.escapeHtml(b.desc)}</div>
                  <div class="text-[10px] text-amber-300">Hiện có: ${lv > 0 ? this.dvText(b, lv) : 'chưa có'}</div>
                </div>
                <button data-dv="${b.id}" ${isMax ? 'disabled' : ''} class="dv-btn shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold ${isMax ? 'bg-slate-800 text-emerald-400 cursor-not-allowed' : can ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}">${isMax ? 'Viên Mãn' : `Mua (${cost})`}</button>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;
  },

  updateHUD() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const stats = TuTien.Stats.getDerived();
    const elInfo = D.ELEMENTS[s.element];

    document.getElementById('hdr-name').textContent = s.name;
    document.getElementById('hdr-title').textContent = stats.title.name;
    const hdrEl = document.getElementById('hdr-element');
    hdrEl.textContent = elInfo.name;
    hdrEl.className = `text-[10px] font-semibold px-1.5 py-0.5 rounded border shrink-0 ${elInfo.bg} ${elInfo.color}`;

    document.getElementById('hdr-realm').textContent = stats.realm.name;
    const stageRealm = document.getElementById('stage-realm');
    if (stageRealm) {
      stageRealm.textContent = stats.realm.name;
      document.getElementById('stage-sub').textContent = `${stats.root.name} · ${stats.talent.name}`;
    }
    TuTien.Scene3D.setQi(s.xp / stats.realm.reqXp);
    const ageEl = document.getElementById('hdr-age');
    const left = Math.max(0, Math.floor(s.maxAge - s.age));
    const low = !s.custom.godMode && left < s.maxAge * 0.12;
    ageEl.textContent = `${Math.floor(s.age)}/${s.maxAge.toLocaleString('vi-VN')} Tuổi${low ? ` · còn ${left} năm` : ''}`;
    ageEl.className = low ? 'text-rose-400 font-bold' : 'text-slate-300';
    document.getElementById('hdr-stones').textContent = Math.floor(s.stones).toLocaleString('vi-VN');

    const hpPct = Math.max(0, Math.min(100, Math.round((s.hp / stats.maxHp) * 100)));
    document.getElementById('hdr-hp-text').textContent = `${Math.floor(s.hp).toLocaleString('vi-VN')}/${stats.maxHp.toLocaleString('vi-VN')}`;
    document.getElementById('hdr-hp-bar').style.width = `${hpPct}%`;

    const mpPct = Math.max(0, Math.min(100, Math.round((s.mp / stats.maxMp) * 100)));
    document.getElementById('hdr-mp-text').textContent = `${Math.floor(s.mp).toLocaleString('vi-VN')}/${stats.maxMp.toLocaleString('vi-VN')}`;
    document.getElementById('hdr-mp-bar').style.width = `${mpPct}%`;

    const xpPct = Math.min(100, Math.floor((s.xp / stats.realm.reqXp) * 100));
    document.getElementById('hdr-xp-text').textContent = `${xpPct}%`;
    document.getElementById('hdr-xp-bar').style.width = `${xpPct}%`;
    document.getElementById('hdr-xp-bar').classList.toggle('is-full', s.xp >= stats.realm.reqXp);

    const mainXp = document.getElementById('main-xp-val');
    if (mainXp) {
      mainXp.textContent = `${Math.floor(s.xp).toLocaleString('vi-VN')} / ${stats.realm.reqXp.toLocaleString('vi-VN')}`;
      document.getElementById('main-xp-bar').style.width = `${xpPct}%`;
      document.getElementById('main-xp-bar').classList.toggle('is-full', s.xp >= stats.realm.reqXp);
      const btnBrk = document.getElementById('btn-breakthrough');
      if (btnBrk) {
        const ready = (s.xp >= stats.realm.reqXp || s.custom.godMode) && s.realmIdx < D.REALMS.length - 1;
        btnBrk.disabled = !ready;
        btnBrk.className = ready
          ? 'w-full py-2.5 rounded-xl font-bold text-xs btn-gold-lg breakthrough-glow transition active:scale-95'
          : 'w-full py-2.5 rounded-xl font-semibold text-xs bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed';
        const tribTxt = (D.REALMS[s.realmIdx + 1]?.tribulation || 0) > 0 ? ` · Độ Kiếp ${D.REALMS[s.realmIdx + 1].tribulation} Lôi` : '';
        btnBrk.textContent = s.realmIdx >= D.REALMS.length - 1
          ? 'Đã Đạt Đỉnh Phong Phi Thăng'
          : ready ? `Đột Phá Bình Cảnh (${stats.breakRate}%${tribTxt})` : `Tu Luyện Chưa Viên Mãn (${stats.breakRate}%)`;
      }
    }
    try { this.updateDock(stats); this.updateBadges(stats); } catch (e) { console.error(e); }
  },

  // Thanh Pháp Quyết Nhanh (dưới khung nhân vật): bế quan, vận công, ngộ đạo, đột phá, trấn Tâm ma, dùng đan hồi phục.
  updateDock(stats) {
    const dock = document.getElementById('quick-dock');
    if (!dock) return;
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    stats = stats || TuTien.Stats.getDerived();
    const q = id => document.getElementById(id);
    const el = D.ELEMENTS[s.element];
    if (el) dock.style.setProperty('--el', el.css);

    const med = q('qd-med');
    med.classList.toggle('is-on', !!s.isMeditating);
    med.querySelector('.qd-lb').textContent = s.isMeditating ? 'Bế Quan' : 'Tản Tu';

    const full = s.xp >= stats.realm.reqXp;
    q('qd-tap').classList.toggle('is-full', full);

    const top = s.realmIdx >= D.REALMS.length - 1;
    const ready = (full || !!s.custom.godMode) && !top;
    const brk = q('qd-brk');
    brk.classList.toggle('is-ready', ready);
    brk.querySelector('.qd-badge').textContent = top ? '' : `${stats.breakRate}%`;

    const demon = q('qd-demon');
    demon.hidden = !(s.karma > 0);
    demon.querySelector('.qd-badge').textContent = `${Math.round(s.karma)}%`;

    const count = eff => Object.values(D.ITEMS).reduce((n, i) => n + (i.cat === 'pill' && i.effect === eff ? (s.bag[i.id] || 0) : 0), 0);
    [['qd-hp', 'heal'], ['qd-mp', 'mp']].forEach(([id, eff]) => {
      const n = count(eff);
      const b = q(id);
      b.classList.toggle('is-empty', n <= 0);
      b.querySelector('.qd-badge').textContent = n > 99 ? '99+' : String(n);
    });
  },

  // Chấm đỏ trên thanh tab: Tu Luyện khi tu vi đã viên mãn (đột phá được), Bí Cảnh khi có nhiệm vụ hoặc thành tựu chờ nhận.
  updateBadges(stats) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    stats = stats || TuTien.Stats.getDerived();
    const canBreak = s.xp >= stats.realm.reqXp && s.realmIdx < D.REALMS.length - 1;
    const claim = D.QUESTS.some(qs => (s.stats[qs.stat] || 0) >= qs.goal * ((s.questTier[qs.id] || 0) + 1))
      || D.ACHIEVEMENTS.some(a => !s.achievements[a.id] && TuTien.Systems.achDone(a));
    const set = (tab, on) => {
      const b = document.querySelector(`.nav-btn[data-tab="${tab}"]`);
      if (!b) return;
      if (on) b.dataset.dot = '1'; else delete b.dataset.dot;
    };
    set('cultivate', canBreak);
    set('world', claim);
  },

  // Dùng nhanh một viên đan hồi phục (heal = Sinh Lực, mp = Linh Lực). Ưu tiên viên yếu nhất đang có để dành đan quý.
  quickPill(effect) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const stats = TuTien.Stats.getDerived();
    const label = effect === 'heal' ? 'Sinh lực' : 'Linh lực';
    if (effect === 'heal' ? s.hp >= stats.maxHp : s.mp >= stats.maxMp) return this.toast(`${label} đã đầy!`, 'sky');
    const pills = Object.values(D.ITEMS)
      .filter(i => i.cat === 'pill' && i.effect === effect && (s.bag[i.id] || 0) > 0)
      .sort((a, b) => (a.val || 0) - (b.val || 0));
    if (!pills.length) return this.toast(`Hết đan hồi ${label.toLowerCase()}. Vào Túi & Đan để mua hoặc luyện thêm.`, 'rose');
    TuTien.Systems.useItem(pills[0].id);
  },

  renderCultivateTab() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const stats = TuTien.Stats.getDerived();
    const xpPct = Math.min(100, Math.floor((s.xp / stats.realm.reqXp) * 100));

    return `
      

      <section class="jade-card gold-border p-3.5 space-y-2.5">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-[11px] text-slate-400">Động phủ: <b class="text-emerald-300">${stats.place.name} (x${stats.place.mult})</b></div>
            <div class="text-[11px] text-slate-400">Tốc độ: <b class="text-emerald-300">+${stats.xpPerSec.toFixed(1)} Tu vi/s</b> · Tâm ma: <b class="${s.karma > 0 ? 'text-rose-400' : 'text-slate-300'}">${s.karma}%</b></div>
          </div>
          <button id="btn-toggle-med" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border ${s.isMeditating ? 'bg-emerald-950 text-emerald-300 border-emerald-500/60' : 'bg-slate-800 text-slate-300 border-slate-600'}">
            ${s.isMeditating ? 'Đang Bế Quan' : 'Tản Tu'}
          </button>
        </div>

        <div class="bg-[#070c10] rounded-xl p-2.5 border border-[#1d313f]">
          <div class="flex justify-between text-[11px] mb-1">
            <span class="text-slate-400">Tu vi hiện tại</span>
            <span id="main-xp-val" class="text-emerald-300 font-semibold">${Math.floor(s.xp).toLocaleString('vi-VN')} / ${stats.realm.reqXp.toLocaleString('vi-VN')}</span>
          </div>
          <div class="h-2.5 bg-slate-800 rounded-full overflow-hidden">
            <div id="main-xp-bar" class="h-full bg-gradient-to-r from-emerald-600 via-teal-400 to-cyan-300" style="width:${xpPct}%"></div>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <button id="btn-tap-cultivate" class="py-2.5 rounded-xl font-bold text-xs btn-jade-lg pulse-aura active:scale-95">Vận Công Tu Luyện</button>
          <button id="btn-enlighten" class="py-2.5 rounded-xl font-bold text-xs btn-violet-lg active:scale-95">Ngộ Đạo (+Ngộ tính)</button>
        </div>

        <div class="grid grid-cols-3 gap-2">
          <div class="col-span-2">
            <button id="btn-breakthrough" class="w-full py-2.5 rounded-xl font-semibold text-xs bg-slate-800 text-slate-400">Đột Phá</button>
          </div>
          <button id="btn-suppress-demon" class="py-2.5 rounded-xl font-semibold text-xs bg-rose-950/70 border border-rose-700/50 text-rose-200 active:scale-95">Trấn Tâm Ma</button>
        </div>
      </section>

      <section class="jade-card p-3.5">
        <h3 class="text-xs font-bold text-amber-400 uppercase mb-2">Thuộc Tính Nhân Vật</h3>
        <div class="grid grid-cols-4 gap-1.5 text-center">
          <div class="bg-[#070c10] p-2 rounded-lg border border-slate-800"><div class="text-[10px] text-slate-400">Công Kích</div><div class="text-xs font-bold text-amber-300">${stats.atk.toLocaleString('vi-VN')}</div></div>
          <div class="bg-[#070c10] p-2 rounded-lg border border-slate-800"><div class="text-[10px] text-slate-400">Phòng Ngự</div><div class="text-xs font-bold text-sky-300">${stats.def.toLocaleString('vi-VN')}</div></div>
          <div class="bg-[#070c10] p-2 rounded-lg border border-slate-800"><div class="text-[10px] text-slate-400">Tốc Độ</div><div class="text-xs font-bold text-emerald-300">${stats.spd}</div></div>
          <div class="bg-[#070c10] p-2 rounded-lg border border-slate-800"><div class="text-[10px] text-slate-400">Ngộ/Cơ</div><div class="text-xs font-bold text-purple-300">${s.comprehension}/${s.luck}</div></div>
        </div>
      </section>

      <section class="jade-card p-3.5">
        <div class="flex items-center justify-between gap-2">
          <div class="min-w-0">
            <h3 class="text-xs font-bold text-amber-400 uppercase">Luân Hồi · Kiếp ${((s.stats && s.stats.rebirths) || 0) + 1}</h3>
            <div class="text-[11px] text-slate-400">Đạo Vận: <b class="text-amber-300">${(s.daoVan || 0).toLocaleString('vi-VN')}</b> · Hết thọ ở cảnh giới này nhận <b class="text-amber-300">+${TuTien.Stats.daoVanGain(s.realmIdx)}</b></div>
          </div>
          <button id="btn-open-luanhoi" class="shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-500 text-slate-950">Luân Hồi Các</button>
        </div>
      </section>

      <section class="jade-card p-3.5">
        <h3 class="text-xs font-bold text-slate-300 uppercase mb-2">Động Phủ Linh Mạch</h3>
        <div class="space-y-1.5">
          ${D.PLACES.map(p => {
            const active = s.placeId === p.id;
            const unlocked = s.realmIdx >= p.minRealm || s.custom.godMode;
            return `
              <button data-place="${p.id}" class="place-btn w-full text-left p-2.5 rounded-xl border flex justify-between items-center ${active ? 'bg-emerald-950/50 border-emerald-500/70' : unlocked ? 'bg-[#070c10] border-slate-800' : 'bg-slate-900/40 border-slate-800 opacity-50'}">
                <div>
                  <div class="text-xs font-bold text-slate-100">${p.name} <span class="text-amber-400">(x${p.mult})</span></div>
                  <div class="text-[10px] text-slate-400">${unlocked ? p.desc : `Yêu cầu: ${D.REALMS[p.minRealm].name}`}</div>
                </div>
                <span class="text-[10px] font-semibold px-2 py-1 rounded ${active ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}">${active ? 'Đang ở' : unlocked ? 'Đến' : 'Khóa'}</span>
              </button>
            `;
          }).join('')}
        </div>
      </section>

      <section class="jade-card p-3.5">
        <h3 class="text-xs font-bold text-slate-400 uppercase mb-1.5">Nhật Ký Tu Hành</h3>
        <div class="space-y-1 max-h-32 overflow-y-auto text-[11px]">
          ${s.logs.slice(0, 8).map(l => `<div><span class="text-slate-500">[${this.escapeHtml(l.t)}]</span> <span class="${l.type === 'good' ? 'text-emerald-300' : l.type === 'bad' ? 'text-rose-400' : 'text-slate-300'}">${this.escapeHtml(l.msg)}</span></div>`).join('')}
        </div>
      </section>
    `;
  },

  renderArtsTab() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const curCat = this.subFilters.arts;
    const filtered = curCat === 'all' ? D.ARTS : D.ARTS.filter(a => a.cat === curCat);

    return `
      <section class="jade-card p-3.5 space-y-2.5">
        <h2 class="han text-sm font-bold text-amber-400">Công Pháp Các (7 Hệ Phái)</h2>
        <div class="nav-scroll pb-1">
          <button data-art-filter="all" class="art-filter shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${curCat === 'all' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'}">Tất Cả</button>
          ${Object.entries(D.ART_CATEGORIES).map(([k, lbl]) => `
            <button data-art-filter="${k}" class="art-filter shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${curCat === k ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'}">${lbl}</button>
          `).join('')}
        </div>

        <div class="space-y-2">
          ${filtered.map(a => {
            const lv = s.arts[a.id] || 0;
            const cost = Math.round(a.baseCost * Math.pow(1.45, lv));
            const el = D.ELEMENTS[a.el];
            const isMax = lv >= a.maxLv;
            return `
              <div class="bg-[#070c10] p-3 rounded-xl border border-slate-800 space-y-1.5">
                <div class="flex justify-between items-start gap-2">
                  <div>
                    <div class="text-xs font-bold text-slate-100">${a.name} <span class="text-emerald-400">(${lv}/${a.maxLv})</span></div>
                    <div class="text-[10px] text-amber-300">${D.ART_CATEGORIES[a.cat]} · ${a.grade} · <span class="${el.color}">Hệ ${el.name}</span></div>
                  </div>
                  <button data-art="${a.id}" ${isMax ? 'disabled' : ''} class="art-btn shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold ${isMax ? 'bg-slate-800 text-emerald-400 cursor-not-allowed' : 'bg-amber-500 hover:bg-amber-400 text-slate-950'}">
                    ${isMax ? 'Viên Mãn' : `Tu (${cost} Đá)`}
                  </button>
                </div>
                <p class="text-[11px] text-slate-400">${a.desc}</p>
                <div class="text-[10px] text-slate-300">
                  Mỗi tầng: +${Math.round(a.xpMult * 100)}% Tu vi · +${a.hp} HP · +${a.mp} MP · +${a.atk} Công · +${a.def} Thủ · +${a.spd} Tốc
                </div>
                <div class="text-[10px] text-slate-500">Điều kiện: ${D.REALMS[a.minRealm].name} · Ngộ tính ${a.minComp}${a.pre ? ` · ${D.ARTS.find(x => x.id === a.pre.id).name} Tầng ${a.pre.lv}` : ''}</div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <section class="jade-card p-3.5 space-y-2">
        <h2 class="han text-sm font-bold text-sky-400">Hệ Thống Kỹ Năng</h2>
        ${D.SKILLS.map(sk => {
          const unlocked = !sk.reqArt || (s.arts[sk.reqArt] || 0) > 0 || s.custom.godMode;
          const catMap = { chu_dong: 'Chủ Động', bi_dong: 'Bị Động', tuyet_ky: 'Tuyệt Kỹ', than_thong: 'Thần Thông' };
          return `
            <div class="bg-[#070c10] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
              <div>
                <div class="text-xs font-bold text-slate-100">${sk.name} <span class="text-[10px] text-amber-300">[${catMap[sk.cat]}]</span></div>
                <div class="text-[11px] text-slate-400">${sk.desc}</div>
              </div>
              <span class="shrink-0 text-[10px] px-2 py-1 rounded ${unlocked ? 'bg-emerald-950 text-emerald-300 border border-emerald-600/50' : 'bg-slate-800 text-slate-500'}">
                ${unlocked ? (sk.mpCost > 0 ? `${sk.mpCost} MP` : 'Kích hoạt') : 'Chưa mở'}
              </span>
            </div>
          `;
        }).join('')}
      </section>
    `;
  },

  renderEquipTab() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;

    return `
      <section class="jade-card p-3.5 space-y-2.5">
        <h2 class="han text-sm font-bold text-amber-400">Trang Bị & Luyện Khí (Hiển Thị 3D)</h2>
        <p class="text-[11px] text-slate-400">Trang bị Vũ Khí, Giáp Y, Pháp Bảo, Trang Sức sẽ lập tức thay đổi ngoại hình nhân vật 3D.</p>
        <div class="grid grid-cols-2 gap-2">
          ${Object.entries(D.EQUIP_SLOTS).map(([slot, label]) => {
            const eqId = s.equipped[slot];
            const tpl = eqId ? D.EQUIP_TEMPLATES.find(e => e.id === eqId) : null;
            const lv = eqId && s.ownedEquip[eqId] ? s.ownedEquip[eqId].lv : 0;
            return `
              <div class="bg-[#070c10] p-2.5 rounded-xl border border-amber-500/30">
                <div class="text-[10px] text-slate-400">${label}</div>
                <div class="text-xs font-bold text-amber-300 truncate">${tpl ? `${tpl.name} +${lv}` : 'Chưa trang bị'}</div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      ${Object.entries(D.EQUIP_SLOTS).map(([slot, label]) => `
        <section class="jade-card p-3.5 space-y-2">
          <h3 class="text-xs font-bold text-emerald-300 uppercase">${label}</h3>
          ${D.EQUIP_TEMPLATES.filter(e => e.slot === slot).map(tpl => {
            const owned = s.ownedEquip[tpl.id];
            const isEq = s.equipped[slot] === tpl.id;
            const isMaxLv = owned && owned.lv >= 12;
            const upCost = owned ? Math.round(tpl.price * 0.45 * (owned.lv + 1)) : tpl.price;
            const oreCost = owned ? 1 + Math.floor(owned.lv / 2) : 0;
            return `
              <div class="bg-[#070c10] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
                <div class="min-w-0">
                  <div class="text-xs font-bold ${isEq ? 'text-amber-300' : 'text-slate-100'}">${tpl.name} ${owned ? `+${owned.lv}` : ''}</div>
                  <div class="text-[10px] text-slate-400">Công +${tpl.atk} · Thủ +${tpl.def} · Tốc +${tpl.spd} · HP +${tpl.hp}</div>
                </div>
                <div class="flex gap-1.5 shrink-0">
                  ${owned ? `
                    <button data-eq="${tpl.id}" class="eq-btn px-2.5 py-1.5 rounded-lg text-[11px] font-semibold ${isEq ? 'bg-slate-700 text-white' : 'bg-emerald-600 text-white'}">${isEq ? 'Tháo' : 'Mặc'}</button>
                    <button data-enhance="${tpl.id}" ${isMaxLv ? 'disabled' : ''} class="enhance-btn px-2.5 py-1.5 rounded-lg text-[11px] font-semibold ${isMaxLv ? 'bg-slate-800 text-emerald-400 cursor-not-allowed' : 'bg-amber-500 text-slate-950'}">${isMaxLv ? 'Tối Đa (+12)' : `Cường Hóa (${upCost} Đá + ${oreCost} Khoáng)`}</button>
                  ` : `
                    <button data-buy-eq="${tpl.id}" class="buy-eq-btn px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-cyan-600 text-white">Chế Tạo (${tpl.price} Đá)</button>
                  `}
                </div>
              </div>
            `;
          }).join('')}
        </section>
      `).join('')}
    `;
  },

  renderBagTab() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const stats = TuTien.Stats.getDerived();
    const cat = this.subFilters.bag;
    const items = Object.values(D.ITEMS).filter(i => i.cat === cat);

    return `
      <section class="jade-card p-3.5 space-y-2.5">
        <div class="flex justify-between items-center">
          <h2 class="han text-sm font-bold text-emerald-400">Túi Trữ Vật</h2>
          <div class="flex gap-1">
            ${[['pill', 'Đan Dược'], ['material', 'Nguyên Liệu'], ['quest', 'Nhiệm Vụ']].map(([k, lbl]) => `
              <button data-bag-filter="${k}" class="bag-filter px-2 py-1 rounded-lg text-[10px] font-semibold ${cat === k ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}">${lbl}</button>
            `).join('')}
          </div>
        </div>
        <div class="space-y-2">
          ${items.map(it => {
            const qty = s.bag[it.id] || 0;
            return `
              <div class="bg-[#070c10] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
                <div class="min-w-0">
                  <div class="text-xs font-bold text-slate-100">${it.name} <span class="text-cyan-300">x${qty}</span></div>
                  <div class="text-[10px] text-slate-400">${it.desc}</div>
                </div>
                <div class="flex gap-1.5 shrink-0">
                  ${it.effect ? `<button data-use="${it.id}" ${qty > 0 ? '' : 'disabled'} class="use-btn px-2.5 py-1.5 rounded-lg text-[11px] font-semibold ${qty > 0 ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-500'}">Dùng</button>` : ''}
                  ${it.price > 0 ? `<button data-buy-item="${it.id}" class="buy-item-btn px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-cyan-700 text-white">Mua (${it.price})</button>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <section id="sec-alchemy" class="jade-card p-3.5 space-y-2">
        <h2 class="han text-sm font-bold text-amber-400">Luyện Đan Sư</h2>
        ${D.ALCHEMY_RECIPES.slice().sort((a, b) => a.minRealm - b.minRealm).map(r => {
          const reqStr = Object.entries(r.req).map(([k, v]) => {
            const have = s.bag[k] || 0;
            return `<span class="${have >= v ? 'text-emerald-300' : 'text-rose-300'}">${this.escapeHtml((D.ITEMS[k] || {}).name || k)} ${have}/${v}</span>`;
          }).join(' + ');
          const rate = s.custom.godMode ? 100 : Math.min(99, r.baseSuccess + Math.floor(s.comprehension * 0.4) + (stats.talent.craftBonus || 0));
          const realmOk = s.realmIdx >= r.minRealm || s.custom.godMode;
          const lack = Object.entries(r.req).filter(([k, v]) => (s.bag[k] || 0) < v).slice(0, 2)
            .map(([k]) => `${this.escapeHtml((D.ITEMS[k] || {}).name || k)}: ${this.matSource(k)}`).join(' · ');
          return `
            <div class="bg-[#070c10] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
              <div class="min-w-0">
                <div class="text-xs font-bold text-slate-100">${r.name} <span class="text-emerald-400 text-[10px]">(${rate}%)</span></div>
                <div class="text-[10px] text-slate-400">${reqStr} + ${r.stoneCost} Đá</div>
                ${lack ? `<div class="text-[10px] text-sky-300">Còn thiếu → ${lack}</div>` : ''}
                <div class="text-[10px] ${realmOk ? 'text-slate-500' : 'text-rose-400'}">Yêu cầu: ${D.REALMS[r.minRealm].name}</div>
              </div>
              <button data-craft="${r.id}" class="craft-btn shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold ${realmOk ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}">Luyện</button>
            </div>
          `;
        }).join('')}
      </section>
    `;
  },

  renderWorldTab() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const b = TuTien.State.activeBattle;

    if (b) {
      const stats = TuTien.Stats.getDerived();
      const enemy = b.enemy;
      const ePct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
      const pPct = Math.max(0, Math.round((s.hp / stats.maxHp) * 100));
      const adv = TuTien.Combat.getAdvantage(s.element, enemy.element);

      return `
        
        <section class="jade-card p-3.5 space-y-3 border-rose-500/40">
          <div class="flex justify-between items-center">
            <span class="text-xs font-bold text-amber-400">${b.dungeonName}</span>
            <span class="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">${adv.label}</span>
          </div>
          <div class="bg-[#070c10] p-2.5 rounded-xl border border-rose-900/50">
            <div class="flex justify-between text-xs font-bold text-rose-300 mb-1">
              <span>${enemy.name} (${D.ELEMENTS[enemy.element].name})</span>
              <span>${enemy.hp.toLocaleString('vi-VN')}/${enemy.maxHp.toLocaleString('vi-VN')}</span>
            </div>
            <div class="h-2 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-rose-500" style="width:${ePct}%"></div></div>
          </div>
          <div class="bg-[#070c10] p-2.5 rounded-xl border border-emerald-900/50">
            <div class="flex justify-between text-xs font-bold text-emerald-300 mb-1">
              <span>${this.escapeHtml(s.name)}</span>
              <span>HP ${Math.floor(s.hp).toLocaleString('vi-VN')}/${stats.maxHp.toLocaleString('vi-VN')} · MP ${Math.floor(s.mp).toLocaleString('vi-VN')}/${stats.maxMp.toLocaleString('vi-VN')}</span>
            </div>
            <div class="h-2 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-emerald-500" style="width:${pPct}%"></div></div>
          </div>
          ${!b.finished ? `
            <div class="grid grid-cols-2 gap-1.5">
              <button data-skill="normal" class="skill-atk-btn py-2 rounded-xl bg-rose-600 text-white text-xs font-bold">Đánh Thường (+MP)</button>
              ${D.SKILLS.filter(sk => sk.cat !== 'bi_dong' && (!sk.reqArt || (s.arts[sk.reqArt] || 0) > 0 || s.custom.godMode)).map(sk => {
                const canCast = s.mp >= sk.mpCost || s.custom.godMode;
                return `<button data-skill="${sk.id}" class="skill-atk-btn py-2 rounded-xl text-xs font-bold ${canCast ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400 border border-slate-700'}">${sk.name} (${sk.mpCost} MP)</button>`;
              }).join('')}
              <button id="btn-battle-exit" class="col-start-1 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold">Rút Lui</button>
              <button id="btn-battle-auto" class="py-2 rounded-xl text-xs font-bold ${TuTien.Combat.auto ? 'bg-emerald-600 text-white pulse-aura' : 'bg-slate-800 text-emerald-300 border border-emerald-500/50'}">${TuTien.Combat.auto ? 'Đang Tự Chiến · Dừng' : 'Tự Động Chiến'}</button>
              <button id="btn-battle-farm" class="col-span-2 py-2 rounded-xl text-xs font-bold ${TuTien.Combat.farm ? 'bg-emerald-600 text-white pulse-aura' : 'bg-slate-800 text-emerald-300 border border-emerald-500/50'}">${TuTien.Combat.farm ? `Đang Tự Cày · ${TuTien.Combat.farmN} trận · Dừng` : 'Tự Cày (đánh liên tục)'}</button>
            </div>
          ` : `
            <div class="grid grid-cols-2 gap-2">
              <button id="btn-battle-again" class="py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold">Đánh Tiếp</button>
              <button id="btn-battle-exit" class="py-2 rounded-xl bg-slate-700 text-white text-xs font-semibold">Rời Bí Cảnh</button>
              ${TuTien.Combat.farm
                ? `<button id="btn-battle-farm" class="col-span-2 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white pulse-aura">Đang Tự Cày · ${TuTien.Combat.farmN} trận · Dừng</button>`
                : b.victory ? `<button id="btn-battle-farm" class="col-span-2 py-2 rounded-xl text-xs font-bold bg-slate-800 text-emerald-300 border border-emerald-500/50">Tự Cày Từ Đây</button>` : ''}
            </div>
          `}
          <div class="bg-[#070c10] p-2 rounded-xl border border-slate-800 max-h-32 overflow-y-auto text-[11px] space-y-1">
            ${b.logs.map(l => `<div>${l}</div>`).join('')}
          </div>
        </section>
      `;
    }

    return `
      <section class="jade-card p-3.5 space-y-2.5">
        <h2 class="han text-sm font-bold text-rose-400">Bí Cảnh Thí Luyện</h2>
        ${D.DUNGEONS.map(d => `
          <div class="bg-[#070c10] p-3 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
            <div class="min-w-0">
              <div class="text-xs font-bold text-slate-100">${d.name}</div>
              <div class="text-[10px] text-slate-400">${d.desc}</div>
              <div class="text-[10px] mt-0.5 ${s.realmIdx < d.recRealm ? 'text-rose-400' : 'text-amber-400'}">Khuyến nghị: ${D.REALMS[d.recRealm].name}</div>
              <div class="text-[10px] text-slate-500">Rơi: ${this.dropNames(d)}</div>
            </div>
            <div class="flex flex-col gap-1 shrink-0">
              <button data-dungeon="${d.id}" class="dg-btn px-3 py-1.5 rounded-lg text-[11px] font-bold bg-rose-600 text-white">Vào</button>
              <button data-boss="${d.id}" class="boss-btn px-3 py-1.5 rounded-lg text-[11px] font-bold bg-amber-500 text-slate-950">Boss</button>
            </div>
          </div>
        `).join('')}
      </section>

      <section class="jade-card p-3.5 space-y-2">
        <h2 class="han text-sm font-bold text-amber-400">Nhiệm Vụ & Thành Tựu</h2>
        ${D.QUESTS.map(q => {
          const tier = s.questTier[q.id] || 0;
          const goal = q.goal * (tier + 1);
          const cur = Math.min(goal, s.stats[q.stat] || 0);
          return `
            <div class="bg-[#070c10] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
              <div>
                <div class="text-xs font-bold text-slate-100">${q.name} (${cur}/${goal})</div>
                <div class="text-[10px] text-slate-400">Thưởng: ${q.stone * (tier + 1)} Linh thạch + ${Math.round(q.xpPct * 100)}% Tu vi</div>
              </div>
              <button data-quest="${q.id}" ${cur >= goal ? '' : 'disabled'} class="quest-btn px-3 py-1.5 rounded-lg text-[11px] font-semibold ${cur >= goal ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-500'}">Nhận</button>
            </div>
          `;
        }).join('')}
        <div class="pt-2 space-y-1.5">
          ${D.ACHIEVEMENTS.map(a => {
            const claimed = !!s.achievements[a.id];
            const ok = TuTien.Systems.achDone(a);
            return `
              <div class="bg-[#070c10] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
                <div>
                  <div class="text-xs font-bold text-amber-300">${a.name}</div>
                  <div class="text-[10px] text-slate-400">${a.desc} (+${a.rewardStone} Đá)</div>
                </div>
                <button data-ach="${a.id}" ${!claimed && ok ? '' : 'disabled'} class="ach-btn px-3 py-1.5 rounded-lg text-[11px] font-semibold ${claimed ? 'bg-slate-800 text-emerald-400' : ok ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-500'}">${claimed ? 'Đã nhận' : ok ? 'Nhận' : 'Chưa đạt'}</button>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;
  },

  renderExtraTab() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const joinedSect = s.sect ? D.SECTS.find(x => x.id === s.sect) : null;
    const sectBonusPct = Math.round((0.08 + Math.min(0.25, (s.sectContribution || 0) * 0.0005)) * 100);

    return `
      <section class="jade-card p-3.5 space-y-2">
        <h2 class="han text-sm font-bold text-emerald-400">Trận Pháp 3D</h2>
        ${D.FORMATIONS.map(f => {
          const own = !!s.ownedFormations[f.id];
          const act = s.activeFormation === f.id;
          return `
            <div class="bg-[#070c10] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
              <div>
                <div class="text-xs font-bold text-slate-100">${f.name}</div>
                <div class="text-[10px] text-slate-400">${f.desc}</div>
              </div>
              <button data-fm="${f.id}" class="fm-btn shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold ${act ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-slate-950'}">${act ? 'Đang Bày' : own ? 'Kích Hoạt' : `Khắc (${f.cost} Đá)`}</button>
            </div>
          `;
        }).join('')}
      </section>

      <section class="jade-card p-3.5 space-y-2">
        <h2 class="han text-sm font-bold text-sky-400">Linh Thú Đồng Hành 3D</h2>
        ${D.PETS.map(p => {
          const own = !!s.ownedPets[p.id];
          const act = s.activePet === p.id;
          return `
            <div class="bg-[#070c10] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
              <div>
                <div class="text-xs font-bold text-slate-100">${p.name}</div>
                <div class="text-[10px] text-slate-400">${p.desc}</div>
              </div>
              <button data-pet="${p.id}" class="pet-btn shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold ${act ? 'bg-sky-600 text-white' : 'bg-amber-500 text-slate-950'}">${act ? 'Xuất Chiến' : own ? 'Triệu Hồi' : `Thu Phục (${p.cost})`}</button>
            </div>
          `;
        }).join('')}
      </section>

      <section class="jade-card p-3.5 space-y-2">
        <h2 class="han text-sm font-bold text-amber-400">Tông Môn Ngũ Hành</h2>
        ${joinedSect ? `
          <div class="bg-[#070c10] p-3 rounded-xl border border-amber-500/40 text-xs space-y-1">
            <div>Đang là đệ tử của <b class="text-amber-300">${joinedSect.name}</b> · Cống hiến: <b class="text-emerald-300">${s.sectContribution}</b></div>
            <div class="text-[11px] text-slate-400">${joinedSect.desc} (Hiệu lực hiện tại: <b class="text-amber-300">+${sectBonusPct}%</b>)</div>
          </div>
        ` : D.SECTS.map(sec => `
          <div class="bg-[#070c10] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
            <div>
              <div class="text-xs font-bold text-slate-100">${sec.name}</div>
              <div class="text-[10px] text-slate-400">${sec.desc}</div>
            </div>
            <button data-sect="${sec.id}" class="sect-btn px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-500 text-slate-950">Gia Nhập</button>
          </div>
        `).join('')}
      </section>

      ${this.renderLuanHoi()}
    `;
  },

  renderCustomTab() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const app = s.appearance;

    return `
      
      <section class="jade-card gold-border p-3.5 space-y-3">
        <h2 class="han text-sm font-bold text-amber-400">Thiên Đạo Studio — Tùy Chỉnh Tự Do</h2>
        <p class="text-[11px] text-slate-400">Bạn có toàn quyền tùy biến ngoại hình 3D, cảnh giới, linh căn, thiên phú, tài nguyên và quy tắc game.</p>
        <button id="btn-help" class="w-full py-2 rounded-xl bg-slate-800 text-amber-300 border border-amber-500/40 text-xs font-bold">Cẩm Nang Chơi Game</button>

        <div class="space-y-2">
          <label class="text-[11px] text-slate-300 block">Đạo Hiệu & Danh Hiệu</label>
          <div class="flex gap-2">
            <input id="cust-name" type="text" value="${this.escapeHtml(s.name)}" class="flex-1 bg-[#070c10] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white" />
            <select id="cust-title" class="min-w-0 max-w-[50%] bg-[#070c10] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-amber-300">
              ${D.TITLES.map(t => `<option value="${t.id}" ${s.titleId === t.id ? 'selected' : ''}>${t.name}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="text-[11px] text-slate-300 block mb-1">Kiểu Tóc 3D</label>
            <select id="cust-hair" class="w-full bg-[#070c10] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white">
              ${D.APPEARANCES.hairStyles.map(h => `<option value="${h.id}" ${app.hairId === h.id ? 'selected' : ''}>${h.name}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="text-[11px] text-slate-300 block mb-1">Đạo Bào 3D</label>
            <select id="cust-robe" class="w-full bg-[#070c10] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white">
              ${D.APPEARANCES.robeColors.map(r => `<option value="${r.id}" ${app.robeId === r.id ? 'selected' : ''}>${r.name}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2 items-center">
          <div>
            <label class="flex items-center gap-1 text-[11px] text-slate-300 mb-1 cursor-pointer">
              <input id="cust-use-robe-hex" type="checkbox" ${app.customRobeHex ? 'checked' : ''} class="w-3.5 h-3.5" />
              Màu Áo Riêng
            </label>
            <input id="cust-robe-hex" type="color" value="${app.customRobeHex || '#1e293b'}" class="w-full h-8 rounded bg-transparent cursor-pointer" />
          </div>
          <div>
            <label class="flex items-center gap-1 text-[11px] text-slate-300 mb-1 cursor-pointer">
              <input id="cust-use-aura-hex" type="checkbox" ${app.customAuraHex ? 'checked' : ''} class="w-3.5 h-3.5" />
              Hào Quang Riêng
            </label>
            <input id="cust-aura-hex" type="color" value="${app.customAuraHex || '#10b981'}" class="w-full h-8 rounded bg-transparent cursor-pointer" />
          </div>
          <div>
            <label class="text-[11px] text-slate-300 block mb-1">Tỉ Lệ 3D (<span id="cust-scale-val">${(app.scale || 1).toFixed(2)}</span>)</label>
            <input id="cust-scale" type="range" min="0.75" max="1.35" step="0.05" value="${app.scale || 1.0}" class="w-full" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="text-[11px] text-slate-300 block mb-1">Ngũ Hành</label>
            <select id="cust-element" class="w-full bg-[#070c10] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white">
              ${Object.entries(D.ELEMENTS).map(([k, v]) => `<option value="${k}" ${s.element === k ? 'selected' : ''}>${v.name}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="text-[11px] text-slate-300 block mb-1">Phẩm Linh Căn</label>
            <select id="cust-root" class="w-full bg-[#070c10] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white">
              ${D.ROOT_QUALITIES.map((r, i) => `<option value="${i}" ${s.rootIdx === i ? 'selected' : ''}>${r.name}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="text-[11px] text-slate-300 block mb-1">Thiên Phú</label>
            <select id="cust-talent" class="w-full bg-[#070c10] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white">
              ${D.TALENTS.map(t => `<option value="${t.id}" ${s.talentId === t.id ? 'selected' : ''}>${t.name}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="text-[11px] text-slate-300 block mb-1">Cảnh Giới</label>
            <select id="cust-realm" class="w-full bg-[#070c10] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-amber-300">
              ${D.REALMS.map((r, i) => `<option value="${i}" ${s.realmIdx === i ? 'selected' : ''}>${r.name}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2 pt-1">
          <div>
            <label class="text-[11px] text-slate-300 block mb-1">Hệ số Tu vi (<span id="cust-xpmult-val">x${s.custom.xpMult}</span>)</label>
            <input id="cust-xpmult" type="range" min="1" max="50" step="1" value="${s.custom.xpMult || 1}" class="w-full" />
          </div>
          <label class="flex items-center gap-2 text-xs text-amber-300 mt-4 cursor-pointer">
            <input id="cust-god" type="checkbox" ${s.custom.godMode ? 'checked' : ''} class="w-4 h-4" />
            Bật Đạo Tổ (God Mode)
          </label>
        </div>

        <div class="grid grid-cols-2 gap-2 pt-1">
          <button id="btn-cust-stones" class="py-2 rounded-xl bg-cyan-700 text-white text-xs font-semibold">+10,000 Linh Thạch</button>
          <button id="btn-cust-items" class="py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold">+10 Đan & Nguyên Liệu</button>
          <button id="btn-cust-save" class="col-span-2 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold">Áp Dụng Toàn Bộ Tùy Chỉnh</button>
        </div>

        <div class="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800">
          <button id="btn-export-save" class="py-2 rounded-lg bg-slate-800 text-sky-300 text-[11px] font-semibold">Xuất Save</button>
          <button id="btn-import-save" class="py-2 rounded-lg bg-slate-800 text-emerald-300 text-[11px] font-semibold">Nhập Save</button>
          <button id="btn-reset-save" class="py-2 rounded-lg bg-rose-950 text-rose-300 text-[11px] font-semibold">Chuyển Sinh</button>
        </div>
      </section>
    `;
  },

  renderCurrentTab() {
    const main = document.getElementById('main-content');
    const tab = TuTien.State.currentTab;
    const top = main.scrollTop;
    if (tab === 'cultivate') main.innerHTML = this.renderCultivateTab();
    else if (tab === 'arts') main.innerHTML = this.renderArtsTab();
    else if (tab === 'equip') main.innerHTML = this.renderEquipTab();
    else if (tab === 'bag') main.innerHTML = this.renderBagTab();
    else if (tab === 'world') main.innerHTML = this.renderWorldTab();
    else if (tab === 'extra') main.innerHTML = this.renderExtraTab();
    else if (tab === 'custom') main.innerHTML = this.renderCustomTab() + TuTien.Studio.render();

    this.bindEvents();
    this.updateHUD();
    main.scrollTop = top;
  },

  renderAll() {
    this.updateHUD();
    this.renderCurrentTab();
  },

  bindStage() {
    const S = TuTien.Scene3D;
    const on = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };
    on('btn-3d-zoom-in', () => S.zoom(-0.6));
    on('btn-3d-zoom-out', () => S.zoom(0.6));
    on('btn-3d-reset', () => S.resetCamera());
    on('btn-3d-auto', e => {
      const active = S.toggleAuto();
      e.currentTarget.classList.toggle('border-emerald-500/60', active);
      e.currentTarget.classList.toggle('text-emerald-300', active);
    });
    on('btn-3d-size', () => {
      const b = document.body.classList;
      if (b.contains('stage-compact')) b.remove('stage-compact');
      else if (b.contains('stage-full')) { b.remove('stage-full'); b.add('stage-compact'); }
      else b.add('stage-full');
      setTimeout(() => { if (S._onResize) S._onResize(); }, 30);
    });
    // Về sân giữa động phủ (khu rộng từ bản 1.7.0, đi xa dễ lạc)
    on('btn-3d-home', () => {
      S.pos.x = S.pos.z = 0;
      S.target = null;
      if (S.keys) S.keys.x = S.keys.y = 0;
      if (S.triggerBurst) S.triggerBurst(0xfacc15, 1.6);
      this.toast('Về sân giữa động phủ.', 'sky');
    });
    // Thanh Pháp Quyết Nhanh
    on('qd-med', () => TuTien.Cultivation.toggleMeditate());
    on('qd-tap', e => TuTien.Cultivation.tapCultivate(e));
    on('qd-enl', () => TuTien.Cultivation.enlighten());
    on('qd-brk', () => TuTien.Cultivation.breakthrough());
    on('qd-demon', () => TuTien.Cultivation.suppressDemon());
    on('qd-hp', () => this.quickPill('heal'));
    on('qd-mp', () => this.quickPill('mp'));
  },

  bindEvents() {
    const on = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };

    if (TuTien.State.currentTab === 'custom') TuTien.Studio.bind();

    on('btn-tap-cultivate', e => TuTien.Cultivation.tapCultivate(e));
    on('btn-toggle-med', () => TuTien.Cultivation.toggleMeditate());
    on('btn-enlighten', () => TuTien.Cultivation.enlighten());
    on('btn-breakthrough', () => TuTien.Cultivation.breakthrough());
    on('btn-suppress-demon', () => TuTien.Cultivation.suppressDemon());

    document.querySelectorAll('.place-btn').forEach(b => b.addEventListener('click', () => {
      const p = TuTien.DATA.PLACES.find(x => x.id === b.dataset.place);
      if (!p) return;
      if (TuTien.State.data.realmIdx < p.minRealm && !TuTien.State.data.custom.godMode) {
        return this.toast(`Cần đạt ${TuTien.DATA.REALMS[p.minRealm].name}!`, 'rose');
      }
      TuTien.State.data.placeId = p.id;
      TuTien.State.save();
      this.renderAll();
    }));

    document.querySelectorAll('.art-filter').forEach(b => b.addEventListener('click', () => {
      this.subFilters.arts = b.dataset.artFilter;
      this.renderCurrentTab();
    }));

    document.querySelectorAll('.art-btn').forEach(b => b.addEventListener('click', () => TuTien.Systems.upgradeArt(b.dataset.art)));
    document.querySelectorAll('.eq-btn').forEach(b => b.addEventListener('click', () => TuTien.Systems.equipItem(b.dataset.eq)));
    document.querySelectorAll('.buy-eq-btn').forEach(b => b.addEventListener('click', () => TuTien.Systems.buyEquip(b.dataset.buyEq)));
    document.querySelectorAll('.enhance-btn').forEach(b => b.addEventListener('click', () => TuTien.Systems.enhanceEquip(b.dataset.enhance)));

    document.querySelectorAll('.bag-filter').forEach(b => b.addEventListener('click', () => {
      this.subFilters.bag = b.dataset.bagFilter;
      this.renderCurrentTab();
    }));
    document.querySelectorAll('.use-btn').forEach(b => b.addEventListener('click', () => TuTien.Systems.useItem(b.dataset.use)));
    document.querySelectorAll('.buy-item-btn').forEach(b => b.addEventListener('click', () => TuTien.Systems.buyItem(b.dataset.buyItem)));
    document.querySelectorAll('.craft-btn').forEach(b => b.addEventListener('click', () => TuTien.Systems.craftPill(b.dataset.craft)));

    document.querySelectorAll('.dg-btn').forEach(b => b.addEventListener('click', () => TuTien.Combat.startDungeon(b.dataset.dungeon, false)));
    document.querySelectorAll('.boss-btn').forEach(b => b.addEventListener('click', () => TuTien.Combat.startDungeon(b.dataset.boss, true)));
    document.querySelectorAll('.skill-atk-btn').forEach(b => b.addEventListener('click', () => TuTien.Combat.useSkill(b.dataset.skill)));
    on('btn-battle-exit', () => TuTien.Combat.exitBattle());
    on('btn-battle-auto', () => TuTien.Combat.toggleAuto());
    on('btn-battle-farm', () => TuTien.Combat.toggleFarm());
    on('btn-help', () => this.openHelp());
    on('btn-battle-again', () => {
      const b = TuTien.State.activeBattle;
      if (b) TuTien.Combat.startDungeon(b.dungeonId, b.isBoss);
    });

    document.querySelectorAll('.quest-btn').forEach(b => b.addEventListener('click', () => TuTien.Systems.claimQuest(b.dataset.quest)));
    document.querySelectorAll('.ach-btn').forEach(b => b.addEventListener('click', () => TuTien.Systems.claimAchievement(b.dataset.ach)));
    document.querySelectorAll('.fm-btn').forEach(b => b.addEventListener('click', () => TuTien.Systems.activateFormation(b.dataset.fm)));
    document.querySelectorAll('.pet-btn').forEach(b => b.addEventListener('click', () => TuTien.Systems.adoptPet(b.dataset.pet)));
    document.querySelectorAll('.sect-btn').forEach(b => b.addEventListener('click', () => TuTien.Systems.joinSect(b.dataset.sect)));
    document.querySelectorAll('.dv-btn').forEach(b => b.addEventListener('click', () => TuTien.Systems.buyDaoVan(b.dataset.dv)));
    on('btn-open-luanhoi', () => this.openTab('extra', 'sec-luanhoi'));

    const scaleInput = document.getElementById('cust-scale');
    if (scaleInput) {
      scaleInput.addEventListener('input', () => {
        const lbl = document.getElementById('cust-scale-val');
        if (lbl) lbl.textContent = parseFloat(scaleInput.value).toFixed(2);
      });
    }
    const xpMultInput = document.getElementById('cust-xpmult');
    if (xpMultInput) {
      xpMultInput.addEventListener('input', () => {
        const lbl = document.getElementById('cust-xpmult-val');
        if (lbl) lbl.textContent = `x${xpMultInput.value}`;
      });
    }

    on('btn-cust-stones', () => {
      TuTien.State.data.stones += 10000;
      TuTien.State.save();
      this.renderAll();
      this.toast('+10,000 Linh thạch!', 'amber');
    });

    on('btn-cust-items', () => {
      const bag = TuTien.State.data.bag;
      Object.keys(TuTien.DATA.ITEMS).forEach(k => { bag[k] = (bag[k] || 0) + 10; });
      TuTien.State.save();
      this.renderAll();
      this.toast('Đã thêm +10 toàn bộ vật phẩm!', 'emerald');
    });

    on('btn-cust-save', () => {
      const s = TuTien.State.data;
      s.name = (document.getElementById('cust-name').value || '').trim() || s.name;
      s.titleId = document.getElementById('cust-title').value;
      s.appearance.hairId = document.getElementById('cust-hair').value;
      s.appearance.robeId = document.getElementById('cust-robe').value;
      s.appearance.customRobeHex = document.getElementById('cust-use-robe-hex')?.checked
        ? document.getElementById('cust-robe-hex').value
        : null;
      s.appearance.customAuraHex = document.getElementById('cust-use-aura-hex')?.checked
        ? document.getElementById('cust-aura-hex').value
        : null;
      s.appearance.scale = parseFloat(document.getElementById('cust-scale').value) || 1.0;
      s.element = document.getElementById('cust-element').value;
      s.rootIdx = parseInt(document.getElementById('cust-root').value, 10) || 0;
      s.talentId = document.getElementById('cust-talent').value;
      s.realmIdx = parseInt(document.getElementById('cust-realm').value, 10) || 0;
      s.custom.xpMult = parseFloat(document.getElementById('cust-xpmult').value) || 1;
      s.custom.godMode = document.getElementById('cust-god').checked;

      const st = TuTien.Stats.getDerived();
      s.xp = Math.min(s.xp, st.realm.reqXp);
      s.hp = st.maxHp;
      s.mp = st.maxMp;
      TuTien.Scene3D.rebuildCharacter();
      TuTien.State.save();
      this.renderAll();
      this.toast('Đã áp dụng tùy chỉnh nhân vật 3D!', 'amber');
    });

    on('btn-export-save', () => {
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(TuTien.State.data))));
      this.openModal('Xuất Mã Sao Lưu', `<textarea id="exp-txt" readonly class="w-full h-28 bg-[#070c10] border border-slate-700 rounded-lg p-2 text-[11px] text-emerald-300">${code}</textarea>`, [
        { label: 'Sao Chép', cls: 'bg-emerald-600 text-white', onClick: () => {
          const box = document.getElementById('exp-txt');
          box.select();
          try { navigator.clipboard.writeText(box.value).catch(() => document.execCommand('copy')); } catch (_) { document.execCommand('copy'); }
          this.toast('Đã sao chép!', 'emerald');
        }},
        { label: 'Đóng', cls: 'bg-slate-700 text-white', onClick: () => this.closeModal() }
      ]);
    });

    on('btn-import-save', () => {
      this.openModal('Nhập Mã Khôi Phục', `<textarea id="imp-txt" class="w-full h-28 bg-[#070c10] border border-slate-700 rounded-lg p-2 text-[11px] text-white" placeholder="Dán mã vào đây..."></textarea>`, [
        { label: 'Khôi Phục', cls: 'bg-amber-500 text-slate-950', onClick: () => {
          try {
            const raw = document.getElementById('imp-txt').value.trim();
            const parsed = JSON.parse(decodeURIComponent(escape(atob(raw))));
            if (parsed && typeof parsed.realmIdx === 'number') {
              TuTien.State.data = TuTien.State.mergeWithInitial(parsed);
              TuTien.State.save();
              this.closeModal();
              TuTien.Scene3D.rebuildCharacter();
              this.renderAll();
              this.toast('Khôi phục thành công!', 'emerald');
            } else {
              this.toast('Mã không hợp lệ!', 'rose');
            }
          } catch (e) { this.toast('Mã không hợp lệ!', 'rose'); }
        }},
        { label: 'Hủy', cls: 'bg-slate-700 text-white', onClick: () => this.closeModal() }
      ]);
    });

    on('btn-reset-save', () => {
      this.openModal('Xác Nhận Chuyển Sinh', '<p class="text-xs text-rose-300">Reset toàn bộ tiến trình để bắt đầu kiếp mới?</p><p class="text-[11px] text-slate-400 mt-2">Đạo Vận và các bonus vĩnh viễn ở Luân Hồi Các được giữ lại. Chuyển sinh thủ công không nhận thêm Đạo Vận; chỉ khi hết thọ nguyên mới được.</p>', [
        { label: 'Chuyển Sinh', cls: 'bg-rose-600 text-white', onClick: () => {
          const old = TuTien.State.data;
          TuTien.State.data = TuTien.State.createInitial(old.name);
          TuTien.State.data.custom = old.custom;
          TuTien.State.data.appearance = old.appearance;
          TuTien.State.carryLegacy(old);
          TuTien.Scene3D.rebuildCharacter();
          TuTien.State.activeBattle = null;
          TuTien.State.save();
          this.closeModal();
          TuTien.State.currentTab = 'cultivate';
          this.updateNav();
          this.renderAll();
        }},
        { label: 'Hủy', cls: 'bg-slate-700 text-white', onClick: () => this.closeModal() }
      ]);
    });
  },

  updateNav() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.tab === TuTien.State.currentTab);
    });
  }
};

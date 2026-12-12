window.TuTien = window.TuTien || {};
TuTien.UI = TuTien.UI || {};

Object.assign(TuTien.UI, {
  matSource(id) {
    const D = TuTien.DATA, out = [];
    D.DUNGEONS.forEach(d => { if ([].concat(d.enemies || [], d.boss ? [d.boss] : []).some(e => e.drop === id || e.drop2 === id)) out.push(d.name); });
    const spots = Array.isArray(D.WORLD_SPOTS) ? D.WORLD_SPOTS : [];
    if (spots.some(sp => sp.item === id || (Array.isArray(sp.bonus) ? sp.bonus : []).some(b => b.item === id))) out.push('hái/đào trong cảnh 3D');
    const it = D.ITEMS[id];
    if (it && it.price > 0) out.push(`mua ${it.price.toLocaleString('vi-VN')} đá`);
    return this.escapeHtml(out.slice(0, 3).join(', ') || 'chưa rõ nguồn');
  },

  openHelp() {
    const sec = (t, body) => `<div><div class="text-xs font-bold text-amber-400">${t}</div><div class="text-[11px] text-slate-300 leading-relaxed">${body}</div></div>`;
    this.openModal('Cẩm Nang Chơi Game', `<div class="space-y-2.5">
      ${sec('Đi lại và camera', 'Cần điều khiển ở góc dưới trái sân khấu, phím W A S D hoặc mũi tên, hoặc chạm một điểm trên nền để đi tới. Kéo để xoay, chụm hai ngón (hoặc lăn chuột) để phóng to, thu nhỏ.')}
      ${sec('Hành tinh Vạn Cổ', 'Thế giới rộng cỡ Trái Đất: bán kính 6.371 km, chu vi 40.030 km, đi hết một vòng ngang thì về chỗ cũ. Các địa điểm là những dải vĩ độ: Phàm Trần ở xích đạo, càng ra hai cực càng cao cấp, hai cực có kết giới chặn. Mỗi địa điểm có một Sân Giữa (đan lô, lò rèn, linh điền, động phủ, thương nhân, trưởng lão). Cổng tím ở Sân Giữa đưa sang Sân Giữa của địa điểm trước hoặc sau; bay ngang ranh giới vùng mà chưa đủ cảnh giới thì bị kết giới đẩy lại. Nút 歸 về Sân Giữa gần nhất.')}
      ${sec('Bản đồ', 'Bản đồ nhỏ ở góc trên phải (chạm để phóng to) tự mở rộng khi bay cao, hiện ranh giới vùng và Sân Giữa. Nút 圖 (phím M) mở Bản Đồ Tinh Cầu: cả hành tinh, vùng đã đi qua, điểm đến. Chạm bản đồ để chọn điểm đến hoặc bấm tên địa điểm.')}
      ${sec('Điểm tương tác', 'Đi tới gần bụi Linh Thảo, mỏ quặng thì hiện nút hành động ở góc dưới phải sân khấu (hoặc phím E). Đan Lô, Lò Rèn, Cổng Bí Cảnh ở sân giữa. Điểm vừa hái sẽ hồi sau một lúc, có thể xem trên bản đồ.')}
      ${sec('Quái và nguy hiểm', 'Chấm đỏ trên bản đồ là quái lang thang, chạm vào là vào trận. Vùng màu trên nền: Đầm Độc và Nham Nóng trừ sinh lực mỗi giây, Băng Trơn làm nhân vật trượt.')}
      ${sec('Ngự kiếm', 'Từ cảnh giới Trúc Cơ có nút 飛 (phím F): bay xuyên vật cản, quái không chạm được, tốn linh lực mỗi giây (đứng yên chỉ tốn một phần tư). Nút số La Mã cạnh đó (phím G) đổi 6 tầng: Ⅰ Đạp Kiếm 30 m/s, Ⅱ Ngự Phong 150 m/s (Trúc Cơ), Ⅲ Lăng Vân 1,2 km/s (Kim Đan), Ⅳ Phá Không 10 km/s (Nguyên Anh), Ⅴ Tinh Hà 80 km/s (Hóa Thần), Ⅵ Thuấn Di Vạn Lý 600 km/s (Luyện Hư). Tầng càng cao thì kiếm bay càng cao, nhìn càng xa nhưng tốn linh lực/giây càng nhiều; vòng quanh hành tinh mất khoảng 67 giây ở tầng Ⅵ. Nút 導 (phím H) tự bay tới điểm đến đã chọn trên Bản Đồ Tinh Cầu, chạm cần điều khiển để dừng.')}
      ${sec('Điểm bất ngờ', 'Chấm hồng trên bản đồ: Rương Cổ (linh thạch, nguyên liệu), Linh Tuyền (hồi đầy sinh lực và linh lực), Bia Đá (cộng tu vi bằng 3 phút tu luyện). Dùng xong hồi sau 20 phút.')}
      ${sec('Thủ lĩnh và Thú Triều', 'Hạ 10 quái lang thang trong một khu thì thủ lĩnh xuất hiện (chấm vàng lớn trên bản đồ, rơi nhiều nguyên liệu hơn). Mỗi 6–8 phút có Thú Triều 90 giây: 12 quái ập tới từ bốn phía khi bạn đang đứng trên mặt đất, thắng thì linh thạch gấp đôi.')}
      ${sec('Tu luyện', 'Thanh Pháp Quyết dưới khung nhân vật: Bế Quan, Vận Công, Ngộ Đạo, Đột Phá, Trấn Ma, Hồi Huyết, Hồi Linh. Chấm đỏ trên thanh tab nghĩa là có việc cần làm.')}
      ${sec('Chiến đấu', 'Tự Động Chiến ưu tiên chiêu khắc hệ Ngũ Hành và giữ nhịp hồi chiêu. Thanh Tốc Độ (ATB) càng vượt trội đối thủ càng đánh được nhiều lượt hơn.')}
      ${sec('Luân Hồi', 'Hết thọ nguyên (hoặc chủ động Tọa Hóa từ Kim Đan) sẽ về Luyện Khí Tầng 1, nhận Đạo Vận và giữ lại công pháp đã chọn. Mua bonus vĩnh viễn ở Luân Hồi Các (tab Tông & Thú).')}
    </div>`, [{ label: 'Đã Hiểu', cls: 'bg-amber-500 text-slate-950', onClick: () => this.closeModal() }]);
  },

  dropNames(d) {
    const D = TuTien.DATA, seen = [];
    [].concat(d.enemies || [], d.boss ? [d.boss] : []).forEach(e => {
      [e.drop, e.drop2].forEach(id => {
        if (id && id !== 'yeu_dan_co' && !seen.includes(id)) seen.push(id);
      });
    });
    return seen.map(id => this.escapeHtml((D.ITEMS[id] || {}).name || id)).join(', ') || 'Yêu Đan Thượng Cổ';
  },

  dvText(b, n) {
    const v = (Number(b.per) || 0) * n;
    if (b.fmt === 'pct') return `+${Math.round(v * 100)}%`;
    if (b.fmt === 'pt') return `+${Math.round(v)}%`;
    if (b.fmt === 'yr') return `+${Math.round(v)} năm`;
    return `+${Math.round(v)}`;
  },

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
        <p class="text-[11px] text-slate-400">Khi thọ nguyên cạn, đạo hữu về Luyện Khí Tầng 1, nhận Đạo Vận theo cảnh giới đạt được và chỉ giữ lại <b class="text-amber-300">${keepN}</b> công pháp. Nếu hết thọ lúc này: <b class="text-amber-300">+${TuTien.Stats.daoVanGain(s.realmIdx)} Đạo Vận</b>. Bonus mua ở đây giữ vĩnh viễn qua mọi kiếp.</p>
        ${s.realmIdx >= 12 ? `<button id="btn-early-rebirth" class="w-full py-2 rounded-lg bg-rose-900 text-rose-200 text-[11px] font-semibold">Tọa Hóa Chuyển Thế (+${Math.max(1, Math.floor(TuTien.Stats.daoVanGain(s.realmIdx) * 0.75))} Đạo Vận)</button>` : `<div class="text-[10px] text-slate-500">Tọa Hóa Chuyển Thế (Luân Hồi sớm, nhận 75% Đạo Vận) mở từ Kim Đan Sơ Kỳ.</div>`}
        <div class="space-y-1.5">
          ${(D.REBIRTH_BONUSES || []).map(b => {
            const lv = Math.min(b.maxLv, lvMap[b.id] || 0);
            const isMax = lv >= b.maxLv;
            const cost = TuTien.Systems.daoVanCost(b, lv);
            const can = s.custom.godMode || (s.daoVan || 0) >= cost;
            return `
              <div class="bg-[#070a1f] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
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

  renderCultivateTab() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const stats = TuTien.Stats.getDerived();
    const xpPct = Math.min(100, Math.floor((s.xp / stats.realm.reqXp) * 100));

    const cg = TuTien.Time ? TuTien.Time.getCanhGio() : { name: 'Giờ Tý', range: '', desc: '' };
    const mp = TuTien.Time ? TuTien.Time.getMoonPhase() : { label: '' };
    const today = TuTien.Time ? TuTien.Time.todayKey() : '';
    const ci = s.checkin || { lastDate: null, streak: 0 };
    const ciDone = ci.lastDate === today;

    return `
      <section class="jade-card p-2.5 flex items-center justify-between gap-2 text-[11px]">
        <div class="min-w-0">
          <div class="font-bold text-amber-300">${this.escapeHtml(cg.name)} <span class="text-slate-400 font-normal">(${this.escapeHtml(cg.range)})</span> · <span class="text-emerald-300">${this.escapeHtml(cg.desc)}</span></div>
          <div class="text-[10px] text-sky-300">${this.escapeHtml(mp.label)}${stats.veinMult > 1 ? ` · <b class="text-amber-300">Linh Huyệt ×${stats.veinMult}</b>` : ''}</div>
        </div>
        <button id="btn-checkin" class="shrink-0 px-2.5 py-1.5 rounded-lg text-[10px] font-bold ${ciDone ? 'bg-slate-800 text-slate-400' : 'bg-amber-500 text-slate-950 pulse-aura'}">
          ${ciDone ? `Đã điểm danh (${ci.streak}/7)` : `Điểm Danh (${(ci.streak % 7) + 1}/7)`}
        </button>
      </section>

      <section class="jade-card gold-border p-3.5 space-y-2.5">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-[11px] text-slate-400">Động phủ: <b class="text-emerald-300">${this.escapeHtml(stats.place.name)} (x${stats.place.mult})</b></div>
            <div class="text-[11px] text-slate-400">Treo máy: <b class="text-emerald-300">+${stats.xpPerSec.toFixed(2)} Tu vi/s</b> · Tâm ma: <b class="${s.karma > 0 ? 'text-rose-400' : 'text-slate-300'}">${s.karma}%</b></div>
          </div>
          <button id="btn-toggle-med" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border ${s.isMeditating ? 'bg-emerald-950 text-emerald-300 border-emerald-500/60' : 'bg-slate-800 text-slate-300 border-slate-600'}">
            ${s.isMeditating ? 'Đang Bế Quan' : 'Tản Tu'}
          </button>
        </div>

        <div class="bg-[#070a1f] rounded-xl p-2.5 border border-[#262f66]">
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
          <div class="bg-[#070a1f] p-2 rounded-lg border border-slate-800"><div class="text-[10px] text-slate-400">Công Kích</div><div class="text-xs font-bold text-amber-300">${stats.atk.toLocaleString('vi-VN')}</div></div>
          <div class="bg-[#070a1f] p-2 rounded-lg border border-slate-800"><div class="text-[10px] text-slate-400">Phòng Ngự</div><div class="text-xs font-bold text-sky-300">${stats.def.toLocaleString('vi-VN')}</div></div>
          <div class="bg-[#070a1f] p-2 rounded-lg border border-slate-800"><div class="text-[10px] text-slate-400">Tốc Độ</div><div class="text-xs font-bold text-emerald-300">${stats.spd}</div></div>
          <div class="bg-[#070a1f] p-2 rounded-lg border border-slate-800"><div class="text-[10px] text-slate-400">Ngộ/Cơ</div><div class="text-xs font-bold text-purple-300">${s.comprehension}/${s.luck}</div></div>
        </div>
      </section>

      <section class="jade-card p-3.5 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <div class="min-w-0">
            <h3 class="text-xs font-bold text-amber-400 uppercase">Luân Hồi · Kiếp ${((s.stats && s.stats.rebirths) || 0) + 1}</h3>
            <div class="text-[11px] text-slate-400">Đạo Vận: <b class="text-amber-300">${(s.daoVan || 0).toLocaleString('vi-VN')}</b> · Hết thọ nhận <b class="text-amber-300">+${TuTien.Stats.daoVanGain(s.realmIdx)}</b></div>
          </div>
          <button id="btn-open-luanhoi" class="shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-500 text-slate-950">Luân Hồi Các</button>
        </div>
        ${s.realmIdx >= 12 ? `<button id="btn-early-rebirth" class="w-full py-1.5 rounded-lg bg-rose-950/80 border border-rose-700/50 text-rose-200 text-[11px] font-semibold">Chủ Động Tọa Hóa / Luân Hồi Sớm (+${Math.max(1, Math.floor(TuTien.Stats.daoVanGain(s.realmIdx) * 0.75))} Đạo Vận)</button>` : ''}
      </section>

      <section class="jade-card p-3.5">
        <h3 class="text-xs font-bold text-slate-300 uppercase mb-2">Động Phủ Linh Mạch</h3>
        <div class="space-y-1.5">
          ${D.PLACES.map(p => {
            const active = s.placeId === p.id;
            const unlocked = s.realmIdx >= p.minRealm || s.custom.godMode;
            return `
              <button data-place="${p.id}" class="place-btn w-full text-left p-2.5 rounded-xl border flex justify-between items-center ${active ? 'bg-emerald-950/50 border-emerald-500/70' : unlocked ? 'bg-[#070a1f] border-slate-800' : 'bg-slate-900/40 border-slate-800 opacity-50'}">
                <div>
                  <div class="text-xs font-bold text-slate-100">${this.escapeHtml(p.name)} <span class="text-amber-400">(x${p.mult})</span></div>
                  <div class="text-[10px] text-slate-400">${unlocked ? this.escapeHtml(p.desc) : `Yêu cầu: ${this.escapeHtml(D.REALMS[p.minRealm].name)}`}</div>
                </div>
                <span class="text-[10px] font-semibold px-2 py-1 rounded ${active ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}">${active ? 'Đang ở' : unlocked ? 'Đến' : 'Khóa'}</span>
              </button>
            `;
          }).join('')}
        </div>
      </section>

      <section class="jade-card p-3.5">
        <div class="flex items-center justify-between mb-1.5">
          <h3 class="text-xs font-bold text-slate-400 uppercase">Nhật Ký Tu Hành (${s.logs.length}/200)</h3>
          <div class="flex gap-1.5">
            <button id="btn-log-full" class="px-2 py-0.5 rounded bg-slate-800 text-amber-300 text-[10px]">Xem tất cả</button>
            <button id="btn-log-export" class="px-2 py-0.5 rounded bg-sky-700 text-white text-[10px]">Xuất TXT</button>
          </div>
        </div>
        <div class="space-y-1 max-h-32 overflow-y-auto text-[11px]">
          ${s.logs.slice(0, 10).map(l => `<div><span class="text-slate-500">[${this.escapeHtml(l.t)}]</span> <span class="${l.type === 'good' ? 'text-emerald-300' : l.type === 'bad' ? 'text-rose-400' : 'text-slate-300'}">${this.escapeHtml(l.msg)}</span></div>`).join('')}
        </div>
      </section>
    `;
  },

  renderArtsTab() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const curCat = this.subFilters.arts;
    const curEl = this.subFilters.artsEl || 'all';
    const filtered = D.ARTS.filter(a => (curCat === 'all' || a.cat === curCat) && (curEl === 'all' || a.el === curEl));

    return `
      <section class="jade-card p-3.5 space-y-2.5">
        <h2 class="han text-sm font-bold text-amber-400">Công Pháp Các (7 Hệ Phái)</h2>
        <div class="nav-scroll pb-1">
          <button data-art-filter="all" class="art-filter shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${curCat === 'all' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'}">Tất Cả</button>
          ${Object.entries(D.ART_CATEGORIES).map(([k, lbl]) => `
            <button data-art-filter="${k}" class="art-filter shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${curCat === k ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'}">${this.escapeHtml(lbl)}</button>
          `).join('')}
        </div>
        <div class="nav-scroll pb-1">
          <button data-art-el="all" class="shrink-0 px-2 py-0.5 rounded text-[10px] font-semibold ${curEl === 'all' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}">Mọi Hệ</button>
          ${Object.entries(D.ELEMENTS).map(([k, el]) => `
            <button data-art-el="${k}" class="shrink-0 px-2 py-0.5 rounded text-[10px] font-semibold ${curEl === k ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}">${this.escapeHtml(el.name)}</button>
          `).join('')}
        </div>

        <div class="space-y-2">
          ${filtered.map(a => {
            const lv = s.arts[a.id] || 0;
            const cost = Math.round(a.baseCost * Math.pow(1.45, lv));
            const el = D.ELEMENTS[a.el] || { name: a.el, color: 'text-slate-300' };
            const isMax = lv >= a.maxLv;
            const preArt = a.pre ? D.ARTS.find(x => x.id === a.pre.id) : null;
            return `
              <div class="bg-[#070a1f] p-3 rounded-xl border border-slate-800 space-y-1.5">
                <div class="flex justify-between items-start gap-2">
                  <div>
                    <div class="text-xs font-bold text-slate-100">${this.escapeHtml(a.name)} <span class="text-emerald-400">(${lv}/${a.maxLv})</span></div>
                    <div class="text-[10px] text-amber-300">${this.escapeHtml(D.ART_CATEGORIES[a.cat] || a.cat)} · ${this.escapeHtml(a.grade)} · <span class="${el.color}">Hệ ${this.escapeHtml(el.name)}</span></div>
                  </div>
                  <button data-art="${a.id}" ${isMax ? 'disabled' : ''} class="art-btn shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold ${isMax ? 'bg-slate-800 text-emerald-400 cursor-not-allowed' : 'bg-amber-500 hover:bg-amber-400 text-slate-950'}">
                    ${isMax ? 'Viên Mãn' : `Tu (${cost} Đá)`}
                  </button>
                </div>
                <p class="text-[11px] text-slate-400">${this.escapeHtml(a.desc)}</p>
                <div class="text-[10px] text-slate-300">
                  Mỗi tầng: +${Math.round(a.xpMult * 100)}% Tu vi · +${a.hp} HP · +${a.mp} MP · +${a.atk} Công · +${a.def} Thủ · +${a.spd} Tốc
                </div>
                <div class="text-[10px] text-slate-500">Điều kiện: ${this.escapeHtml((D.REALMS[a.minRealm] || {}).name || '')} · Ngộ tính ${a.minComp}${preArt ? ` · ${this.escapeHtml(preArt.name)} Tầng ${a.pre.lv}` : ''}</div>
              </div>
            `;
          }).join('') || '<div class="text-xs text-slate-400 text-center py-2">Không có công pháp phù hợp bộ lọc.</div>'}
        </div>
      </section>

      <section class="jade-card p-3.5 space-y-2">
        <h2 class="han text-sm font-bold text-sky-400">Hệ Thống Kỹ Năng</h2>
        ${D.SKILLS.map(sk => {
          const unlocked = !sk.reqArt || (s.arts[sk.reqArt] || 0) > 0 || s.custom.godMode;
          const catMap = { chu_dong: 'Chủ Động', bi_dong: 'Bị Động', tuyet_ky: 'Tuyệt Kỹ', than_thong: 'Thần Thông' };
          const cdT = TuTien.Combat && TuTien.Combat.skillCd ? TuTien.Combat.skillCd(sk) : 0;
          return `
            <div class="bg-[#070a1f] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
              <div>
                <div class="text-xs font-bold text-slate-100">${this.escapeHtml(sk.name)} <span class="text-[10px] text-amber-300">[${catMap[sk.cat] || sk.cat}]</span></div>
                <div class="text-[11px] text-slate-400">${this.escapeHtml(sk.desc)}</div>
              </div>
              <span class="shrink-0 text-[10px] px-2 py-1 rounded ${unlocked ? 'bg-emerald-950 text-emerald-300 border border-emerald-600/50' : 'bg-slate-800 text-slate-500'}">
                ${unlocked ? (sk.mpCost > 0 ? `${sk.mpCost} MP${cdT ? ` · CD ${cdT}` : ''}` : 'Kích hoạt') : 'Chưa mở'}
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
    const gems = Object.values(D.ITEMS).filter(i => i.cat === 'gem' && (s.bag[i.id] || 0) > 0);
    const nat = s.natalTreasure || { id: 'hon_don_chung', lv: 1, xp: 0 };
    const natTpl = (D.NATAL_TREASURES || []).find(x => x.id === nat.id) || (D.NATAL_TREASURES || [])[0];
    const natReq = nat.lv * 100;

    const setCnt = {};
    Object.values(s.equipped).forEach(eqId => {
      if (!eqId) return;
      const t = D.EQUIP_TEMPLATES.find(x => x.id === eqId);
      if (t && t.setId) setCnt[t.setId] = (setCnt[t.setId] || 0) + 1;
    });

    return `
      ${natTpl ? `
        <section class="jade-card gold-border p-3.5 space-y-2">
          <div class="flex justify-between items-center">
            <h2 class="han text-sm font-bold text-amber-400">Bản Mệnh Pháp Bảo · Cấp ${nat.lv}/10</h2>
            <span class="text-[10px] text-emerald-300">Ôn dưỡng: ${nat.lv >= 10 ? 'Tối đa' : `${nat.xp}/${natReq}`}</span>
          </div>
          <div class="text-xs font-bold text-slate-100">${this.escapeHtml(natTpl.name)} <span class="text-[10px] text-amber-300 font-normal">(${this.escapeHtml(natTpl.skill)})</span></div>
          <div class="flex gap-1.5 flex-wrap">
            ${(D.NATAL_TREASURES || []).map(nt => `<button data-natal="${nt.id}" class="natal-btn px-2 py-1 rounded-lg text-[10px] font-semibold ${nt.id === nat.id ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'}">${this.escapeHtml(nt.name)}</button>`).join('')}
          </div>
        </section>
      ` : ''}

      <section class="jade-card p-3.5 space-y-2">
        <h2 class="han text-sm font-bold text-amber-400">Trang Bị Đang Mặc & Bộ Trang Bị</h2>
        <div class="grid grid-cols-2 gap-2">
          ${Object.entries(D.EQUIP_SLOTS).map(([slot, label]) => {
            const eqId = s.equipped[slot];
            const tpl = eqId ? D.EQUIP_TEMPLATES.find(e => e.id === eqId) : null;
            const owned = eqId ? s.ownedEquip[eqId] : null;
            const sockets = (owned && Array.isArray(owned.sockets)) ? owned.sockets : [];
            const maxS = tpl ? (tpl.sockets || 0) : 0;
            return `
              <div class="bg-[#070a1f] p-2.5 rounded-xl border border-slate-800 space-y-1">
                <div class="text-[10px] text-slate-400">${this.escapeHtml(label)}</div>
                <div class="text-xs font-bold ${tpl ? 'text-amber-300' : 'text-slate-500'}">${tpl ? `${this.escapeHtml(tpl.name)} +${owned.lv}` : 'Chưa trang bị'}</div>
                ${tpl && maxS > 0 ? `
                  <div class="text-[10px] text-sky-300">Ngọc (${sockets.length}/${maxS}): ${sockets.map((gid, i) => `<button data-unsock="${eqId}:${i}" class="px-1 bg-slate-800 rounded text-emerald-300 ml-0.5" title="Tháo">${this.escapeHtml((D.ITEMS[gid]||{}).name||gid)} ✕</button>`).join('') || 'Trống'}</div>
                  ${sockets.length < maxS && gems.length ? `<div class="flex flex-wrap gap-1 mt-1">${gems.map(g => `<button data-sock="${eqId}:${g.id}" class="px-1.5 py-0.5 rounded bg-emerald-700 text-white text-[9px]">+${this.escapeHtml(g.name)}</button>`).join('')}</div>` : ''}
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
        <div class="text-[10px] text-slate-300 space-y-0.5 pt-1">
          ${Object.entries(D.EQUIP_SETS || {}).map(([sid, st]) => {
            const c = setCnt[sid] || 0;
            if (!c) return '';
            return `<div><b class="text-amber-300">${this.escapeHtml(st.name)} (${c}/4):</b> <span class="${c >= 2 ? 'text-emerald-300' : 'text-slate-500'}">[2] ${this.escapeHtml(st.desc2)}</span> · <span class="${c >= 4 ? 'text-emerald-300' : 'text-slate-500'}">[4] ${this.escapeHtml(st.desc4)}</span></div>`;
          }).join('')}
        </div>
      </section>

      <section class="jade-card p-3.5 space-y-2">
        <h2 class="han text-sm font-bold text-emerald-400">Lò Rèn Pháp Khí</h2>
        <div class="space-y-2">
          ${D.EQUIP_TEMPLATES.map(eq => {
            const owned = s.ownedEquip[eq.id];
            const isEq = s.equipped[eq.slot] === eq.id;
            const upCost = owned ? Math.round(eq.price * 0.45 * (owned.lv + 1)) : 0;
            return `
              <div class="bg-[#070a1f] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
                <div class="min-w-0">
                  <div class="text-xs font-bold text-slate-100">${this.escapeHtml(eq.name)} ${owned ? `<span class="text-amber-400">+${owned.lv}</span>` : ''} <span class="text-[10px] text-slate-400">(${eq.sockets || 0} ô ngọc)</span></div>
                  <div class="text-[10px] text-slate-400">Công +${eq.atk} · Thủ +${eq.def} · HP +${eq.hp} · Tốc +${eq.spd}</div>
                </div>
                <div class="flex gap-1 shrink-0">
                  ${owned ? `
                    <button data-eq="${eq.id}" class="eq-btn px-2.5 py-1.5 rounded-lg text-[10px] font-semibold ${isEq ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-200'}">${isEq ? 'Đang mặc' : 'Mặc'}</button>
                    <button data-enh="${eq.id}" class="enh-btn px-2.5 py-1.5 rounded-lg text-[10px] font-semibold bg-amber-500 text-slate-950">Cường (${upCost})</button>
                  ` : `
                    <button data-buy-eq="${eq.id}" class="buy-eq-btn px-2.5 py-1.5 rounded-lg text-[10px] font-semibold bg-cyan-700 text-white">Mua (${eq.price})</button>
                  `}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;
  },

  renderBagTab() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const stats = TuTien.Stats.getDerived();
    const cat = this.subFilters.bag;
    const tier = this.subFilters.bagTier || 'all';
    const items = Object.values(D.ITEMS).filter(i => {
      if (i.cat !== cat) return false;
      if (tier === 'high') return (i.price || 0) >= 80 || (i.val || 0) >= 0.45 || /ngoc_tuy|linh_tinh|thien_loi|truc_co|tay_tuy|dien_tho/i.test(i.id);
      if (tier === 'low') return (i.price || 0) < 80 && !/ngoc_tuy|linh_tinh|thien_loi|truc_co|tay_tuy|dien_tho/i.test(i.id);
      return true;
    });
    const recipes = D.ALCHEMY_RECIPES.slice().sort((a, b) => a.minRealm - b.minRealm).filter(r => {
      if (tier === 'high') return r.minRealm >= 6;
      if (tier === 'low') return r.minRealm < 6;
      return true;
    });
    const abodeAlch = ((s.caveAbode && s.caveAbode.alchemy) || 0) * 3;

    return `
      <section class="jade-card p-3.5 space-y-2.5">
        <div class="flex flex-wrap justify-between items-center gap-1.5">
          <h2 class="han text-sm font-bold text-emerald-400">Túi Trữ Vật</h2>
          <div class="flex gap-1">
            ${[['pill', 'Đan Dược'], ['material', 'Nguyên Liệu'], ['gem', 'Ngọc Khảm'], ['quest', 'Nhiệm Vụ']].map(([k, lbl]) => `
              <button data-bag-filter="${k}" class="bag-filter px-2 py-1 rounded-lg text-[10px] font-semibold ${cat === k ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}">${lbl}</button>
            `).join('')}
          </div>
        </div>
        <div class="flex gap-1">
          ${[['all', 'Tất cả bậc'], ['low', 'Cơ bản'], ['high', 'Bậc cao']].map(([k, lbl]) => `
            <button data-bag-tier="${k}" class="px-2 py-0.5 rounded text-[10px] font-semibold ${tier === k ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'}">${lbl}</button>
          `).join('')}
        </div>
        <div class="space-y-2">
          ${items.map(it => {
            const qty = s.bag[it.id] || 0;
            return `
              <div class="bg-[#070a1f] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
                <div class="min-w-0">
                  <div class="text-xs font-bold text-slate-100">${this.escapeHtml(it.name)} <span class="text-cyan-300">x${qty}</span></div>
                  <div class="text-[10px] text-slate-400">${this.escapeHtml(it.desc)}</div>
                </div>
                <div class="flex flex-wrap gap-1 shrink-0 justify-end">
                  ${it.effect ? `<button data-use="${it.id}" ${qty > 0 ? '' : 'disabled'} class="use-btn px-2 py-1 rounded-lg text-[10px] font-semibold ${qty > 0 ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-500'}">Dùng</button>` : ''}
                  ${it.price > 0 ? `<button data-buy-item="${it.id}" class="buy-item-btn px-2 py-1 rounded-lg text-[10px] font-semibold bg-cyan-700 text-white">Mua (${TuTien.Systems.getMarketPrice ? TuTien.Systems.getMarketPrice(it.id) : it.price})${TuTien.Systems.priceTrend(it.id)}</button>` : ''}
                  ${it.price > 0 && qty > 0 ? `<button data-sell-item="${it.id}" data-n="1" class="sell-item-btn px-2 py-1 rounded-lg text-[10px] font-semibold bg-amber-600 text-white">Bán (${Math.max(1, Math.floor(it.price * 0.4))})</button>${qty >= 10 ? `<button data-sell-item="${it.id}" data-n="10" class="sell-item-btn px-2 py-1 rounded-lg text-[10px] font-semibold bg-amber-700 text-white">×10</button>` : ''}${qty > 1 ? `<button data-sell-item="${it.id}" data-n="all" class="sell-item-btn px-2 py-1 rounded-lg text-[10px] font-semibold bg-orange-700 text-white">Hết</button>` : ''}` : ''}
                </div>
              </div>
            `;
          }).join('') || '<div class="text-xs text-slate-400 text-center py-2">Không có vật phẩm phù hợp bộ lọc.</div>'}
        </div>
      </section>

      <section id="sec-alchemy" class="jade-card p-3.5 space-y-2">
        <h2 class="han text-sm font-bold text-amber-400">Luyện Đan Sư</h2>
        ${recipes.map(r => {
          const reqStr = Object.entries(r.req).map(([k, v]) => {
            const have = s.bag[k] || 0;
            return `<span class="${have >= v ? 'text-emerald-300' : 'text-rose-300'}">${this.escapeHtml((D.ITEMS[k] || {}).name || k)} ${have}/${v}</span>`;
          }).join(' + ');
          const rate = s.custom.godMode ? 100 : Math.min(99, r.baseSuccess + Math.floor(s.comprehension * 0.4) + (stats.talent.craftBonus || 0) + abodeAlch);
          const realmOk = s.realmIdx >= r.minRealm || s.custom.godMode;
          const lack = Object.entries(r.req).filter(([k, v]) => (s.bag[k] || 0) < v).slice(0, 2)
            .map(([k]) => `${this.escapeHtml((D.ITEMS[k] || {}).name || k)}: ${this.matSource(k)}`).join(' · ');
          return `
            <div class="bg-[#070a1f] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
              <div class="min-w-0">
                <div class="text-xs font-bold text-slate-100">${this.escapeHtml(r.name)} <span class="text-emerald-400 text-[10px]">(${rate}%)</span></div>
                <div class="text-[10px] text-slate-400">${reqStr} + ${r.stoneCost} Đá</div>
                ${lack ? `<div class="text-[10px] text-sky-300">Còn thiếu → ${lack}</div>` : ''}
                <div class="text-[10px] ${realmOk ? 'text-slate-500' : 'text-rose-400'}">Yêu cầu: ${this.escapeHtml((D.REALMS[r.minRealm] || {}).name || '')}</div>
              </div>
              <div class="shrink-0 flex flex-col gap-1 items-stretch">
                <button data-craft="${r.id}" data-n="1" class="craft-btn px-3 py-1.5 rounded-lg text-[11px] font-semibold ${realmOk ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}">Luyện</button>
                ${realmOk ? `<div class="flex gap-1">${['5', '10', 'all'].map(n => `<button data-craft="${r.id}" data-n="${n}" class="craft-btn flex-1 px-1.5 py-1 rounded-lg text-[10px] font-semibold bg-amber-700 text-white">${n === 'all' ? 'Hết' : '×' + n}</button>`).join('')}</div>` : ''}
              </div>
            </div>
          `;
        }).join('') || '<div class="text-xs text-slate-400 text-center py-2">Không có đan phương phù hợp bộ lọc.</div>'}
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
      const eSpd = Math.round(TuTien.Combat.enemySpd(enemy, b, stats));
      const eAtbPct = Math.min(100, Math.round(((b.eAtb || 0) % 1) * 100));

      return `
        <section class="jade-card p-3.5 space-y-3 border-rose-500/40">
          <div class="flex justify-between items-center">
            <span class="text-xs font-bold text-amber-400">${this.escapeHtml(b.dungeonName)}</span>
            <span class="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">${this.escapeHtml(adv.label)}</span>
          </div>
          <div class="bg-[#070a1f] p-2.5 rounded-xl border border-rose-900/50">
            <div class="flex justify-between text-xs font-bold text-rose-300 mb-1">
              <span>${this.escapeHtml(enemy.name)} (${this.escapeHtml((D.ELEMENTS[enemy.element] || {}).name || enemy.element)}) ${(b.enemyStatus && b.enemyStatus.poison) ? '<span class="px-1 bg-emerald-700 text-white rounded text-[9px]">Độc</span>' : ''} ${(b.enemyStatus && b.enemyStatus.burn) ? '<span class="px-1 bg-rose-700 text-white rounded text-[9px]">Bỏng</span>' : ''} ${(b.enemyStatus && b.enemyStatus.freeze) ? '<span class="px-1 bg-sky-700 text-white rounded text-[9px]">Băng</span>' : ''} ${(b.enemyStatus && b.enemyStatus.stun) ? '<span class="px-1 bg-amber-700 text-white rounded text-[9px]">Choáng</span>' : ''}</span>
              <span>${enemy.hp.toLocaleString('vi-VN')}/${enemy.maxHp.toLocaleString('vi-VN')}</span>
            </div>
            <div class="h-2 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-rose-500" style="width:${ePct}%"></div></div>
          </div>
          <div class="bg-[#070a1f] p-2.5 rounded-xl border border-emerald-900/50">
            <div class="flex justify-between text-xs font-bold text-emerald-300 mb-1">
              <span>${this.escapeHtml(s.name)} ${(b.playerStatus && b.playerStatus.poison) ? '<span class="px-1 bg-emerald-700 text-white rounded text-[9px]">Độc</span>' : ''} ${(b.playerStatus && b.playerStatus.burn) ? '<span class="px-1 bg-rose-700 text-white rounded text-[9px]">Bỏng</span>' : ''} ${(b.playerStatus && b.playerStatus.freeze) ? '<span class="px-1 bg-sky-700 text-white rounded text-[9px]">Băng</span>' : ''} ${(b.playerStatus && b.playerStatus.stun) ? '<span class="px-1 bg-amber-700 text-white rounded text-[9px]">Choáng</span>' : ''}</span>
              <span>HP ${Math.floor(s.hp).toLocaleString('vi-VN')}/${stats.maxHp.toLocaleString('vi-VN')} · MP ${Math.floor(s.mp).toLocaleString('vi-VN')}/${stats.maxMp.toLocaleString('vi-VN')}</span>
            </div>
            <div class="h-2 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-emerald-500" style="width:${pPct}%"></div></div>
          </div>
          <div class="bg-[#070a1f] px-2.5 py-1.5 rounded-xl border border-slate-800 space-y-1">
            <div class="flex justify-between text-[10px] text-slate-400">
              <span>Thanh Tốc Độ (ATB) · Bạn <b class="text-sky-300">${stats.spd}</b> vs Địch <b class="text-rose-300">${eSpd}</b></span>
              <span class="text-amber-300">${stats.spd >= eSpd ? `Nhanh hơn (${(stats.spd / Math.max(1, eSpd)).toFixed(1)}×)` : 'Địch nhanh hơn'}</span>
            </div>
            <div class="h-1.5 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-amber-400" style="width:${eAtbPct}%"></div></div>
          </div>
          ${!b.finished ? `
            <div class="grid grid-cols-2 gap-1.5">
              <button data-skill="normal" class="skill-atk-btn py-2 rounded-xl bg-rose-600 text-white text-xs font-bold">Đánh Thường (+MP)</button>
              ${D.SKILLS.filter(sk => sk.cat !== 'bi_dong' && (!sk.reqArt || (s.arts[sk.reqArt] || 0) > 0 || s.custom.godMode)).map(sk => {
                const cd = (b.cd && b.cd[sk.id]) || 0, canCast = (s.mp >= sk.mpCost && !cd) || s.custom.godMode;
                return `<button data-skill="${sk.id}" class="skill-atk-btn py-2 rounded-xl text-xs font-bold ${canCast ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400 border border-slate-700'}">${this.escapeHtml(sk.name)} (${cd ? 'hồi ' + cd + ' lượt' : sk.mpCost + ' MP'})</button>`;
              }).join('')}
              <button id="btn-cure-status" class="py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold">Giải Độc Đan (${s.bag.giai_doc_dan || 0})</button>
              <button id="btn-battle-exit" class="py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold">Rút Lui</button>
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
          <div class="bg-[#070a1f] p-2 rounded-xl border border-slate-800 max-h-32 overflow-y-auto text-[11px] space-y-1">
            ${b.logs.map(l => `<div>${l}</div>`).join('')}
          </div>
        </section>
      `;
    }

    return `
      <section class="jade-card p-3.5 space-y-2.5">
        <h2 class="han text-sm font-bold text-rose-400">Bí Cảnh Thí Luyện</h2>
        ${D.DUNGEONS.map(d => `
          <div class="bg-[#070a1f] p-3 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
            <div class="min-w-0">
              <div class="text-xs font-bold text-slate-100">${this.escapeHtml(d.name)}</div>
              <div class="text-[10px] text-slate-400">${this.escapeHtml(d.desc)}</div>
              <div class="text-[10px] mt-0.5 ${s.realmIdx < d.recRealm ? 'text-rose-400' : 'text-amber-400'}">Khuyến nghị: ${this.escapeHtml((D.REALMS[d.recRealm] || {}).name || '')}</div>
              <div class="text-[10px] text-slate-500">Rơi: ${this.dropNames(d)}</div>
            </div>
            <div class="flex flex-col gap-1 shrink-0">
              <button data-dg-zone="${d.id}" class="dg-zone-btn px-2.5 py-1 rounded-lg text-[10px] font-bold bg-purple-600 text-white">Khu 3D (${((s.dungeonDaily && s.dungeonDaily.date === (TuTien.Time ? TuTien.Time.todayKey() : '') && s.dungeonDaily.counts && s.dungeonDaily.counts[d.id]) || 0)}/3)</button>
              <button data-dungeon="${d.id}" class="dg-btn px-2.5 py-1 rounded-lg text-[10px] font-bold bg-rose-600 text-white">Đánh Nhanh</button>
              <button data-boss="${d.id}" class="boss-btn px-2.5 py-1 rounded-lg text-[10px] font-bold bg-amber-500 text-slate-950">Boss</button>
            </div>
          </div>
        `).join('')}
      </section>

      <section class="jade-card gold-border p-3.5 space-y-2">
        <div class="flex justify-between items-center">
          <div>
            <h2 class="han text-sm font-bold text-amber-400">Thí Luyện Tháp (50 Tầng)</h2>
            <div class="text-[10px] text-slate-400">Tầng hiện tại: <b class="text-amber-300">${s.towerFloor || 1}/50</b> · Cao nhất: <b class="text-emerald-300">${(s.stats && s.stats.towerBest) || 0}</b> · Hôm nay: <b>${(s.towerDaily && s.towerDaily.date === (TuTien.Time ? TuTien.Time.todayKey() : '') ? s.towerDaily.count : 0)}/10</b></div>
          </div>
          <button id="btn-tower-start" class="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold">Khiêu Chiến</button>
        </div>
      </section>

      ${(() => {
        TuTien.Systems.ensureDailyWeekly();
        const dq = s.dailyQuests || { list: [], chestClaimed: false };
        const wq = s.weeklyQuest || {};
        const allDone = (dq.list || []).length === 3 && dq.list.every(x => x.claimed);
        return `
          <section class="jade-card p-3.5 space-y-2">
            <div class="flex justify-between items-center">
              <h2 class="han text-sm font-bold text-sky-400">Nhiệm Vụ Hằng Ngày & Tuần</h2>
              ${allDone && !dq.chestClaimed ? '<button id="btn-daily-chest" class="px-2.5 py-1 rounded bg-amber-500 text-slate-950 text-[10px] font-bold">Mở Rương Ngày</button>' : ''}
            </div>
            ${(dq.list || []).map(q => {
              const cur = Math.min(q.goal, Math.max(0, (s.stats[q.stat] || 0) - (q.startVal || 0)));
              return `<div class="bg-[#070a1f] p-2 rounded-lg border border-slate-800 flex justify-between items-center text-xs">
                <div><b>${this.escapeHtml(q.name)}</b> (${cur}/${q.goal}) <span class="text-amber-300">+${q.stone} Đá</span></div>
                <button data-dq="${q.id}" ${!q.claimed && cur >= q.goal ? '' : 'disabled'} class="px-2.5 py-1 rounded text-[10px] font-bold ${q.claimed ? 'bg-slate-800 text-emerald-400' : cur >= q.goal ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-500'}">${q.claimed ? 'Đã nhận' : 'Nhận'}</button>
              </div>`;
            }).join('')}
            ${wq.quest ? (() => {
              const cur = Math.min(wq.quest.goal, Math.max(0, (s.stats[wq.quest.stat] || 0) - (wq.quest.startVal || 0)));
              return `<div class="bg-[#070a1f] p-2 rounded-lg border border-purple-500/40 flex justify-between items-center text-xs">
                <div><b class="text-purple-300">[Tuần] ${this.escapeHtml(wq.quest.name)}</b> (${cur}/${wq.quest.goal}) <span class="text-amber-300">+${wq.quest.stone} Đá</span></div>
                <button id="btn-wq-claim" ${!wq.claimed && cur >= wq.quest.goal ? '' : 'disabled'} class="px-2.5 py-1 rounded text-[10px] font-bold ${wq.claimed ? 'bg-slate-800 text-emerald-400' : cur >= wq.quest.goal ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-500'}">${wq.claimed ? 'Đã nhận' : 'Nhận'}</button>
              </div>`;
            })() : ''}
          </section>
        `;
      })()}

      <section class="jade-card p-3.5 space-y-2">
        <h2 class="han text-sm font-bold text-rose-400">Yêu Thú Phổ</h2>
        <div class="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto text-[11px]">
          ${Object.entries((s.stats && s.stats.bestiary) || {}).map(([name, cnt]) => {
            const bonus = (cnt >= 10 ? 5 : 0) + (cnt >= 50 ? 5 : 0) + (cnt >= 200 ? 5 : 0);
            return `<div class="bg-[#070a1f] p-2 rounded-lg border border-slate-800"><div class="font-bold text-slate-100 truncate">${this.escapeHtml(name)}</div><div class="text-[10px] text-amber-300">Hạ: ${cnt} · Sát thương +${bonus}%</div></div>`;
          }).join('') || '<div class="text-slate-400 col-span-2">Chưa hạ yêu thú nào.</div>'}
        </div>
      </section>

      <section class="jade-card p-3.5 space-y-2">
        <h2 class="han text-sm font-bold text-amber-400">Nhiệm Vụ & Thành Tựu</h2>
        ${D.QUESTS.map(q => {
          const tier = s.questTier[q.id] || 0;
          const goal = q.goal * (tier + 1);
          const cur = Math.min(goal, s.stats[q.stat] || 0);
          return `
            <div class="bg-[#070a1f] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
              <div>
                <div class="text-xs font-bold text-slate-100">${this.escapeHtml(q.name)} (${cur}/${goal})</div>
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
              <div class="bg-[#070a1f] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
                <div>
                  <div class="text-xs font-bold text-amber-300">${this.escapeHtml(a.name)}</div>
                  <div class="text-[10px] text-slate-400">${this.escapeHtml(a.desc)} (+${a.rewardStone} Đá)</div>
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
            <div class="bg-[#070a1f] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
              <div>
                <div class="text-xs font-bold text-slate-100">${this.escapeHtml(f.name)}</div>
                <div class="text-[10px] text-slate-400">${this.escapeHtml(f.desc)}</div>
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
            <div class="bg-[#070a1f] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
              <div>
                <div class="text-xs font-bold text-slate-100">${this.escapeHtml(p.name)}</div>
                <div class="text-[10px] text-slate-400">${this.escapeHtml(p.desc)}</div>
              </div>
              <button data-pet="${p.id}" class="pet-btn shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold ${act ? 'bg-sky-600 text-white' : 'bg-amber-500 text-slate-950'}">${act ? 'Xuất Chiến' : own ? 'Triệu Hồi' : `Thu Phục (${p.cost})`}</button>
            </div>
          `;
        }).join('')}
        ${Object.values(s.capturedPets || {}).map(p => {
          const act = s.activePet === p.id;
          return `<div class="bg-[#070a1f] p-2.5 rounded-xl border border-emerald-700/50 flex justify-between items-center gap-2">
            <div><div class="text-xs font-bold text-emerald-300">${this.escapeHtml(p.name)}</div><div class="text-[10px] text-slate-400">Công +${p.atk} · Thủ +${p.def} · Tu vi +${Math.round(p.xpPct*100)}%</div></div>
            <button data-pet="${p.id}" class="pet-btn shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold ${act ? 'bg-sky-600 text-white' : 'bg-emerald-600 text-white'}">${act ? 'Xuất Chiến' : 'Triệu Hồi'}</button>
          </div>`;
        }).join('')}
      </section>

      <section class="jade-card p-3.5 space-y-2">
        <h2 class="han text-sm font-bold text-rose-300">Đạo Lữ Đồng Hành</h2>
        ${(D.COMPANIONS || []).map(cp => {
          const act = s.companions && s.companions.active === cp.id;
          const aff = (s.companions && s.companions.affinity && s.companions.affinity[cp.id]) || 0;
          return `<div class="bg-[#070a1f] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
            <div class="min-w-0">
              <div class="text-xs font-bold text-slate-100">${this.escapeHtml(cp.name)} <span class="text-rose-300 text-[10px]">(Hảo cảm ${aff})</span></div>
              <div class="text-[10px] text-slate-400">${this.escapeHtml(cp.desc)}</div>
            </div>
            <div class="flex gap-1 shrink-0">
              <button data-cp-gift="${cp.id}" class="px-2 py-1 rounded bg-rose-600 text-white text-[10px] font-bold">Tặng (60)</button>
              <button data-cp-act="${cp.id}" class="px-2 py-1 rounded ${act ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-slate-950'} text-[10px] font-bold">${act ? 'Đang Theo' : 'Đồng Hành'}</button>
            </div>
          </div>`;
        }).join('')}
      </section>

      <section class="jade-card p-3.5 space-y-2">
        <h2 class="han text-sm font-bold text-amber-400">Tông Môn Ngũ Hành</h2>
        ${joinedSect ? `
          ${(() => {
            const rk = (D.SECT_RANKS || [])[s.sectRank || 0] || { name: 'Ngoại Môn', salary: 35 };
            const nxt = (D.SECT_RANKS || [])[(s.sectRank || 0) + 1];
            const salDone = s.sectSalaryDate === (TuTien.Time ? TuTien.Time.todayKey() : '');
            return `<div class="bg-[#070a1f] p-3 rounded-xl border border-amber-500/40 text-xs space-y-2">
              <div><b class="text-amber-300">${this.escapeHtml(joinedSect.name)}</b> · Chức vụ: <b class="text-sky-300">${this.escapeHtml(rk.name)}</b> · Cống hiến: <b class="text-emerald-300">${s.sectContribution}</b></div>
              <div class="text-[11px] text-slate-400">${this.escapeHtml(joinedSect.desc)} (+${sectBonusPct}%)</div>
              <div class="flex gap-2">
                <button id="btn-sect-salary" class="px-2.5 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold">${salDone ? 'Đã nhận lương' : `Nhận lương (${rk.salary} Đá)`}</button>
                ${nxt ? `<button id="btn-sect-promote" class="px-2.5 py-1 rounded bg-amber-500 text-slate-950 text-[10px] font-bold">Thăng ${this.escapeHtml(nxt.name)} (${nxt.minContrib} CH)</button>` : ''}
              </div>
            </div>`;
          })()}
        ` : D.SECTS.map(sec => `
          <div class="bg-[#070a1f] p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
            <div>
              <div class="text-xs font-bold text-slate-100">${this.escapeHtml(sec.name)}</div>
              <div class="text-[10px] text-slate-400">${this.escapeHtml(sec.desc)}</div>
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
            <input id="cust-name" type="text" value="${this.escapeHtml(s.name)}" class="flex-1 bg-[#070a1f] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white" />
            <select id="cust-title" class="min-w-0 max-w-[50%] bg-[#070a1f] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-amber-300">
              ${D.TITLES.map(t => `<option value="${t.id}" ${s.titleId === t.id ? 'selected' : ''}>${this.escapeHtml(t.name)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="text-[11px] text-slate-300 block mb-1">Kiểu Tóc 3D</label>
            <select id="cust-hair" class="w-full bg-[#070a1f] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white">
              ${D.APPEARANCES.hairStyles.map(h => `<option value="${h.id}" ${app.hairId === h.id ? 'selected' : ''}>${this.escapeHtml(h.name)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="text-[11px] text-slate-300 block mb-1">Đạo Bào 3D</label>
            <select id="cust-robe" class="w-full bg-[#070a1f] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white">
              ${D.APPEARANCES.robeColors.map(r => `<option value="${r.id}" ${app.robeId === r.id ? 'selected' : ''}>${this.escapeHtml(r.name)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2 items-center">
          <div>
            <label class="flex items-center gap-1 text-[11px] text-slate-300 mb-1 cursor-pointer">
              <input id="cust-use-robe-hex" type="checkbox" ${app.customRobeHex ? 'checked' : ''} class="w-3.5 h-3.5" />
              Màu Áo Riêng
            </label>
            <input id="cust-robe-hex" type="color" value="${app.customRobeHex || '#1a2150'}" class="w-full h-8 rounded bg-transparent cursor-pointer" />
          </div>
          <div>
            <label class="flex items-center gap-1 text-[11px] text-slate-300 mb-1 cursor-pointer">
              <input id="cust-use-aura-hex" type="checkbox" ${app.customAuraHex ? 'checked' : ''} class="w-3.5 h-3.5" />
              Hào Quang Riêng
            </label>
            <input id="cust-aura-hex" type="color" value="${app.customAuraHex || '#1fd1a0'}" class="w-full h-8 rounded bg-transparent cursor-pointer" />
          </div>
          <div>
            <label class="text-[11px] text-slate-300 block mb-1">Tỉ Lệ 3D (<span id="cust-scale-val">${(app.scale || 1).toFixed(2)}</span>)</label>
            <input id="cust-scale" type="range" min="0.75" max="1.35" step="0.05" value="${app.scale || 1.0}" class="w-full" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="text-[11px] text-slate-300 block mb-1">Ngũ Hành</label>
            <select id="cust-element" class="w-full bg-[#070a1f] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white">
              ${Object.entries(D.ELEMENTS).map(([k, v]) => `<option value="${k}" ${s.element === k ? 'selected' : ''}>${this.escapeHtml(v.name)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="text-[11px] text-slate-300 block mb-1">Phẩm Linh Căn</label>
            <select id="cust-root" class="w-full bg-[#070a1f] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white">
              ${D.ROOT_QUALITIES.map((r, i) => `<option value="${i}" ${s.rootIdx === i ? 'selected' : ''}>${this.escapeHtml(r.name)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="text-[11px] text-slate-300 block mb-1">Thiên Phú</label>
            <select id="cust-talent" class="w-full bg-[#070a1f] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white">
              ${D.TALENTS.map(t => `<option value="${t.id}" ${s.talentId === t.id ? 'selected' : ''}>${this.escapeHtml(t.name)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="text-[11px] text-slate-300 block mb-1">Cảnh Giới</label>
            <select id="cust-realm" class="w-full bg-[#070a1f] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-amber-300">
              ${D.REALMS.map((r, i) => `<option value="${i}" ${s.realmIdx === i ? 'selected' : ''}>${this.escapeHtml(r.name)}</option>`).join('')}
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

        <div class="p-2.5 rounded-xl bg-slate-900/60 border border-cyan-500/30 space-y-2">
          <label class="flex items-center gap-2 text-xs text-cyan-300 font-semibold cursor-pointer">
            <input id="cust-teleport" type="checkbox" ${s.custom.freeTeleport ? 'checked' : ''} class="w-4 h-4" />
            Bật Dịch Chuyển Tự Do (đến mọi nơi)
          </label>
          ${s.custom.freeTeleport ? `
            <div class="flex gap-1.5 items-center">
              <select id="cust-tp-place" class="flex-1 bg-[#070a1f] border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-white">
                ${D.PLACES.map(p => `<option value="${p.id}" ${s.placeId === p.id ? 'selected' : ''}>${this.escapeHtml(p.name)}</option>`).join('')}
              </select>
              <button id="btn-cust-tp-go" class="px-2.5 py-1 rounded-lg bg-cyan-600 text-white text-[11px] font-bold shrink-0">⚡ Tới</button>
              <button id="btn-cust-tp-map" class="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 text-[11px] font-bold shrink-0">Bản Đồ</button>
            </div>
          ` : '<p class="text-[10px] text-slate-400">Khi bật, có thể dịch chuyển tức thời tới mọi vùng đất và mọi tọa độ trên Bản Đồ Tinh Cầu.</p>'}
        </div>

        <div class="space-y-2 pt-2 border-t border-slate-800">
          <div class="text-xs font-bold text-sky-300">Âm Thanh, Đồ Họa & Điều Khiển Android</div>
          <div class="grid grid-cols-2 gap-2 items-center text-[11px]">
            <div>
              <label class="text-slate-300 block">Âm lượng nhạc nền (<span id="cust-bgm-val">${Math.round((s.custom.bgmVol ?? 0.35)*100)}%</span>)</label>
              <input id="cust-bgm" type="range" min="0" max="100" step="5" value="${Math.round((s.custom.bgmVol ?? 0.35)*100)}" class="w-full" />
            </div>
            <label class="flex items-center gap-2 text-emerald-300 cursor-pointer mt-3">
              <input id="cust-auto-q" type="checkbox" ${s.custom.autoQuality !== false ? 'checked' : ''} class="w-4 h-4" />
              Tự giảm đồ họa (&lt;40 FPS)
            </label>
          </div>
          ${(() => {
            const c = (s.custom && s.custom.ctrl) || { leftHand: false, scale: 100, sens: 100, opacity: 85 };
            return `<div class="grid grid-cols-2 gap-2 text-[11px]">
              <label class="flex items-center gap-2 text-amber-200 cursor-pointer col-span-2">
                <input id="ctrl-left" type="checkbox" ${c.leftHand ? 'checked' : ''} class="w-4 h-4" />
                Đổi cần điều khiển sang phải (tay trái)
              </label>
              <div><label class="text-slate-300 block">Cỡ nút (<span id="ctrl-scale-v">${c.scale || 100}%</span>)</label><input id="ctrl-scale" type="range" min="80" max="120" step="5" value="${c.scale || 100}" class="w-full" /></div>
              <div><label class="text-slate-300 block">Độ nhạy (<span id="ctrl-sens-v">${c.sens || 100}%</span>)</label><input id="ctrl-sens" type="range" min="60" max="160" step="10" value="${c.sens || 100}" class="w-full" /></div>
              <div class="col-span-2"><label class="text-slate-300 block">Độ trong suốt (<span id="ctrl-op-v">${c.opacity || 85}%</span>)</label><input id="ctrl-op" type="range" min="40" max="100" step="5" value="${c.opacity || 85}" class="w-full" /></div>
            </div>`;
          })()}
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
  }
});

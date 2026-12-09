window.TuTien = window.TuTien || {};

// Thiên Đạo Xưởng: chỉnh mọi thông số, sửa JSON nhân vật và JSON dữ liệu game.
TuTien.Studio = {
  quick: [
    ['stones', 'Linh thạch'], ['xp', 'Tu vi'], ['comprehension', 'Ngộ tính'], ['luck', 'Cơ duyên'],
    ['karma', 'Tâm ma (%)'], ['age', 'Tuổi'], ['maxAge', 'Thọ nguyên']
  ],

  render() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const c = s.custom;
    const esc = v => TuTien.UI.escapeHtml(v);
    const box = 'w-full bg-[#070c10] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white mt-1';
    const opt = (v, l, cur) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${l}</option>`;
    return `
      <section class="jade-card gold-border p-3.5 space-y-3">
        <h2 class="han text-sm font-bold text-amber-400">Chỉnh Tay Mọi Thông Số</h2>
        <div class="grid grid-cols-2 gap-2">
          ${this.quick.map(([k, l]) => `<label class="text-[11px] text-slate-300">${l}<input data-qf="${k}" type="number" step="any" value="${Math.round((s[k] || 0) * 100) / 100}" class="${box}" /></label>`).join('')}
          <label class="text-[11px] text-slate-300">Hệ số Tu vi<input id="st-xpmult" type="number" min="0" step="any" value="${c.xpMult}" class="${box}" /></label>
          <label class="text-[11px] text-slate-300">Hệ số Rơi đồ<input id="st-dropmult" type="number" min="0" step="any" value="${c.dropMult}" class="${box}" /></label>
          <label class="text-[11px] text-slate-300">Hào Quang
            <select id="st-aura" class="${box}">${D.APPEARANCES.auraStyles.map(a => opt(a.id, a.name, s.appearance.auraId)).join('')}</select>
          </label>
          <label class="text-[11px] text-slate-300">Đồ Họa 3D
            <select id="st-quality" class="${box}">${opt('low', 'Thấp (mượt nhất)', c.quality)}${opt('mid', 'Vừa', c.quality)}${opt('high', 'Cao', c.quality)}</select>
          </label>
        </div>
        <label class="flex items-center gap-2 text-xs text-slate-300">
          <input id="st-auto" type="checkbox" ${c.autoBreakthrough ? 'checked' : ''} class="w-4 h-4" /> Tự động đột phá (cảnh giới nhỏ, Tâm ma dưới 20%)
        </label>
        <button id="st-apply" class="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold">Áp Dụng</button>
      </section>

      <section class="jade-card p-3.5 space-y-2">
        <h2 class="han text-sm font-bold text-sky-400">Sửa Dữ Liệu Nhân Vật (JSON)</h2>
        <p class="text-[11px] text-slate-400">Sửa trực tiếp mọi trường: túi đồ, công pháp, trang bị, thống kê...</p>
        <textarea id="st-save-json" spellcheck="false" class="${box} h-40 font-mono text-[10px]">${esc(JSON.stringify(s, null, 1))}</textarea>
        <button id="st-save-apply" class="w-full py-2 rounded-xl bg-sky-700 text-white text-xs font-semibold">Ghi Đè Nhân Vật</button>
      </section>

      <section class="jade-card p-3.5 space-y-2">
        <h2 class="han text-sm font-bold text-emerald-400">Sửa Dữ Liệu Game (Mod)</h2>
        <p class="text-[11px] text-slate-400">Thêm hoặc sửa công pháp, vật phẩm, trang bị, quái, cảnh giới... Lưu xong game áp dụng ngay và nhớ cả sau khi tắt máy.</p>
        <select id="st-table" class="${box}">${TuTien.Mods.TABLES.map(t => opt(t, t, 'ARTS')).join('')}</select>
        <textarea id="st-table-json" spellcheck="false" class="${box} h-48 font-mono text-[10px]">${esc(JSON.stringify(D.ARTS, null, 1))}</textarea>
        <div class="grid grid-cols-2 gap-2">
          <button id="st-table-save" class="py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold">Lưu Bảng</button>
          <button id="st-table-reset" class="py-2 rounded-xl bg-slate-800 text-rose-300 text-xs font-semibold">Khôi Phục Gốc</button>
        </div>
      </section>
    `;
  },

  bind() {
    const $ = id => document.getElementById(id);
    const done = msg => {
      if (TuTien.Stats && TuTien.Stats.invalidate) TuTien.Stats.invalidate();
      TuTien.State.save();
      TuTien.Scene3D.setQuality();
      TuTien.Scene3D.rebuildCharacter();
      TuTien.UI.renderAll();
      TuTien.UI.toast(msg, 'amber');
    };
    const num = (id, d) => { const v = parseFloat($(id).value); return Number.isFinite(v) && v >= 0 ? v : d; };
    const table = () => $('st-table').value;

    $('st-apply').addEventListener('click', () => {
      const s = TuTien.State.data;
      document.querySelectorAll('[data-qf]').forEach(el => {
        const v = parseFloat(el.value);
        if (Number.isFinite(v)) s[el.dataset.qf] = v;
      });
      s.custom.xpMult = num('st-xpmult', 1);
      s.custom.dropMult = num('st-dropmult', 1);
      s.custom.quality = $('st-quality').value;
      s.custom.autoBreakthrough = $('st-auto').checked;
      s.appearance.auraId = $('st-aura').value;
      const st = TuTien.Stats.getDerived();
      s.xp = Math.min(s.xp, st.realm.reqXp);
      s.hp = Math.min(Math.max(s.hp, 1), st.maxHp);
      s.mp = Math.min(Math.max(s.mp, 0), st.maxMp);
      done('Đã áp dụng!');
    });

    $('st-save-apply').addEventListener('click', () => {
      try {
        const p = JSON.parse($('st-save-json').value);
        if (!p || typeof p.realmIdx !== 'number') throw new Error('Thiếu trường realmIdx');
        TuTien.State.data = TuTien.State.mergeWithInitial(p);
        done('Đã ghi đè nhân vật!');
      } catch (e) {
        TuTien.UI.toast('JSON không hợp lệ: ' + e.message, 'rose');
      }
    });

    $('st-table').addEventListener('change', () => {
      $('st-table-json').value = JSON.stringify(TuTien.DATA[table()], null, 1);
    });
    $('st-table-save').addEventListener('click', () => {
      try {
        TuTien.Mods.set(table(), JSON.parse($('st-table-json').value));
        done(`Đã lưu bảng ${table()}!`);
      } catch (e) {
        TuTien.UI.toast(e.message, 'rose');
      }
    });
    $('st-table-reset').addEventListener('click', () => {
      TuTien.Mods.reset(table());
      done(`Đã khôi phục bảng ${table()}!`);
    });
  }
};

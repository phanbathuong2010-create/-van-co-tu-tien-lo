window.TuTien = window.TuTien || {};
TuTien.World = TuTien.World || {};

Object.assign(TuTien.World, {
  // ---------- 4. NPC Thương Nhân & Trưởng Lão ----------
  openNpc(role) {
    const s = TuTien.State.data, D = TuTien.DATA, U = TuTien.UI;
    const today = TuTien.Time ? TuTien.Time.todayKey() : 'today';
    if (role === 'merchant') {
      if (!s.npcShop || s.npcShop.date !== today || !Array.isArray(s.npcShop.items) || s.npcShop.items.length !== 5) {
        const pool = Object.keys(D.ITEMS).filter(k => D.ITEMS[k].price > 0);
        const picks = [];
        let seed = today.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
        while (picks.length < 5 && pool.length) {
          seed = (seed * 16807) % 2147483647;
          const idx = seed % pool.length;
          picks.push(pool.splice(idx, 1)[0]);
        }
        s.npcShop = { date: today, items: picks };
        TuTien.State.save();
      }
      const rows = s.npcShop.items.map(id => {
        const it = D.ITEMS[id]; if (!it) return '';
        const p = Math.max(1, Math.round(it.price * 0.85));
        return `<div class="flex items-center justify-between bg-[#070c10] p-2 rounded-lg border border-slate-700 text-xs">
          <div><div class="font-bold text-amber-200">${U.escapeHtml(it.name)}</div><div class="text-[10px] text-slate-400">${U.escapeHtml(it.desc)}</div></div>
          <button data-npc-buy="${id}" data-price="${p}" class="px-2.5 py-1 rounded bg-sky-600 text-white font-bold text-[11px] shrink-0">${p} Đá</button>
        </div>`;
      }).join('');
      U.openModal('Thương Nhân Du Hành (Giảm 15%)', `<div class="space-y-2"><p class="text-[11px] text-slate-300">5 vật phẩm đặc biệt hôm nay (${today}):</p>${rows}</div>`);
      document.querySelectorAll('#modal-body [data-npc-buy]').forEach(b => b.onclick = () => {
        const id = b.dataset.npcBuy, pr = +b.dataset.price;
        if (s.stones < pr && !s.custom.godMode) { U.toast(`Cần ${pr} Linh thạch!`, 'rose'); return; }
        if (!s.custom.godMode) s.stones -= pr;
        s.bag[id] = (s.bag[id] || 0) + 1;
        U.toast(`Đã mua 1 ${D.ITEMS[id].name}!`, 'emerald');
        TuTien.State.save(); U.updateHUD();
      });
    } else {
      if (!s.elderQuest || s.elderQuest.done) {
        const isGather = Math.random() < 0.5;
        s.elderQuest = {
          id: isGather ? 'elder_g' : 'elder_k',
          stat: isGather ? 'gathers' : 'kills',
          name: isGather ? 'Hái 10 điểm linh thảo/quặng' : 'Hạ 8 yêu thú quanh khu',
          startVal: s.stats[isGather ? 'gathers' : 'kills'] || 0,
          goal: isGather ? 10 : 8,
          rewardStone: 140 + s.realmIdx * 20,
          done: false
        };
        TuTien.State.save();
      }
      const eq = s.elderQuest, cur = Math.max(0, (s.stats[eq.stat] || 0) - eq.startVal);
      const ok = cur >= eq.goal;
      U.openModal('Trưởng Lão Thủ Hộ', `
        <div class="space-y-2 text-xs">
          <p class="text-amber-300 font-bold">${U.escapeHtml(eq.name)}</p>
          <p class="text-slate-300">Tiến độ: <b>${Math.min(eq.goal, cur)}/${eq.goal}</b></p>
          <p class="text-emerald-300">Phần thưởng: +${eq.rewardStone} Linh thạch</p>
        </div>
      `, ok ? [{ label: 'Nhận Thưởng', cls: 'bg-amber-500 text-slate-950', onClick: () => {
        s.stones += eq.rewardStone; eq.done = true; s.elderQuest = null;
        TuTien.State.save(); U.closeModal(); U.toast(`Hoàn thành nhiệm vụ Trưởng Lão! +${eq.rewardStone} Đá`, 'amber'); U.updateHUD();
      } }] : [{ label: 'Đóng', cls: 'bg-slate-700 text-white', onClick: () => U.closeModal() }]);
    }
  },

  // ---------- 8. Linh Điền ----------
  openFarmModal() {
    const s = TuTien.State.data, D = TuTien.DATA, U = TuTien.UI;
    const now = Date.now();
    const nPlots = s.farmPlotCount || 4;
    while ((s.farmPlots || []).length < nPlots) s.farmPlots.push({ seed: null, plantedAt: 0, readyAt: 0 });
    const rows = s.farmPlots.slice(0, nPlots).map((pl, idx) => {
      if (!pl.seed) {
        return `<div class="flex items-center justify-between bg-[#070c10] p-2 rounded-lg border border-slate-700 text-xs">
          <span>Ô ${idx + 1}: <b class="text-slate-400">Trống</b></span>
          <div class="flex gap-1">
            <button data-plant="${idx}:linh_thao" class="px-2 py-1 rounded bg-emerald-700 text-white text-[10px]">Gieo Linh Thảo (5p)</button>
            <button data-plant="${idx}:huyet_sam" class="px-2 py-1 rounded bg-rose-700 text-white text-[10px]">Gieo Huyết Sâm (15p)</button>
          </div>
        </div>`;
      }
      const left = Math.ceil((pl.readyAt - now) / 1000);
      const itName = (D.ITEMS[pl.seed] || {}).name || pl.seed;
      return `<div class="flex items-center justify-between bg-[#070c10] p-2 rounded-lg border border-emerald-700/60 text-xs">
        <span>Ô ${idx + 1}: <b class="text-emerald-300">${U.escapeHtml(itName)}</b></span>
        ${left <= 0
          ? `<button data-harvest="${idx}" class="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-bold text-[10px]">Thu Hoạch (×2-3)</button>`
          : `<span class="text-[10px] text-amber-300">Còn ${Math.ceil(left / 60)} phút</span>`}
      </div>`;
    }).join('');
    const upCost = 200 * nPlots;
    U.openModal(`Linh Điền (${nPlots}/8 ô)`, `<div class="space-y-2">${rows}
      ${nPlots < 8 ? `<button id="farm-upgrade" class="w-full py-2 rounded-lg bg-sky-700 text-white font-bold text-xs">Mở thêm 1 ô Linh Điền (${upCost} Linh thạch)</button>` : ''}
    </div>`);
    document.querySelectorAll('#modal-body [data-plant]').forEach(b => b.onclick = () => {
      const [i, seed] = b.dataset.plant.split(':');
      if ((s.bag[seed] || 0) < 1 && !s.custom.godMode) { U.toast(`Cần 1 ${D.ITEMS[seed].name} làm giống!`, 'rose'); return; }
      if (!s.custom.godMode) s.bag[seed] -= 1;
      const mins = seed === 'linh_thao' ? 5 : 15;
      s.farmPlots[+i] = { seed, plantedAt: Date.now(), readyAt: Date.now() + mins * 60000 };
      TuTien.State.save(); this.openFarmModal(); U.updateHUD();
    });
    document.querySelectorAll('#modal-body [data-harvest]').forEach(b => b.onclick = () => {
      const i = +b.dataset.harvest, pl = s.farmPlots[i];
      if (!pl || !pl.seed || pl.readyAt > Date.now()) return;
      const qty = 2 + Math.floor(Math.random() * 2);
      s.bag[pl.seed] = (s.bag[pl.seed] || 0) + qty;
      U.toast(`Thu hoạch +${qty} ${D.ITEMS[pl.seed].name}!`, 'emerald');
      s.farmPlots[i] = { seed: null, plantedAt: 0, readyAt: 0 };
      TuTien.State.save(); this.openFarmModal(); U.updateHUD();
    });
    const upBtn = document.getElementById('farm-upgrade');
    if (upBtn) upBtn.onclick = () => {
      if (s.stones < upCost && !s.custom.godMode) { U.toast(`Cần ${upCost} Linh thạch!`, 'rose'); return; }
      if (!s.custom.godMode) s.stones -= upCost;
      s.farmPlotCount = nPlots + 1;
      TuTien.State.save(); this.openFarmModal(); U.updateHUD();
    };
  },

  // ---------- 27. Động Phủ ----------
  openAbodeModal() {
    const s = TuTien.State.data, U = TuTien.UI;
    if (!s.caveAbode) s.caveAbode = { spirit: 0, storage: 0, alchemy: 0 };
    const defs = [
      { k: 'spirit',  name: 'Tụ Linh Trận',   desc: '+5% tốc độ tu luyện mỗi cấp' },
      { k: 'storage', name: 'Kho Đồ Linh Tàng', desc: '+20 sức chứa túi mỗi cấp' },
      { k: 'alchemy', name: 'Luyện Đan Phòng', desc: '+3% tỷ lệ luyện đan thành công mỗi cấp' }
    ];
    const rows = defs.map(d => {
      const lv = s.caveAbode[d.k] || 0, cost = 180 * (lv + 1);
      return `<div class="flex items-center justify-between bg-[#070c10] p-2.5 rounded-lg border border-slate-700 text-xs">
        <div><div class="font-bold text-amber-300">${d.name} (Cấp ${lv}/5)</div><div class="text-[10px] text-slate-400">${d.desc}</div></div>
        ${lv < 5 ? `<button data-abode="${d.k}" data-cost="${cost}" class="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-bold text-[10px]">Nâng (${cost} Đá)</button>` : '<span class="text-emerald-400 text-[10px] font-bold">Tối đa</span>'}
      </div>`;
    }).join('');
    U.openModal('Động Phủ Tu Luyện', `<div class="space-y-2">${rows}</div>`);
    document.querySelectorAll('#modal-body [data-abode]').forEach(b => b.onclick = () => {
      const k = b.dataset.abode, cost = +b.dataset.cost;
      if (s.stones < cost && !s.custom.godMode) { U.toast(`Cần ${cost} Linh thạch!`, 'rose'); return; }
      if (!s.custom.godMode) s.stones -= cost;
      s.caveAbode[k] = (s.caveAbode[k] || 0) + 1;
      TuTien.State.save(); this.openAbodeModal(); U.updateHUD();
    });
  }
});

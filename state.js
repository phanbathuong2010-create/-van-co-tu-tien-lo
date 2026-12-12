window.TuTien = window.TuTien || {};
TuTien.isTyping = e => {
  const t = (e && e.target) || null, a = document.activeElement, bad = x => !!x && (/^(INPUT|TEXTAREA|SELECT)$/.test(x.tagName || '') || x.isContentEditable);
  return bad(t) || bad(a);
};
window.TuTien = window.TuTien || {};

TuTien.State = {
  data: null,
  activeBattle: null,
  currentTab: 'cultivate',
  muted: false,
  dirty: false,

  createInitial(customName = 'Lâm Phong') {
    const D = TuTien.DATA;
    const elKeys = Object.keys(D.ELEMENTS);
    const randEl = elKeys[Math.floor(Math.random() * elKeys.length)];
    const roll = Math.random();
    let rootIdx = 0;
    if (roll > 0.92) rootIdx = 3;
    else if (roll > 0.75) rootIdx = 2;
    else if (roll > 0.42) rootIdx = 1;

    return {
      name: customName,
      element: randEl,
      rootIdx,
      talentId: D.TALENTS[Math.floor(Math.random() * D.TALENTS.length)].id,
      titleId: 'tan_tu',
      appearance: {
        robeId: 'thanh_van',
        hairId: 'bui_cao',
        auraId: 'tinh_hoa',
        customRobeHex: null,
        customAuraHex: null,
        scale: 1.0
      },
      realmIdx: 0,
      xp: 0,
      hp: D.REALMS[0].hp,
      mp: D.REALMS[0].mp,
      stones: 120,
      age: 18,
      maxAge: D.REALMS[0].lifespan,
      comprehension: 18 + Math.floor(Math.random() * 12),
      luck: 12 + Math.floor(Math.random() * 14),
      karma: 0,
      breakBonus: 0,
      placeId: 'thon',
      isMeditating: true,
      arts: { dan_khi_quyet: 1 },
      equipped: { weapon: 'thanh_phong_kiem', armor: 'thanh_moc_giap', treasure: null, accessory: null },
      ownedEquip: {
        thanh_phong_kiem: { lv: 0 },
        thanh_moc_giap: { lv: 0 }
      },
      activeFormation: null,
      ownedFormations: {},
      activePet: null,
      ownedPets: {},
      sect: null,
      sectContribution: 0,
      bag: {
        tu_khi_dan: 3,
        hoi_xuan_dan: 2,
        ho_linh_dan: 2,
        ho_mach_dan: 1,
        truc_co_dan: 0,
        thanh_tam_dan: 1,
        tay_tuy_dan: 0,
        ngo_dao_tra: 1,
        linh_thao: 5,
        huyet_sam: 2,
        ngoc_tuy: 0,
        tinh_thiet: 3,
        linh_tinh: 1,
        lenh_bai_tong: 1,
        yeu_dan_co: 0,
        giai_doc_dan: 1,
        ngoc_kim: 0,
        ngoc_moc: 0,
        ngoc_thuy: 0,
        ngoc_hoa: 0,
        ngoc_tho: 0
      },
      stats: { kills: 0, taps: 0, crafts: 0, forges: 0, enlightens: 0, breaks: 0, gathers: 0, rebirths: 0, herbs: 0, mines: 0, wanderKills: 0, gates: 0, flyTime: 0, poisonBest: 0, poiUsed: 0, bossKills: 0, tideClears: 0, tideKills: 0, towerBest: 0, bestiary: {} },
      bestiaryClaimed: {},
      fogMap: {},
      fogRewarded: {},
      planet: null,      // v8: vị trí trên hành tinh { gx, gz, tier } (mét, tầng ngự kiếm)
      planetFog: '',     // v8: bản đồ khám phá toàn cầu 96x48 ô, mã hoá hex
      dungeonDaily: { date: '', counts: {} },
      npcShop: { date: '', items: [] },
      elderQuest: null,
      farmPlots: [{ seed: null, plantedAt: 0, readyAt: 0 }, { seed: null, plantedAt: 0, readyAt: 0 }, { seed: null, plantedAt: 0, readyAt: 0 }, { seed: null, plantedAt: 0, readyAt: 0 }],
      farmPlotCount: 4,
      towerFloor: 1,
      towerDaily: { date: '', count: 0 },
      natalTreasure: { id: 'hon_don_chung', lv: 1, xp: 0 },
      capturedPets: {},
      companions: { active: null, affinity: { to_thanh_tuyet: 0, luc_vo_song: 0, mac_ly: 0 } },
      sectRank: 0,
      sectSalaryDate: null,
      caveAbode: { spirit: 0, storage: 0, alchemy: 0 },
      checkin: { lastDate: null, streak: 0 },
      dailyQuests: { date: '', list: [], chestClaimed: false },
      weeklyQuest: { weekKey: '', quest: null, claimed: false },
      // 1.6.0: Luân Hồi. Đạo Vận hiện có / tổng đã nhận, cấp từng bonus vĩnh viễn, cảnh giới cao nhất từng đạt, thời điểm điểm tương tác 3D mọc lại
      daoVan: 0,
      daoVanTotal: 0,
      daoVanLv: {},
      bestRealm: 0,
      spotReady: {},
      questTier: {},
      achievements: {},
      custom: {
        xpMult: 1.0,
        dropMult: 1.0,
        godMode: false,
        autoBreakthrough: false,
        freeTeleport: false,
        muted: false,
        quality: 'mid',
        bgmVol: 0.35,
        autoQuality: true,
        ctrl: { leftHand: false, scale: 100, sens: 100, opacity: 85 }
      },
      logs: [
        { t: 'Khởi Nguyên', msg: 'Đạo hữu bước vào Vạn Cổ Tiên Đồ, chân khí sơ khai.', type: 'good' }
      ],
      lastTick: Date.now()
    };
  },

  mergeWithInitial(parsed) {
    const base = this.createInitial();
    if (!parsed || typeof parsed !== 'object') return base;
    const out = {
      ...base,
      ...parsed,
      appearance: { ...base.appearance, ...(parsed.appearance || {}) },
      arts: { ...base.arts, ...(parsed.arts || {}) },
      equipped: { ...base.equipped, ...(parsed.equipped || {}) },
      ownedEquip: { ...base.ownedEquip, ...(parsed.ownedEquip || {}) },
      ownedFormations: { ...base.ownedFormations, ...(parsed.ownedFormations || {}) },
      ownedPets: { ...base.ownedPets, ...(parsed.ownedPets || {}) },
      bag: { ...base.bag, ...(parsed.bag || {}) },
      stats: { ...base.stats, ...(parsed.stats || {}), bestiary: { ...((parsed.stats && parsed.stats.bestiary) || {}) } },
      bestiaryClaimed: { ...(parsed.bestiaryClaimed || {}) },
      fogMap: { ...(parsed.fogMap || {}) },
      fogRewarded: { ...(parsed.fogRewarded || {}) },
      planet: (parsed.planet && isFinite(parsed.planet.gx) && isFinite(parsed.planet.gz)) ? { gx: +parsed.planet.gx, gz: +parsed.planet.gz, tier: Math.max(0, Math.min(5, Math.floor(+parsed.planet.tier) || 0)) } : null,
      planetFog: typeof parsed.planetFog === 'string' && /^[0-9a-f]*$/.test(parsed.planetFog) ? parsed.planetFog.slice(0, 1152) : '',
      dungeonDaily: { ...base.dungeonDaily, ...(parsed.dungeonDaily || {}), counts: { ...((parsed.dungeonDaily && parsed.dungeonDaily.counts) || {}) } },
      npcShop: { ...base.npcShop, ...(parsed.npcShop || {}) },
      farmPlots: Array.isArray(parsed.farmPlots) && parsed.farmPlots.length ? parsed.farmPlots : base.farmPlots,
      towerDaily: { ...base.towerDaily, ...(parsed.towerDaily || {}) },
      natalTreasure: { ...base.natalTreasure, ...(parsed.natalTreasure || {}) },
      capturedPets: { ...(parsed.capturedPets || {}) },
      companions: { ...base.companions, ...(parsed.companions || {}), affinity: { ...base.companions.affinity, ...((parsed.companions && parsed.companions.affinity) || {}) } },
      caveAbode: { ...base.caveAbode, ...(parsed.caveAbode || {}) },
      checkin: { ...base.checkin, ...(parsed.checkin || {}) },
      dailyQuests: { ...base.dailyQuests, ...(parsed.dailyQuests || {}) },
      weeklyQuest: { ...base.weeklyQuest, ...(parsed.weeklyQuest || {}) },
      questTier: { ...base.questTier, ...(parsed.questTier || {}) },
      achievements: { ...base.achievements, ...(parsed.achievements || {}) },
      custom: { ...base.custom, ...(parsed.custom || {}), ctrl: { ...base.custom.ctrl, ...((parsed.custom && parsed.custom.ctrl) || {}) } },
      logs: Array.isArray(parsed.logs) && parsed.logs.length ? parsed.logs.slice(0, 200) : base.logs
    };
    // 1.6.0: bản save cũ chưa có các trường Luân Hồi nên lấy mặc định; giá trị hỏng thì sửa lại.
    const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
    ['daoVan', 'daoVanTotal', 'bestRealm'].forEach(k => {
      const v = Math.floor(Number(out[k]));
      out[k] = Number.isFinite(v) && v > 0 ? v : 0;
    });
    out.daoVanLv = {};
    if (isObj(parsed.daoVanLv)) {
      Object.keys(parsed.daoVanLv).forEach(k => {
        const v = Math.floor(Number(parsed.daoVanLv[k]));
        if (Number.isFinite(v) && v > 0) out.daoVanLv[k] = v;
      });
    }
    out.spotReady = {};
    if (isObj(parsed.spotReady)) {
      Object.keys(parsed.spotReady).forEach(k => {
        const v = Number(parsed.spotReady[k]);
        if (Number.isFinite(v) && v > 0) out.spotReady[k] = v;
      });
    }
    const rl = (TuTien.DATA.REALMS[out.realmIdx] || TuTien.DATA.REALMS[0]).lifespan || 0;
    if (!(out.maxAge >= rl)) out.maxAge = rl;
    return out;
  },

  // Giữ phần "vĩnh viễn" (Đạo Vận, bonus, số kiếp) khi bắt đầu nhân vật mới: this.data là nhân vật mới, prev là nhân vật cũ.
  carryLegacy(prev) {
    const s = this.data;
    ['daoVan', 'daoVanTotal', 'bestRealm'].forEach(k => { s[k] = Math.max(0, Math.floor(Number(prev[k])) || 0); });
    s.daoVanLv = { ...(prev.daoVanLv || {}) };
    s.stats.rebirths = (prev.stats && prev.stats.rebirths) || 0;
    s.capturedPets = { ...(prev.capturedPets || {}) };
    s.companions = prev.companions || s.companions;
    s.caveAbode = prev.caveAbode || s.caveAbode;
    s.natalTreasure = prev.natalTreasure || s.natalTreasure;
    s.fogMap = prev.fogMap || {};
    s.fogRewarded = prev.fogRewarded || {};
    s.planetFog = prev.planetFog || ''; // bản đồ tinh cầu giữ qua Luân Hồi (vị trí thì về Phàm Trần)
    s.checkin = prev.checkin || s.checkin;
    const st = TuTien.Stats.getDerived();
    s.maxAge += st.dao.lifeStart;
    s.hp = st.maxHp;
    s.mp = st.maxMp;
  },

  markDirty() {
    this.dirty = true;
    const el = document.getElementById('save-indicator');
    if (el && el.dataset.state !== 'dirty') {
      el.dataset.state = 'dirty';
      el.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block"></span> Chưa lưu';
    }
  },

  saveIfDirty() {
    if (this.dirty) this.save();
  },

  save() {
    try {
      this.data.lastTick = Date.now();
      localStorage.setItem(TuTien.DATA.STORAGE_KEY, JSON.stringify(this.data));
      this.dirty = false;
      const el = document.getElementById('save-indicator');
      if (el) {
        el.dataset.state = 'saved';
        el.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span> Đã lưu';
      }
    } catch (e) {
      const el = document.getElementById('save-indicator');
      if (el) {
        el.dataset.state = 'err';
        el.innerHTML = '<span class="text-rose-400">Không lưu được</span>';
      }
    }
  },

  exportJson() {
    const json = JSON.stringify(this.data, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'van-co-tu-tien-save-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return json;
  },

  importJson(raw) {
    const txt = String(raw || '').trim();
    if (!txt) return false;
    const parsed = txt.charAt(0) === '{' ? JSON.parse(txt) : JSON.parse(decodeURIComponent(escape(atob(txt))));
    if (!parsed || typeof parsed.realmIdx !== 'number') return false;
    this.data = this.mergeWithInitial(parsed);
    this.save();
    return true;
  },

  load() {
    this.data = this.createInitial();
    try {
      const raw = localStorage.getItem(TuTien.DATA.STORAGE_KEY);
      if (!raw) { this.save(); return; }
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.realmIdx === 'number') {
        this.data = this.mergeWithInitial(parsed);
      }
    } catch (e) {}
  },

  addLog(msg, type = 'normal') {
    const d = new Date();
    const t = d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    this.data.logs.unshift({ t, msg, type });
    if (this.data.logs.length > 200) this.data.logs.length = 200;
  }
};

TuTien.Time = {
  CANH_GIO: [
    { name: 'Giờ Tý',  range: '23:00–01:00', xpMult: 0.20, extraHerb: 0, desc: 'Tu luyện +20%' },
    { name: 'Giờ Sửu', range: '01:00–03:00', xpMult: 0,    extraHerb: 0, desc: 'Bình hòa' },
    { name: 'Giờ Dần', range: '03:00–05:00', xpMult: 0,    extraHerb: 0, desc: 'Bình hòa' },
    { name: 'Giờ Mão', range: '05:00–07:00', xpMult: 0,    extraHerb: 1, desc: 'Hái thuốc +1' },
    { name: 'Giờ Thìn',range: '07:00–09:00', xpMult: 0,    extraHerb: 0, desc: 'Bình hòa' },
    { name: 'Giờ Tỵ',  range: '09:00–11:00', xpMult: 0,    extraHerb: 0, desc: 'Bình hòa' },
    { name: 'Giờ Ngọ', range: '11:00–13:00', xpMult: 0.20, extraHerb: 0, desc: 'Tu luyện +20%' },
    { name: 'Giờ Mùi', range: '13:00–15:00', xpMult: 0,    extraHerb: 0, desc: 'Bình hòa' },
    { name: 'Giờ Thân',range: '15:00–17:00', xpMult: 0,    extraHerb: 0, desc: 'Bình hòa' },
    { name: 'Giờ Dậu', range: '17:00–19:00', xpMult: 0,    extraHerb: 1, desc: 'Hái thuốc +1' },
    { name: 'Giờ Tuất',range: '19:00–21:00', xpMult: 0,    extraHerb: 0, desc: 'Bình hòa' },
    { name: 'Giờ Hợi', range: '21:00–23:00', xpMult: 0,    extraHerb: 0, desc: 'Bình hòa' }
  ],
  getCanhGio(d = new Date()) {
    const h = d.getHours();
    const idx = Math.floor(((h + 1) % 24) / 2);
    return this.CANH_GIO[idx];
  },
  getMoonPhase(d = new Date()) {
    const synodic = 29.53058867;
    const knownNew = Date.UTC(2000, 0, 6, 18, 14, 0);
    const days = (d.getTime() - knownNew) / 86400000;
    const age = ((days % synodic) + synodic) % synodic;
    const isFull = age >= 13.5 && age <= 16.0;
    let label = 'Trăng Khuyết';
    if (age < 1.8 || age > 27.7) label = 'Trăng Non';
    else if (isFull) label = 'Trăng Tròn (+10% Tu vi)';
    else if (age < 13.5) label = 'Trăng Lưỡi Liềm Đầu Tháng';
    else label = 'Trăng Hạ Huyền';
    return { age, isFull, label, xpMult: isFull ? 0.10 : 0 };
  },
  todayKey(d = new Date()) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  },
  weekKey(d = new Date()) {
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dayNum = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    const wk = Math.ceil((((t - yearStart) / 86400000) + 1) / 7);
    return t.getUTCFullYear() + '-W' + String(wk).padStart(2, '0');
  }
};

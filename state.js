window.TuTien = window.TuTien || {};

TuTien.State = {
  data: null,
  activeBattle: null,
  currentTab: 'cultivate',
  muted: false,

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
        yeu_dan_co: 0
      },
      stats: { kills: 0, taps: 0, crafts: 0, forges: 0, enlightens: 0, breaks: 0, gathers: 0, rebirths: 0, herbs: 0, mines: 0, wanderKills: 0, gates: 0, flyTime: 0, poisonBest: 0, poiUsed: 0, bossKills: 0, tideClears: 0, tideKills: 0 },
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
        muted: false,
        quality: 'mid'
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
      stats: { ...base.stats, ...(parsed.stats || {}) },
      questTier: { ...base.questTier, ...(parsed.questTier || {}) },
      achievements: { ...base.achievements, ...(parsed.achievements || {}) },
      custom: { ...base.custom, ...(parsed.custom || {}) },
      logs: Array.isArray(parsed.logs) && parsed.logs.length ? parsed.logs.slice(0, 30) : base.logs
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
    const st = TuTien.Stats.getDerived();
    s.maxAge += st.dao.lifeStart;
    s.hp = st.maxHp;
    s.mp = st.maxMp;
  },

  save() {
    try {
      this.data.lastTick = Date.now();
      localStorage.setItem(TuTien.DATA.STORAGE_KEY, JSON.stringify(this.data));
      const el = document.getElementById('save-indicator');
      if (el) el.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span> Đã lưu';
    } catch (e) {
      const el = document.getElementById('save-indicator');
      if (el) el.innerHTML = '<span class="text-rose-400">Không lưu được</span>';
    }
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
    const t = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    this.data.logs.unshift({ t, msg, type });
    if (this.data.logs.length > 30) this.data.logs.pop();
  }
};

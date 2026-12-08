window.TuTien = window.TuTien || {};

// Mod dữ liệu: ghi đè bất kỳ bảng nào của TuTien.DATA, lưu trong localStorage.
TuTien.Mods = {
  KEY: 'vanco_tutien_3d_mods_v1',
  TABLES: ['REALMS', 'ARTS', 'SKILLS', 'ITEMS', 'EQUIP_TEMPLATES', 'ALCHEMY_RECIPES', 'FORMATIONS', 'PETS',
    'SECTS', 'DUNGEONS', 'QUESTS', 'ACHIEVEMENTS', 'TALENTS', 'TITLES', 'PLACES', 'ROOT_QUALITIES', 'ELEMENTS', 'DEMONS',
    'WORLD_SPOTS', 'PLACE_THEMES', 'REBIRTH_BONUSES', 'HAZARDS', 'WORLD_POIS', 'WORLD_NPCS', 'EQUIP_SETS', 'SECT_RANKS', 'COMPANIONS', 'NATAL_TREASURES', 'DAILY_QUEST_POOL', 'WEEKLY_QUEST_POOL'],
  defaults: {},

  read() {
    try { return JSON.parse(localStorage.getItem(this.KEY)) || {}; } catch (e) { return {}; }
  },
  write(o) {
    try { localStorage.setItem(this.KEY, JSON.stringify(o)); } catch (e) {}
  },

  init() {
    const D = TuTien.DATA;
    this.TABLES.forEach(t => { this.defaults[t] = JSON.parse(JSON.stringify(D[t])); });
    const mods = this.read();
    Object.keys(mods).forEach(t => { if (this.TABLES.includes(t)) D[t] = mods[t]; });
  },

  set(table, value) {
    const D = TuTien.DATA;
    if (!this.TABLES.includes(table)) throw new Error('Bảng không tồn tại: ' + table);
    const wantArr = Array.isArray(this.defaults[table]);
    const ok = wantArr ? Array.isArray(value) : (value && typeof value === 'object' && !Array.isArray(value));
    if (!ok) throw new Error(wantArr ? 'Bảng này phải là mảng [ ]' : 'Bảng này phải là đối tượng { }');
    if (table === 'REALMS' && value.length < 2) throw new Error('Cần ít nhất 2 cảnh giới');
    const prev = D[table];
    D[table] = value;
    try {
      TuTien.Stats.getDerived();
      TuTien.UI.renderCurrentTab();
    } catch (e) {
      D[table] = prev;
      try { TuTien.UI.renderCurrentTab(); } catch (_) {}
      throw new Error('Dữ liệu gây lỗi: ' + e.message);
    }
    const mods = this.read();
    mods[table] = value;
    this.write(mods);
  },

  reset(table) {
    TuTien.DATA[table] = JSON.parse(JSON.stringify(this.defaults[table]));
    const mods = this.read();
    delete mods[table];
    this.write(mods);
  }
};

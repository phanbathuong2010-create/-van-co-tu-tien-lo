window.TuTien = window.TuTien || {};

TuTien.Stats = {
  // 1.6.0: cộng dồn bonus Đạo Vận đã mua (cấp x per, tối đa maxLv). Bảng REBIRTH_BONUSES nằm trong data.js.
  daoVan(s) {
    const out = { xpPct: 0, hpPct: 0, mpPct: 0, atkPct: 0, defPct: 0, spdPct: 0, breakFlat: 0, karmaCut: 0, regen: 0, lifeStart: 0, keepArts: 0 };
    const lv = (s && s.daoVanLv) || {};
    (TuTien.DATA.REBIRTH_BONUSES || []).forEach(b => {
      const n = Math.min(b.maxLv || 0, Math.max(0, Math.floor(Number(lv[b.id])) || 0));
      if (n > 0 && Object.prototype.hasOwnProperty.call(out, b.stat)) out[b.stat] += (Number(b.per) || 0) * n;
    });
    return out;
  },

  // Đạo Vận nhận được khi Luân Hồi, theo cảnh giới đạt được lúc hết thọ.
  daoVanGain(realmIdx) {
    const R = TuTien.DATA.REBIRTH_RULES || {};
    return Math.max(1, Math.floor(Math.pow(Math.max(0, realmIdx) + 1, R.gainPow || 1.35)));
  },

  // Số công pháp được giữ lại khi Luân Hồi.
  keepSlots(s) {
    const R = TuTien.DATA.REBIRTH_RULES || {};
    return Math.max(1, Math.floor((R.baseKeep == null ? 1 : R.baseKeep) + this.daoVan(s).keepArts));
  },

  _cacheKey: null,
  _cacheVal: null,
  invalidate() { this._cacheKey = null; this._cacheVal = null; },

  _buildCacheKey(s) {
    const cg = TuTien.Time ? TuTien.Time.getCanhGio() : null;
    const mp = TuTien.Time ? TuTien.Time.getMoonPhase() : null;
    const inVein = (TuTien.World && TuTien.World.inVein) ? 1 : 0;
    const eq = s.equipped || {};
    const oe = s.ownedEquip || {};
    let eqKey = '';
    for (const k in eq) {
      const id = eq[k];
      if (!id) continue;
      const o = oe[id];
      eqKey += k + ':' + id + '@' + (o ? o.lv : 0) + '[' + (o && Array.isArray(o.sockets) ? o.sockets.join(',') : '') + '];';
    }
    let artKey = '';
    for (const k in (s.arts || {})) if (s.arts[k]) artKey += k + ':' + s.arts[k] + ',';
    let dvKey = '';
    for (const k in (s.daoVanLv || {})) if (s.daoVanLv[k]) dvKey += k + ':' + s.daoVanLv[k] + ',';
    const nt = s.natalTreasure || {};
    const cp = s.companions || {};
    const ab = s.caveAbode || {};
    const cu = s.custom || {};
    return [
      s.realmIdx, s.rootIdx, s.talentId, s.titleId, s.placeId, s.element,
      s.comprehension, s.karma, s.breakBonus, s.isMeditating ? 1 : 0,
      s.activePet || '', s.activeFormation || '', s.sect || '', s.sectContribution || 0,
      nt.id || '', nt.lv || 0, cp.active || '', (cp.affinity && cp.active ? cp.affinity[cp.active] || 0 : 0),
      ab.spirit || 0, cu.xpMult || 1, cu.godMode ? 1 : 0,
      inVein, cg ? cg.name : '', mp ? (mp.isFull ? 1 : 0) : 0,
      eqKey, artKey, dvKey
    ].join('|');
  },

  getDerived() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const cKey = this._buildCacheKey(s);
    if (cKey === this._cacheKey && this._cacheVal) return this._cacheVal;
    const realm = D.REALMS[s.realmIdx] || D.REALMS[0];
    const root = D.ROOT_QUALITIES[s.rootIdx] || D.ROOT_QUALITIES[0];
    const talent = D.TALENTS.find(t => t.id === s.talentId) || D.TALENTS[0];
    const title = D.TITLES.find(t => t.id === s.titleId) || D.TITLES[0];
    const place = D.PLACES.find(p => p.id === s.placeId) || D.PLACES[0];
    const dao = this.daoVan(s);

    let maxHp = realm.hp;
    let maxMp = realm.mp;
    let atk = realm.atk + (title.bonus.atk || 0);
    let def = realm.def + (title.bonus.def || 0);
    let spd = realm.spd + (title.bonus.spd || 0);
    let artXpMult = 1.0 + (title.bonus.xpPct || 0) + dao.xpPct;
    let karmaCut = dao.karmaCut;
    let regen = dao.regen;

    // Công pháp
    for (const art of D.ARTS) {
      const lv = s.arts[art.id] || 0;
      if (lv > 0) {
        const elMatch = art.el === s.element ? 1.2 : 1.0;
        artXpMult += art.xpMult * lv * elMatch;
        maxHp += art.hp * lv;
        maxMp += art.mp * lv;
        atk += Math.round(art.atk * lv * elMatch);
        def += Math.round(art.def * lv * elMatch);
        spd += art.spd * lv;
        karmaCut += (art.karmaCut || 0) * lv;
        regen += (art.regen || 0) * lv;
      }
    }

    // Trang bị + Ngọc khảm + Bộ trang bị
    const setCounts = {};
    for (const slot of Object.keys(D.EQUIP_SLOTS)) {
      const eqId = s.equipped[slot];
      if (!eqId) continue;
      const tpl = D.EQUIP_TEMPLATES.find(e => e.id === eqId);
      const owned = s.ownedEquip[eqId];
      if (tpl && owned) {
        const upMult = 1 + (owned.lv || 0) * 0.15;
        atk += Math.round(tpl.atk * upMult);
        def += Math.round(tpl.def * upMult);
        spd += Math.round(tpl.spd * upMult);
        maxHp += Math.round(tpl.hp * upMult);
        maxMp += Math.round(tpl.mp * upMult);
        if (tpl.setId) setCounts[tpl.setId] = (setCounts[tpl.setId] || 0) + 1;
        (Array.isArray(owned.sockets) ? owned.sockets : []).forEach(gid => {
          const g = D.ITEMS[gid];
          if (!g) return;
          atk += g.atk || 0; def += g.def || 0; spd += g.spd || 0; maxHp += g.hp || 0; maxMp += g.mp || 0;
        });
      }
    }
    let setAtkPct = 0, setDefPct = 0, setHpPct = 0, setMpPct = 0;
    Object.keys(setCounts).forEach(sid => {
      const stDef = D.EQUIP_SETS && D.EQUIP_SETS[sid];
      const cnt = setCounts[sid];
      if (!stDef) return;
      [cnt >= 2 ? stDef.b2 : null, cnt >= 4 ? stDef.b4 : null].forEach(b => {
        if (!b) return;
        setAtkPct += b.atkPct || 0; setDefPct += b.defPct || 0; setHpPct += b.hpPct || 0; setMpPct += b.mpPct || 0;
        artXpMult += b.xpPct || 0;
      });
    });

    // Linh thú (gồm cả thú thu phục ngoài hoang dã)
    if (s.activePet) {
      const pet = D.PETS.find(p => p.id === s.activePet) || (s.capturedPets && s.capturedPets[s.activePet]);
      if (pet) {
        atk += pet.atk || 0;
        def += pet.def || 0;
        artXpMult += pet.xpPct || 0;
      }
    }

    // Bản Mệnh Pháp Bảo
    let natalSkill = null;
    if (s.natalTreasure && s.natalTreasure.id) {
      const nt = (D.NATAL_TREASURES || []).find(x => x.id === s.natalTreasure.id);
      if (nt) {
        const lv = Math.max(1, Math.min(10, s.natalTreasure.lv || 1));
        maxHp += (nt.hp || 0) * lv;
        maxMp += (nt.mp || 0) * lv;
        atk += (nt.atk || 0) * lv;
        def += (nt.def || 0) * lv;
        if (nt.id === 'cuu_pham_lien') artXpMult += 0.08 * (1 + (lv - 1) * 0.15);
        natalSkill = nt;
      }
    }

    // Đạo Lữ đồng hành
    if (s.companions && s.companions.active) {
      const cp = (D.COMPANIONS || []).find(x => x.id === s.companions.active);
      const aff = (s.companions.affinity && s.companions.affinity[s.companions.active]) || 0;
      if (cp) {
        const tier = Math.floor(aff / 25) + 1;
        if (cp.id === 'to_thanh_tuyet') artXpMult += 0.05 * tier;
        else if (cp.id === 'luc_vo_song') atk = Math.round(atk * (1 + 0.04 * tier));
        else if (cp.id === 'mac_ly') def = Math.round(def * (1 + 0.04 * tier));
      }
    }

    // Động Phủ (Tụ Linh Trận)
    const abode = s.caveAbode || {};
    if (abode.spirit > 0) artXpMult += abode.spirit * 0.05;

    // Thiên phú
    if (talent.atkPct) atk = Math.round(atk * (1 + talent.atkPct));
    if (talent.spdPct) spd = Math.round(spd * (1 + talent.spdPct));
    if (talent.mpPct) maxMp = Math.round(maxMp * (1 + talent.mpPct));
    if (talent.xpPct) artXpMult += talent.xpPct;

    // Trận pháp
    if (s.activeFormation) {
      const fm = D.FORMATIONS.find(f => f.id === s.activeFormation);
      if (fm) {
        artXpMult += fm.xpPct;
        atk = Math.round(atk * (1 + fm.atkPct));
        def = Math.round(def * (1 + fm.defPct));
      }
    }

    // Tông môn
    if (s.sect) {
      const sectBonus = 0.08 + Math.min(0.25, (s.sectContribution || 0) * 0.0005);
      const sectObj = D.SECTS.find(x => x.id === s.sect);
      if (sectObj) {
        if (sectObj.bonusType === 'atk') atk = Math.round(atk * (1 + sectBonus));
        if (sectObj.bonusType === 'def') def = Math.round(def * (1 + sectBonus));
        if (sectObj.bonusType === 'xp') artXpMult += sectBonus;
        if (sectObj.bonusType === 'mp') { maxMp = Math.round(maxMp * (1 + sectBonus)); artXpMult += sectBonus * 0.5; }
      }
    }

    // Đạo Vận: bonus vĩnh viễn từ Luân Hồi (tu vi, tâm ma, hồi phục đã cộng ở trên)
    if (dao.atkPct) atk = Math.round(atk * (1 + dao.atkPct));
    if (dao.defPct) def = Math.round(def * (1 + dao.defPct));
    if (dao.spdPct) spd = Math.round(spd * (1 + dao.spdPct));
    if (dao.hpPct) maxHp = Math.round(maxHp * (1 + dao.hpPct));
    if (dao.mpPct) maxMp = Math.round(maxMp * (1 + dao.mpPct));

    if (setAtkPct) atk = Math.round(atk * (1 + setAtkPct));
    if (setDefPct) def = Math.round(def * (1 + setDefPct));
    if (setHpPct) maxHp = Math.round(maxHp * (1 + setHpPct));
    if (setMpPct) maxMp = Math.round(maxMp * (1 + setMpPct));

    const timeXp = TuTien.Time ? (TuTien.Time.getCanhGio().xpMult + TuTien.Time.getMoonPhase().xpMult) : 0;
    artXpMult += timeXp;

    const IDLE_DIV = 5; // Treo máy (tu vi tự chảy mỗi giây + bế quan ngoại tuyến) chỉ nhận 1/5; thao tác chủ động giữ nguyên
    const basePerSec = 2.5 * (1 + s.realmIdx * 0.5) / IDLE_DIV;
    const compMult = 1 + s.comprehension * 0.015;
    const medMult = s.isMeditating ? 1.5 : 0.7;
    const veinMult = (TuTien.World && TuTien.World.inVein) ? (D.PLACES.findIndex(p => p.id === s.placeId) >= 2 ? 3.0 : 2.0) : 1.0;
    const customMult = s.custom.xpMult || 1.0;
    const xpPerSec = basePerSec * root.mult * place.mult * artXpMult * compMult * medMult * veinMult * customMult;

    // Tỷ lệ đột phá tính theo độ khó của cảnh giới SẮP VÀO (khớp với Độ Kiếp của cảnh giới đó)
    const nxt = D.REALMS[s.realmIdx + 1] || realm;
    const rawBreakRate = nxt.baseRate + root.rateBonus + (s.comprehension * 0.25) + (talent.breakBonus || 0) + s.breakBonus + dao.breakFlat - s.karma;
    const breakRate = s.custom.godMode ? 100 : Math.max(5, Math.min(99, Math.round(rawBreakRate)));

    const res = {
      realm, root, talent, title, place, dao, maxHp, maxMp, atk, def, spd, xpPerSec, xpActive: xpPerSec * IDLE_DIV, breakRate, veinMult, natalSkill,
      nextRealm: nxt, karmaMult: Math.max(0.3, 1 - karmaCut), regenMult: 1 + regen
    };
    this._cacheKey = cKey;
    this._cacheVal = res;
    return res;
  }
};

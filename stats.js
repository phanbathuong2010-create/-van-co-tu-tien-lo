window.TuTien = window.TuTien || {};

TuTien.Stats = {
  getDerived() {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const realm = D.REALMS[s.realmIdx] || D.REALMS[0];
    const root = D.ROOT_QUALITIES[s.rootIdx] || D.ROOT_QUALITIES[0];
    const talent = D.TALENTS.find(t => t.id === s.talentId) || D.TALENTS[0];
    const title = D.TITLES.find(t => t.id === s.titleId) || D.TITLES[0];
    const place = D.PLACES.find(p => p.id === s.placeId) || D.PLACES[0];

    let maxHp = realm.hp;
    let maxMp = realm.mp;
    let atk = realm.atk + (title.bonus.atk || 0);
    let def = realm.def + (title.bonus.def || 0);
    let spd = realm.spd + (title.bonus.spd || 0);
    let artXpMult = 1.0 + (title.bonus.xpPct || 0);
    let karmaCut = 0;
    let regen = 0;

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

    // Trang bị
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
      }
    }

    // Linh thú
    if (s.activePet) {
      const pet = D.PETS.find(p => p.id === s.activePet);
      if (pet) {
        atk += pet.atk;
        def += pet.def;
        artXpMult += pet.xpPct;
      }
    }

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

    const basePerSec = 2.5 * (1 + s.realmIdx * 0.5);
    const compMult = 1 + s.comprehension * 0.015;
    const medMult = s.isMeditating ? 1.5 : 0.7;
    const customMult = s.custom.xpMult || 1.0;
    const xpPerSec = basePerSec * root.mult * place.mult * artXpMult * compMult * medMult * customMult;

    // Tỷ lệ đột phá tính theo độ khó của cảnh giới SẮP VÀO (khớp với Độ Kiếp của cảnh giới đó)
    const nxt = D.REALMS[s.realmIdx + 1] || realm;
    const rawBreakRate = nxt.baseRate + root.rateBonus + (s.comprehension * 0.25) + (talent.breakBonus || 0) + s.breakBonus - s.karma;
    const breakRate = s.custom.godMode ? 100 : Math.max(5, Math.min(99, Math.round(rawBreakRate)));

    return {
      realm, root, talent, title, place, maxHp, maxMp, atk, def, spd, xpPerSec, breakRate,
      nextRealm: nxt, karmaMult: Math.max(0.3, 1 - karmaCut), regenMult: 1 + regen
    };
  }
};

window.TuTien = window.TuTien || {};

TuTien.Systems = {
  upgradeArt(artId) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const art = D.ARTS.find(a => a.id === artId);
    if (!art) return;

    const lv = s.arts[artId] || 0;
    if (lv >= art.maxLv) {
      TuTien.UI.toast('Công pháp đã đạt tầng tối đa!', 'amber');
      return;
    }
    if (!s.custom.godMode) {
      if (s.realmIdx < art.minRealm) {
        TuTien.UI.toast(`Cần cảnh giới ${D.REALMS[art.minRealm].name}!`, 'rose');
        return;
      }
      if (s.comprehension < art.minComp) {
        TuTien.UI.toast(`Cần Ngộ tính đạt ${art.minComp}!`, 'rose');
        return;
      }
      if (art.pre && (s.arts[art.pre.id] || 0) < art.pre.lv) {
        const preArt = D.ARTS.find(x => x.id === art.pre.id);
        TuTien.UI.toast(`Cần ${preArt.name} đạt Tầng ${art.pre.lv} trước!`, 'rose');
        return;
      }
    }

    const cost = Math.round(art.baseCost * Math.pow(1.45, lv));
    if (s.stones < cost && !s.custom.godMode) {
      TuTien.UI.toast(`Không đủ Linh thạch (cần ${cost})!`, 'rose');
      return;
    }
    if (!s.custom.godMode) s.stones -= cost;
    s.arts[artId] = lv + 1;
    TuTien.State.addLog(`Lĩnh ngộ ${art.name} lên Tầng ${lv + 1}.`, 'good');
    TuTien.UI.toast(`${art.name} lên Tầng ${lv + 1}!`, 'emerald');
    TuTien.Scene3D.triggerBurst(D.ELEMENTS[art.el].hex, 2.5);
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  equipItem(eqId) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const tpl = D.EQUIP_TEMPLATES.find(e => e.id === eqId);
    if (!tpl || !s.ownedEquip[eqId]) return;
    s.equipped[tpl.slot] = s.equipped[tpl.slot] === eqId ? null : eqId;
    TuTien.Scene3D.rebuildCharacter();
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  buyEquip(eqId) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const tpl = D.EQUIP_TEMPLATES.find(e => e.id === eqId);
    if (!tpl || s.ownedEquip[eqId]) return;
    if (s.stones < tpl.price && !s.custom.godMode) {
      TuTien.UI.toast(`Cần ${tpl.price} Linh thạch!`, 'rose');
      return;
    }
    if (!s.custom.godMode) s.stones -= tpl.price;
    s.ownedEquip[eqId] = { lv: 0 };
    s.equipped[tpl.slot] = eqId;
    TuTien.State.addLog(`Thu nhận & trang bị ${tpl.name}.`, 'good');
    TuTien.UI.toast(`Đã sở hữu ${tpl.name}!`, 'amber');
    TuTien.Scene3D.rebuildCharacter();
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  enhanceEquip(eqId) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const tpl = D.EQUIP_TEMPLATES.find(e => e.id === eqId);
    const owned = s.ownedEquip[eqId];
    if (!tpl || !owned) return;
    if (owned.lv >= 12) {
      TuTien.UI.toast('Trang bị đã cường hóa tối đa (+12)!', 'amber');
      return;
    }
    const stoneCost = Math.round(tpl.price * 0.45 * (owned.lv + 1));
    const oreCost = 1 + Math.floor(owned.lv / 2);
    if (!s.custom.godMode && (s.stones < stoneCost || (s.bag.tinh_thiet || 0) < oreCost)) {
      TuTien.UI.toast(`Cần ${stoneCost} Linh thạch & ${oreCost} Huyền Thiết Khoáng!`, 'rose');
      return;
    }
    if (!s.custom.godMode) {
      s.stones -= stoneCost;
      s.bag.tinh_thiet = Math.max(0, (s.bag.tinh_thiet || 0) - oreCost);
    }
    owned.lv += 1;
    s.stats.forges = (s.stats.forges || 0) + 1;
    TuTien.UI.toast(`Cường hóa ${tpl.name} lên +${owned.lv}!`, 'amber');
    TuTien.Scene3D.triggerBurst(tpl.color, 2.4);
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  useItem(itemId) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const item = D.ITEMS[itemId];
    if (!item || (s.bag[itemId] || 0) <= 0) return;
    const stats = TuTien.Stats.getDerived();

    if (item.effect === 'xp') {
      if (s.xp >= stats.realm.reqXp) {
        TuTien.UI.toast('Tu vi đã viên mãn, hãy Đột Phá trước khi dùng đan!', 'amber');
        return;
      }
      s.bag[itemId] -= 1;
      const gain = Math.round(item.val * (1 + s.realmIdx * 0.35));
      s.xp = Math.min(stats.realm.reqXp, s.xp + gain);
      TuTien.UI.toast(`+${gain.toLocaleString('vi-VN')} Tu vi!`, 'emerald');
    } else if (item.effect === 'heal') {
      if (s.hp >= stats.maxHp) {
        TuTien.UI.toast('Sinh lực đã đầy!', 'sky');
        return;
      }
      s.bag[itemId] -= 1;
      const h = Math.round(stats.maxHp * item.val);
      s.hp = Math.min(stats.maxHp, s.hp + h);
      TuTien.UI.toast(`Hồi +${h.toLocaleString('vi-VN')} Sinh lực!`, 'emerald');
    } else if (item.effect === 'mp') {
      if (s.mp >= stats.maxMp) {
        TuTien.UI.toast('Linh lực đã đầy!', 'sky');
        return;
      }
      s.bag[itemId] -= 1;
      const m = Math.round(stats.maxMp * item.val);
      s.mp = Math.min(stats.maxMp, s.mp + m);
      TuTien.UI.toast(`Hồi +${m.toLocaleString('vi-VN')} Linh lực!`, 'sky');
    } else if (item.effect === 'break') {
      if (s.breakBonus >= 50) {
        TuTien.UI.toast('Tỷ lệ cộng thêm từ đan dược đã đạt tối đa (+50%)!', 'amber');
        return;
      }
      s.bag[itemId] -= 1;
      s.breakBonus = Math.min(50, s.breakBonus + item.val);
      TuTien.UI.toast(`Tỷ lệ đột phá +${item.val}%!`, 'amber');
    } else if (item.effect === 'karma') {
      if (s.karma <= 0) {
        TuTien.UI.toast('Đạo tâm thanh tịnh, không cần dùng Thanh Tâm Đan!', 'sky');
        return;
      }
      s.bag[itemId] -= 1;
      s.karma = 0;
      TuTien.UI.toast('Tâm ma đã tiêu tán hoàn toàn!', 'emerald');
    } else if (item.effect === 'root') {
      if (s.rootIdx >= D.ROOT_QUALITIES.length - 1) {
        TuTien.UI.toast('Linh căn đã đạt cực phẩm Hỗn Độn!', 'amber');
        return;
      }
      s.bag[itemId] -= 1;
      s.rootIdx += 1;
      TuTien.UI.toast(`Linh căn thăng phẩm: ${D.ROOT_QUALITIES[s.rootIdx].name}!`, 'amber');
    } else if (item.effect === 'comp') {
      s.bag[itemId] -= 1;
      s.comprehension += item.val;
      TuTien.UI.toast(`Ngộ tính tăng +${item.val}!`, 'sky');
    } else if (item.effect === 'life') {
      // Diên Thọ Đan: cộng val x thọ nguyên của cảnh giới (ít nhất 30 năm), tối đa gấp đôi thọ nguyên cảnh giới.
      const life = stats.realm.lifespan || 0;
      const cap = Math.round(life * 2);
      if (s.maxAge >= cap && !s.custom.godMode) {
        TuTien.UI.toast(`Thọ nguyên đã chạm giới hạn của cảnh giới (${cap.toLocaleString('vi-VN')} năm). Hãy đột phá để kéo dài thêm!`, 'amber');
        return;
      }
      s.bag[itemId] -= 1;
      const gain = Math.max(1, Math.min(Math.max(30, Math.round(life * item.val)), s.custom.godMode ? Infinity : cap - s.maxAge));
      s.maxAge += gain;
      TuTien.State.addLog(`Dùng ${item.name}, thọ nguyên +${gain.toLocaleString('vi-VN')} năm.`, 'good');
      TuTien.UI.toast(`Thọ nguyên +${gain.toLocaleString('vi-VN')} năm!`, 'emerald');
    }

    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  buyItem(itemId) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const item = D.ITEMS[itemId];
    if (!item || item.price <= 0) return;
    if (s.stones < item.price && !s.custom.godMode) {
      TuTien.UI.toast(`Cần ${item.price} Linh thạch!`, 'rose');
      return;
    }
    if (!s.custom.godMode) s.stones -= item.price;
    s.bag[itemId] = (s.bag[itemId] || 0) + 1;
    TuTien.UI.toast(`Đã mua 1 ${item.name}!`, 'sky');
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  craftPill(recipeId) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const rec = D.ALCHEMY_RECIPES.find(r => r.id === recipeId);
    if (!rec) return;
    const stats = TuTien.Stats.getDerived();

    if (!s.custom.godMode) {
      if (s.realmIdx < rec.minRealm) {
        TuTien.UI.toast(`Cần đạt ${D.REALMS[rec.minRealm].name}!`, 'rose');
        return;
      }
      if (s.stones < rec.stoneCost) {
        TuTien.UI.toast(`Thiếu ${rec.stoneCost} Linh thạch!`, 'rose');
        return;
      }
      for (const [mat, qty] of Object.entries(rec.req)) {
        if ((s.bag[mat] || 0) < qty) {
          TuTien.UI.toast(`Thiếu ${D.ITEMS[mat].name}!`, 'rose');
          return;
        }
      }
      s.stones -= rec.stoneCost;
      for (const [mat, qty] of Object.entries(rec.req)) s.bag[mat] -= qty;
    }

    const rate = Math.min(99, rec.baseSuccess + Math.floor(s.comprehension * 0.4) + (stats.talent.craftBonus || 0));
    if (s.custom.godMode || Math.random() * 100 <= rate) {
      s.bag[rec.output] = (s.bag[rec.output] || 0) + 1;
      s.stats.crafts = (s.stats.crafts || 0) + 1;
      TuTien.UI.toast(`Luyện thành công ${D.ITEMS[rec.output].name}!`, 'emerald');
    } else {
      TuTien.UI.toast('Luyện đan thất bại!', 'rose');
    }
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  activateFormation(fmId) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const fm = D.FORMATIONS.find(f => f.id === fmId);
    if (!fm) return;
    if (!s.ownedFormations[fmId]) {
      if (!s.custom.godMode) {
        if (s.stones < fm.cost || (s.bag.linh_tinh || 0) < (fm.reqMat.linh_tinh || 0)) {
          TuTien.UI.toast(`Cần ${fm.cost} Linh thạch & ${fm.reqMat.linh_tinh} Ngũ Hành Linh Tinh!`, 'rose');
          return;
        }
        s.stones -= fm.cost;
        s.bag.linh_tinh -= fm.reqMat.linh_tinh;
      }
      s.ownedFormations[fmId] = true;
    }
    s.activeFormation = s.activeFormation === fmId ? null : fmId;
    TuTien.Scene3D.rebuildCharacter();
    TuTien.UI.toast(s.activeFormation ? `Đã bày ${fm.name}!` : 'Đã thu hồi trận pháp.', 'emerald');
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  adoptPet(petId) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const pet = D.PETS.find(p => p.id === petId);
    if (!pet) return;
    if (!s.ownedPets[petId]) {
      if (s.stones < pet.cost && !s.custom.godMode) {
        TuTien.UI.toast(`Cần ${pet.cost} Linh thạch để thu phục!`, 'rose');
        return;
      }
      if (!s.custom.godMode) s.stones -= pet.cost;
      s.ownedPets[petId] = true;
    }
    s.activePet = s.activePet === petId ? null : petId;
    TuTien.Scene3D.rebuildCharacter();
    TuTien.UI.toast(s.activePet ? `Linh thú ${pet.name} xuất chiến!` : 'Đã thu hồi linh thú.', 'amber');
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  joinSect(sectId) {
    const s = TuTien.State.data;
    // Nộp Tông Môn Lệnh Bài (nếu có) để khởi đầu với nhiều điểm cống hiến hơn.
    const hasToken = (s.bag.lenh_bai_tong || 0) > 0;
    if (hasToken) s.bag.lenh_bai_tong -= 1;
    s.sect = sectId;
    s.sectContribution = hasToken ? 50 : 20;
    const sect = TuTien.DATA.SECTS.find(x => x.id === sectId);
    TuTien.State.addLog(`Gia nhập ${sect ? sect.name : sectId}!`, 'good');
    TuTien.UI.toast(`Chào mừng gia nhập ${sect ? sect.name : sectId}!`, 'amber');
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  claimQuest(questId) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const q = D.QUESTS.find(x => x.id === questId);
    if (!q) return;
    const tier = s.questTier[questId] || 0;
    const goal = q.goal * (tier + 1);
    if ((s.stats[q.stat] || 0) < goal) return;

    const stats = TuTien.Stats.getDerived();
    const stoneReward = q.stone * (tier + 1);
    const xpReward = Math.round(stats.realm.reqXp * q.xpPct);
    s.stones += stoneReward;
    s.xp = Math.min(stats.realm.reqXp, s.xp + xpReward);
    s.questTier[questId] = tier + 1;
    TuTien.UI.toast(`Hoàn thành ${q.name}: +${stoneReward} Đá, +${xpReward} Tu vi!`, 'amber');
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  // 1.6.0: giá cấp kế của một bonus Đạo Vận = cost[0] + cost[1] x cấp hiện tại.
  daoVanCost(b, lv) {
    const c = b.cost || [1, 1];
    return Math.max(1, Math.round((c[0] || 1) + (c[1] || 0) * lv));
  },

  buyDaoVan(bonusId) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const b = (D.REBIRTH_BONUSES || []).find(x => x.id === bonusId);
    if (!b) return;
    const lv = (s.daoVanLv && s.daoVanLv[bonusId]) || 0;
    if (lv >= b.maxLv) {
      TuTien.UI.toast(`${b.name} đã đạt cấp tối đa!`, 'amber');
      return;
    }
    const cost = this.daoVanCost(b, lv);
    if ((s.daoVan || 0) < cost && !s.custom.godMode) {
      TuTien.UI.toast(`Cần ${cost} Đạo Vận (hiện có ${s.daoVan || 0})!`, 'rose');
      return;
    }
    if (!s.custom.godMode) s.daoVan -= cost;
    s.daoVanLv = { ...(s.daoVanLv || {}), [bonusId]: lv + 1 };
    TuTien.State.addLog(`Lĩnh ngộ ${b.name} lên cấp ${lv + 1}.`, 'good');
    TuTien.UI.toast(`${b.name} lên cấp ${lv + 1}!`, 'amber');
    TuTien.Scene3D.triggerBurst(0xfacc15, 2.2);
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  achDone(a) {
    const s = TuTien.State.data;
    const c = a.cond || {};
    if (c.type === 'realm') return s.realmIdx >= c.value;
    if (c.type === 'stat') return (s.stats[c.key] || 0) >= c.value;
    if (c.type === 'stats_sum') return (c.keys || []).reduce((n, k) => n + (s.stats[k] || 0), 0) >= c.value;
    return false;
  },

  claimAchievement(achId) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const ach = D.ACHIEVEMENTS.find(x => x.id === achId);
    if (!ach || s.achievements[achId] || !this.achDone(ach)) return;
    s.achievements[achId] = true;
    s.stones += ach.rewardStone;
    TuTien.UI.toast(`Đạt thành tựu ${ach.name}: +${ach.rewardStone} Linh thạch!`, 'amber');
    TuTien.State.save();
    TuTien.UI.renderAll();
  }
};

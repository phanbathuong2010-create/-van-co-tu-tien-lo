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
      if (art.sectReq) {
        if (s.sect !== art.sectReq) { TuTien.UI.toast('Chỉ đệ tử bổn tông mới tu luyện được công pháp này!', 'rose'); return; }
        if ((s.sectRank || 0) < (art.minRank || 0)) { TuTien.UI.toast('Chức vụ tông môn chưa đủ để tu luyện!', 'rose'); return; }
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
    } else if (item.effect === 'cure') {
      if (TuTien.State.activeBattle && !TuTien.State.activeBattle.finished) { TuTien.Combat.cureStatus(); return; }
      TuTien.UI.toast('Dùng trong trận để giải trừ Độc, Bỏng, Băng, Choáng!', 'sky');
      return;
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

  getMarketMult(itemId) {
    const item = TuTien.DATA.ITEMS[itemId];
    if (!item || item.cat !== 'material') return 1;
    const today = TuTien.Time ? TuTien.Time.todayKey() : '2026-01-01';
    let h = 7;
    for (const ch of (today + itemId)) h = (h * 31 + ch.charCodeAt(0)) % 100000;
    return 0.8 + (h % 41) / 100;
  },

  getMarketPrice(itemId) {
    const item = TuTien.DATA.ITEMS[itemId];
    if (!item || item.price <= 0) return 0;
    return Math.max(1, Math.round(item.price * this.getMarketMult(itemId)));
  },

  buyItem(itemId) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const item = D.ITEMS[itemId];
    if (!item || item.price <= 0) return;
    const price = this.getMarketPrice(itemId);
    if (s.stones < price && !s.custom.godMode) {
      TuTien.UI.toast(`Cần ${price} Linh thạch!`, 'rose');
      return;
    }
    if (!s.custom.godMode) s.stones -= price;
    s.bag[itemId] = (s.bag[itemId] || 0) + 1;
    TuTien.UI.toast(`Đã mua 1 ${item.name} (${price} Đá)!`, 'sky');
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  priceTrend(id) {
    const it = TuTien.DATA.ITEMS[id], mp = this.getMarketPrice ? this.getMarketPrice(id) : (it && it.price);
    if (!it || !it.price || !mp) return '';
    const p = Math.round((mp / it.price - 1) * 100);
    if (Math.abs(p) < 3) return '';
    return p < 0 ? ` <span class="text-emerald-200">▼${-p}% Rẻ</span>` : ` <span class="text-rose-200">▲${p}% Cao</span>`;
  },

  sellItem(itemId, qty = 1, ok = false) {
    const D = TuTien.DATA, s = TuTien.State.data, item = D.ITEMS[itemId];
    const have = s.bag[itemId] || 0;
    if (!item || item.price <= 0 || have <= 0) return;
    const n = Math.min(have, Math.max(1, qty));
    const unit = Math.max(1, Math.floor(item.price * 0.4));
    if (!ok && (/ngoc_tuy|thien_loi_tinh|dot_?pha/i.test(itemId) || /Đột Phá|Ngọc Tủy|Thiên Lôi/i.test(item.name))) {
      TuTien.UI.openModal('Xác nhận bán', `<div class="text-xs text-slate-200">Bán ${n} ${item.name} lấy ${(unit * n).toLocaleString('vi-VN')} Đá? Đây là vật phẩm quý, khó kiếm lại.</div>`, [
        { label: 'Bán', cls: 'bg-rose-600 text-white', onClick: () => { TuTien.UI.closeModal(); this.sellItem(itemId, n, true); } },
        { label: 'Hủy', cls: 'bg-slate-700 text-white', onClick: () => TuTien.UI.closeModal() }
      ]);
      return;
    }
    s.bag[itemId] -= n;
    s.stones += unit * n;
    TuTien.UI.toast(`Đã bán ${n} ${item.name} (+${(unit * n).toLocaleString('vi-VN')} Đá)!`, 'amber');
    TuTien.State.save();
    TuTien.UI.renderAll();
  },

  craftPill(recipeId, times = 1) {
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    const rec = D.ALCHEMY_RECIPES.find(r => r.id === recipeId);
    if (!rec) return;
    const stats = TuTien.Stats.getDerived(), god = s.custom.godMode;
    if (!god && s.realmIdx < rec.minRealm) { TuTien.UI.toast(`Cần đạt ${D.REALMS[rec.minRealm].name}!`, 'rose'); return; }
    const abodeAlch = ((s.caveAbode && s.caveAbode.alchemy) || 0) * 3;
    const rate = Math.min(99, rec.baseSuccess + Math.floor(s.comprehension * 0.4) + (stats.talent.craftBonus || 0) + abodeAlch);
    const max = god ? Math.min(10, times === 'all' ? 10 : times) : (times === 'all' ? 999 : Math.max(1, times | 0));
    let ok = 0, fail = 0;
    for (let i = 0; i < max; i++) {
      if (!god) {
        if (s.stones < rec.stoneCost) { if (!i) { TuTien.UI.toast(`Thiếu ${rec.stoneCost} Linh thạch!`, 'rose'); return; } break; }
        const miss = Object.entries(rec.req).find(([m, q]) => (s.bag[m] || 0) < q);
        if (miss) { if (!i) { TuTien.UI.toast(`Thiếu ${D.ITEMS[miss[0]].name}!`, 'rose'); return; } break; }
        s.stones -= rec.stoneCost;
        for (const [m, q] of Object.entries(rec.req)) s.bag[m] -= q;
      }
      if (god || Math.random() * 100 <= rate) { s.bag[rec.output] = (s.bag[rec.output] || 0) + 1; s.stats.crafts = (s.stats.crafts || 0) + 1; ok++; } else fail++;
    }
    const nm = D.ITEMS[rec.output].name;
    if (ok + fail === 1) TuTien.UI.toast(ok ? `Luyện thành công ${nm}!` : 'Luyện đan thất bại!', ok ? 'emerald' : 'rose');
    else TuTien.UI.toast(`Luyện ${ok + fail} lần: ${ok} thành công${fail ? `, ${fail} thất bại` : ''} (+${ok} ${nm})`, ok ? 'emerald' : 'rose');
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
    const pet = D.PETS.find(p => p.id === petId) || (s.capturedPets && s.capturedPets[petId]);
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
    if (c.type === 'explore') return Object.keys(s.fogRewarded || {}).length >= c.value;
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

  ,
  socketGem(eqId, gemId) {
    const D = TuTien.DATA, s = TuTien.State.data, U = TuTien.UI;
    const tpl = D.EQUIP_TEMPLATES.find(e => e.id === eqId), owned = s.ownedEquip[eqId], gem = D.ITEMS[gemId];
    if (!tpl || !owned || !gem || gem.cat !== 'gem' || (s.bag[gemId] || 0) <= 0) return;
    if (!Array.isArray(owned.sockets)) owned.sockets = [];
    const maxS = tpl.sockets || 0;
    if (owned.sockets.length >= maxS) { U.toast(`Trang bị chỉ có ${maxS} ô khảm!`, 'rose'); return; }
    s.bag[gemId] -= 1;
    owned.sockets.push(gemId);
    U.toast(`Đã khảm ${gem.name} vào ${tpl.name}!`, 'emerald');
    TuTien.State.save(); U.renderAll();
  },

  unsocketGem(eqId, idx) {
    const s = TuTien.State.data, owned = s.ownedEquip[eqId];
    if (!owned || !Array.isArray(owned.sockets) || !owned.sockets[idx]) return;
    const gid = owned.sockets.splice(idx, 1)[0];
    s.bag[gid] = (s.bag[gid] || 0) + 1;
    TuTien.UI.toast(`Đã tháo ${(TuTien.DATA.ITEMS[gid] || {}).name || gid}.`, 'sky');
    TuTien.State.save(); TuTien.UI.renderAll();
  },

  promoteSectRank() {
    const D = TuTien.DATA, s = TuTien.State.data, U = TuTien.UI;
    if (!s.sect) return;
    const cur = s.sectRank || 0, nxt = D.SECT_RANKS[cur + 1];
    if (!nxt) { U.toast('Đã đạt chức vụ cao nhất!', 'amber'); return; }
    if ((s.sectContribution || 0) < nxt.minContrib && !s.custom.godMode) { U.toast(`Cần ${nxt.minContrib} điểm cống hiến!`, 'rose'); return; }
    if (s.realmIdx < nxt.minRealm && !s.custom.godMode) { U.toast(`Cần đạt ${D.REALMS[nxt.minRealm].name}!`, 'rose'); return; }
    s.sectRank = cur + 1;
    TuTien.State.addLog(`Thăng chức ${nxt.name} trong tông môn!`, 'good');
    U.toast(`Thăng chức thành ${nxt.name}!`, 'amber');
    TuTien.State.save(); U.renderAll();
  },

  claimSectSalary() {
    const D = TuTien.DATA, s = TuTien.State.data, U = TuTien.UI;
    if (!s.sect) return;
    const today = TuTien.Time.todayKey();
    if (s.sectSalaryDate === today) { U.toast('Hôm nay đã nhận bổng lộc tông môn rồi!', 'amber'); return; }
    const rk = D.SECT_RANKS[s.sectRank || 0] || D.SECT_RANKS[0];
    s.sectSalaryDate = today;
    s.stones += rk.salary;
    U.toast(`Nhận lương ${rk.name}: +${rk.salary} Linh thạch!`, 'emerald');
    TuTien.State.save(); U.renderAll();
  },

  selectCompanion(id) {
    const s = TuTien.State.data;
    if (!s.companions) s.companions = { active: null, affinity: {} };
    s.companions.active = s.companions.active === id ? null : id;
    TuTien.Scene3D.rebuildCharacter();
    TuTien.State.save(); TuTien.UI.renderAll();
  },

  giftCompanion(id) {
    const s = TuTien.State.data, U = TuTien.UI;
    if (!s.companions) s.companions = { active: null, affinity: {} };
    const cost = 60;
    if (s.stones < cost && !s.custom.godMode) { U.toast(`Cần ${cost} Linh thạch để tặng quà Đạo lữ!`, 'rose'); return; }
    if (!s.custom.godMode) s.stones -= cost;
    s.companions.affinity[id] = (s.companions.affinity[id] || 0) + 10;
    U.toast('Tặng quà thành công! Hảo cảm +10.', 'emerald');
    TuTien.State.save(); U.renderAll();
  },

  chooseNatal(id) {
    const D = TuTien.DATA, s = TuTien.State.data;
    const nt = (D.NATAL_TREASURES || []).find(x => x.id === id);
    if (!nt) return;
    if (!s.natalTreasure) s.natalTreasure = { id, lv: 1, xp: 0 };
    else s.natalTreasure.id = id;
    TuTien.UI.toast(`Đã chọn Bản Mệnh Pháp Bảo: ${nt.name}!`, 'amber');
    TuTien.State.save(); TuTien.UI.renderAll();
  },

  claimCheckin() {
    const s = TuTien.State.data, U = TuTien.UI;
    const today = TuTien.Time.todayKey();
    const yest = TuTien.Time.todayKey(new Date(Date.now() - 86400000));
    if (!s.checkin) s.checkin = { lastDate: null, streak: 0 };
    if (s.checkin.lastDate === today) { U.toast('Hôm nay đã điểm danh rồi!', 'amber'); return; }
    if (s.checkin.lastDate !== yest) s.checkin.streak = 0;
    s.checkin.streak = (s.checkin.streak % 7) + 1;
    s.checkin.lastDate = today;
    const st = 50 + s.checkin.streak * 30;
    s.stones += st;
    if (s.checkin.streak === 7) {
      s.bag.ngoc_tuy = (s.bag.ngoc_tuy || 0) + 2;
      s.bag.linh_tinh = (s.bag.linh_tinh || 0) + 2;
      U.toast(`Điểm danh ngày 7 (Rương Lớn): +${st} Đá, +2 Ngọc Tủy, +2 Linh Tinh!`, 'amber');
    } else {
      s.bag.linh_thao = (s.bag.linh_thao || 0) + 3;
      U.toast(`Điểm danh ngày ${s.checkin.streak}/7: +${st} Đá, +3 Linh Thảo!`, 'emerald');
    }
    TuTien.State.save(); U.renderAll();
  },

  ensureDailyWeekly() {
    const D = TuTien.DATA, s = TuTien.State.data;
    if (!s || !TuTien.Time) return;
    const today = TuTien.Time.todayKey(), wk = TuTien.Time.weekKey();
    if (!s.dailyQuests || s.dailyQuests.date !== today || !Array.isArray(s.dailyQuests.list) || !s.dailyQuests.list.length) {
      const pool = (D.DAILY_QUEST_POOL || []).slice();
      const list = [];
      for (let i = 0; i < 3 && pool.length; i++) {
        const idx = Math.floor(Math.random() * pool.length);
        const q = pool.splice(idx, 1)[0];
        list.push({ id: q.id, name: q.name, stat: q.stat, goal: q.goal, stone: q.stone, startVal: s.stats[q.stat] || 0, claimed: false });
      }
      s.dailyQuests = { date: today, list, chestClaimed: false };
    }
    if (!s.weeklyQuest || s.weeklyQuest.weekKey !== wk || !s.weeklyQuest.quest) {
      const wpool = D.WEEKLY_QUEST_POOL || [];
      const wq = wpool[Math.floor(Math.random() * wpool.length)];
      if (wq) s.weeklyQuest = { weekKey: wk, quest: { ...wq, startVal: s.stats[wq.stat] || 0 }, claimed: false };
    }
  },

  claimDaily(qid) {
    const s = TuTien.State.data, U = TuTien.UI;
    this.ensureDailyWeekly();
    const dq = (s.dailyQuests.list || []).find(x => x.id === qid);
    if (!dq || dq.claimed) return;
    const prog = (s.stats[dq.stat] || 0) - (dq.startVal || 0);
    if (prog < dq.goal) return;
    dq.claimed = true;
    s.stones += dq.stone;
    U.toast(`Nhiệm vụ ngày [${dq.name}]: +${dq.stone} Linh thạch!`, 'amber');
    TuTien.State.save(); U.renderAll();
  },

  claimDailyChest() {
    const s = TuTien.State.data, U = TuTien.UI;
    this.ensureDailyWeekly();
    if (s.dailyQuests.chestClaimed) return;
    if (!(s.dailyQuests.list || []).every(x => x.claimed)) return;
    s.dailyQuests.chestClaimed = true;
    s.stones += 300;
    s.bag.linh_tinh = (s.bag.linh_tinh || 0) + 1;
    U.toast('Rương Nhiệm Vụ Ngày: +300 Linh thạch, +1 Ngũ Hành Linh Tinh!', 'amber');
    TuTien.State.save(); U.renderAll();
  },

  claimWeekly() {
    const s = TuTien.State.data, U = TuTien.UI;
    this.ensureDailyWeekly();
    const w = s.weeklyQuest;
    if (!w || w.claimed || !w.quest) return;
    const prog = (s.stats[w.quest.stat] || 0) - (w.quest.startVal || 0);
    if (prog < w.quest.goal) return;
    w.claimed = true;
    s.stones += w.quest.stone;
    s.bag.ngoc_tuy = (s.bag.ngoc_tuy || 0) + 2;
    U.toast(`Nhiệm vụ tuần: +${w.quest.stone} Đá, +2 Ngọc Tủy!`, 'amber');
    TuTien.State.save(); U.renderAll();
  }
};

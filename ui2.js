/* v11: thanh nút đóng/mở (mỗi lúc chỉ một bảng nên không đè nhau) + dịch chuyển tức thời trên bản đồ. */
(function () {
  'use strict';
  const T = window.TuTien, wrap = document.getElementById('stage-wrap'); if (!T || !T.World || !T.Scene3D || !wrap) return;
  const W = T.World, S = T.Scene3D;
  const st = document.createElement('style');
  st.textContent = `
#rail{position:absolute;top:16px;right:18px;z-index:9;display:flex;flex-direction:column;gap:5px}
#rail button{width:40px;height:38px;border-radius:11px;background:rgba(15,23,42,.9);border:1.5px solid rgba(240,169,42,.55);color:#fde68a;font-size:15px;line-height:1}
#rail button small{display:block;font:600 8px/1.3 sans-serif;color:#cbd5e1}
#rail button[aria-pressed=true]{background:#92400e;border-color:#fde68a}
body.stage-compact #rail,body.photo-mode #rail,body.photo-mode #skill-dock,body:not(.p-skill) #skill-dock{display:none!important}
#skill-dock{top:16px;right:64px;bottom:auto;left:auto;display:grid;grid-template-columns:repeat(4,40px);gap:9px 6px;max-height:210px;overflow-y:auto;padding-bottom:7px;pointer-events:auto}
body:not(.p-view):not(.stage-compact) #stage-controls{display:none!important}
body.p-view:not(.stage-compact):not(.photo-mode) #stage-controls{display:grid!important;grid-template-columns:repeat(3,32px);gap:8px;top:16px;right:64px}
body:not(.p-map) .minimap,body:not(.p-map) .planet-btn,body:not(.p-fx) .fx4d-bar{display:none!important}
.minimap,.planet-btn{right:4rem}
body.p-skill .stage-tag,body.p-view .stage-tag,body.p-skill .fly-hud,body.p-view .fly-hud{visibility:hidden}
.act-btn{max-width:38%}
body.ctrl-left #rail{right:auto;left:18px}
body.ctrl-left #skill-dock{right:auto;left:64px}
body.ctrl-left.p-view:not(.stage-compact) #stage-controls{right:auto;left:64px}
body.ctrl-left .stage-tag,body.ctrl-left .fx4d-bar{left:4rem}`;
  document.head.appendChild(st);

  const KEY = 'vc_panel'; let open = 'map';
  try { const v = localStorage.getItem(KEY); if (v !== null) open = v; } catch (e) { /* dùng mặc định */ }
  const rail = document.createElement('div'); rail.id = 'rail'; wrap.appendChild(rail);
  const ITEMS = [['skill', '技', 'Chiêu'], ['view', '視', 'Góc nhìn'], ['map', '地', 'Bản đồ'], ['fx', '幻', 'Hiệu ứng'], ['tele', '傳', 'Đi tới']];
  function apply() {
    ITEMS.forEach(([k]) => {
      if (k === 'tele') return;
      document.body.classList.toggle('p-' + k, open === k);
      rail.querySelector('[data-k="' + k + '"]').setAttribute('aria-pressed', open === k);
    });
    try { localStorage.setItem(KEY, open); } catch (e) { /* bỏ qua */ }
  }
  ITEMS.forEach(([k, glyph, label]) => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.className = 'han'; b.innerHTML = glyph + '<small>' + label + '</small>';
    b.onclick = () => { if (k === 'tele') return W.openPlanetMap(); open = open === k ? '' : k; apply(); };
    rail.appendChild(b);
  });
  apply();

  function tele(sel) {
    const U = T.UI, P = T.Planet;
    if (!sel) return U.toast('Chạm vào bản đồ để chọn điểm đến trước.', 'amber');
    if (T.State.activeBattle) return U.toast('Đang giao chiến, không thể dịch chuyển.', 'rose');
    U.closeModal();
    if (W.fly) W.land();
    W.teleportTo(sel.gx, sel.gz); T.State.save(); U.renderAll(); S.skillFx('pillar', 0x5eead4);
    U.toast('Đã dịch chuyển tới ' + (sel.name || T.DATA.PLACES[P.region(P.clampZ(sel.gz), W.n())].name) + '.');
  }
  const draw = W.drawPlanetMap;
  W.drawPlanetMap = function (cv, sel) { this._sel = sel; return draw.apply(this, arguments); };
  const openMap = W.openPlanetMap;
  W.openPlanetMap = function () {
    this._sel = null;
    const r = openMap.apply(this, arguments), box = document.querySelector('#modal-body .pm-btns');
    if (box && !box.querySelector('.tele')) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pm-act go tele'; b.textContent = '⚡ Dịch chuyển';
      b.onclick = () => tele(this._sel); box.prepend(b);
    }
    return r;
  };
})();

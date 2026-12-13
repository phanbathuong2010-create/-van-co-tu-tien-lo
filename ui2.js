/* v12: gói gọn thanh nút sân khấu vào 1 nút + gói gọn thanh Pháp Quyết + dịch chuyển tự do theo Tùy Chỉnh. */
(function () {
  'use strict';
  const T = window.TuTien, wrap = document.getElementById('stage-wrap'); if (!T || !T.World || !T.Scene3D || !wrap) return;
  const W = T.World, S = T.Scene3D;
  const st = document.createElement('style');
  st.textContent = `
#rail{position:absolute;top:12px;right:16px;z-index:10;display:flex;flex-direction:column;align-items:flex-end;gap:4px}
#rail-menu{display:none;flex-direction:column;gap:4px}
#rail.open #rail-menu{display:flex}
#rail button{width:34px;height:32px;border-radius:9px;background:rgba(15,23,42,.9);border:1.5px solid rgba(240,169,42,.55);color:#fde68a;font-size:13px;line-height:1;padding:0}
#rail button small{display:block;font:600 7.5px/1.15 sans-serif;color:#cbd5e1}
#rail button[aria-pressed=true]{background:#92400e;border-color:#fde68a}
#rail-toggle{width:34px!important;height:34px!important;border-radius:10px!important;background:rgba(15,23,42,.92)!important;border:1.5px solid rgba(240,169,42,.75)!important;box-shadow:0 2px 10px rgba(0,0,0,.5)}
body.stage-compact #rail,body.photo-mode #rail,body.photo-mode #skill-dock,body:not(.p-skill) #skill-dock{display:none!important}
#skill-dock{top:12px;right:56px;bottom:auto;left:auto;display:grid;grid-template-columns:repeat(4,34px);gap:6px 5px;max-height:190px;overflow-y:auto;padding-bottom:6px;pointer-events:auto}
#skill-dock button{width:34px!important;height:34px!important;font-size:.95rem!important}
body:not(.p-view):not(.stage-compact) #stage-controls{display:none!important}
body.p-view:not(.stage-compact):not(.photo-mode) #stage-controls{display:grid!important;grid-template-columns:repeat(3,28px);gap:5px;top:12px;right:56px}
body:not(.p-map) .minimap,body:not(.p-map) .planet-btn,body:not(.p-fx) .fx4d-bar{display:none!important}
.minimap,.planet-btn{right:3.5rem}
.minimap{width:82px;height:82px}
.minimap.big{width:156px;height:156px}
.planet-btn{top:calc(1rem + 86px);width:26px;height:26px;font-size:.82rem}
.minimap.big + .planet-btn{top:calc(1rem + 160px)}
body.p-skill .stage-tag,body.p-view .stage-tag,body.p-skill .fly-hud,body.p-view .fly-hud{visibility:hidden}
.act-btn{max-width:38%}
body.ctrl-left #rail{right:auto;left:16px;align-items:flex-start}
body.ctrl-left #skill-dock{right:auto;left:56px}
body.ctrl-left.p-view:not(.stage-compact) #stage-controls{right:auto;left:56px}
.quick-dock{gap:3px}.qd-btn{height:30px}.qd-btn .qd-lb{font-size:7.5px}
.qd-btn.qd-enl,.qd-btn.qd-hp,.qd-btn.qd-mp,.qd-btn.qd-demon{flex:0 0 38px}
body.p-view #btn-3d-photo{grid-column:1/-1;width:100%!important;height:26px!important}
.qd-btn.qd-tap,.qd-btn.qd-brk{flex:1.7 1 0;height:34px}.qd-btn.qd-med{flex:1.2 1 0}
#rail button[data-k=tele]{opacity:.55}
body.tele-on #rail button[data-k=tele]{opacity:1;border-color:#5eead4;color:#99f6e4;box-shadow:0 0 8px rgba(94,234,212,.55)}
body.ctrl-left .stage-tag,body.ctrl-left .fx4d-bar{left:3.6rem}`;
  document.head.appendChild(st);

  // Gói gọn thanh nút sân khấu vào 1 nút #rail-toggle
  const KEY = 'vc_panel', RKEY = 'vc_rail_open', QKEY = 'vc_qd_min';
  let open = 'map', railOpen = false;
  try { const v = localStorage.getItem(KEY); if (v !== null) open = v; } catch (e) {}
  try { railOpen = localStorage.getItem(RKEY) === '1'; } catch (e) {}

  const rail = document.createElement('div'); rail.id = 'rail';
  if (railOpen) rail.classList.add('open');
  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button'; toggleBtn.id = 'rail-toggle'; toggleBtn.className = 'han';
  toggleBtn.title = 'Mở / Gói gọn các nút chức năng';
  const menu = document.createElement('div'); menu.id = 'rail-menu';
  rail.appendChild(toggleBtn); rail.appendChild(menu); wrap.appendChild(rail);

  const ITEMS = [['skill', '技', 'Chiêu'], ['view', '視', 'Góc'], ['map', '地', 'Bản đồ'], ['fx', '幻', '4D'], ['tele', '傳', 'Đi tới']];
  function paintToggle() {
    const isOpen = rail.classList.contains('open');
    toggleBtn.innerHTML = (isOpen ? '✕' : '☰') + '<small>' + (isOpen ? 'Gọn' : 'Nút') + '</small>';
    toggleBtn.setAttribute('aria-expanded', isOpen);
  }
  toggleBtn.onclick = () => {
    rail.classList.toggle('open');
    paintToggle();
    try { localStorage.setItem(RKEY, rail.classList.contains('open') ? '1' : '0'); } catch (e) {}
  };
  paintToggle();

  function apply() {
    ITEMS.forEach(([k]) => {
      if (k === 'tele') return;
      document.body.classList.toggle('p-' + k, open === k);
      const btn = menu.querySelector('[data-k="' + k + '"]');
      if (btn) btn.setAttribute('aria-pressed', open === k);
    });
    try { localStorage.setItem(KEY, open); } catch (e) {}
  }
  ITEMS.forEach(([k, glyph, label]) => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.className = 'han';
    b.innerHTML = glyph + '<small>' + label + '</small>';
    b.onclick = () => {
      if (k === 'tele') {
        if (!(T.State.data && T.State.data.custom && T.State.data.custom.freeTeleport)) {
          return T.UI.toast('Hãy bật "Dịch chuyển tự do" trong tab Tùy Chỉnh trước!', 'amber');
        }
        return W.openPlanetMap();
      }
      open = open === k ? '' : k; apply();
    };
    menu.appendChild(b);
  });
  apply();

  // Gói gọn thanh Pháp Quyết Nhanh (#quick-dock) thành 1 nút
  const qdToggle = document.getElementById('qd-toggle');
  function applyQd(min) {
    document.body.classList.toggle('qd-min', !!min);
    if (qdToggle) {
      const lb = qdToggle.querySelector('.qd-lb');
      if (lb) lb.textContent = min ? 'Pháp Quyết' : 'Gọn';
    }
    try { localStorage.setItem(QKEY, min ? '1' : '0'); } catch (e) {}
  }
  let qdMin = false;
  try { qdMin = localStorage.getItem(QKEY) === '1'; } catch (e) {}
  applyQd(qdMin);
  if (qdToggle) {
    qdToggle.addEventListener('click', () => applyQd(!document.body.classList.contains('qd-min')));
  }

  // Dịch chuyển tức thời: chỉ cho phép khi bật Dịch Chuyển Tự Do trong Tùy Chỉnh
  function tele(sel) {
    const U = T.UI, P = T.Planet, s = T.State.data;
    if (!(s && s.custom && s.custom.freeTeleport)) {
      return U.toast('Hãy bật "Dịch chuyển tự do" trong tab Tùy Chỉnh để dịch chuyển tới mọi nơi!', 'amber');
    }
    if (!sel) return U.toast('Chạm vào bản đồ để chọn điểm đến trước.', 'amber');
    if (T.State.activeBattle) return U.toast('Đang giao chiến, không thể dịch chuyển.', 'rose');
    U.closeModal();
    if (W.instance && W.exitInstance) W.exitInstance();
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
    const canTp = !!(T.State.data && T.State.data.custom && T.State.data.custom.freeTeleport);
    if (box && !box.querySelector('.tele')) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pm-act go tele';
      b.textContent = canTp ? '⚡ Dịch chuyển' : '🔒 Dịch chuyển (Tùy chỉnh)';
      if (!canTp) b.style.opacity = '0.55';
      b.onclick = () => tele(this._sel); box.prepend(b);
    }
    return r;
  };
  setInterval(() => { const c = T.State.data && T.State.data.custom; document.body.classList.toggle('tele-on', !!(c && c.freeTeleport)); }, 600);
})();

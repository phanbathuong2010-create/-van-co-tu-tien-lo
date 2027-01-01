/* v36: một trạng thái đóng/mở duy nhất, menu ô vàng, rút/cất chiêu, thanh tu vi */
addEventListener('load', () => {
  const B = document.body, $ = s => document.querySelector(s);
  const wrap = $('#stage-wrap'), menu = $('.ng-menu'), gear = $('.h5-g'), panel = $('.h5-p'), hot = $('.ng-hot'), info = $('.ng-info');
  if (!menu || !gear || !hot) return;
  const mk = (tag, cls, parent, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text || ''; parent.append(e); return e; };
  mk('style', '', document.head, `
#rail-toggle,body.ng .bx-menu{display:none!important}
.h6-grid{position:absolute;left:6px;bottom:64px;z-index:10;display:grid;grid-template-columns:104px 104px;gap:5px}
.h6-grid[hidden]{display:none}
.h6-grid button,body.ng .ng-menu{background:#fde047;color:#111;font:bold 13px sans-serif;border:2px solid #ca8a04;border-radius:3px;min-height:34px}
body.ng .ng-menu{min-width:90px;opacity:1!important}
.h6-x{display:none;position:fixed;top:6px;right:calc(min(460px,68vw) + 6px);z-index:30;width:38px;height:38px;border-radius:50%;background:#b91c1c;color:#fff}
body.ng.ng-open .h6-x{display:block}
body.ng.ng-open :is(.ng-hot,.ng-bars,.minimap){display:none!important}
body.ng .ng-info{padding-bottom:6px;background:linear-gradient(#d946ef,#d946ef) 0 100%/var(--xp,0%) 4px no-repeat}
.ng-bars:before{content:'🛡 Vùng an toàn';position:absolute;left:0;right:0;bottom:19px;text-align:center;color:#fff;font:12px sans-serif;text-shadow:0 1px 3px #000}
body.ng-fight .ng-bars:before{content:'⚔ Đang giao chiến';color:#fca5a5}
body.ng.h6-armed:not(.ng-open):not(.ng-clean) .ng-skills{display:flex!important}
body.ng.h6-armed:not(.ng-open):not(.ng-clean) :is(.ng-j,.ng-tab){display:block!important}
body.ng .ng-skills button[data-key]:before{content:'Dùng';margin-right:8px;font-weight:400;opacity:.7}
body.ng .ng-skills button:first-child{text-align:center;font-size:14px}
body.ng .ng-act .ng-tab{left:24px;top:-38px}
@media(min-width:761px){body.ng .ng-skills{width:168px}body.ng .ng-act{right:180px}}
@media(max-width:760px){body.ng .ng-skills button:before{display:none}}`);
  const grid = mk('div', 'h6-grid', wrap), x = mk('button', 'h6-x', B, '✕');
  grid.hidden = true;
  const close = () => { B.classList.remove('ng-open'); grid.hidden = panel.hidden = true; const s = $('.bx-panel'); if (s) s.hidden = true; menu.textContent = 'Menu'; };
  const tab = name => { close(); $(`#bottom-nav [data-tab="${name}"]`)?.click(); B.classList.add('ng-open'); menu.textContent = 'Đóng'; };
  const stats = () => { close(); $('.bx-menu')?.click(); };
  const settings = () => { close(); panel.hidden = false; };
  [['Chỉ Số', stats], ['Vật Phẩm', 'bag'], ['Công Pháp', 'arts'], ['Trang Bị', 'equip'], ['Tu Luyện', 'cultivate'], ['Bí Cảnh', 'world'], ['Tông & Thú', 'extra'], ['Cài Đặt', settings]]
    .forEach(([name, a]) => mk('button', '', grid, name).onclick = () => typeof a === 'string' ? tab(a) : a());
  menu.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); const was = !grid.hidden || B.classList.contains('ng-open'); close(); if (!was) { grid.hidden = false; menu.textContent = 'Đóng'; } };
  gear.onclick = () => { const was = !panel.hidden; close(); panel.hidden = was; };
  x.onclick = close;
  $('#stage-3d').addEventListener('pointerdown', close, true);
  addEventListener('keydown', e => e.key === 'Escape' && close());
  // chạm ô đang chọn lần nữa để cất chiêu
  hot.addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); if (b) B.classList.toggle('h6-armed', !b.classList.contains('on') || !B.classList.contains('h6-armed')); }, true);
  setInterval(() => info.style.setProperty('--xp', $('#hdr-xp-bar').style.width), 500);
});

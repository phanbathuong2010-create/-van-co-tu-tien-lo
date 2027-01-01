/* v37: bảng ngang toàn màn hình: cột mục bên trái, nội dung bên phải, luôn chỉ một bảng mở */
addEventListener('load', () => {
  const B = document.body, $ = s => document.querySelector(s);
  const menu = $('.ng-menu'), gear = $('.h5-g'), set = $('.h5-p'), stats = $('.bx-panel'), x = $('.h6-x'), nav = $('#bottom-nav');
  if (!menu || !gear || !set || !stats || !x || !nav) return;
  const css = document.createElement('style');
  css.textContent = `
body.ng{--rail:calc(112px + env(safe-area-inset-left,0px))}
body:not(.ng) .h7-b,.h6-grid,.bx-panel [data-a=close]{display:none!important}
body.ng.ng-open #bottom-nav{display:flex!important;flex-direction:column;gap:3px;position:fixed!important;top:0;bottom:0;left:0!important;right:auto!important;width:var(--rail)!important;max-width:none!important;transform:none!important;padding:6px 6px 6px calc(6px + env(safe-area-inset-left,0px));overflow-y:auto;z-index:29;background:#070a1f;border:0;border-right:2px solid #ca8a04}
body.ng.ng-open #bottom-nav>button{display:flex;flex:1 0 34px;flex-direction:row;align-items:center;justify-content:flex-start;gap:8px;padding:0 8px;border-radius:7px}
body.ng.ng-open #bottom-nav>button span{font-size:12px!important;margin:0;white-space:nowrap}
body.ng.ng-open #bottom-nav>button.h7-on{background:#fde047!important}
body.ng.ng-open #bottom-nav>button.h7-on span{color:#111!important}
body.ng.ng-open #main-content{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));align-content:start;gap:10px;position:fixed!important;top:0;bottom:0!important;left:var(--rail);right:0!important;width:auto!important;max-width:none;overflow-y:auto;padding:10px 58px 14px 12px!important;background:#070a1f}
body.ng.ng-open #main-content>*{margin:0!important;min-width:0}
body.ng.ng-open #main-content>:not(.jade-card){grid-column:1/-1}
body.ng.h7-stats #main-content,body.ng.h7-set #main-content{display:none!important}
body.ng.h7-stats .bx-panel:not([hidden]),body.ng.h7-set .h5-p:not([hidden]){position:fixed;top:0;bottom:0;left:var(--rail);right:0;width:auto;max-width:none;max-height:none;margin:0;z-index:29;overflow:auto;border:0;border-radius:0;background:#070a1f;padding:12px 58px 14px 12px}
body.ng.h7-set .h5-p:not([hidden]){grid-template-columns:repeat(auto-fill,minmax(150px,1fr));align-content:start}
body.ng.ng-open .h6-x{top:8px;right:calc(10px + env(safe-area-inset-right,0px));z-index:31}
body.ng #modal-overlay{padding:8px}
body.ng #modal-overlay>div{display:flex;flex-direction:column;max-height:calc(100dvh - 16px)}
body.ng #modal-body{flex:1 1 auto;min-height:0;max-height:none;overflow-y:auto}`;
  document.head.append(css);
  B.append(set);
  let last = 'cultivate', was = false;
  const mark = n => [...nav.children].forEach(b => b.classList.toggle('h7-on', (b.dataset.tab || b.dataset.h7) === n));
  const leave = () => { B.classList.remove('h7-stats', 'h7-set'); set.hidden = stats.hidden = true; };
  const close = () => { leave(); B.classList.remove('ng-open'); };
  const open = n => {
    leave();
    if (n === 'stats') { $('.bx-menu')?.click(); B.classList.add('h7-stats'); }
    else if (n === 'set') { set.hidden = false; B.classList.add('h7-set'); }
    else nav.querySelector(`[data-tab="${n}"]`)?.click();
    B.classList.add('ng-open'); last = n; mark(n);
  };
  nav.addEventListener('click', e => { const t = e.target.closest('[data-tab]'); if (t) { leave(); last = t.dataset.tab; mark(last); } }, true);
  [['stats', '數', 'Chỉ Số'], ['set', '設', 'Cài Đặt']].forEach(([k, c, n]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'h7-b'; b.dataset.h7 = k;
    b.innerHTML = `<span class="han">${c}</span><span>${n}</span>`;
    b.onclick = () => open(k); nav.append(b);
  });
  // mở khi nhả tay (click) để ngón tay không bấm nhầm vào mục vừa hiện ra bên dưới
  menu.onpointerdown = e => e.stopPropagation();
  menu.onclick = () => B.classList.contains('ng-open') ? close() : open(last);
  gear.onclick = () => B.classList.contains('h7-set') ? close() : open('set');
  x.onclick = close;
  const hide = [...set.querySelectorAll('button')].find(b => b.textContent === 'Ẩn hết');
  const sync = () => {
    if ((B.classList.contains('h7-set') && set.hidden) || (B.classList.contains('h7-stats') && stats.hidden)) return close();
    const on = B.classList.contains('ng-open'), text = on ? 'Đóng' : 'Menu';
    if (!on && B.matches('.h7-stats, .h7-set')) leave();
    if (menu.textContent !== text) menu.textContent = text;
    const label = B.classList.contains('ng-clean') ? 'Hiện lại' : 'Ẩn hết';
    if (hide && hide.textContent !== label) hide.textContent = label;
    // nút Quay lại của điện thoại sẽ đóng bảng thay vì thoát game
    if (on !== was) { was = on; try { if (on) history.pushState({ h7: 1 }, ''); else if (history.state?.h7) history.back(); } catch (e) {} }
  };
  const watch = new MutationObserver(sync);
  watch.observe(B, { attributes: true, attributeFilter: ['class'] });
  [set, stats].forEach(el => watch.observe(el, { attributes: true, attributeFilter: ['hidden'] }));
  addEventListener('popstate', () => B.classList.contains('ng-open') && close());
  setTimeout(() => ['switchTab', 'setTab', 'showTab', 'openTab'].forEach(k => {
    const U = TuTien.UI, f = U[k];
    if (f) U[k] = function (n, ...a) { if (!B.matches('.h7-stats, .h7-set')) mark(n); return f.call(this, n, ...a); };
  }), 900);
});

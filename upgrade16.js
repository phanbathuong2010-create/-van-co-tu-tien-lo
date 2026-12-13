/* v16: lên xuống tự do khi ngự kiếm, Trái Đất hình cầu (độ cong thật R = 6.371 km), vĩ độ, kinh độ, chân trời. */
(function () {
  'use strict';
  const T = window.TuTien, V = window.THREE;
  if (!T || !V || !T.Fx4D || !T.World || !T.Planet) return;
  const F = T.Fx4D, W = T.World, P = T.Planet, R = P.RADIUS, held = { up: 0, dn: 0 }, FLOOR = 1.5;
  let upB, dnB, lastTier = -1, hold = 0;

  // 1) Mặt cầu: mọi đỉnh điểm bị hạ d²/(2R) theo khoảng cách ngang d tới camera (đúng đường chân trời √(2Rh)).
  //    Thêm ?flat=1 vào địa chỉ để tắt nếu máy yếu.
  const ch = V.ShaderChunk, tag = 'gl_Position = projectionMatrix * mvPosition;';
  if (ch && ch.project_vertex && ch.project_vertex.indexOf(tag) >= 0 && ch.project_vertex.indexOf('v16') < 0 && !/[?&]flat=1/.test(location.search)) {
    ch.project_vertex = ch.project_vertex.replace(tag,
      `{ /*v16*/ vec3 uV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); float dv = dot(mvPosition.xyz, uV);
        mvPosition.xyz -= uV * (max(dot(mvPosition.xyz, mvPosition.xyz) - dv * dv, 0.0) * ${(1 / (2 * R)).toExponential(4)}); }
      ${tag}`);
  }

  // 2) Nút ▲ ▼ (giữ để lên/xuống), phím R/PageUp và V/PageDown. Hạ hết cỡ rồi giữ thêm thì hạ cánh.
  const st = document.createElement('style');
  st.textContent = `.fly-ud{width:28px;height:28px;font-size:.8rem;user-select:none;-webkit-user-select:none}
.fly-up{left:calc(1.1rem + 78px + .45rem + 76px);bottom:calc(1.05rem + 34px)}
.fly-dn{left:calc(1.1rem + 78px + .45rem + 76px);bottom:1.05rem}
body.ctrl-left .fly-ud{left:auto;right:calc(1.1rem + 78px + .45rem + 76px)}`;
  document.head.appendChild(st);

  function btn(id, cls, txt, title, k) {
    const b = document.createElement('button');
    b.id = id; b.className = 'han fly-btn fly-ud ' + cls; b.textContent = txt; b.title = title; b.setAttribute('aria-label', title);
    b.addEventListener('pointerdown', e => { held[k] = 1; b.classList.add('on'); e.preventDefault(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => b.addEventListener(n, () => { held[k] = 0; b.classList.remove('on'); }));
    return b;
  }
  const kmap = { KeyR: 'up', PageUp: 'up', KeyV: 'dn', PageDown: 'dn' };
  window.addEventListener('keydown', e => { const k = kmap[e.code]; if (k && !(T.isTyping && T.isTyping(e))) { held[k] = 1; e.preventDefault(); } });
  window.addEventListener('keyup', e => { const k = kmap[e.code]; if (k) held[k] = 0; });

  // Tốc độ tỉ lệ với độ cao: bay thấp thì chậm để cảnh kịp nạp, bay cao mới nhanh
  W.flyMps = function () { const t = this.tierOf(); return t.v * Math.max(0.0005, Math.min(1, this.lift / Math.max(1, t.alt * 0.85))); };

  function tick(dt) {
    const wrap = document.getElementById('stage-wrap');
    if (wrap && !(upB && upB.isConnected)) {
      upB = btn('fly-up', 'fly-up', '▲', 'Bay lên (giữ; phím R hoặc PageUp)', 'up');
      dnB = btn('fly-dn', 'fly-dn', '▼', 'Hạ xuống (giữ; phím V hoặc PageDown). Hạ hết cỡ thì hạ cánh', 'dn');
      wrap.append(upB, dnB);
    }
    const fly = !!W.fly && !W.instance;
    if (upB) upB.style.display = dnB.style.display = fly ? '' : 'none';
    if (!fly) { W.altSet = null; hold = 0; return; }
    if (lastTier !== W.FLY.tier) { lastTier = W.FLY.tier; W.altSet = null; }
    const d = held.up - held.dn, top = Math.min(60000, W.tierOf().alt * 4);
    if (!d) { hold = 0; return; }
    const cur = W.altSet == null ? W.lift : W.altSet;
    W.altSet = Math.max(FLOOR, Math.min(top, cur + d * Math.max(4, cur * 0.8) * dt));
    if (d < 0 && W.altSet <= FLOOR && (hold += dt) > 0.35) { hold = 0; W.altSet = null; W.land(); }
  }

  // 3) HUD: vĩ độ, kinh độ, chân trời √(2Rh), chu vi vòng vĩ tuyến cos(vĩ độ) × C
  const ph = W.paintHud, dm = a => Math.floor(Math.abs(a)) + '°' + String(Math.floor((Math.abs(a) % 1) * 60)).padStart(2, '0') + '′';
  W.paintHud = function () {
    ph.apply(this, arguments);
    const h = this.hud; if (!h || h.hidden || !this.S) return;
    const lat = -this.gz() / P.ZMAX * 90, lon = ((this.gx() / P.C * 360 + 540) % 360 + 360) % 360 - 180, e = Math.max(1.7, this.lift);
    const x = (this._hudTxt || '') + `<div class="fh-dim">Vĩ ${dm(lat)}${lat >= 0 ? 'B' : 'N'} · Kinh ${dm(lon)}${lon >= 0 ? 'Đ' : 'T'}</div>`
      + `<div class="fh-dim">Chân trời ${P.fmtDist(Math.sqrt(2 * R * e + e * e))} · vòng vĩ tuyến ${P.fmtDist(P.C * Math.cos(lat * Math.PI / 180))}</div>`;
    if (x !== h._v16) { h._v16 = x; h.innerHTML = x; }
  };

  const pre = F.pre;
  F.pre = function (S, dt) {
    pre.apply(this, arguments);
    try { if (T.State.data && W.grp) tick(Math.min(dt || 0, 0.1)); }
    catch (e) { console.warn('v16', e); F.pre = pre; }
  };
})();

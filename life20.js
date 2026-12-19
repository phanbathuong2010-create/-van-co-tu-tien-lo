/* v20: đời sống thật. Lịch dương và âm, mùa, giờ mặt trời mọc lặn, pha trăng, khí hậu theo vĩ độ và độ cao,
   thời tiết tự nhiên (mưa, tuyết, giông sấm sét), nhu cầu cơ thể (ăn, uống, ngủ, nóng lạnh), tịch cốc theo cảnh giới,
   đom đóm ban đêm và âm thanh môi trường (mưa, gió, dế, sấm). Lỗi ở lớp này sẽ tự tắt, không làm hỏng game. */
(function () {
  'use strict';
  const T = window.TuTien, V = window.THREE;
  if (!T || !T.Main || !T.State || !T.Sky || !T.Fx4D || !T.UI) return;
  const M = T.Main, F = T.Fx4D, Sky = T.Sky, W = T.World, R = Math.random, SYN = 29.530588, D2R = Math.PI / 180;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), pad = n => String(Math.floor(n)).padStart(2, '0');
  const fmt = h => { h = (h % 24 + 24) % 24; return pad(h) + ':' + pad(h % 1 * 60); };
  const WD = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const B0 = new Date(); let iTC = -1, iKD = -1, C = { T: 25, kind: 'clear', pr: .2 }, lastSet = null, lastKind = '', stormAt = 0, chip, fade, ff, au, dead = false;

  const lf = () => {
    const s = T.State.data; if (!s) return null; const o = s.life || (s.life = {});
    o.food = o.food ?? 80; o.water = o.water ?? 85; o.rest = o.rest ?? 90; o.auto = o.auto ?? true; o.wx = o.wx ?? true; o.snd = o.snd ?? true; return o;
  };
  const init = () => { if (iTC < 0) { const f = re => { const i = T.DATA.REALMS.findIndex(r => re.test(r.name)); return i < 0 ? 99 : i; }; iTC = f(/Trúc Cơ/); iKD = f(/Kim Đan/); } };
  const vn = x => { const i = Math.floor(x), u = x - i, h = k => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }; const w = u * u * (3 - 2 * u); return h(i) * (1 - w) + h(i + 1) * w; };

  // ---------- Lịch ----------
  function today() { // ngày dương tại vị trí người chơi
    const m2 = Sky.st.mode === 2, b = m2 ? new Date() : B0, off = Math.floor((Sky.st.utc + (Sky.lon || 0) / 15) / 24);
    return new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate() + (m2 ? 0 : Sky.st.gd) + off));
  }
  function lunar(d) { // âm lịch ước tính (chưa tính tháng nhuận)
    const jd = d.getTime() / 864e5 + 2440587.5 + .5, tet = y => { const j = Date.UTC(y, 0, 21) / 864e5 + 2440587.5; return 2451550.26 + Math.ceil((j - 2451550.26) / SYN) * SYN; };
    let t = tet(d.getUTCFullYear()); if (jd < t) t = tet(d.getUTCFullYear() - 1);
    const k = Math.floor((jd - t) / SYN); return [clamp(Math.floor(jd - (t + k * SYN)) + 1, 1, 30), k % 12 + 1];
  }
  function fest(d) { // [mã, tên, thưởng linh thạch]
    const [ld, lm] = lunar(d), m = d.getUTCMonth() + 1, dd = d.getUTCDate();
    if (ld === 1 && lm === 1) return ['tet', 'Tết Nguyên Đán', 30]; if (ld === 15 && lm === 8) return ['tt', 'Tết Trung Thu', 20];
    if (ld === 15 && lm === 1) return ['r1', 'Rằm tháng Giêng', 0]; if (ld === 5 && lm === 5) return ['dn', 'Tết Đoan Ngọ', 0];
    if (ld === 15 && lm === 7) return ['vl', 'Rằm tháng Bảy (Vu Lan)', 0]; if (ld === 23 && lm === 12) return ['ot', 'Ông Táo chầu trời', 0];
    if (m === 1 && dd === 1) return ['dl', 'Tết Dương Lịch', 10]; if (m === 3 && dd === 20) return ['xp', 'Xuân Phân', 0];
    if (m === 6 && dd === 21) return ['hc', 'Hạ Chí', 0]; if (m === 9 && dd === 23) return ['tp', 'Thu Phân', 0]; if (m === 12 && dd === 21) return ['dc', 'Đông Chí', 0];
    return ld === 15 ? ['ram', 'Ngày Rằm', 0] : ld === 1 ? ['m1', 'Mùng Một', 0] : null;
  }
  function season() {
    const lat = Sky.lat || 0;
    if (Math.abs(lat) < 12) return Math.sin(2 * Math.PI * ((Sky.doy || 1) - 110) / 365.25) * (lat >= 0 ? 1 : -1) > 0 ? 'mùa mưa' : 'mùa khô';
    return ['đông', 'đông', 'xuân', 'xuân', 'xuân', 'hè', 'hè', 'hè', 'thu', 'thu', 'thu', 'đông'][(today().getUTCMonth() + (lat >= 0 ? 0 : 6)) % 12];
  }
  function sunTimes() {
    const la = (Sky.lat || 0) * D2R, dec = 23.44 * D2R * Math.sin(2 * Math.PI * ((Sky.doy || 1) - 80) / 365.25), c = (Math.sin(-.833 * D2R) - Math.sin(la) * Math.sin(dec)) / (Math.cos(la) * Math.cos(dec));
    if (c >= 1) return 'đêm địa cực, mặt trời không mọc'; if (c <= -1) return 'ngày địa cực, mặt trời không lặn';
    const h = Math.acos(c) * 12 / Math.PI; return fmt(12 - h) + ' / ' + fmt(12 + h);
  }

  // ---------- Khí hậu và thời tiết ----------
  function clim() {
    const lat = Sky.lat || 0, al = Math.abs(lat), doy = Sky.doy || 1, km = clamp(W._alt || 0, 0, 1) * 60;
    const sea = Math.sin(2 * Math.PI * (doy - 110) / 365.25) * (lat >= 0 ? 1 : -1);
    let Tt = 27 - .0068 * lat * lat + .18 * al * sea + 5.5 * Math.cos(2 * Math.PI * (Sky.loc - 15) / 24) - 6.5 * Math.min(km, 11);
    let pr = al < 10 ? .38 : al < 20 ? .26 : al < 32 ? .14 : al < 55 ? .3 : .18; if (al >= 8 && al < 28) pr += .18 * sea; pr = clamp(pr, .05, .6);
    const tg = (Sky.st.gd * 24 + Sky.st.utc) / 6, x = clamp((vn(tg + lat * .07) * .6 + vn(tg * 1.7 + (Sky.lon || 0) * .05 + 40) * .4 - .5) * 2.2 + .5, 0, 1);
    let kind = 'clear';
    if (km > 12) kind = 'clear';
    else if (x > 1 - pr) kind = Tt < 1.5 ? 'snow' : (x > 1 - pr * .22 && Tt > 16 ? 'storm' : 'rain');
    else if (x > .5) kind = 'cloud'; else if (Tt > 11 && Tt < 26 && sea > -.2 && sea < .6 && x < .3) kind = 'petal';
    if (kind === 'rain' || kind === 'storm') Tt -= 3;
    return { T: Tt, kind, pr, x };
  }
  function applyWx(L) {
    const k = C.kind, f = k === 'rain' || k === 'storm' ? 'rain' : k === 'snow' ? 'snow' : k === 'petal' ? 'petal' : 'clear';
    Sky.cb = k === 'cloud' ? .32 : 0;
    if (lastSet !== null && F.weather !== lastSet && L.wx) { L.wx = false; T.UI.toast('Thời tiết: chuyển sang chỉnh tay.', 'amber'); }
    if (!L.wx) return;
    if (F.weather !== f) { F.weather = f; if (F.paint) F.paint(); if ((f === 'rain' || f === 'snow') && lastKind !== f) T.UI.toast(f === 'rain' ? 'Trời bắt đầu mưa.' : 'Tuyết bắt đầu rơi.'); }
    lastSet = F.weather; lastKind = f;
  }
  const LBL = { clear: 'Quang đãng', cloud: 'Có mây', petal: 'Gió nhẹ, hoa bay', rain: 'Mưa', storm: 'Mưa giông', snow: 'Tuyết' };

  // ---------- Cơ thể ----------
  function mulOf(L, s) {
    init(); const tc = s.realmIdx >= iKD ? .05 : s.realmIdx >= iTC ? .25 : 1, lo = Math.min(L.food, L.water, L.rest), ex = C.T < -5 || C.T > 40;
    let m = tc < 1 ? 1 : lo < 10 ? .45 : lo < 25 ? .7 : lo < 45 ? .9 : lo > 75 ? 1.06 : 1; if (ex && tc === 1) m *= .8;
    return { m, tc, ex, lo };
  }
  function eat(L, s, quiet) { s.stones -= 2; L.food = clamp(L.food + 55, 0, 100); if (!quiet) T.State.addLog('Dùng một bữa cơm (-2 linh thạch).', 'good'); }
  function sec() {
    const s = T.State.data, L = lf(); if (!s || !L || M.rebirthing) return;
    C = clim(); applyWx(L);
    const bt = T.State.activeBattle, fight = !!(bt && !bt.finished), god = !!(s.custom && s.custom.godMode), { m, tc, ex } = mulOf(L, s), act = fight ? 1.5 : 1, med = s.isMeditating ? .6 : 1;
    if (!god) {
      L.food = clamp(L.food - 100 / 1500 * med * act * tc * (1 + Math.max(0, 8 - C.T) / 15), 0, 100);
      L.water = clamp(L.water - 100 / 1100 * med * act * tc * (1 + Math.max(0, C.T - 26) / 12), 0, 100);
      L.rest = clamp(L.rest - 100 / 1900 * act * (tc < 1 ? .4 : 1) + (s.isMeditating && !fight ? .035 : 0) + (Sky.e < 0 && s.isMeditating ? .015 : 0), 0, 100);
    }
    if (L.auto && !fight) { if (L.food < 30 && s.stones >= 2) eat(L, s); if (L.water < 30) { L.water = clamp(L.water + 60, 0, 100); } }
    const st = T.Stats.getDerived(), cap = st.realm.reqXp;
    if (m !== 1 && s.xp < cap) s.xp = clamp(s.xp + st.xpPerSec * (m - 1), 0, cap);
    if (!god && tc === 1 && !fight && (L.food <= 0 || L.water <= 0 || ex)) s.hp = Math.max(st.maxHp * .1, s.hp - st.maxHp * .01);
    const d = today(), key = d.toISOString().slice(0, 10);
    if (L.day !== key) { L.day = key; const f = fest(d); if (f && L.fest !== f[0] + d.getUTCFullYear()) { L.fest = f[0] + d.getUTCFullYear(); T.UI.toast('Hôm nay: ' + f[1] + (f[2] ? ', lì xì +' + f[2] + ' linh thạch' : '') + '.', 'amber'); T.State.addLog('Ngày ' + f[1] + '.', 'good'); if (f[2]) s.stones += f[2]; } }
    if (C.kind === 'storm' && F.on && Date.now() > stormAt) { stormAt = Date.now() + 8000 + R() * 17000; F.flash = 1; setTimeout(() => { F.flash = .5; }, 70); setTimeout(() => { F.flash = 0; }, 170); thunder(.4 + R() * 2.2); }
    sound(L); paintChip(L, s);
  }

  // ---------- Âm thanh môi trường ----------
  function mkAudio(ctx) {
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1;
    const out = (type, f) => { const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = nb; s.loop = true; fl.type = type; fl.frequency.value = f; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(ctx.destination); s.start(); return g; };
    const o = ctx.createOscillator(), lo = ctx.createOscillator(), lg = ctx.createGain(), am = ctx.createGain(), lvl = ctx.createGain();
    o.frequency.value = 4300; lo.frequency.value = 8; lg.gain.value = .5; am.gain.value = .5; lvl.gain.value = 0;
    o.connect(am); am.connect(lvl); lvl.connect(ctx.destination); lo.connect(lg); lg.connect(am.gain); o.start(); lo.start();
    return { ctx, nb, rain: out('bandpass', 3800), wind: out('lowpass', 420), cri: lvl };
  }
  function sound(L) {
    const ctx = T.Audio && T.Audio.ensure && T.Audio.ensure();
    if (!ctx) { if (au) ['rain', 'wind', 'cri'].forEach(k => { au[k].gain.value = 0; }); return; }
    if (!au || au.ctx !== ctx) au = mkAudio(ctx);
    const q = (W && W.instance) || (W && W._alt > .02) || !L.snd ? 0 : 1, rain = C.kind === 'storm' ? 1 : C.kind === 'rain' ? .6 : 0, night = clamp((-Sky.e - .02) / .12, 0, 1);
    const set = (g, v) => g.gain.setTargetAtTime(v * q, ctx.currentTime, .8);
    set(au.rain, rain * .09); set(au.wind, .02 + (C.kind === 'cloud' ? .02 : 0) + rain * .03 + Math.abs(Math.sin(Date.now() / 7000)) * .015); set(au.cri, night * (C.T > 14 && !rain ? .012 : 0));
  }
  function thunder(delay) {
    const ctx = au && au.ctx; if (!ctx || T.State.muted) return;
    setTimeout(() => {
      const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(), t0 = ctx.currentTime;
      s.buffer = au.nb; fl.type = 'lowpass'; fl.frequency.value = 220; g.gain.setValueAtTime(.001, t0); g.gain.exponentialRampToValueAtTime(.35, t0 + .15); g.gain.exponentialRampToValueAtTime(.001, t0 + 3.2);
      s.connect(fl); fl.connect(g); g.connect(ctx.destination); s.start(); s.stop(t0 + 3.3);
    }, delay * 1000);
  }

  // ---------- Đom đóm ban đêm ----------
  function glow(S1, t) {
    if (!ff || ff.parent !== S1.scene) {
      const n = 70, g = new V.BufferGeometry(); g.setAttribute('position', new V.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new V.BufferAttribute(new Float32Array(n * 3), 3));
      ff = new V.Points(g, new V.PointsMaterial({ size: .13, vertexColors: true, transparent: true, depthWrite: false, blending: V.AdditiveBlending }));
      ff.frustumCulled = false; ff.userData.s = Array.from({ length: n }, () => [R() * 6.283, 1.5 + R() * 5.5, R() * 6.283, .3 + R() * 1.6]); S1.scene.add(ff);
    }
    const night = clamp((-Sky.e - .02) / .12, 0, 1), ok = night > 0 && C.T > 9 && C.kind !== 'rain' && C.kind !== 'storm' && C.kind !== 'snow' && !W.instance && !(W._alt > .01) && Math.abs(Sky.lat || 0) < 55;
    ff.visible = ok; if (!ok) return;
    const p = S1.pos || { x: 0, y: 0, z: 0 }, P = ff.geometry.attributes.position.array, Cc = ff.geometry.attributes.color.array, s = ff.userData.s;
    for (let i = 0; i < s.length; i++) {
      const a = s[i][0] + t * .1 * s[i][3], r = s[i][1], b = Math.pow(Math.max(0, Math.sin(t * s[i][3] * 1.6 + s[i][2])), 3) * night;
      P[i * 3] = p.x + Math.cos(a) * r; P[i * 3 + 1] = (p.y || 0) + .5 + 1.3 * (Math.sin(t * .5 * s[i][3] + s[i][2]) * .5 + .5); P[i * 3 + 2] = p.z + Math.sin(a) * r;
      Cc[i * 3] = .84 * b; Cc[i * 3 + 1] = b; Cc[i * 3 + 2] = .48 * b;
    }
    ff.geometry.attributes.position.needsUpdate = true; ff.geometry.attributes.color.needsUpdate = true;
  }

  // ---------- Giao diện ----------
  function paintChip(L, s) {
    if (!chip) return; const w = L.food < 25 ? 'đói' : L.water < 25 ? 'khát' : L.rest < 25 ? 'mệt' : '';
    chip.textContent = Math.round(C.T) + '°C' + (w ? ' · ' + w : ' · Sinh hoạt'); chip.style.color = w ? '#fca5a5' : '';
  }
  const bar = (n, v, c) => `<div class="text-[11px] text-slate-300" style="display:flex;align-items:center;gap:8px;margin:3px 0"><span style="width:42px">${n}</span><div style="flex:1;height:7px;background:#1e293b;border-radius:4px;overflow:hidden"><div style="width:${v}%;height:100%;background:${c}"></div></div><b style="width:26px;text-align:right">${Math.round(v)}</b></div>`;
  const btn = (a, t) => `<button data-lf="${a}" style="padding:5px 9px;border:1px solid #475569;border-radius:7px;font-size:12px;margin:2px">${t}</button>`;
  function html() {
    const L = lf(), s = T.State.data, d = today(), [ld, lm] = lunar(d), f = fest(d), { m, tc, ex } = mulOf(L, s), age = Sky.age || 0, ang = age / SYN * 2 * Math.PI;
    const ph = ['Trăng non', 'Trăng lưỡi liềm đầu tháng', 'Trăng bán nguyệt đầu tháng', 'Trăng khuyết đầu tháng', 'Trăng tròn', 'Trăng khuyết cuối tháng', 'Trăng bán nguyệt cuối tháng', 'Trăng lưỡi liềm cuối tháng'][Math.round(age / SYN * 8) % 8];
    const lat = Sky.lat || 0, lon = Sky.lon || 0, on = v => v ? 'bật' : 'tắt';
    return `<div id="lf-root" class="text-xs text-slate-300 space-y-2">
      <div><b class="text-amber-300">${WD[d.getUTCDay()]} ${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}</b> · ${fmt(Sky.loc)} giờ mặt trời tại chỗ · ${season()}<br>Âm lịch (ước tính): ngày ${ld} tháng ${lm}${f ? ' · <b class="text-emerald-300">' + f[1] + '</b>' : ''}</div>
      <div>Mặt trời mọc / lặn: ${sunTimes()}<br>${ph}, sáng ${Math.round((1 - Math.cos(ang)) / 2 * 100)}%<br>Vĩ ${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'B' : 'N'}, kinh ${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'Đ' : 'T'}</div>
      <div>${LBL[C.kind]}, <b>${C.T.toFixed(1)}°C</b>${ex ? ' <span class="text-rose-300">(khắc nghiệt)</span>' : ''}</div>
      <div>${bar('Đói', L.food, '#f59e0b')}${bar('Khát', L.water, '#38bdf8')}${bar('Mệt', L.rest, '#a78bfa')}</div>
      <div class="text-[11px]">Hiệu suất tu luyện <b class="text-amber-300">×${m.toFixed(2)}</b>${tc < 1 ? '. Đã tịch cốc: ăn uống chỉ còn ' + Math.round(tc * 100) + '% nhu cầu, không còn bị đói khát hành hạ.' : '. Đói khát quá mức sẽ giảm tu vi và hao máu, cảnh giới Trúc Cơ trở lên được tịch cốc.'}</div>
      <div>${btn('eat', 'Ăn (-2 linh thạch)')}${btn('drink', 'Uống nước')}${btn('sleep', 'Ngủ 8 giờ')}</div>
      <div>${btn('auto', 'Tự ăn uống: ' + on(L.auto))}${btn('wx', 'Thời tiết tự nhiên: ' + on(L.wx))}${btn('snd', 'Âm thanh môi trường: ' + on(L.snd))}</div></div>`;
  }
  function bind() { document.querySelectorAll('#lf-root [data-lf]').forEach(b => { b.onclick = () => act(b.dataset.lf); }); }
  function refresh() { const r = document.getElementById('lf-root'); if (r) { r.outerHTML = html(); bind(); } }
  function act(a) {
    const s = T.State.data, L = lf(), U = T.UI;
    if (a === 'eat') { if ((s.stones || 0) < 2) return U.toast('Không đủ linh thạch để ăn.', 'amber'); eat(L, s, true); }
    else if (a === 'drink') L.water = clamp(L.water + 60, 0, 100);
    else if (a === 'sleep') return sleep();
    else if (a === 'auto') L.auto = !L.auto; else if (a === 'wx') { L.wx = !L.wx; lastSet = null; } else if (a === 'snd') L.snd = !L.snd;
    T.State.markDirty(); if (U.updateHUD) U.updateHUD(); refresh();
  }
  function sleep() {
    const L = lf(), s = T.State.data;
    if (Sky.st.mode === 2) return T.UI.toast('Đang ở giờ Thực. Đổi nút Ngày đêm sang Nhanh để ngủ qua đêm.', 'amber');
    if (!fade) { fade = document.createElement('div'); fade.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;background:#000;opacity:0;transition:opacity .8s;pointer-events:none;z-index:99999'; document.body.appendChild(fade); }
    fade.style.opacity = 1;
    setTimeout(() => {
      Sky.st.utc += 8; if (T.Lab) T.Lab.ev('sleep', 1); L.rest = clamp(L.rest + 85, 0, 100); L.food = clamp(L.food - 14, 0, 100); L.water = clamp(L.water - 18, 0, 100);
      const st = T.Stats.getDerived(); s.hp = Math.min(st.maxHp, s.hp + st.maxHp * .3);
      T.State.addLog('Ngủ một giấc tám giờ, tỉnh dậy sảng khoái.', 'good'); T.State.markDirty(); refresh();
    }, 900);
    setTimeout(() => { fade.style.opacity = 0; }, 1500);
  }
  function openPanel() { lf(); T.UI.openModal('Sinh Hoạt · Đời Sống Thật', html(), []); bind(); }

  T.Life = { lf, open: openPanel, sleep, act, clim: () => C, today, lunar, fest, sunTimes, season, mulOf };
  const tick0 = M.tick;
  M.tick = function () { tick0.apply(this, arguments); if (dead) return; try { sec(); } catch (e) { dead = true; console.warn('v20', e); } };
  const pre = F.pre;
  F.pre = function (S1, dt, t) {
    pre.apply(this, arguments);
    if (dead || S1 !== W.S) return;
    try { glow(S1, t); } catch (e) { dead = true; console.warn('v20', e); if (ff) ff.visible = false; }
  };
  const ui = setInterval(() => {
    const wrap = document.querySelector('#stage-wrap .stage-tag'), sw = wrap && [...wrap.querySelectorAll('button')].find(b => b.textContent === 'Đổi cảnh');
    if (!sw) return; clearInterval(ui);
    chip = document.createElement('button'); chip.className = sw.className; chip.style.cssText = sw.style.cssText; chip.style.marginLeft = '4px'; chip.textContent = 'Sinh hoạt'; chip.onclick = openPanel;
    sw.parentNode.insertBefore(chip, sw.nextSibling);
  }, 600);
})();

/* v19: bầu trời mô phỏng Trái Đất. Mặt trời, mặt trăng (có pha), sao quay quanh cực, mây, núi xa, hoàng hôn.
   Ngày đêm tự chuyển theo kinh độ và vĩ độ người chơi; đèn 3D và sương theo màu trời nên không còn đường nối. */
(function () {
  'use strict';
  const T = window.TuTien, V = window.THREE;
  if (!T || !V || !T.World || !T.Fx4D) return;
  const W = T.World, F = T.Fx4D, P = T.Planet, KEY = 'vanco_tutien_sky19', D2R = Math.PI / 180;
  const MODES = [['Nhanh', 1 / 60], ['Rất nhanh', 1 / 15], ['Thực', 0], ['Dừng', 0]]; // giờ game / giây thực (Nhanh: 1 ngày = 24 phút)
  let st = { utc: null, gd: 0, mode: 0, on: true, t: Date.now() };
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v) { st = Object.assign(st, v); if (st.mode < 2 && st.utc != null) st.utc += (Date.now() - (v.t || Date.now())) / 1000 * MODES[st.mode][1]; }
  } catch (_) {}
  const Sky = T.Sky = { sun: new V.Vector3(0, 1, 0), moon: new V.Vector3(0, -1, 0), e: .5, day: 1, loc: 12, st };
  const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
  const doy0 = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5), jd0 = Date.now() / 864e5 + 2440587.5;
  const K = [ // độ cao mặt trời (sin), đỉnh trời, chân trời, màu nắng
    [-.30, [.004, .008, .03], [.02, .03, .07], [1, .5, .3]], [-.20, [.015, .025, .09], [.12, .12, .26], [1, .5, .3]],
    [-.08, [.05, .07, .22], [.55, .28, .38], [1, .45, .25]], [0, [.12, .18, .42], [1, .42, .28], [1, .5, .25]],
    [.08, [.22, .36, .62], [.98, .66, .42], [1, .72, .46]], [.35, [.22, .44, .76], [.69, .81, .91], [1, .95, .86]]];
  const pal = e => { let i = 0; while (i < K.length - 2 && e > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], f = Math.max(0, Math.min(1, (e - a[0]) / (b[0] - a[0]))); return [mix(a[1], b[1], f), mix(a[2], b[2], f), mix(a[3], b[3], f)]; };
  const dirOf = (H, dec, la) => { // vector (x đông, y lên, z nam) từ giờ góc, xích vĩ, vĩ độ
    const cd = Math.cos(dec), sd = Math.sin(dec), cp = Math.cos(la), sp = Math.sin(la), cH = Math.cos(H), sH = Math.sin(H);
    return new V.Vector3(-cd * sH, cd * cH * cp + sd * sp, cd * cH * sp - sd * cp);
  };
  const geo = () => { try { if (P && P.ZMAX && P.C) return [-W.gz() / P.ZMAX * 90, ((W.gx() / P.C * 360 + 540) % 360 + 360) % 360 - 180]; } catch (_) {} return [21, 105]; };

  const VS = 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const FS = `varying vec3 vD;
uniform vec3 uSun,uMoon,uZen,uHor,uSunCol,uAx;
uniform float uT,uDip,uSp,uCov,uDk,uAng,uMA,uNight,uMoonE,uQ;
float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){if(float(i)>=uQ)break;s+=a*nz(p);p=p*2.03+17.1;a*=.5;}return s;}
vec3 rot(vec3 v,vec3 k,float a){float c=cos(a),s=sin(a);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}
void main(){
  vec3 d=normalize(vD);float y=d.y+uDip,t=clamp(y,0.,1.),vis=1.-uNight;
  vec3 col=mix(uHor,uZen,pow(t,.45));
  float ca=clamp(dot(d,uSun),-1.,1.),an=acos(ca),hz=exp(-max(y,0.)*6.);
  col=mix(col,uHor,hz*.55);
  col+=uSunCol*(exp(-an*2.1)*.22+exp(-an*7.5)*.42+pow(max(ca,0.),2.6)*hz*.48)*vis*(1.-uSp);
  col+=uSunCol*(1.-smoothstep(.034,.04,an))*14.*vis*step(0.,y);
  float cm=0.;
  if(d.y>.004&&uCov>.01){
    vec2 uv=d.xz/(d.y+.14)*1.5+vec2(uT*.007,uT*.0025);
    float c=fbm(uv),c2=fbm(uv+uSun.xz*.22);
    cm=smoothstep(.66-uCov*.36,.98-uCov*.3,c)*smoothstep(0.,.22,d.y)*(1.-uSp);
    float lit=clamp((c-c2)*3.2+.5,0.,1.);
    vec3 cc=mix(uHor*.5+uZen*.3,uSunCol*1.08+.06,lit*vis);
    cc=mix(cc,cc*.42,uDk);cc+=vec3(.05,.06,.1)*uNight*uMoonE*(.4+lit);
    col=mix(col,cc,cm*.92);
  }
  float sv=max(uNight,uSp*.9)*(1.-cm)*step(-.03,y);
  if(sv>.01){
    vec3 r=rot(d,uAx,uAng),q=r*64.,id=floor(q),f=fract(q);float h=hs(id);
    if(h>.88){vec3 sp=vec3(hs(id+1.7),hs(id+3.1),hs(id+5.3))*.5+.25;float b=(1.-smoothstep(0.,.2,length(f-sp)))*(h-.88)/.12;b*=.65+.35*sin(uT*3.+h*80.);col+=vec3(.85,.92,1.)*b*1.4*sv;}
    float band=exp(-pow(dot(r,normalize(vec3(.3,.85,.4)))*3.4,2.));col+=vec3(.42,.46,.7)*band*nz(r.xz*9.+r.y*5.)*.3*sv;
  }
  float ma=acos(clamp(dot(d,uMoon),-1.,1.));
  if(ma<.07&&uMoon.y>-.12){
    vec3 rt=normalize(cross(vec3(0.,1.,0.),uMoon)),up=cross(uMoon,rt);vec2 m=vec2(dot(d,rt),dot(d,up))/.04;float r2=dot(m,m);
    if(r2<1.){vec3 n=vec3(m,sqrt(1.-r2));float lt=smoothstep(-.03,.12,dot(n,vec3(-sin(uMA),0.,-cos(uMA))));
      vec3 mc=vec3(.95,.93,.86)*(.72+.28*nz(m*4.))*lt+vec3(.025,.03,.045);
      col=mix(col,mc,(1.-smoothstep(.9,1.,sqrt(r2)))*(1.-cm*.85));}
  }
  col+=vec3(.52,.72,1.0)*exp(-ma*6.8)*.22*uMoonE*(.35+uNight);
  float az=atan(d.x,d.z),rv=1.-uSp;
  vec3 dk=(uZen*.3+uHor*.25+vec3(.012,.02,.024))*(.55+.45*vis);
  float h1=.085+.05*sin(az*3.+1.3)+.03*sin(az*7.+4.)+.014*sin(az*19.+2.)+.012*nz(vec2(az*11.,3.));
  float h2=.05+.035*sin(az*4.+.4)+.02*sin(az*11.+1.)+.009*sin(az*29.);
  float h3=.022+.02*sin(az*5.+2.)+.012*sin(az*13.+3.)+.006*sin(az*37.);
  col=mix(col,mix(uHor,dk,.32),(1.-smoothstep(h1-.003,h1,y))*rv);
  col=mix(col,mix(uHor,dk,.52),(1.-smoothstep(h2-.003,h2,y))*rv);
  col=mix(col,mix(uHor,dk,.74),(1.-smoothstep(h3-.003,h3,y))*rv);
  col=mix(col,mix(uHor*.85,vec3(.05,.12,.28)*(.2+vis),uSp),1.-smoothstep(-.06,0.,y));
  col+=vec3(.25,.5,1.)*exp(-abs(y)*60.)*uSp*vis*.8;
  col+=(hh(gl_FragCoord.xy+fract(uT))-.5)/255.;
  gl_FragColor=vec4(col,1.);
}`;
  const C3 = () => ({ value: new V.Color() });
  const U = { uSun: { value: Sky.sun }, uMoon: { value: Sky.moon }, uZen: C3(), uHor: C3(), uSunCol: C3(), uAx: { value: new V.Vector3() },
    uT: { value: 0 }, uDip: { value: 0 }, uSp: { value: 0 }, uCov: { value: .4 }, uDk: { value: 0 }, uAng: { value: 0 }, uMA: { value: 0 }, uNight: { value: 0 }, uMoonE: { value: 0 }, uQ: { value: 4 } };

  Sky.U = U; let dome, S, cov = .45, dk = 0, dead = false, uiT = 0, lastSave = 0, scanAt = -9, mb, btn, L = {}; const lights = [];
  const fmt = h => String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor(h % 1 * 60)).padStart(2, '0');
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ utc: st.utc, gd: st.gd, mode: st.mode, on: st.on, t: Date.now() })); } catch (_) {} };
  function paintUi() {
    if (mb) mb.textContent = (Sky.e > 0 ? '☀ ' : '☾ ') + fmt(Sky.loc) + ' · ' + MODES[st.mode][0];
    if (btn) btn.textContent = st.on ? 'Trời: Mô phỏng' : 'Trời: Ảnh';
  }

  function tick(dt) { // thời gian, vị trí mặt trời và mặt trăng, bảng màu theo độ cao mặt trời
    const g = geo(), lat = g[0], lon = g[1], now = new Date();
    if (st.mode === 2) st.utc = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
    else if (st.utc == null) st.utc = ((now.getHours() + now.getMinutes() / 60 - lon / 15) % 24 + 24) % 24;
    else st.utc += dt * MODES[st.mode][1];
    if (st.utc >= 24 || st.utc < 0) { st.gd += Math.floor(st.utc / 24); st.utc = (st.utc % 24 + 24) % 24; }
    const gd = st.mode === 2 ? 0 : st.gd, loc = ((st.utc + lon / 15) % 24 + 24) % 24, doy = doy0 + gd;
    const dec = 23.44 * D2R * Math.sin(2 * Math.PI * (doy - 80) / 365.25), H = (loc - 12) * Math.PI / 12, la = lat * D2R;
    const age = ((jd0 - 2451550.26 + gd) % 29.530588 + 29.530588) % 29.530588, ang = 2 * Math.PI * age / 29.530588;
    Sky.sun.copy(dirOf(H, dec, la)); Sky.moon.copy(dirOf(H - ang, dec * .85 + .09 * Math.sin(ang * 1.1), la));
    const e = Sky.sun.y, day = ss(-.1, .22, e), night = 1 - ss(-.22, -.03, e), ill = (1 - Math.cos(ang)) / 2, moonE = Math.max(0, Sky.moon.y) * (.25 + .75 * ill);
    Object.assign(Sky, { e, day, loc, lat, lon, doy, age });
    let [zen, hor, sc] = pal(e); const ml = moonE * night * .8;
    hor = hor.map((v, i) => v + [.05, .07, .12][i] * ml); zen = zen.map((v, i) => v + [.01, .02, .05][i] * ml);
    const w = F.weather, tc = Math.min(1, (w === 'rain' ? .92 : w === 'snow' ? .78 : w === 'clear' ? .28 : .5) + (Sky.cb || 0)), td = w === 'rain' ? .75 : w === 'snow' ? .25 : 0, k = Math.min(1, dt * .4);
    cov += (tc - cov) * k; dk += (td - dk) * k;
    const km = Math.max(0, Math.min(1, W._alt || 0)) * 60, sp = ss(6, 45, km);
    zen = mix(zen, [0, 0, .01], sp); hor = mix(hor, [.1 * day + .02, .28 * day + .03, .6 * day + .06], sp * .7);
    U.uZen.value.setRGB(...zen); U.uHor.value.setRGB(...hor); U.uSunCol.value.setRGB(...sc);
    const s = Math.sin(la), c = Math.cos(la); U.uAx.value.set(0, s, -c);
    U.uT.value += dt; U.uDip.value = Math.sqrt(2 * km / 6371); U.uSp.value = sp; U.uCov.value = cov; U.uDk.value = dk;
    U.uAng.value = H + 2 * Math.PI * (doy - 80) / 365.25; U.uMA.value = ang; U.uNight.value = night; U.uMoonE.value = moonE;
    const twi = Math.max(0, 1 - Math.abs(e - .02) / .22), dayA = mix([.8, .86, 1], hor.map(v => v * 1.1), twi);
    L = { hor, day, keyC: mix([.45, .58, 1], sc, day), ambC: mix([.2, .26, .5], dayA, day), gndC: mix([.03, .04, .07], [.22, .19, .14], day), ki: .14 + .98 * day + .12 * moonE * night };
    uiT += dt; if (uiT > .5) {
      uiT = 0; paintUi(); const b = document.querySelector('.hd-back');
      if (b) b.style.filter = st.on ? '' : `brightness(${(.3 + .7 * day).toFixed(2)}) saturate(${(.65 + .35 * day).toFixed(2)})`;
      if (Date.now() - lastSave > 5000) { lastSave = Date.now(); save(); }
    }
  }

  function apply(S1) { // vòm trời + sương + đèn 3D theo bầu trời
    S = S1; const sc = S1.scene;
    if (!dome || dome.parent !== sc) {
      dome = new V.Mesh(new V.SphereGeometry(1, 48, 24), new V.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS, side: V.BackSide, depthWrite: false, depthTest: false, fog: false }));
      dome.renderOrder = -1000; dome.frustumCulled = false; sc.add(dome);
    }
    dome.visible = !W.instance; if (W.instance) return;
    dome.position.copy(S1.camera.position); dome.scale.setScalar((S1.camera.far || 180) * .85);
    const q = S1.pixelCap ? S1.pixelCap() : 1; U.uQ.value = q > 1.5 ? 5 : q > 1 ? 4 : 3;
    if (F.orb) F.orb.visible = false; if (F.stars) F.stars.visible = false;
    if (sc.fog) sc.fog.color.setRGB(L.hor[0], L.hor[1], L.hor[2]);
    const now = performance.now() / 1000;
    if (now - scanAt > 2) { scanAt = now; lights.length = 0; sc.traverse(o => { if (o.isDirectionalLight || o.isHemisphereLight || o.isAmbientLight) lights.push(o); }); }
    for (const l of lights) {
      const u = l.userData; if (u._b == null) u._b = l === F.key ? (F.keyI || l.intensity) : l === F.amb ? (F.ambI || l.intensity) : l.intensity;
      if (l.isAmbientLight) { l.color.setRGB(...L.ambC); l.intensity = u._b * (.38 + .62 * L.day); }
      else if (l.isHemisphereLight) { l.color.setRGB(...L.ambC); l.groundColor.setRGB(...L.gndC); l.intensity = u._b * (.35 + .65 * L.day); }
      else {
        l.color.setRGB(...L.keyC); l.intensity = u._b * L.ki;
        if (l === F.key) { // đèn chính đi theo mặt trời ban ngày, mặt trăng ban đêm (bóng đổ đúng hướng)
          const d = Sky.sun.clone().multiplyScalar(L.day).add(Sky.moon.clone().multiplyScalar(1 - L.day)); d.y = Math.max(d.y, .18); d.normalize();
          const tg = l.target ? l.target.position : null, p = S1.pos || { x: 0, z: 0 }, ly = tg ? tg.y : 0;
          l.position.set(p.x + d.x * 10, ly + d.y * 10, p.z + d.z * 10);
        }
      }
    }
  }

  const fail = e => { dead = true; console.warn('v19', e); if (dome) dome.visible = false; if (F.orb) F.orb.visible = true; if (F.stars) F.stars.visible = true; };
  F.hour = function () { return this.forceHour != null ? this.forceHour : Sky.loc; };
  const pre = F.pre;
  F.pre = function (S1, dt) {
    if (dead || S1 !== W.S) return pre.apply(this, arguments);
    try { tick(Math.min(dt || .016, .1)); F.exp = .95 + .27 * Sky.day; } catch (e) { fail(e); return pre.apply(this, arguments); }
    pre.apply(this, arguments);
    try { if (st.on) apply(S1); else { if (dome) dome.visible = false; if (F.orb) F.orb.visible = true; if (F.stars) F.stars.visible = true; } } catch (e) { fail(e); }
  };

  // Chế độ mô phỏng dùng lại hàm trời gốc của World (sương và tầm nhìn theo độ cao), ẩn lớp ảnh
  const prevSky = W._applySky, orig = W._origApplySky;
  W._applySky = function () {
    const s = this.S;
    if (st.on && !dead && orig && s && s.container && !this.instance) {
      document.querySelectorAll('.hd-back,.hd-fx,.hd-vig').forEach(e => { e.style.display = 'none'; });
      try { return orig.call(this); } catch (e) { console.warn('v19 sky', e); }
    }
    return prevSky.apply(this, arguments);
  };

  const ui = setInterval(() => {
    const wrap = document.querySelector('#stage-wrap .stage-tag'), sw = wrap && [...wrap.querySelectorAll('button')].find(b => b.textContent === 'Đổi cảnh');
    if (!sw) return; clearInterval(ui);
    const mk = f => { const b = document.createElement('button'); b.style.cssText = sw.style.cssText; b.style.marginLeft = '4px'; b.onclick = f; sw.parentNode.insertBefore(b, sw.nextSibling); return b; };
    btn = mk(() => { st.on = !st.on; save(); paintUi(); W._applySky(); });
    mb = mk(() => { st.mode = (st.mode + 1) % MODES.length; save(); paintUi(); });
    sw.addEventListener('click', () => { if (st.on) { st.on = false; save(); paintUi(); W._applySky(); } }, true); // bấm Đổi cảnh = xem ảnh
    paintUi(); W._applySky();
  }, 500);
})();

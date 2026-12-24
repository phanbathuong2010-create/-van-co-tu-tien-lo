/* v27: mô hình tròn mịn hơn + vật liệu PBR: phản xạ môi trường, vân da, vải, kim loại */
(function () {
  const T = window.THREE; if (!T) return;
  // 1) Làm mịn khối tròn nhỏ (nhân vật, thú, đạo cụ); giữ nguyên khối cố ý góc cạnh (< 8 mặt)
  const up = n => n >= 8 && n < 32 ? Math.min(32, Math.round(n * 1.75)) : n;
  const wrap = (name, fn) => {
    const O = T[name + 'Geometry']; if (!O) return;
    const N = class extends O { constructor(...a) { super(...fn(a)); } };
    T[name + 'Geometry'] = N; if (T[name + 'BufferGeometry']) T[name + 'BufferGeometry'] = N;
  };
  const small = r => r <= 0.45;
  wrap('Sphere', ([r = 1, w = 8, h = 6, ...x]) => small(r) ? [r, up(w), up(h), ...x] : [r, w, h, ...x]);
  wrap('Cylinder', ([a = 1, b = 1, h = 1, s = 8, ...x]) => [a, b, h, small(Math.max(a, b)) ? up(s) : s, ...x]);
  wrap('Cone', ([r = 1, h = 1, s = 8, ...x]) => [r, h, small(r) ? up(s) : s, ...x]);

  // 2) Vân bề mặt tự tạo
  const tex = f => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), d = g.createImageData(64, 64);
    for (let i = 0; i < 4096; i++) { const v = f(i % 64, i >> 6) * 255; d.data.set([v, v, v, 255], i * 4); }
    g.putImageData(d, 0, 0);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(6, 6); t.anisotropy = 4; return t;
  };
  // 3) Trời, chân trời, đất và mặt trời để kim loại có cái mà phản chiếu
  const makeEnv = R => {
    const sc = new T.Scene();
    sc.add(new T.Mesh(new T.SphereGeometry(10, 32, 24), new T.ShaderMaterial({ side: T.BackSide,
      vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 d;void main(){vec3 c=d.y>0.?mix(vec3(.85,.88,.9),vec3(.3,.5,.85),pow(d.y,.6)):mix(vec3(.45,.4,.33),vec3(.16,.13,.1),-d.y);c+=vec3(2.5,2.2,1.8)*pow(max(dot(d,normalize(vec3(.5,.7,.5))),0.),90.);gl_FragColor=vec4(c,1.);}' })));
    const p = new T.PMREMGenerator(R), e = p.fromScene(sc, 0.03).texture; p.dispose(); return e;
  };

  window.VL27 = S => {
    const R = S.renderer; if (R.__v27) return; R.__v27 = true;
    const env = makeEnv(R);
    const skin = tex(() => 0.5 + (Math.random() - 0.5) * 0.6);
    const cloth = tex((x, y) => 0.5 + 0.2 * (Math.sin(x * Math.PI / 2) + Math.sin(y * Math.PI / 2)) + (Math.random() - 0.5) * 0.15);
    const metal = tex((x, y) => 0.5 + 0.3 * Math.sin(y * 2.4) * Math.sin(y * 0.7) + (Math.random() - 0.5) * 0.1);
    const hsl = {};
    const fix = m => {
      if (!m || !m.isMeshStandardMaterial || m.userData.v27) return;
      m.color.getHSL(hsl);
      const isMetal = m.metalness >= 0.5;
      const isSkin = !isMetal && hsl.h > 0.03 && hsl.h < 0.11 && hsl.l > 0.6 && hsl.l < 0.88 && hsl.s > 0.4;
      const glow = m.emissiveIntensity > 0.2 && m.emissive.getHex() > 0;
      m.userData.v27 = true; m.userData.e = isMetal ? 1.1 : isSkin ? 0.25 : 0.3;
      m.envMap = env;
      if (isMetal) m.roughness = Math.min(m.roughness, 0.3); else if (isSkin) m.roughness = 0.52;
      if (!glow && !m.transparent && !m.map && !m.bumpMap && !m.normalMap) {
        m.bumpMap = isMetal ? metal : isSkin ? skin : cloth;
        m.bumpScale = isMetal || isSkin ? 0.0004 : 0.0012;
      }
      m.needsUpdate = true;
    };
    const draw = R.render.bind(R); let last = 0;
    R.render = (scene, cam) => {
      const now = performance.now();
      if (scene.isScene && now - last > 700) {
        last = now;
        const h = S.hemiLight, k = h ? Math.min(1, h.intensity / (h.userData._b || 1.15)) : 1;
        scene.traverse(o => [].concat(o.material || []).forEach(m => {
          fix(m); if (m.userData.v27) m.envMapIntensity = m.userData.e * k * k;
        }));
      }
      draw(scene, cam);
    };
  };
})();

/* v28: mô hình mịn cực đại + vật liệu PBR tiên hiệp: phản xạ môi trường kép vàng kim/thanh lam, vân lụa, vân ngọc, kim loại xước, da mịn */
(function () {
  const T = window.THREE; if (!T) return;

  // 1) Làm mịn mọi khối tròn/cong (nhân vật, tóc, tay áo, pháp bảo, thú, đạo cụ)
  const up = (n, cap = 36) => (n >= 6 && n < cap) ? Math.min(cap, Math.round(n * 1.85)) : n;
  const wrap = (name, fn) => {
    const O = T[name + 'Geometry']; if (!O) return;
    const N = class extends O { constructor(...a) { super(...fn(a)); } };
    T[name + 'Geometry'] = N;
    if (T[name + 'BufferGeometry']) T[name + 'BufferGeometry'] = N;
  };
  const small = r => r <= 0.65;
  wrap('Sphere', ([r = 1, w = 8, h = 6, ...x]) => small(r) ? [r, up(w, 36), up(h, 28), ...x] : [r, w, h, ...x]);
  wrap('Cylinder', ([a = 1, b = 1, h = 1, s = 8, ...x]) => [a, b, h, small(Math.max(a, b)) ? up(s, 32) : s, ...x]);
  wrap('Cone', ([r = 1, h = 1, s = 8, ...x]) => [r, h, small(r) ? up(s, 32) : s, ...x]);
  wrap('Torus', ([r = 1, t = 0.2, rs = 8, ts = 12, ...x]) => small(r) ? [r, t, up(rs, 16), up(ts, 48), ...x] : [r, t, rs, ts, ...x]);

  // 2) Vân bề mặt thủ tục mịn hơn (128x128)
  const tex = (f, rep = 5) => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), d = g.createImageData(128, 128);
    for (let i = 0; i < 16384; i++) {
      const v = Math.max(0, Math.min(255, Math.round(f(i % 128, i >> 7) * 255)));
      d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v;
      d.data[i * 4 + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(rep, rep);
    t.anisotropy = 4;
    return t;
  };

  // 3) Bản đồ phản xạ môi trường tiên hiệp: vòm trời thanh lam - khí toàn vàng kim - mặt ngọc mờ phản chiếu
  const makeEnv = R => {
    const sc = new T.Scene();
    sc.add(new T.Mesh(new T.SphereGeometry(12, 40, 28), new T.ShaderMaterial({
      side: T.BackSide,
      vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 d; void main(){
        vec3 skyTop = vec3(0.16, 0.28, 0.62);
        vec3 skyHor = vec3(0.72, 0.78, 0.90);
        vec3 gndHor = vec3(0.26, 0.28, 0.34);
        vec3 gndBot = vec3(0.08, 0.09, 0.14);
        vec3 c = d.y > 0.0 ? mix(skyHor, skyTop, pow(d.y, 0.55)) : mix(gndHor, gndBot, pow(-d.y, 0.7));
        // Nguồn sáng vàng kim (như khí toàn mặt trời)
        vec3 sunDir = normalize(vec3(0.55, 0.58, 0.45));
        float sd = max(dot(d, sunDir), 0.0);
        c += vec3(3.2, 2.5, 1.55) * pow(sd, 72.0);
        c += vec3(0.85, 0.65, 0.35) * pow(sd, 8.0) * 0.45;
        // Nguồn phản xạ thanh lam huyền ảo phía đối diện
        vec3 rimDir = normalize(vec3(-0.68, 0.35, -0.62));
        float rd = max(dot(d, rimDir), 0.0);
        c += vec3(0.45, 0.85, 1.65) * pow(rd, 14.0) * 0.95;
        // Hào quang chân trời ấm
        c += vec3(0.4, 0.36, 0.28) * exp(-abs(d.y) * 9.0) * 0.3;
        gl_FragColor = vec4(c, 1.0);
      }`
    })));
    const p = new T.PMREMGenerator(R);
    p.compileEquirectangularShader && p.compileEquirectangularShader();
    const e = p.fromScene(sc, 0.025).texture;
    p.dispose();
    return e;
  };

  window.VL27 = S => {
    const R = S.renderer;
    if (!R || R.__v28) return;
    R.__v28 = true;
    R.__v27 = true;

    const env = makeEnv(R);
    const skin = tex((x, y) => 0.5 + 0.14 * Math.sin(x * 0.7 + y * 0.5) + (Math.random() - 0.5) * 0.18, 4);
    const silk = tex((x, y) => 0.5 + 0.18 * (Math.sin(x * Math.PI / 3) * 0.6 + Math.sin(y * Math.PI / 2) * 0.8) + 0.08 * Math.sin((x + y) * 0.45) + (Math.random() - 0.5) * 0.08, 7);
    const metal = tex((x, y) => 0.5 + 0.28 * Math.sin(y * 1.9) * Math.sin(y * 0.63 + x * 0.08) + (Math.random() - 0.5) * 0.06, 5);
    const hair = tex((x, y) => 0.5 + 0.32 * Math.sin(x * 2.2) + 0.08 * Math.sin(y * 0.25), 3);
    const hsl = {};

    const fix = m => {
      if (!m || !m.isMeshStandardMaterial || m.userData.v28) return;
      m.color.getHSL(hsl);
      const isMetal = m.metalness >= 0.5;
      const isHair = !isMetal && m.userData.matKind === 'hair';
      const isSilk = m.userData.matKind === 'silk';
      const isSkin = !isMetal && (m.userData.matKind === 'skin' || (hsl.h > 0.03 && hsl.h < 0.11 && hsl.l > 0.58 && hsl.l < 0.92 && hsl.s > 0.28));
      const isGlow = m.emissiveIntensity > 0.22 && m.emissive.getHex() > 0;

      m.userData.v28 = true;
      m.userData.v27 = true;
      m.userData.e = isMetal ? 1.35 : isHair ? 0.55 : isSilk ? 0.5 : isSkin ? 0.28 : 0.36;
      m.envMap = null; // bản đồ phản xạ làm nhân vật trắng xóa trên điện thoại

      if (isMetal) {
        m.roughness = Math.min(m.roughness, 0.22); m.metalness = Math.min(m.metalness, 0.45);
      } else if (isHair) {
        m.roughness = Math.min(m.roughness, 0.34);
        m.metalness = Math.max(m.metalness, 0.18);
      } else if (isSilk) {
        m.roughness = Math.min(m.roughness, 0.42);
        m.metalness = Math.max(m.metalness, 0.14);
      } else if (isSkin) {
        m.roughness = 0.48;
      }

      if (!isGlow && !m.transparent && !m.map && !m.bumpMap && !m.normalMap) {
        m.bumpMap = isMetal ? metal : isHair ? hair : isSkin ? skin : silk;
        m.bumpScale = isMetal ? 0.0005 : isHair ? 0.0022 : isSkin ? 0.00025 : 0.0014;
      }
      m.needsUpdate = true;
    };

    const draw = R.render.bind(R);
    let last = 0;
    R.render = (scene, cam) => {
      const now = performance.now();
      if (scene.isScene && now - last > 550) {
        last = now;
        const h = S.hemiLight;
        const k = h ? Math.max(0.45, Math.min(1.15, h.intensity / (h.userData._b || 1.15))) : 1;
        scene.traverse(o => {
          const ms = o.material;
          if (!ms) return;
          if (Array.isArray(ms)) {
            ms.forEach(m => { fix(m); if (m.userData.v28) m.envMapIntensity = m.userData.e * k; });
          } else {
            fix(ms);
            if (ms.userData.v28) ms.envMapIntensity = ms.userData.e * k;
          }
        });
      }
      draw(scene, cam);
    };
  };
})();

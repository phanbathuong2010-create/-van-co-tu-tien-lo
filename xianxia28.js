/* v28: Tuyệt Mỹ Thủy Mặc Tiên Hiệp — Khí Toàn Vàng Kim, Cổ Tự Phù Vân & Lụa Khí Lưu (lấy cảm hứng từ 9 video tham chiếu).
   Gắn nhẹ lên Fx4D.pre; tự ẩn khi vào hang/bay quá cao/chế độ pin yếu; không phá vỡ logic cũ. */
(function () {
  'use strict';
  const T = window.TuTien, V = window.THREE;
  if (!T || !V || !T.Scene3D || !T.Fx4D) return;
  const F = T.Fx4D;

  // 1) Tạo vân xoáy Khí Toàn Vàng Kim (như video 1000023046.mp4)
  function makeVortexTex() {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d'), cx = 256, cy = 256;
    const rg = g.createRadialGradient(cx, cy, 8, cx, cy, 250);
    rg.addColorStop(0.0, 'rgba(255,250,220,0.92)');
    rg.addColorStop(0.18, 'rgba(255,212,110,0.58)');
    rg.addColorStop(0.45, 'rgba(235,165,65,0.22)');
    rg.addColorStop(0.75, 'rgba(130,105,65,0.06)');
    rg.addColorStop(1.0, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 512, 512);

    // Các dải mây vàng xoắn ốc mềm mại
    for (let arm = 0; arm < 5; arm++) {
      g.save(); g.translate(cx, cy); g.rotate((arm / 5) * Math.PI * 2);
      g.beginPath();
      for (let i = 0; i <= 90; i++) {
        const u = i / 90;
        const r = 34 + u * 210;
        const a = u * 2.55;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.strokeStyle = arm % 2 ? 'rgba(255,232,165,0.24)' : 'rgba(255,245,205,0.32)';
      g.lineWidth = 18; g.lineCap = 'round';
      g.filter = 'blur(8px)';
      g.stroke();
      g.restore();
    }
    const tex = new V.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // 2) Tạo dải Cổ Tự Thủy Mặc trôi lơ lửng (như video 1000023044 & 1000023039)
  const PHRASES = [
    ['煉', '天', '魔', '尊', '萬', '古', '長', '存'],
    ['天', '地', '無', '情', '道', '法', '自', '然'],
    ['一', '念', '成', '仙', '一', '念', '成', '魔'],
    ['劍', '意', '凌', '霄', '風', '起', '雲', '湧']
  ];
  function makeCalligraphyTex(chars) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 512;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 128, 512);
    // Mờ hai đầu trên dưới cho hoà quyện sương khói
    const lg = g.createLinearGradient(0, 0, 0, 512);
    lg.addColorStop(0.0, 'rgba(235,230,215,0)');
    lg.addColorStop(0.18, 'rgba(235,230,215,0.88)');
    lg.addColorStop(0.82, 'rgba(235,230,215,0.82)');
    lg.addColorStop(1.0, 'rgba(235,230,215,0)');
    g.fillStyle = lg;
    g.font = 'bold 42px "Noto Serif SC", "Songti SC", "KaiTi", serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = 'rgba(255,220,145,0.55)';
    g.shadowBlur = 10;
    chars.forEach((ch, idx) => {
      g.fillText(ch, 64, 62 + idx * 54);
    });
    const tex = new V.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  let root = null, vortex = null, ribbons = [], scrolls = [], dead = false, builtScene = null;

  function build(S) {
    if (!S || !S.scene) return;
    if (root && root.parent === S.scene) return;
    if (root) { if (root.parent) root.parent.remove(root); root = null; }
    ribbons = []; scrolls = [];
    root = new V.Group();
    root.userData.noShadow = true;

    // Khí Toàn Vàng Kim trên nền trời xa
    const vt = makeVortexTex();
    const vm = new V.MeshBasicMaterial({
      map: vt, color: 0xffdf99, transparent: true, opacity: 0.42,
      blending: V.AdditiveBlending, depthWrite: false, fog: false, side: V.DoubleSide
    });
    vortex = new V.Mesh(new V.PlaneGeometry(16, 16), vm);
    vortex.position.set(0, 6.2, -14.5);
    root.add(vortex);

    // Lụa Khí Lưu mảnh uốn lượn quanh bệ đá tu luyện
    const ribMatA = new V.MeshBasicMaterial({ color: 0xffe6a6, transparent: true, opacity: 0.16, blending: V.AdditiveBlending, depthWrite: false, side: V.DoubleSide });
    const ribMatB = new V.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.15, blending: V.AdditiveBlending, depthWrite: false, side: V.DoubleSide });
    for (let i = 0; i < 4; i++) {
      const a0 = (i / 4) * Math.PI * 2;
      const pts = [];
      for (let k = 0; k <= 20; k++) {
        const u = k / 20;
        const a = a0 + u * 2.2;
        const r = 1.9 + u * 1.6;
        pts.push(new V.Vector3(Math.cos(a) * r, 0.35 + u * 2.4 + Math.sin(u * Math.PI) * 0.4, Math.sin(a) * r));
      }
      const curve = new V.CatmullRomCurve3(pts);
      const geo = new V.TubeGeometry(curve, 24, 0.018, 4, false);
      const m = new V.Mesh(geo, i % 2 ? ribMatB.clone() : ribMatA.clone());
      root.add(m);
      ribbons.push({ m, baseY: 0, spd: 0.22 + i * 0.05, ph: i * 1.57 });
    }

    // Dải Cổ Tự Thủy Mặc trôi êm vòng ngoài
    for (let i = 0; i < PHRASES.length; i++) {
      const tex = makeCalligraphyTex(PHRASES[i]);
      const mat = new V.MeshBasicMaterial({
        map: tex, transparent: true, opacity: 0.26,
        blending: V.AdditiveBlending, depthWrite: false, side: V.DoubleSide, fog: true
      });
      const m = new V.Mesh(new V.PlaneGeometry(0.95, 3.8), mat);
      const ang = (i / PHRASES.length) * Math.PI * 2 + 0.4;
      const rad = 5.4 + (i % 2) * 0.9;
      m.position.set(Math.cos(ang) * rad, 2.3 + (i % 2) * 0.6, Math.sin(ang) * rad);
      root.add(m);
      scrolls.push({ m, ang, rad, baseY: 2.2 + (i % 2) * 0.5, spd: 0.055 * (i % 2 ? 1 : -1), ph: i * 1.7 });
    }

    S.scene.add(root);
    builtScene = S.scene;
  }

  const prevPre = F.pre;
  F.pre = function (S, dt, t) {
    prevPre.apply(this, arguments);
    if (dead || !S || !S.scene || !S.camera) return;
    try {
      if (builtScene !== S.scene || !root) build(S);
      const W = T.World;
      const show = !!(F.on && !(W && W.instance) && ((W && W._alt) || 0) < 0.22);
      root.visible = show;
      if (!show) return;

      const s = T.State && T.State.data;
      const med = !!(s && s.isMeditating);
      const lift = (W && W.lift) || 0;
      root.position.set(S.pos.x, lift, S.pos.z);

      // Cập nhật Khí Toàn Vàng Kim hướng nhẹ về camera & xoay chậm
      if (vortex) {
        vortex.rotation.z = t * (med ? 0.22 : 0.09);
        const day = T.Sky ? T.Sky.day : 0.5;
        const pulse = 1 + Math.sin(t * (med ? 1.8 : 0.85)) * 0.05;
        vortex.scale.setScalar(pulse * (med ? 1.12 : 1.0));
        vortex.material.opacity = (med ? 0.56 : 0.36) * (0.65 + 0.35 * (1 - day * 0.45));
      }

      // Lụa khí xoay êm
      for (let i = 0; i < ribbons.length; i++) {
        const rb = ribbons[i];
        rb.m.rotation.y = t * rb.spd;
        rb.m.position.y = Math.sin(t * 0.9 + rb.ph) * 0.16;
        rb.m.material.opacity = (med ? 0.26 : 0.14) * (0.75 + 0.25 * Math.sin(t * 1.4 + rb.ph));
      }

      // Dải cổ tự trôi & luôn nhìn về phía camera
      for (let i = 0; i < scrolls.length; i++) {
        const sc = scrolls[i];
        const a = sc.ang + t * sc.spd;
        sc.m.position.set(Math.cos(a) * sc.rad, sc.baseY + Math.sin(t * 0.65 + sc.ph) * 0.25, Math.sin(a) * sc.rad);
        sc.m.lookAt(S.camera.position.x, sc.m.position.y + lift, S.camera.position.z);
        sc.m.material.opacity = (med ? 0.38 : 0.22) * (0.7 + 0.3 * Math.sin(t * 0.8 + sc.ph));
      }
    } catch (e) {
      dead = true;
      console.warn('xianxia28', e);
      if (root) root.visible = false;
    }
  };

  // Expose nhẹ để kiểm tra / tùy chỉnh nếu cần
  T.Xianxia28 = { get active() { return !dead; } };
})();

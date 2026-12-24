window.TuTien = window.TuTien || {};

TuTien.Scene3D = {
  scene: null,
  camera: null,
  renderer: null,
  container: null,
  animId: null,
  charGroup: null,
  weaponGroup: null,
  treasureGroup: null,
  formationGroup: null,
  petGroup: null,
  particles: null,
  auraRing: null,
  auraRing2: null,
  burstFx: [],
  fxList: [],
  auraGroup: null,
  qiCore: null,
  qiProgress: 0,
  _ro: null,

  // Bound event listener references for clean disposal
  _onResize: null,
  _onPointerMove: null,
  _onPointerUp: null,

  // Camera spherical orbit state
  theta: 0.35,
  phi: 1.25,
  radius: 5.4,
  targetY: 1.15,
  isDragging: false,
  lastX: 0,
  lastY: 0,
  pinchDist: 0,
  autoRotate: true,

  // 1.4.0: di chuyển nhân vật (cần điều khiển, WASD/phím mũi tên, chạm mặt đất)
  pos: { x: 0, z: 0 }, target: null, keys: { x: 0, y: 0 }, joy: { x: 0, y: 0 },
  facing: 0, walkT: 0, idle: 9, moving: false, parts: null, _kd: null, _ku: null, _down: null,
  MOVE_R: 3.3, SPEED: 2.4, decor: null,

  disposeObject3D(obj) {
    if (!obj) return;
    obj.traverse(child => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach(m => m && m.dispose && m.dispose());
        } else if (child.material.dispose) {
          child.material.dispose();
        }
      }
    });
  },

  dispose() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    if (this._onResize) {
      window.removeEventListener('resize', this._onResize);
      this._onResize = null;
    }
    if (this._onPointerMove) {
      window.removeEventListener('pointermove', this._onPointerMove);
      this._onPointerMove = null;
    }
    if (this._onPointerUp) {
      window.removeEventListener('pointerup', this._onPointerUp);
      window.removeEventListener('pointercancel', this._onPointerUp);
      this._onPointerUp = null;
    }
    if (this._kd) { window.removeEventListener('keydown', this._kd); window.removeEventListener('keyup', this._ku); this._kd = this._ku = null; }
    this.keys.x = this.keys.y = this.joy.x = this.joy.y = 0; this.target = null; this.parts = null;
    if (TuTien.World) TuTien.World.dispose();
    this.decor = null;
    this.isDragging = false;
    this.burstFx = [];
    this.fxList = [];
    if (this._ro) { this._ro.disconnect(); this._ro = null; }

    if (this.scene) {
      this.disposeObject3D(this.scene);
      this.scene = null;
    }
    if (this.renderer) {
      this.renderer.dispose();
      if (typeof this.renderer.forceContextLoss === 'function') {
        try { this.renderer.forceContextLoss(); } catch (_) {}
      }
      this.renderer = null;
    }
    this.charGroup = null;
    this.weaponGroup = null;
    this.treasureGroup = null;
    this.formationGroup = null;
    this.petGroup = null;
    this.particles = null;
    this.auraRing = null;
    this.auraRing2 = null;
    this.auraGroup = null;
    this.qiCore = null;
  },

  init(containerEl) {
    if (!containerEl) return;
    if (typeof THREE === 'undefined') {
      // Three.js có thể đang tải từ CDN dự phòng: thử lại tối đa ~12 giây rồi mới báo lỗi.
      this._tries = (this._tries || 0) + 1;
      const waiting = this._tries <= 24;
      containerEl.innerHTML = `<div class="h-full flex items-center justify-center text-xs text-amber-300 pl-4 pr-14 text-center">${waiting ? 'Đang tải thư viện 3D (Three.js)...' : 'Chưa tải được thư viện 3D (Three.js). Hãy kết nối mạng, hoặc chạy "npm run build" để đóng gói sẵn thư viện. Game vẫn chơi bình thường.'}</div>`;
      if (waiting) setTimeout(() => this.init(containerEl), 500);
      return;
    }
    this.dispose();

    try {
      this.container = containerEl;
      const w = containerEl.clientWidth || 360;
      const h = containerEl.clientHeight || 300;

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0x1a2350, 0.017);

      this.camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 180);
      this.updateCameraPos();

      this.renderer = new THREE.WebGLRenderer({ antialias: this.pixelCap() > 1, alpha: true, powerPreference: 'high-performance' });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.pixelCap()));
      containerEl.innerHTML = '';
      containerEl.appendChild(this.renderer.domElement);

      // Ánh sáng tiên hiệp nâng cấp: HemisphereLight + DirectionalLight cân bằng theo từng theme
      this.hemiLight = new THREE.HemisphereLight(0xa9bcff, 0x1b9a86, 1.15);
      this.scene.add(this.hemiLight);

      this.ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
      this.scene.add(this.ambientLight);

      const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.55);
      keyLight.position.set(5, 9, 6);
      this.keyLight = keyLight;
      this.scene.add(keyLight);

      const rimLight = new THREE.PointLight(0xfde047, 1.35, 14);
      rimLight.position.set(-2.5, 2.5, -2.5);
      this.scene.add(rimLight);

      const underLight = new THREE.PointLight(0x8b5cf6, 1.1, 12);
      underLight.position.set(0, 0.4, 1.5);
      this.playerLight = underLight;
      this.scene.add(underLight);

      this.buildStage();
      this.rebuildCharacter();
      this.bindControls(containerEl);
      if (TuTien.Fx4D) TuTien.Fx4D.setup(this);
      this.buildPad();

      this._onResize = () => {
        if (!this.container || !this.renderer || !this.camera) return;
        const nw = this.container.clientWidth || 360;
        const nh = this.container.clientHeight || 300;
        this.camera.aspect = nw / nh;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(nw, nh);
      };
      window.addEventListener('resize', this._onResize);
      if (window.ResizeObserver) {
        this._ro = new ResizeObserver(() => this._onResize && this._onResize());
        this._ro.observe(containerEl);
      }

      const clock = new THREE.Clock();
      this._fpsCnt = 0; this._fpsT = 0; this._lowStreak = 0; this._lastRender = 0;
      if (navigator.getBattery && !this._batHooked) {
        this._batHooked = true;
        navigator.getBattery().then(b => {
          const upd = () => { this._lowBat = !b.charging && b.level < 0.20; };
          upd(); b.addEventListener('levelchange', upd); b.addEventListener('chargingchange', upd);
        }).catch(() => {});
      }
      const animate = (nowMs) => {
        if (!this.renderer || !this.scene || !this.camera) return;
        this.animId = requestAnimationFrame(animate);
        const s0 = TuTien.State.data;
        const lowPower = !!(document.hidden || this._lowBat);
        if (lowPower && nowMs - this._lastRender < 33) return; // hạ xuống 30 FPS khi pin < 20% hoặc tab ẩn
        this._lastRender = nowMs || 0;
        if (this._lowBat && TuTien.Fx4D && TuTien.Fx4D.on) { TuTien.Fx4D.on = false; TuTien.Fx4D.applyOn(); }

        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.getElapsedTime();

        // Đo FPS mỗi 5 giây: dưới 40 FPS liên tục thì tự hạ một bậc đồ họa
        this._fpsCnt++; this._fpsT += dt;
        if (this._fpsT >= 5) {
          const fps = this._fpsCnt / this._fpsT;
          this._fpsCnt = 0; this._fpsT = 0;
          if (s0 && s0.custom && s0.custom.autoQuality !== false && !lowPower) {
            if (fps < 40) {
              this._lowStreak++;
              if (this._lowStreak >= 1 && s0.custom.quality !== 'low') {
                this._lowStreak = 0;
                s0.custom.quality = s0.custom.quality === 'high' ? 'mid' : 'low';
                this.setQuality();
                if (TuTien.Fx4D && s0.custom.quality === 'low') { TuTien.Fx4D.shadowOn = false; if (this.renderer) this.renderer.shadowMap.enabled = false; }
                if (TuTien.World) TuTien.World.applyAutoQuality && TuTien.World.applyAutoQuality(s0.custom.quality);
                if (TuTien.UI && TuTien.UI.toast) TuTien.UI.toast(`FPS thấp (${Math.round(fps)}), tự hạ đồ họa xuống ${s0.custom.quality === 'mid' ? 'Trung' : 'Thấp'}.`, 'amber');
              }
            } else { this._lowStreak = 0; }
          }
        }

        this.idle = this.stepMove(dt, t) ? 0 : this.idle + dt;
        if (TuTien.World) TuTien.World.update(this, dt, t);
        if (this.autoRotate && !this.isDragging && this.idle > 2.5) this.theta += dt * 0.28;
        this.updateCameraPos();

        if (this.treasureGroup) {
          this.treasureGroup.rotation.z = t * 1.4;
          this.treasureGroup.position.y = 1.45 + Math.sin(t * 3.0) * 0.06;
        }

        if (this.formationGroup) {
          this.formationGroup.rotation.y = -t * 0.65;
        }

        if (this.auraRing) this.auraRing.rotation.z = t * 0.5;
        if (this.auraRing2) this.auraRing2.rotation.z = -t * 0.8;

        if (this.auraGroup) {
          this.auraGroup.rotation.y = t * 0.6;
          if (this.charGroup) this.auraGroup.position.y = this.charGroup.position.y;
        }
        if (this.qiCore) {
          this.qiCore.scale.setScalar((0.6 + this.qiProgress * 1.4) * (1 + Math.sin(t * 3) * 0.12));
        }
        for (let i = this.fxList.length - 1; i >= 0; i--) {
          const f = this.fxList[i];
          f.age += dt;
          f.mesh.position.y += f.vy * dt;
          if (f.grow) f.mesh.scale.addScalar(f.grow * dt);
          f.mesh.material.opacity = Math.max(0, 1 - f.age / f.life);
          if (f.age >= f.life) {
            this.scene.remove(f.mesh);
            f.mesh.geometry.dispose();
            f.mesh.material.dispose();
            this.fxList.splice(i, 1);
          }
        }

        if (this.petGroup) {
          this.petGroup.position.y = 1.2 + Math.sin(t * 2.8) * 0.14 + ((TuTien.World && TuTien.World.lift) || 0);
          this.petGroup.rotation.y = Math.sin(t * 1.2) * 0.25;
        }

        if (this.particles) {
          const pos = this.particles.geometry.attributes.position;
          for (let i = 0; i < pos.count; i++) {
            let y = pos.getY(i) + dt * 0.75;
            const x = pos.getX(i);
            const z = pos.getZ(i);
            const ang = dt * 0.9;
            const nx = x * Math.cos(ang) - z * Math.sin(ang);
            const nz = x * Math.sin(ang) + z * Math.cos(ang);
            if (y > 3.2) y = 0.15;
            pos.setXYZ(i, nx, y, nz);
          }
          pos.needsUpdate = true;
        }

        // Update skill/breakthrough burst effects
        for (let i = this.burstFx.length - 1; i >= 0; i--) {
          const fx = this.burstFx[i];
          fx.age += dt;
          const p = fx.age / fx.life;
          fx.mesh.scale.setScalar(1 + p * fx.maxScale);
          fx.mesh.material.opacity = Math.max(0, 0.85 * (1 - p));
          if (fx.age >= fx.life) {
            this.scene.remove(fx.mesh);
            fx.mesh.geometry.dispose();
            fx.mesh.material.dispose();
            this.burstFx.splice(i, 1);
          }
        }

        const F4 = TuTien.Fx4D;
        if (F4) F4.pre(this, dt, t);
        this.renderer.render(this.scene, this.camera);
        if (F4) F4.post(this);
      };
      animate();
    } catch (e) {
      console.error(e);
      containerEl.innerHTML = '<div class="h-full flex items-center justify-center text-xs text-rose-300 pl-4 pr-14 text-center">Thiết bị không hỗ trợ WebGL 3D.</div>';
    }
  },

  updateCameraPos() {
    if (!this.camera) return;
    const W = TuTien.World, lift = (W && W.lift) || 0, rad = Math.max(this.radius * (1 + ((W && W.pull) || 0)), (W && W.minRad) || 0);
    const x = this.pos.x + rad * Math.sin(this.phi) * Math.sin(this.theta);
    const y = this.targetY + lift + rad * Math.cos(this.phi);
    const z = this.pos.z + rad * Math.sin(this.phi) * Math.cos(this.theta);
    this.camera.position.set(x, Math.max(0.35, y), z);
    this.camera.lookAt(this.pos.x, this.targetY + lift, this.pos.z);
  },

  // Dời gốc toạ độ (World.rebase): trừ (dx, dz) khỏi mọi vật gắn với vị trí tuyệt đối, để toạ độ luôn nhỏ và không bị lệch số thực
  shiftWorld(dx, dz) {
    this.pos.x -= dx; this.pos.z -= dz;
    if (this.target) { this.target.x -= dx; this.target.z -= dz; }
    const sh = o => { if (o) { o.position.x -= dx; o.position.z -= dz; } };
    [this.charGroup, this.auraGroup, this.formationGroup, this.auraRing, this.auraRing2, this.particles, this.petGroup, this.companionGroup].forEach(sh);
    (this.fxList || []).forEach(f => sh(f.mesh));
    (this.burstFx || []).forEach(f => sh(f.mesh));
  },

  // Đi bộ theo hướng nhìn của camera: cần điều khiển + phím, hoặc tự đi tới điểm đã chạm.
  stepMove(dt, t) {
    const g = this.charGroup;
    if (!g) return false;
    let ix = this.keys.x + this.joy.x, iy = this.keys.y + this.joy.y;
    const len = Math.hypot(ix, iy);
    let dx = 0, dz = 0;
    if (len > 0.12) {
      this.target = null;
      if (this.auto && TuTien.World && TuTien.World.cancelAuto) TuTien.World.cancelAuto(); // chạm cần điều khiển thì huỷ tự bay
      if (len > 1) { ix /= len; iy /= len; }
      const fx = -Math.sin(this.theta), fz = -Math.cos(this.theta);
      dx = fx * iy - fz * ix; dz = fz * iy + fx * ix;
    } else if (this.auto && TuTien.World && TuTien.World.fly) {
      dx = this.auto.x; dz = this.auto.z;
    } else if (this.target) {
      const tx = this.target.x - this.pos.x, tz = this.target.z - this.pos.z, d = Math.hypot(tx, tz);
      if (d < 0.06) this.target = null;
      else { const k = Math.min(1, d / 0.35); dx = (tx / d) * k; dz = (tz / d) * k; }
    }
    // Trên băng (World.slip > 0) vận tốc đổi từ từ nên bị trượt; ngoài băng đổi ngay như cũ.
    const slip = this.slip || 0;
    const Wd = TuTien.World, flying = !!(Wd && Wd.fly), snowSlow = (!flying && TuTien.Fx4D && TuTien.Fx4D.on && TuTien.Fx4D.weather === 'snow') ? 0.9 : 1;
    const kv = flying || (Wd && Wd.gliding) ? Math.min(1, dt * 2.6) : slip > 0 ? Math.min(1, dt * (1.2 + 14 * (1 - slip) * (1 - slip))) : 1 - Math.exp(-dt * 11); // ngự kiếm tăng/giảm tốc êm
    const spd = flying && Wd.flyMps ? Wd.flyMps() : this.SPEED * snowSlow;  // ngự kiếm: tốc độ (m/s) theo tầng
    this.vx = (this.vx || 0) + (dx * spd - (this.vx || 0)) * kv; this.vz = (this.vz || 0) + (dz * spd - (this.vz || 0)) * kv;
    const mag = Math.hypot(dx, dz), sp = Math.hypot(this.vx, this.vz), moving = mag > 0.05 || sp > 0.3;
    if (moving) {
      this.pos.x += this.vx * dt; this.pos.z += this.vz * dt;
      if (!flying && Wd && Wd.collide) Wd.collide(this.pos);
      const r = Math.hypot(this.pos.x, this.pos.z);
      if (r > this.MOVE_R) { this.pos.x *= this.MOVE_R / r; this.pos.z *= this.MOVE_R / r; }
      const fx = mag > 0.05 ? dx : this.vx, fz = mag > 0.05 ? dz : this.vz;
      let d = Math.atan2(fx, fz) - this.facing; d = Math.atan2(Math.sin(d), Math.cos(d));
      this.facing += d * (1 - Math.exp(-dt * 12));
      this.walkT += dt * 9.5 * Math.min(1.3, sp / spd);
    } else { this.vx = this.vz = 0; }
    this.moving = moving;
    const w = this.ww = (this.ww || 0) + ((moving ? 1 : 0) - (this.ww || 0)) * (1 - Math.exp(-dt * 9)); // hoà trộn đứng và đi
    const s = TuTien.State.data, P = this.parts, med = s && s.isMeditating;
    g.position.set(this.pos.x, (0.17 + Math.abs(Math.sin(this.walkT)) * 0.06) * w + (0.25 + Math.sin(t * 2.2) * (med ? 0.09 : 0.03)) * (1 - w) + ((TuTien.World && TuTien.World.lift) || 0), this.pos.z);
    g.rotation.order = 'YXZ'; g.rotation.y = this.facing; g.rotation.x = 0.07 * w * Math.min(1, sp / spd);
    if (P) {
      const sw = Math.sin(this.walkT) * w, k = Math.min(1, dt * 12);
      P.armL.rotation.x += (sw * 0.7 - P.armL.rotation.x) * k;
      P.armR.rotation.x += (-0.45 - sw * 0.12 - P.armR.rotation.x) * k;
      P.footL.position.z = 0.36 + sw * 0.14; P.footR.position.z = 0.36 - sw * 0.14;
      P.skirt.rotation.z = sw * 0.04;
      P.footL.position.y = 0.05 + Math.max(0, sw) * 0.07; P.footR.position.y = 0.05 + Math.max(0, -sw) * 0.07;
      if (TuTien.TN) TuTien.TN.tick(dt, t, P, g, mag > 0.05);
    }
    const lift = (Wd && Wd.lift) || 0;
    const at = (o, up) => { if (o) { o.position.x = this.pos.x; o.position.z = this.pos.z; if (up) { if (o.userData.by === undefined) o.userData.by = o.position.y; o.position.y = o.userData.by + lift; } } };
    at(this.auraGroup); at(this.formationGroup, 1); at(this.auraRing, 1); at(this.auraRing2, 1); at(this.particles, 1);
    if (this.petGroup) { const k = Math.min(1, dt * 3), p = this.petGroup.position; p.x += (this.pos.x - 1.15 - p.x) * k; p.z += (this.pos.z + 0.3 - p.z) * k; }
    if (this.companionGroup) { const k = Math.min(1, dt * 3), p = this.companionGroup.position; const tx = this.pos.x + 1.15, tz = this.pos.z + 0.45; p.x += (tx - p.x) * k; p.z += (tz - p.z) * k; p.y = 0.16 + Math.sin(t * 2.4) * 0.06 + ((Wd && Wd.lift) || 0); this.companionGroup.rotation.y = this.facing || 0; }
    return moving;
  },

  tapMove(cx, cy) {
    if (!this.renderer || !this.camera) return;
    const r = this.renderer.domElement.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -(((cy - r.top) / r.height) * 2 - 1)), this.camera);
    const p = new THREE.Vector3();
    if (!ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p)) return;
    const d = Math.hypot(p.x, p.z);
    if (d > this.MOVE_R) { p.x *= this.MOVE_R / d; p.z *= this.MOVE_R / d; }
    this.target = { x: p.x, z: p.z };
    const m = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.22, 20), new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 1, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.position.set(p.x, 0.06, p.z);
    this.scene.add(m);
    this.fxList.push({ mesh: m, age: 0, life: 0.9, vy: 0, grow: 1.2 });
  },

  buildPad() {
    const wrap = document.getElementById('stage-wrap');
    if (!wrap) return;
    const old = document.getElementById('joy'); if (old) old.remove();
    const pad = document.createElement('div'), knob = document.createElement('div');
    pad.id = 'joy'; pad.className = 'joy'; knob.className = 'joy-knob'; pad.appendChild(knob);
    const upd = e => {
      const r = pad.getBoundingClientRect();
      const ctrl = (TuTien.State.data && TuTien.State.data.custom && TuTien.State.data.custom.ctrl) || {};
      const sens = Math.max(0.5, Math.min(1.8, (ctrl.sens || 100) / 100));
      let x = ((e.clientX - r.left - r.width / 2) / (r.width / 2)) * sens, y = ((e.clientY - r.top - r.height / 2) / (r.height / 2)) * sens;
      const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
      this.joy.x = x; this.joy.y = -y; knob.style.transform = `translate(${x * 30}px,${y * 30}px)`;
    };
    const end = () => { this.joy.x = this.joy.y = 0; knob.style.transform = ''; };
    pad.addEventListener('pointerdown', e => { e.stopPropagation(); try { pad.setPointerCapture(e.pointerId); } catch (_) {} upd(e); });
    pad.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') upd(e); });
    pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
    wrap.appendChild(pad);
    this.applyControlPrefs();
  },

  // Chi tiết cảnh: nền đá, vòng trận, đá lát, trúc, đá núi, đèn đá
  buildDecor() {
    const grp = new THREE.Group(); grp.userData.noShadow = true;
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.9 }, o));
    const floor = new THREE.Mesh(new THREE.CircleGeometry(4.5, 48), std(0x0d1233));
    this.decor = { floor: floor.material, rings: [], leaf: null, lamps: [], glows: [] };
    floor.rotation.x = -Math.PI / 2; floor.position.y = 0.01; grp.add(floor);
    [[3.35, 3.42, 6, 0xffc94a, 0.5], [4.1, 4.15, 48, 0x3ff0c8, 0.45]].forEach(([a, b, n, c, o]) => {
      const r = new THREE.Mesh(new THREE.RingGeometry(a, b, n), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: THREE.DoubleSide }));
      r.rotation.x = -Math.PI / 2; r.position.y = 0.02; grp.add(r); this.decor.rings.push(r.material);
    });
    const tile = std(0x232b5c, { metalness: 0.2, roughness: 0.6 });
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283, t = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.05, 6), tile); t.position.set(Math.cos(a) * 2.45, 0.035, Math.sin(a) * 2.45); t.rotation.y = a; grp.add(t); }
    const bam = std(0x1f7a52), node = std(0x14573a), rock = std(0x2a3270, { flatShading: true });
    this.decor.leaf = bam;
    for (let i = 0; i < 12; i++) {
      const a = rnd() * 6.283, d = 4.7 + rnd() * 1.1, h = 2.6 + rnd() * 1.8, st = new THREE.Group();
      st.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, h, 6), bam); c.position.y = h / 2; st.add(c);
      for (let k = 1; k < 5; k++) { const n = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.012, 4, 8), node); n.rotation.x = Math.PI / 2; n.position.y = (k * h) / 5; st.add(n); }
      const lf = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 5), bam); lf.position.y = h; lf.rotation.z = (rnd() - 0.5) * 0.6; st.add(lf);
      grp.add(st);
    }
    for (let i = 0; i < 8; i++) { const a = rnd() * 6.283, d = 4.4 + rnd() * 1.6, sc = 0.25 + rnd() * 0.45, r = new THREE.Mesh(new THREE.DodecahedronGeometry(sc, 0), rock); r.position.set(Math.cos(a) * d, sc * 0.4, Math.sin(a) * d); r.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); r.scale.y = 0.7; grp.add(r); }
    const Fx = TuTien.Fx4D, glow = Fx && Fx.tex ? Fx.tex('soft') : null;
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2, L = new THREE.Group();
      L.position.set(Math.cos(a) * 3.9, 0, Math.sin(a) * 3.9);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.9, 6), rock); post.position.y = 0.45;
      const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), new THREE.MeshBasicMaterial({ color: 0xfbbf24 })); lamp.position.y = 1.0; this.decor.lamps.push(lamp.material);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 6), rock); cap.position.y = 1.22;
      L.add(post, lamp, cap);
      if (glow) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xfbbf24, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6, fog: false })); sp.scale.setScalar(1.2); sp.position.y = 1.0; L.add(sp); this.decor.glows.push(sp.material); }
      grp.add(L);
    }
    this.scene.add(grp);
    if (this.hubObjs) this.hubObjs.push(grp);
  },

  zoom(delta) {
    this.radius = Math.max(2.3, Math.min(11, this.radius + delta));
    this.updateCameraPos();
  },

  resetCamera() {
    this.theta = 0.35;
    this.phi = 1.25;
    this.radius = 5.4;
    this.updateCameraPos();
  },

  bindControls(el) {
    const getDist = (t1, t2) => Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);

    el.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      this.isDragging = true;
      this._down = { t: performance.now(), moved: 0 };
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    });

    this._onPointerMove = e => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      if (this._down) this._down.moved += Math.abs(dx) + Math.abs(dy);
      this.theta -= dx * 0.012;
      this.phi = Math.max(0.45, Math.min(1.65, this.phi - dy * 0.009));
      this.updateCameraPos();
    };
    window.addEventListener('pointermove', this._onPointerMove);

    this._onPointerUp = e => {
      const d = this._down; this._down = null;
      const was = this.isDragging; this.isDragging = false;
      if (was && d && e && e.type === 'pointerup' && d.moved < 10 && performance.now() - d.t < 400) this.tapMove(e.clientX, e.clientY);
    };
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);

    const kmap = { ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }, held = {};
    const recalc = () => { let x = 0, y = 0; for (const c in held) { x += kmap[c][0]; y += kmap[c][1]; } this.keys.x = x; this.keys.y = y; };
    this._kd = e => {
      if (!kmap[e.code] || TuTien.isTyping(e)) return;
      held[e.code] = 1; recalc(); e.preventDefault();
    };
    this._ku = e => { if (held[e.code]) { delete held[e.code]; recalc(); } };
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);
    window.addEventListener('blur', () => { for (const c in held) delete held[c]; recalc(); });

    el.addEventListener('wheel', e => {
      e.preventDefault();
      this.zoom(e.deltaY * 0.003);
    }, { passive: false });

    el.addEventListener('touchstart', e => {
      if (e.touches.length >= 2) {
        this.isDragging = false;
        this.pinchDist = getDist(e.touches[0], e.touches[1]);
      }
    }, { passive: true });

    el.addEventListener('touchmove', e => {
      if (e.touches.length >= 2) {
        this.isDragging = false;
        const d = getDist(e.touches[0], e.touches[1]);
        const diff = (this.pinchDist - d) * 0.018;
        this.pinchDist = d;
        this.zoom(diff);
      }
    }, { passive: true });
  },

  buildStage() {
    // Bệ đá ngọc bát giác
    const baseGeo = new THREE.CylinderGeometry(1.45, 1.65, 0.22, 8);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x171c4a, roughness: 0.45, metalness: 0.35 });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = 0.05;
    this.scene.add(base);

    const rimGeo = new THREE.TorusGeometry(1.46, 0.035, 8, 32);
    const rimMat = new THREE.MeshBasicMaterial({ color: 0xffc94a });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.16;
    this.scene.add(rim);
    this.hubObjs = [base, rim]; // World (v8) dời các vật này theo Sân Giữa gần nhất

    // Hào quang xoay dưới chân
    const auraGeo = new THREE.RingGeometry(1.55, 1.68, 36);
    const auraMat = new THREE.MeshBasicMaterial({ color: 0x3ff0c8, side: THREE.DoubleSide, transparent: true, opacity: 0.5 });
    this.auraRing = new THREE.Mesh(auraGeo, auraMat);
    this.auraRing.rotation.x = -Math.PI / 2;
    this.auraRing.position.y = 0.03;
    this.scene.add(this.auraRing);

    const auraGeo2 = new THREE.RingGeometry(1.85, 1.92, 6);
    const auraMat2 = new THREE.MeshBasicMaterial({ color: 0x9a5cf5, side: THREE.DoubleSide, transparent: true, opacity: 0.35 });
    this.auraRing2 = new THREE.Mesh(auraGeo2, auraMat2);
    this.auraRing2.rotation.x = -Math.PI / 2;
    this.auraRing2.position.y = 0.02;
    this.scene.add(this.auraRing2);

    // Hạt linh khí 3D
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 0.6 + Math.random() * 1.45;
      positions[i * 3] = Math.cos(ang) * rad;
      positions[i * 3 + 1] = 0.15 + Math.random() * 2.9;
      positions[i * 3 + 2] = Math.sin(ang) * rad;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x6ff7e0, size: 0.075, transparent: true, opacity: 0.85 });
    this.particles = new THREE.Points(pGeo, pMat);
    this.scene.add(this.particles);
    this.buildDecor();
    if (TuTien.World) TuTien.World.build(this);
  },

  parseHexSafe(hexStr, fallbackHex) {
    if (typeof hexStr !== 'string') return fallbackHex;
    const cleaned = hexStr.trim().replace(/^#/, '');
    if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return fallbackHex;
    const val = parseInt(cleaned, 16);
    return Number.isNaN(val) ? fallbackHex : val;
  },

  rebuildCharacter() {
    if (!this.scene) return;
    const D = TuTien.DATA;
    const s = TuTien.State.data;
    if (!s) return;

    if (this.charGroup) {
      this.scene.remove(this.charGroup);
      this.disposeObject3D(this.charGroup);
      this.charGroup = null;
    }
    if (this.formationGroup) {
      this.scene.remove(this.formationGroup);
      this.disposeObject3D(this.formationGroup);
      this.formationGroup = null;
    }
    if (this.petGroup) {
      this.scene.remove(this.petGroup);
      this.disposeObject3D(this.petGroup);
      this.petGroup = null;
    }

    if (this.auraGroup) {
      this.scene.remove(this.auraGroup);
      this.disposeObject3D(this.auraGroup);
      this.auraGroup = null;
    }

    const elColor = D.ELEMENTS[s.element] ? D.ELEMENTS[s.element].hex : 0x10b981;
    const auraHex = s.appearance.customAuraHex
      ? this.parseHexSafe(s.appearance.customAuraHex, elColor)
      : elColor;

    if (this.particles) this.particles.material.color.setHex(auraHex);
    if (this.auraRing) this.auraRing.material.color.setHex(auraHex);

    // Màu áo từ giáp đang mặc hoặc màu tùy chỉnh ngoại hình
    const robeTpl = D.APPEARANCES.robeColors.find(r => r.id === s.appearance.robeId) || D.APPEARANCES.robeColors[0];
    const eqArmor = s.equipped.armor ? D.EQUIP_TEMPLATES.find(e => e.id === s.equipped.armor) : null;
    let robeColor = robeTpl.robe;
    if (s.appearance.customRobeHex) {
      robeColor = this.parseHexSafe(s.appearance.customRobeHex, robeTpl.robe);
    } else if (eqArmor) {
      robeColor = eqArmor.color;
    }

    const trimColor = robeTpl.trim;
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf5d0b5, roughness: 0.65 });
    const robeMat = new THREE.MeshStandardMaterial({ color: robeColor, roughness: 0.55, metalness: 0.15 });
    const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.35, metalness: 0.6 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });

    const g = new THREE.Group();
    const scale = s.appearance.scale || 1.0;
    g.scale.setScalar(scale);

    // Chân & Tà áo dài
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 0.92, 16), robeMat);
    skirt.position.y = 0.46;
    g.add(skirt);

    // Thân trên
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 0.68, 14), robeMat);
    torso.position.y = 1.24;
    g.add(torso);

    // Đai lưng ngọc
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.1, 14), trimMat);
    belt.position.y = 0.96;
    g.add(belt);

    // Cổ áo chữ V
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 16), trimMat);
    collar.rotation.x = Math.PI / 2.2;
    collar.position.set(0, 1.56, 0.03);
    g.add(collar);

    // Đầu
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 16), skinMat);
    head.position.y = 1.80;
    g.add(head);

    // Mắt
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), eyeMat);
    eyeL.position.set(-0.075, 1.82, 0.185);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.075;
    g.add(eyeL, eyeR);

    // Tóc & Mão
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hairCap.position.y = 1.82;
    g.add(hairCap);

    if (s.appearance.hairId === 'toc_dai') {
      const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.62, 0.1), hairMat);
      backHair.position.set(0, 1.55, -0.18);
      g.add(backHair);
    } else if (s.appearance.hairId === 'vuong_mao') {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.14, 6), trimMat);
      crown.position.set(0, 2.04, 0);
      g.add(crown);
    } else {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), hairMat);
      bun.position.set(0, 2.04, -0.02);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8), trimMat);
      pin.rotation.z = Math.PI / 2.2;
      pin.position.set(0, 2.05, -0.02);
      g.add(bun, pin);
    }

    // Tay áo rộng (vung được khi đi), đôi hài lộ dưới tà áo
    const mkArm = (sx, rz, rx) => {
      const p = new THREE.Group(); p.position.set(sx, 1.5, 0.04);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.58, 10), robeMat); arm.position.y = -0.27;
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.022, 6, 14), trimMat); cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.55;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), skinMat); hand.position.y = -0.62;
      p.add(arm, cuff, hand); p.rotation.set(rx, 0, rz); g.add(p); return p;
    };
    const armL = mkArm(-0.28, -0.2, 0), armR = mkArm(0.28, 0.2, -0.45);
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
    const mkFoot = x => { const f = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.07, 0.24), shoeMat); f.position.set(x, 0.05, 0.36); g.add(f); return f; };
    const footL = mkFoot(-0.12), footR = mkFoot(0.12);

    // Khuôn mặt: lông mày, miệng, ấn đường; dải đai buông xuống
    const browMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
    [-0.075, 0.075].forEach(x => { const br = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.01), browMat); br.position.set(x, 1.875, 0.19); br.rotation.z = x < 0 ? 0.15 : -0.15; g.add(br); });
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.01), new THREE.MeshBasicMaterial({ color: 0xb4533a }));
    mouth.position.set(0, 1.74, 0.2); g.add(mouth);
    const mark = new THREE.Mesh(new THREE.OctahedronGeometry(0.018, 0), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    mark.position.set(0, 1.93, 0.172); g.add(mark);
    [-0.05, 0.05].forEach((x, i) => {
      const rb = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.34, 0.012), trimMat); rb.position.set(x, 0.78, 0.28); rb.rotation.z = i ? -0.08 : 0.08; g.add(rb);
      const tas = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), trimMat); tas.position.set(x * 1.3, 0.58, 0.315); g.add(tas);
    });
    this.parts = { armL, armR, footL, footR, skirt };

    // Trang sức (Ngọc bội bên hông)
    if (s.equipped.accessory) {
      const acc = D.EQUIP_TEMPLATES.find(e => e.id === s.equipped.accessory);
      const jade = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.075, 0),
        new THREE.MeshStandardMaterial({ color: acc ? acc.color : 0x2dd4bf, emissive: acc ? acc.color : 0x2dd4bf, emissiveIntensity: 0.45 })
      );
      jade.position.set(-0.25, 0.88, 0.14);
      g.add(jade);
    }

    // Vũ khí trên tay phải
    this.weaponGroup = new THREE.Group();
    if (s.equipped.weapon) {
      const wp = D.EQUIP_TEMPLATES.find(e => e.id === s.equipped.weapon);
      const wpColor = wp ? wp.color : 0x38bdf8;
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 8), trimMat);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.05), trimMat);
      guard.position.y = 0.12;
      const bladeGeo = wp && wp.style === 'blade'
        ? new THREE.BoxGeometry(0.09, 1.05, 0.025)
        : new THREE.BoxGeometry(0.055, 1.15, 0.018);
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: wpColor, emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.2 });
      const blade = new THREE.Mesh(bladeGeo, bladeMat);
      blade.position.y = 0.68;
      this.weaponGroup.add(hilt, guard, blade);
      this.weaponGroup.position.set(0.44, 1.02, 0.28);
      this.weaponGroup.rotation.x = Math.PI / 3;
      this.weaponGroup.rotation.z = -0.18;
      g.add(this.weaponGroup);
    }

    // Pháp bảo lơ lửng sau lưng
    this.treasureGroup = new THREE.Group();
    if (s.equipped.treasure) {
      const tr = D.EQUIP_TEMPLATES.find(e => e.id === s.equipped.treasure);
      const trColor = tr ? tr.color : 0xfbbf24;
      if (tr && tr.style === 'orb') {
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.15, 16, 16),
          new THREE.MeshStandardMaterial({ color: trColor, emissive: trColor, emissiveIntensity: 0.8 })
        );
        this.treasureGroup.add(orb);
      } else {
        const halo = new THREE.Mesh(
          new THREE.TorusGeometry(0.45, 0.028, 8, 8),
          new THREE.MeshBasicMaterial({ color: trColor })
        );
        this.treasureGroup.add(halo);
      }
      this.treasureGroup.position.set(0, 1.45, -0.35);
      g.add(this.treasureGroup);
    }

    // Đan điền phát sáng: to dần theo tiến độ tu vi
    this.qiCore = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), new THREE.MeshBasicMaterial({ color: auraHex }));
    this.qiCore.position.set(0, 1.2, 0.26);
    g.add(this.qiCore);

    // Đạo luân sau đầu: thêm một vòng mỗi 4 cảnh giới
    const tier = Math.min(4, Math.floor(s.realmIdx / 4));
    for (let i = 0; i < tier; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3 + i * 0.09, 0.012, 6, 32), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      ring.position.set(0, 1.85, -0.3 - i * 0.02);
      g.add(ring);
    }

    this.charGroup = g;
    this.scene.add(this.charGroup);

    this.auraGroup = this.buildAura(s.appearance.auraId, auraHex);
    this.scene.add(this.auraGroup);

    // Trận pháp 3D dưới đất
    if (s.activeFormation) {
      const fm = D.FORMATIONS.find(f => f.id === s.activeFormation);
      if (fm) {
        const fg = new THREE.Group();
        const fRing = new THREE.Mesh(
          new THREE.RingGeometry(1.98, 2.08, 6),
          new THREE.MeshBasicMaterial({ color: fm.color, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
        );
        fRing.rotation.x = -Math.PI / 2;
        fRing.position.y = 0.03;
        fg.add(fRing);
        this.formationGroup = fg;
        this.scene.add(this.formationGroup);
      }
    }

    if (this.companionGroup) { this.scene.remove(this.companionGroup); this.disposeObject3D(this.companionGroup); this.companionGroup = null; }
    if (s.companions && s.companions.active) {
      const cp = (D.COMPANIONS || []).find(c => c.id === s.companions.active);
      if (cp) {
        const cg = new THREE.Group();
        const robe = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.78, 12), new THREE.MeshStandardMaterial({ color: cp.color, roughness: 0.6, metalness: 0.1 }));
        robe.position.y = 0.42;
        const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.12, 10), new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.4, metalness: 0.3 }));
        sash.position.y = 0.52;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 }));
        head.position.y = 0.94;
        const hair = new THREE.Mesh(new THREE.SphereGeometry(0.148, 10, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 }));
        hair.position.y = 0.96;
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
        bun.position.set(0, 1.12, -0.02);
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 6, 20), new THREE.MeshBasicMaterial({ color: cp.color }));
        halo.position.set(0, 0.96, -0.14);
        const footRing = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.33, 24), new THREE.MeshBasicMaterial({ color: cp.color, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
        footRing.rotation.x = -Math.PI / 2; footRing.position.y = 0.02;
        cg.add(robe, sash, head, hair, bun, halo, footRing);
        if (cp.skillType === 'atk') {
          const sw = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.55, 0.08), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: cp.color, emissiveIntensity: 0.5 }));
          sw.position.set(0.28, 0.72, 0.08); sw.rotation.z = -0.35; cg.add(sw);
        } else {
          const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), new THREE.MeshStandardMaterial({ color: cp.color, emissive: cp.color, emissiveIntensity: 0.7 }));
          orb.position.set(-0.26, 0.75, 0.14); cg.add(orb);
        }
        cg.position.set(this.pos.x + 1.15, 0.16, this.pos.z + 0.45);
        this.companionGroup = cg;
        this.scene.add(cg);
      }
    }

    // Linh thú 3D đồng hành (gồm cả thú bắt được)
    if (s.activePet) {
      const pet = D.PETS.find(p => p.id === s.activePet) || (s.capturedPets && s.capturedPets[s.activePet]);
      if (pet) {
        const pg = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.SphereGeometry(0.20, 14, 14),
          new THREE.MeshStandardMaterial({ color: pet.color, emissive: pet.color, emissiveIntensity: 0.35 })
        );
        const earL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 6), new THREE.MeshStandardMaterial({ color: pet.color }));
        earL.position.set(-0.1, 0.2, 0.05);
        const earR = earL.clone();
        earR.position.x = 0.1;
        pg.add(body, earL, earR);
        pg.position.set(-1.15, 1.2, 0.3);
        this.petGroup = pg;
        this.scene.add(this.petGroup);
      }
    }
  },

  applyControlPrefs() {
    const s = TuTien.State.data;
    const c = (s && s.custom && s.custom.ctrl) || { leftHand: false, scale: 100, sens: 100, opacity: 85 };
    document.body.classList.toggle('ctrl-left', !!c.leftHand);
    document.documentElement.style.setProperty('--ctrl-scale', (Math.max(80, Math.min(120, c.scale || 100)) / 100).toFixed(2));
    document.documentElement.style.setProperty('--ctrl-opacity', (Math.max(30, Math.min(100, c.opacity || 85)) / 100).toFixed(2));
  },

  enterPhotoMode() {
    if (document.body.classList.contains('photo-mode')) return;
    document.body.classList.add('photo-mode');
    const bar = document.createElement('div');
    bar.id = 'photo-bar';
    bar.className = 'photo-bar';
    bar.innerHTML = '<button id="photo-snap" class="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs">Chụp PNG (1280px)</button><button id="photo-exit" class="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs border border-slate-600">Thoát</button>';
    document.getElementById('stage-wrap').appendChild(bar);
    document.getElementById('photo-snap').onclick = () => this.capturePhoto();
    document.getElementById('photo-exit').onclick = () => this.exitPhotoMode();
    if (this._onResize) this._onResize();
  },

  exitPhotoMode() {
    document.body.classList.remove('photo-mode');
    const b = document.getElementById('photo-bar');
    if (b) b.remove();
    if (this._onResize) this._onResize();
  },

  capturePhoto() {
    if (!this.renderer || !this.scene || !this.camera || !this.container) return;
    const w = this.container.clientWidth || 360, h = this.container.clientHeight || 300;
    const targetW = 1280, targetH = Math.max(320, Math.round(1280 * (h / w)));
    const prevPR = this.renderer.getPixelRatio();
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(targetW, targetH, false);
    this.camera.aspect = targetW / targetH;
    this.camera.updateProjectionMatrix();
    this.renderer.render(this.scene, this.camera);
    const dataUrl = this.renderer.domElement.toDataURL('image/png');
    this.renderer.setPixelRatio(prevPR);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'van-co-tu-tien-' + Date.now() + '.png';
    document.body.appendChild(a); a.click(); a.remove();
    if (TuTien.UI) TuTien.UI.toast('Đã lưu ảnh PNG 1280px!', 'emerald');
  },

  pixelCap() {
    const q = (TuTien.State.data && TuTien.State.data.custom.quality) || 'mid';
    return q === 'low' ? 1 : q === 'high' ? 2 : 1.5;
  },

  setQuality() {
    if (!this.renderer) return;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.pixelCap()));
    if (this._onResize) this._onResize();
  },

  setQi(p) {
    this.qiProgress = Math.max(0, Math.min(1, p || 0));
  },

  toggleAuto() {
    this.autoRotate = !this.autoRotate;
    return this.autoRotate;
  },

  // Hào quang theo kiểu: tinh_hoa (vòng linh khí), kiem_tran (vạn kiếm), lien_hoa (thanh liên)
  buildAura(style, color) {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8 });
    if (style === 'kiem_tran') {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const sw = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.55, 4), mat);
        sw.position.set(Math.cos(a) * 0.95, 1.3, Math.sin(a) * 0.95);
        sw.rotation.x = Math.PI;
        g.add(sw);
      }
    } else if (style === 'lien_hoa') {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.55, 4), mat);
        petal.position.set(Math.cos(a) * 0.72, 0.4, Math.sin(a) * 0.72);
        petal.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
        g.add(petal);
      }
    } else {
      [0.55, 1.35, 2.15].forEach((y, i) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8 - i * 0.12, 0.012, 6, 36), mat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = y;
        g.add(ring);
      });
    }
    return g;
  },

  _bolt(color) {
    if (!this.scene) return;
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const jitter = i % 8 ? (Math.random() - 0.5) * 0.5 : 0;
      pts.push(new THREE.Vector3(jitter, 5 - i * 0.45, i % 8 ? (Math.random() - 0.5) * 0.3 : 0));
    }
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.035, 5, false),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 })
    );
    mesh.position.set(this.pos.x, 0, this.pos.z);
    this.scene.add(mesh);
    this.fxList.push({ mesh, age: 0, life: 0.35, vy: 0, grow: 0 });
    this.triggerBurst(color, 2.2);
  },

  lightning(count = 3, color = 0xa855f7) {
    for (let i = 0; i < count; i++) setTimeout(() => this._bolt(color), i * 280);
  },

  // Hiệu ứng kỹ năng: burst | slash | fire | rain | lightning | pillar
  companionFx(cp) {
    if (!this.scene || !cp) return;
    const col = cp.color || 0x38bdf8;
    const origin = this.companionGroup ? this.companionGroup.position : this.pos;
    if (cp.skillType === 'atk') this.skillFx('slash', col);
    else this.skillFx('pillar', col);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.25, 0.42, 24),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(origin.x, 0.15, origin.z);
    this.scene.add(ring);
    const start = performance.now();
    const step = () => {
      const p = (performance.now() - start) / 480;
      if (p >= 1 || !this.scene) {
        if (this.scene) this.scene.remove(ring);
        ring.geometry.dispose(); ring.material.dispose();
        return;
      }
      ring.scale.setScalar(1 + p * 2.4);
      ring.material.opacity = 0.9 * (1 - p);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },

  skillFx(type, color) {
    if (!this.scene) return;
    const add = (geo, x, y, z, o = {}) => {
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1, side: THREE.DoubleSide }));
      mesh.position.set(x + this.pos.x, y, z + this.pos.z);
      if (o.rot) mesh.rotation.set(o.rot[0], o.rot[1], o.rot[2]);
      this.scene.add(mesh);
      this.fxList.push({ mesh, age: 0, life: o.life || 0.6, vy: o.vy || 0, grow: o.grow || 0 });
    };
    const rnd = r => (Math.random() - 0.5) * r;
    if (type === 'lightning') return this.lightning(2, color);
    if (type === 'rain') {
      for (let i = 0; i < 14; i++) add(new THREE.ConeGeometry(0.035, 0.5, 4), rnd(2.4), 3.6 + Math.random() * 0.8, rnd(2.4), { vy: -5.5, rot: [Math.PI, 0, 0] });
    } else if (type === 'slash') {
      add(new THREE.RingGeometry(0.55, 0.7, 24, 1, 0, Math.PI * 0.8), 0.2, 1.4, 0.7, { rot: [0.3, 0, 0.9], grow: 2.2, life: 0.4 });
    } else if (type === 'fire') {
      for (let i = 0; i < 12; i++) add(new THREE.SphereGeometry(0.07, 6, 6), rnd(0.9), 0.5 + Math.random() * 0.6, rnd(0.9), { vy: 1.9, life: 0.7 });
    } else if (type === 'pillar') {
      add(new THREE.CylinderGeometry(0.5, 0.5, 6, 20, 1, true), 0, 3, 0, { life: 1.4 });
    }
    this.triggerBurst(color, type === 'burst' ? 2.4 : 1.8);
  },

  triggerBurst(colorHex = 0x10b981, maxScale = 2.6) {
    if (!this.scene) return;
    const geo = new THREE.TorusGeometry(0.55, 0.04, 10, 28);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(this.pos.x, 1.0, this.pos.z);
    this.scene.add(mesh);
    this.burstFx.push({ mesh, age: 0, life: 0.75, maxScale });
  }
};

/* ===== 1.3.0: Đồ họa chi tiết + 4D (thời gian thật, thời tiết, con quay, rung, xúc giác, âm không gian) ===== */
TuTien.Fx4D = {
  KEY: 'vanco_tutien_3d_fx4d_v1',
  on: true, gyro: false, haptic: true, weather: 'petal', forceHour: null,
  shake: 0, flash: 0, tilt: { x: 0, y: 0 }, _tt: { x: 0, y: 0 }, _o: null, _tx: {}, _S: null, ready: false,
  W: {
    clear: { n: 0, fog: 0, label: 'Quang' },
    petal: { n: 150, v: 0.32, sw: 0.7, c: 0xffb4d2, s: 0.14, fog: 0, label: 'Hoa' },
    rain: { n: 380, v: 6.5, sw: 0, c: 0x9fd6ff, s: 0.16, fog: 0.012, label: 'Mưa' },
    snow: { n: 280, v: 0.55, sw: 0.5, c: 0xffffff, s: 0.11, fog: 0.008, label: 'Tuyết' }
  },

  load() {
    try {
      const d = JSON.parse(localStorage.getItem(this.KEY) || '{}');
      if (typeof d.on === 'boolean') this.on = d.on;
      if (typeof d.haptic === 'boolean') this.haptic = d.haptic;
      if (this.W[d.weather]) this.weather = d.weather;
      this._wantGyro = !!d.gyro;
    } catch (_) {}
  },
  save() {
    try { localStorage.setItem(this.KEY, JSON.stringify({ on: this.on, weather: this.weather, gyro: this.gyro, haptic: this.haptic })); } catch (_) {}
  },
  hour() {
    if (this.forceHour != null) return this.forceHour;
    const d = new Date();
    return d.getHours() + d.getMinutes() / 60;
  },
  tex(kind) {
    if (this._tx[kind]) return this._tx[kind];
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    if (kind === 'soft') {
      const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    } else {
      const l = g.createLinearGradient(0, 0, 0, 64);
      l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(0.5, 'rgba(255,255,255,0.9)'); l.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = l; g.fillRect(0, 0, 64, 64);
      const h = g.createLinearGradient(0, 0, 64, 0);
      h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(0.5, 'rgba(0,0,0,1)'); h.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'destination-in'; g.fillStyle = h; g.fillRect(0, 0, 64, 64);
    }
    return (this._tx[kind] = new THREE.CanvasTexture(c));
  },

  setup(S) {
    this._S = S; this.ready = false;
    if (!this.loaded) { this.load(); this.loaded = true; }
    const q = S.pixelCap(), sc = q > 1.5 ? 1 : q > 1 ? 0.7 : 0.4, R = S.renderer, sn = S.scene;
    R.toneMapping = window.COLOR10 || THREE.ACESFilmicToneMapping; try { window.VL27 && VL27(S); } catch (e) { console.warn(e); } this.exp = 1.2; R.toneMappingExposure = this.exp;
    this.shadowOn = q > 1; R.shadowMap.enabled = this.shadowOn; R.shadowMap.type = THREE.PCFSoftShadowMap;
    this.amb = this.key = null;
    sn.children.forEach(o => { if (o.isAmbientLight) this.amb = o; else if (o.isDirectionalLight) this.key = o; });
    this.ambI = this.amb ? this.amb.intensity : 0.9; this.keyI = this.key ? this.key.intensity : 1.35;
    if (this.key && this.shadowOn) {
      const L = this.key, m = q > 1.5 ? 2048 : 1024;
      L.castShadow = true; L.shadow.mapSize.set(m, m); L.shadow.bias = -0.0008;
      Object.assign(L.shadow.camera, { left: -3.5, right: 3.5, top: 4, bottom: -3, near: 1, far: 20 });
      L.shadow.camera.updateProjectionMatrix();
      if (L.target && !L.target.parent) sn.add(L.target);
    }
    const root = (this.root = new THREE.Group()); sn.add(root);
    const add = o => { root.add(o); return o; };
    const gr = (this.ground = new THREE.Mesh(new THREE.CircleGeometry(3.4, 40), new THREE.ShadowMaterial({ opacity: 0.45 })));
    gr.rotation.x = -Math.PI / 2; gr.position.y = 0.04; gr.receiveShadow = true; gr.visible = this.shadowOn; sn.add(gr);

    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    this.mtn = [new THREE.MeshBasicMaterial({ color: 0x0b0f2e }), new THREE.MeshBasicMaterial({ color: 0x141a48 })];
    this.mtnMeshes = [];
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * 6.283 + rnd() * 0.2, d = 17 + rnd() * 9, h = 5 + rnd() * 9, r = 2.6 + rnd() * 3;
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), this.mtn[i % 2]);
      m.position.set(Math.cos(a) * d, h / 2 - 1.4, Math.sin(a) * d); m.rotation.y = rnd() * 3; this.mtnMeshes.push(add(m));
    }
    const pm = o => new THREE.PointsMaterial(Object.assign({ map: this.tex('soft'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true }, o));
    const pts = (n, fill, mat) => {
      const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) fill(i, p, c);
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
      return add(new THREE.Points(g, mat));
    };
    this.stars = pts(Math.round(240 * sc), (i, p, c) => {
      const a = rnd() * 6.283, e = 0.15 + rnd() * 1.2, r = 30, b = 0.6 + rnd() * 0.4;
      p.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r * 0.8 + 2, Math.sin(a) * Math.cos(e) * r], i * 3); c.set([b, b, 1], i * 3);
    }, pm({ size: 0.9, fog: false }));
    this.moteN = Math.round(220 * sc); this.moteP = [];
    this.motes = pts(this.moteN, (i, p, c) => {
      const a = rnd() * 6.283, r = 1.3 + rnd() * 3.4;
      this.moteP.push([a, r, rnd() * 6.283, 0.15 + rnd() * 0.35, rnd() * 3.4]);
      p.set([Math.cos(a) * r, 0.3, Math.sin(a) * r], i * 3); c.set(rnd() < 0.3 ? [1, 0.85, 0.45] : [0.45, 1, 0.8], i * 3);
    }, pm({ size: 0.14 }));
    this.pN = Math.round(380 * sc); this.pPh = Array.from({ length: this.pN }, () => rnd());
    this.precip = pts(this.pN, (i, p, c) => {
      const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 5;
      p.set([Math.cos(a) * r, rnd() * 5, Math.sin(a) * r], i * 3); c.set([1, 1, 1], i * 3);
    }, pm({ size: 0.08, opacity: 0.8 }));
    this._wk = null;
    const bm = (map, o) => new THREE.MeshBasicMaterial(Object.assign({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }, o));
    this.mist = [0, 1].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), bm(this.tex('soft'), { opacity: 0.14 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.12 + i * 0.3; return add(m); });
    this.shafts = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 8), bm(this.tex('beam'), { side: THREE.DoubleSide, opacity: 0.08 })); const a = i * 1.571 + 0.5; m.position.set(Math.cos(a) * 3, 3.2, Math.sin(a) * 3); m.rotation.set(0, -a + 1.571, 0.32); return add(m); });
    this.orb = add(new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex('soft'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));

    this.afterRebuild(S); this.ui(); this.ready = true; this.applyOn();
    if (this._wantGyro && !(window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function')) this.setGyro(true);
  },

  afterRebuild(S) {
    if (!S || !S.scene) return;
    S.scene.children.forEach(ch => {
      if (ch === this.root || ch === this.ground || (ch.userData && ch.userData.noShadow)) return;
      ch.traverse(o => { if (o.isMesh && !(o.material && o.material.transparent)) o.castShadow = !!this.shadowOn; });
    });
  },

  world(S, dt, t) {
    const Wd = TuTien.World, lift = (Wd && Wd.lift) || 0, inPlanet = !!(Wd && Wd.chunks && !Wd.instance);
    if (this.root && S && S.pos) this.root.position.set(S.pos.x, 0, S.pos.z);
    if (this.mtnMeshes) { const showMtn = !inPlanet; this.mtnMeshes.forEach(m => { if (m.visible !== showMtn) m.visible = showMtn; }); }
    if (this.ground && S && S.pos) { this.ground.position.set(S.pos.x, 0.04, S.pos.z); this.ground.visible = !!(this.on && this.shadowOn && lift < 8); }
    if (this.key && this.shadowOn && S && S.pos) {
      this.key.position.set(S.pos.x + 5, 9 + lift, S.pos.z + 6);
      if (this.key.target) { this.key.target.position.set(S.pos.x, lift, S.pos.z); this.key.target.updateMatrixWorld(); }
    }
    if (this.stars) this.stars.position.y = lift;
    if (this.motes) this.motes.position.y = lift;
    if (this.precip) this.precip.position.y = lift;
    this.shafts.forEach(m => { m.position.y = 3.2 + lift; });
    this.mist.forEach((m, i) => { m.visible = lift < 30; });
    const h = this.hour(), k = Math.max(0, Math.min(1, (Math.sin((h - 6) * Math.PI / 12) + 0.25) / 1.25));
    const dusk = Math.max(0, 1 - Math.min(Math.abs(h - 18), Math.abs(h - 6)) / 1.8);
    const W = this.W[this.weather] || this.W.clear, c = this._c || (this._c = { a: new THREE.Color(), b: new THREE.Color() });
    c.a.setHex(0x141a48).lerp(c.b.setHex(0x93aaff), k).lerp(c.b.setHex(0xe0607e), dusk * 0.45);
    S.scene.fog.color.copy(c.a); S.scene.fog.density = 0.017 + W.fog;
    if (this.key) { this.key.intensity = this.keyI * (0.75 + 0.35 * k); this.key.color.setHex(0xb9c8ff).lerp(c.b.setHex(0xfffbeb), k).lerp(c.b.setHex(0xfde047), dusk * 0.65); }
    if (this.amb) this.amb.intensity = this.ambI * (0.85 + 0.25 * k);
    this.mtn.forEach((m, i) => m.color.setHex(i ? 0x4a58c8 : 0x6d7fe0).lerp(c.b.setHex(0x7a2f6e), dusk * 0.5));
    this.stars.material.opacity = (1 - k) * 0.9;
    const day = h >= 6 && h < 18, a = ((day ? h - 6 : h >= 18 ? h - 18 : h + 6) / 12) * Math.PI;
    this.orb.position.set(Math.cos(a) * 22, Math.sin(a) * 13 + 1.5 + lift, -16); this.orb.scale.setScalar(day ? 8 : 5);
    this.orb.material.color.setHex(day ? 0xfff1c0 : 0xcfe3ff).lerp(c.b.setHex(0xff9a5a), dusk);
    this.shafts.forEach((m, i) => { m.material.opacity = (0.03 + 0.1 * k) * (0.6 + 0.4 * Math.sin(t * 0.6 + i * 1.7)); m.material.color.setHex(0x9db4ff).lerp(c.b.setHex(0xfff1c0), k); });
    this.mist.forEach((m, i) => { m.rotation.z += dt * (i ? -0.04 : 0.03); m.material.opacity = 0.12 + 0.06 * Math.sin(t * 0.5 + i); m.material.color.setHex(0x6fb5b0).lerp(c.b.setHex(0xe8d6c0), dusk); });
    this.motes.material.opacity = 0.55 + (1 - k) * 0.4;
    const MP = this.motes.geometry.attributes.position;
    for (let i = 0; i < this.moteN; i++) {
      const m = this.moteP[i]; m[0] += dt * m[3] * 0.4;
      MP.setXYZ(i, Math.cos(m[0]) * m[1], 0.3 + ((m[4] + t * m[3] * 0.25) % 3.4) + Math.sin(t * 0.7 + m[2]) * 0.08, Math.sin(m[0]) * m[1]);
    }
    MP.needsUpdate = true;
    if (this._wk !== this.weather) {
      this._wk = this.weather;
      if (W.n) {
        this.precip.material.color.setHex(W.c);
        this.precip.material.size = W.s;
        this.precip.material.map = this.tex(this.weather === 'rain' ? 'beam' : 'soft');
        this.precip.material.needsUpdate = true;
      }
      this.precip.geometry.setDrawRange(0, Math.min(W.n, this.pN)); this.precip.visible = W.n > 0;
    }
    if (W.n) {
      const P = this.precip.geometry.attributes.position, n = Math.min(W.n, this.pN);
      for (let i = 0; i < n; i++) {
        let y = P.getY(i) - W.v * dt * (0.8 + this.pPh[i] * 0.5); if (y < 0) y = 5;
        P.setXYZ(i, P.getX(i) + Math.sin(t * 0.8 + this.pPh[i] * 6.283) * W.sw * dt, y, P.getZ(i));
      }
      P.needsUpdate = true;
    }
  },

  // Gọi ngay trước / sau mỗi lần vẽ: thêm độ lệch camera (con quay, rung, nhịp thở) rồi hoàn lại.
  pre(S, dt, t) {
    if (!this.ready || S !== this._S || !S.camera || !this.on) return;
    this.world(S, dt, t);
    this.tilt.x += (this._tt.x - this.tilt.x) * Math.min(1, dt * 5); this.tilt.y += (this._tt.y - this.tilt.y) * Math.min(1, dt * 5);
    let ox = this.tilt.x * 0.55 + Math.sin(t * 0.9) * 0.012, oy = this.tilt.y * 0.35 + Math.cos(t * 1.3) * 0.01;
    if (this.shake > 0.002) { ox += (Math.random() - 0.5) * this.shake * 0.18; oy += (Math.random() - 0.5) * this.shake * 0.18; this.shake *= Math.pow(0.02, dt); }
    this.flash = Math.max(0, this.flash - dt * 2.4); S.renderer.toneMappingExposure = this.exp + this.flash * 1.2;
    const ny = Math.max(0.3, S.camera.position.y + oy), dy = ny - S.camera.position.y; this._o = [ox, dy]; S.camera.position.x += ox; S.camera.position.y = ny;
  },
  post(S) {
    if (this._o && S && S.camera) { S.camera.position.x -= this._o[0]; S.camera.position.y -= this._o[1]; }
    this._o = null;
  },

  addShake(v) { if (this.on) this.shake = Math.min(1.4, this.shake + v); },
  buzz(p) { if (this.on && this.haptic && navigator.vibrate) { try { navigator.vibrate(p); } catch (_) {} } },
  setGyro(v) {
    this.gyro = !!v;
    if (this.gyro) {
      const go = () => {
        if (!this._gh) this._gh = e => { if (e.gamma == null) return; this._tt.x = Math.max(-1, Math.min(1, e.gamma / 35)); this._tt.y = Math.max(-1, Math.min(1, ((e.beta || 0) - 45) / 35)); };
        window.addEventListener('deviceorientation', this._gh);
      };
      const D = window.DeviceOrientationEvent;
      if (D && typeof D.requestPermission === 'function') D.requestPermission().then(r => { if (r === 'granted') go(); else { this.gyro = false; this.paint(); } }).catch(() => { this.gyro = false; this.paint(); });
      else go();
    } else {
      if (this._gh) window.removeEventListener('deviceorientation', this._gh);
      this._tt.x = this._tt.y = 0;
    }
    this.save(); this.paint();
  },
  applyOn() {
    const S = this._S;
    if (this.root) this.root.visible = this.on;
    if (this.ground) this.ground.visible = !!(this.on && this.shadowOn && (!TuTien.World || TuTien.World.lift < 8));
    if (!this.on && S && S.scene && S.renderer) {
      const wt = TuTien.World && TuTien.World.theme;
      if (wt) { S.scene.fog.color.copy(wt.fog); S.scene.fog.density = wt.fogD || 0.024; }
      else { S.scene.fog.color.setHex(0x1a2350); S.scene.fog.density = 0.017; }
      S.renderer.toneMappingExposure = this.exp;
      if (this.key) { this.key.intensity = wt ? wt.sun[1] : this.keyI; this.key.color.setHex(wt ? wt.sun[0] : 0xfef3c7); }
      if (this.amb) this.amb.intensity = this.ambI;
      this.shake = this.flash = 0;
    }
    this.paint();
  },
  ui() {
    const wrap = document.getElementById('stage-wrap'); if (!wrap) return;
    const old = document.getElementById('fx4d-bar'); if (old) old.remove();
    const bar = document.createElement('div'); bar.id = 'fx4d-bar'; bar.className = 'fx4d-bar'; this.btn = {};
    const mk = (k, fn) => { const b = document.createElement('button'); b.className = 'fx4d-btn'; b.addEventListener('click', fn); bar.appendChild(b); this.btn[k] = b; };
    mk('on', () => { this.on = !this.on; this.applyOn(); this.save(); });
    mk('wx', () => { const ks = Object.keys(this.W); this.weather = ks[(ks.indexOf(this.weather) + 1) % ks.length]; this.save(); this.paint(); });
    if (window.DeviceOrientationEvent) mk('gy', () => this.setGyro(!this.gyro));
    if (navigator.vibrate) mk('hp', () => { this.haptic = !this.haptic; this.save(); this.paint(); this.buzz(40); });
    wrap.appendChild(bar); this.paint();
  },
  paint() {
    const b = this.btn || {}, set = (k, txt, on) => { if (b[k]) { b[k].textContent = txt; b[k].classList.toggle('on', !!on); } };
    set('on', '4D', this.on); set('wx', (this.W[this.weather] || this.W.clear).label, this.on && this.weather !== 'clear');
    set('gy', 'Nghiêng', this.gyro); set('hp', 'Rung', this.haptic);
  }
};

(function (S, F) {
  const wrap = (n, fn) => { const o = S[n]; if (typeof o !== 'function') return; S[n] = function () { const r = o.apply(this, arguments); try { fn.apply(F, arguments); } catch (_) {} return r; }; };
  wrap('rebuildCharacter', function () { this.afterRebuild(S); });
  wrap('lightning', function () { if (this.on) this.flash = 1; this.addShake(1); this.buzz([80, 40, 160]); });
  wrap('skillFx', function () { this.addShake(0.35); this.buzz(24); });
  wrap('triggerBurst', function () { this.addShake(0.7); this.buzz([30, 30, 70]); });
})(TuTien.Scene3D, TuTien.Fx4D);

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
  radius: 4.8,
  targetY: 1.15,
  isDragging: false,
  lastX: 0,
  lastY: 0,
  pinchDist: 0,
  autoRotate: true,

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
      this.scene.fog = new THREE.FogExp2(0x070e14, 0.065);

      this.camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 60);
      this.updateCameraPos();

      this.renderer = new THREE.WebGLRenderer({ antialias: this.pixelCap() > 1, alpha: true, powerPreference: 'high-performance' });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.pixelCap()));
      containerEl.innerHTML = '';
      containerEl.appendChild(this.renderer.domElement);

      // Ánh sáng tiên hiệp
      const ambient = new THREE.AmbientLight(0x94a3b8, 0.9);
      this.scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xfef3c7, 1.35);
      keyLight.position.set(4, 7, 5);
      this.scene.add(keyLight);

      const rimLight = new THREE.PointLight(0x10b981, 1.6, 12);
      rimLight.position.set(-2.5, 2.5, -2.5);
      this.scene.add(rimLight);

      const underLight = new THREE.PointLight(0x38bdf8, 1.1, 8);
      underLight.position.set(0, 0.2, 1.5);
      this.scene.add(underLight);

      this.buildStage();
      this.rebuildCharacter();
      this.bindControls(containerEl);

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
      const animate = () => {
        if (!this.renderer || !this.scene || !this.camera) return;
        this.animId = requestAnimationFrame(animate);
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.getElapsedTime();

        if (this.autoRotate && !this.isDragging) {
          this.theta += dt * 0.28;
          this.updateCameraPos();
        }

        if (this.charGroup) {
          const s = TuTien.State.data;
          const floatAmp = s && s.isMeditating ? 0.09 : 0.03;
          this.charGroup.position.y = 0.25 + Math.sin(t * 2.2) * floatAmp;
        }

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
          this.petGroup.position.y = 1.2 + Math.sin(t * 2.8) * 0.14;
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

        this.renderer.render(this.scene, this.camera);
      };
      animate();
    } catch (e) {
      containerEl.innerHTML = '<div class="h-full flex items-center justify-center text-xs text-rose-300 pl-4 pr-14 text-center">Thiết bị không hỗ trợ WebGL 3D.</div>';
    }
  },

  updateCameraPos() {
    if (!this.camera) return;
    const x = this.radius * Math.sin(this.phi) * Math.sin(this.theta);
    const y = this.targetY + this.radius * Math.cos(this.phi);
    const z = this.radius * Math.sin(this.phi) * Math.cos(this.theta);
    this.camera.position.set(x, Math.max(0.35, y), z);
    this.camera.lookAt(0, this.targetY, 0);
  },

  zoom(delta) {
    this.radius = Math.max(2.3, Math.min(8.5, this.radius + delta));
    this.updateCameraPos();
  },

  resetCamera() {
    this.theta = 0.35;
    this.phi = 1.25;
    this.radius = 4.8;
    this.updateCameraPos();
  },

  bindControls(el) {
    const getDist = (t1, t2) => Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);

    el.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      this.isDragging = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    });

    this._onPointerMove = e => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.theta -= dx * 0.012;
      this.phi = Math.max(0.45, Math.min(1.65, this.phi - dy * 0.009));
      this.updateCameraPos();
    };
    window.addEventListener('pointermove', this._onPointerMove);

    this._onPointerUp = () => { this.isDragging = false; };
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);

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
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x132632, roughness: 0.45, metalness: 0.35 });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = 0.05;
    this.scene.add(base);

    const rimGeo = new THREE.TorusGeometry(1.46, 0.035, 8, 32);
    const rimMat = new THREE.MeshBasicMaterial({ color: 0xeab308 });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.16;
    this.scene.add(rim);

    // Hào quang xoay dưới chân
    const auraGeo = new THREE.RingGeometry(1.55, 1.68, 36);
    const auraMat = new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.5 });
    this.auraRing = new THREE.Mesh(auraGeo, auraMat);
    this.auraRing.rotation.x = -Math.PI / 2;
    this.auraRing.position.y = 0.03;
    this.scene.add(this.auraRing);

    const auraGeo2 = new THREE.RingGeometry(1.85, 1.92, 6);
    const auraMat2 = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.35 });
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
    const pMat = new THREE.PointsMaterial({ color: 0x34d399, size: 0.075, transparent: true, opacity: 0.85 });
    this.particles = new THREE.Points(pGeo, pMat);
    this.scene.add(this.particles);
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

    // Tay trái & phải
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.56, 10), robeMat);
    armL.position.set(-0.34, 1.24, 0.04);
    armL.rotation.z = 0.25;
    g.add(armL);

    const handL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), skinMat);
    handL.position.set(-0.42, 0.96, 0.06);
    g.add(handL);

    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.56, 10), robeMat);
    armR.position.set(0.34, 1.24, 0.12);
    armR.rotation.z = -0.28;
    armR.rotation.x = -0.35;
    g.add(armR);

    const handR = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), skinMat);
    handR.position.set(0.42, 1.0, 0.24);
    g.add(handR);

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

    // Linh thú 3D đồng hành
    if (s.activePet) {
      const pet = D.PETS.find(p => p.id === s.activePet);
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
    this.scene.add(mesh);
    this.fxList.push({ mesh, age: 0, life: 0.35, vy: 0, grow: 0 });
    this.triggerBurst(color, 2.2);
  },

  lightning(count = 3, color = 0xa855f7) {
    for (let i = 0; i < count; i++) setTimeout(() => this._bolt(color), i * 280);
  },

  // Hiệu ứng kỹ năng: burst | slash | fire | rain | lightning | pillar
  skillFx(type, color) {
    if (!this.scene) return;
    const add = (geo, x, y, z, o = {}) => {
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1, side: THREE.DoubleSide }));
      mesh.position.set(x, y, z);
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
    mesh.position.y = 1.0;
    this.scene.add(mesh);
    this.burstFx.push({ mesh, age: 0, life: 0.75, maxScale });
  }
};

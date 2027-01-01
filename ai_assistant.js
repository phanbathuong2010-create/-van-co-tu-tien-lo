/* Thư Linh AI v1.0 — Trợ lý AI toàn tri có giọng nói tiếng Việt chuẩn cho Vạn Cổ Tu Tiên Lộ 3D */
(() => {
  'use strict';

  const STORAGE_KEY = 'vanco_tutien_ai_v1';
  const MAX_HISTORY = 40;

  const DEFAULT_PREFS = {
    autoSpeak: true,
    rate: 1.0,
    pitch: 1.0,
    voiceURI: '',
    mode: 'teach', // 'brief' | 'teach' | 'deep'
    apiKey: '',
    apiModel: 'gemini-3.8-flash'
  };

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_PREFS };
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_PREFS,
        ...(parsed && typeof parsed === 'object' ? parsed : {})
      };
    } catch (e) {
      return { ...DEFAULT_PREFS };
    }
  }

  function savePrefs(p) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    } catch (e) {}
  }

  // Chuẩn hóa tiếng Việt không dấu để tìm kiếm thông minh kể cả khi gõ thiếu dấu
  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'd')
      .replace(/[^a-z0-9\s%+\-*/().]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtNum(n) {
    const x = Number(n);
    if (!Number.isFinite(x)) return '0';
    return Math.round(x).toLocaleString('vi-VN');
  }

  // Định dạng văn bản an toàn (chỉ hỗ trợ **đậm**, `code`, xuống dòng)
  function renderRichText(text) {
    let out = escHtml(text || '');
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong class="ai-b">$1</strong>');
    out = out.replace(/`([^`]+)`/g, '<code class="ai-code">$1</code>');
    out = out.replace(/\n/g, '<br>');
    return out;
  }

  // Làm sạch văn bản trước khi đọc để phát âm tiếng Việt mượt, tự nhiên, chuẩn xác
  function cleanForSpeech(text) {
    let s = String(text || '');
    s = s.replace(/\*\*([^*]+)\*\*/g, '$1');
    s = s.replace(/`([^`]+)`/g, '$1');
    s = s.replace(/[#>*_~|]/g, ' ');
    // Chuyển đổi ký hiệu & thuật ngữ viết tắt sang cách đọc tiếng Việt chuẩn
    const reps = [
      [/\bHP\b/gi, 'sinh lực'],
      [/\bMP\b/gi, 'linh lực'],
      [/\bXP\b/gi, 'tu vi'],
      [/\bATK\b/gi, 'công kích'],
      [/\bDEF\b/gi, 'phòng thủ'],
      [/\bSPD\b/gi, 'tốc độ'],
      [/\bPOI\b/gi, 'điểm bất ngờ'],
      [/\bNPC\b/gi, 'nhân vật phụ'],
      [/\bUV\b/gi, 'tia cực tím'],
      [/\bAI\b/gi, 'trí tuệ nhân tạo'],
      [/\bm\/s\b/gi, 'mét trên giây'],
      [/\bkm\/s\b/gi, 'ki lô mét trên giây'],
      [/\bkm\b/gi, 'ki lô mét'],
      [/→/g, ' đến '],
      [/×/g, ' nhân '],
      [/÷/g, ' chia '],
      [/≥/g, ' lớn hơn hoặc bằng '],
      [/≤/g, ' nhỏ hơn hoặc bằng '],
      [/%/g, ' phần trăm'],
      [/[•▪▸◆✦★☆⚔🛡✨🔥💧🌿⛰⚡🌸📜🧪💎👑🎯🤖🔊🔇🎤]/g, ' '],
      [/\s+/g, ' ']
    ];
    for (const [re, rep] of reps) s = s.replace(re, rep);
    // Bỏ bớt chữ Hán trong ngoặc để tránh giọng đọc bị ngắt hoặc đọc sai
    s = s.replace(/\([\u4e00-\u9fff\s·]+\)/g, '');
    s = s.replace(/[\u4e00-\u9fff]/g, '');
    return s.replace(/\s+/g, ' ').trim();
  }

  // Bộ tính toán an toàn không dùng eval()
  function safeEvalMath(expr) {
    const cleaned = String(expr || '').replace(/×/g, '*').replace(/÷/g, '/').replace(/,/g, '.').replace(/[^0-9+\-*/().\s]/g, '').trim();
    if (!cleaned || !/[0-9]/.test(cleaned) || !/[+\-*/]/.test(cleaned)) return null;
    if (cleaned.length > 60) return null;
    try {
      const tokens = cleaned.match(/(\d+(?:\.\d+)?|\+|\-|\*|\/|\(|\))/g);
      if (!tokens || tokens.join('') !== cleaned.replace(/\s+/g, '')) return null;
      let pos = 0;
      const peek = () => tokens[pos];
      const next = () => tokens[pos++];
      function parseExpr() {
        let v = parseTerm();
        while (peek() === '+' || peek() === '-') {
          const op = next();
          const r = parseTerm();
          v = op === '+' ? v + r : v - r;
        }
        return v;
      }
      function parseTerm() {
        let v = parseFactor();
        while (peek() === '*' || peek() === '/') {
          const op = next();
          const r = parseFactor();
          if (op === '/') {
            if (r === 0) throw new Error('div0');
            v = v / r;
          } else {
            v = v * r;
          }
        }
        return v;
      }
      function parseFactor() {
        const tok = peek();
        if (tok === '(') {
          next();
          const v = parseExpr();
          if (next() !== ')') throw new Error('paren');
          return v;
        }
        if (tok === '-') { next(); return -parseFactor(); }
        if (tok === '+') { next(); return parseFactor(); }
        const num = Number(next());
        if (!Number.isFinite(num)) throw new Error('num');
        return num;
      }
      const result = parseExpr();
      if (pos !== tokens.length || !Number.isFinite(result)) return null;
      return Math.round(result * 100000) / 100000;
    } catch (e) {
      return null;
    }
  }

  // Bộ đọc giọng nói (SpeechSynthesis) có lọc giọng tiếng Việt chuẩn
  const Voice = {
    voices: [],
    speaking: false,
    supported: typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined',

    refresh() {
      if (!this.supported) return [];
      try {
        this.voices = window.speechSynthesis.getVoices() || [];
      } catch (e) {
        this.voices = [];
      }
      return this.voices;
    },

    getViVoices() {
      this.refresh();
      return this.voices.filter(v => /vi[-_]?vn|^vi\b|vietnam|tiếng việt/i.test((v.lang || '') + ' ' + (v.name || '')));
    },

    pickVoice(preferredURI) {
      this.refresh();
      if (preferredURI) {
        const found = this.voices.find(v => v.voiceURI === preferredURI);
        if (found) return found;
      }
      const vi = this.getViVoices();
      if (!vi.length) return null;
      // Ưu tiên giọng đọc tiếng Việt chất lượng cao
      const score = v => {
        const n = (v.name || '').toLowerCase();
        let sc = 0;
        if (/google/.test(n)) sc += 5;
        if (/natural|neural|online|hoaimy|namminh|linh/.test(n)) sc += 4;
        if (/vi-vn/i.test(v.lang || '')) sc += 3;
        if (v.localService) sc += 1;
        return sc;
      };
      return vi.slice().sort((a, b) => score(b) - score(a))[0];
    },

    stop() {
      if (!this.supported) return;
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
      this.speaking = false;
      UI.updateSpeakStatus(false);
    },

    speak(text, prefs) {
      if (!this.supported) return false;
      const clean = cleanForSpeech(text);
      if (!clean) return false;
      this.stop();
      // Chia câu dài để tránh lỗi trình duyệt cắt tiếng ở Chrome/Android
      const chunks = [];
      const sentences = clean.split(/(?<=[.!?;:\n])\s+/).filter(Boolean);
      let buf = '';
      for (const s of sentences) {
        if ((buf + ' ' + s).length > 180) {
          if (buf) chunks.push(buf.trim());
          buf = s.length > 180 ? s.slice(0, 180) : s;
          if (s.length > 180) {
            for (let i = 180; i < s.length; i += 180) chunks.push(s.slice(i, i + 180).trim());
            buf = '';
          }
        } else {
          buf = buf ? buf + ' ' + s : s;
        }
      }
      if (buf) chunks.push(buf.trim());
      if (!chunks.length) return false;

      const voice = this.pickVoice(prefs && prefs.voiceURI);
      const rate = Math.max(0.65, Math.min(1.5, Number(prefs && prefs.rate) || 1.0));
      const pitch = Math.max(0.7, Math.min(1.4, Number(prefs && prefs.pitch) || 1.0));

      this.speaking = true;
      UI.updateSpeakStatus(true);

      let idx = 0;
      const speakNext = () => {
        if (!this.speaking || idx >= chunks.length) {
          this.speaking = false;
          UI.updateSpeakStatus(false);
          return;
        }
        try {
          const u = new SpeechSynthesisUtterance(chunks[idx++]);
          u.lang = (voice && voice.lang) || 'vi-VN';
          if (voice) u.voice = voice;
          u.rate = rate;
          u.pitch = pitch;
          u.onend = () => {
            if (this.speaking) setTimeout(speakNext, 45);
          };
          u.onerror = () => {
            this.speaking = false;
            UI.updateSpeakStatus(false);
          };
          window.speechSynthesis.speak(u);
        } catch (e) {
          this.speaking = false;
          UI.updateSpeakStatus(false);
        }
      };
      speakNext();
      return true;
    }
  };

  if (Voice.supported && typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
    try {
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        Voice.refresh();
        UI.populateVoices();
      });
    } catch (e) {}
  }

  // Trích xuất trạng thái trực tiếp của người chơi trong game
  function getSnapshot() {
    const T = window.TuTien || {};
    const s = T.State && T.State.data ? T.State.data : null;
    const D = T.DATA || null;
    const derived = T.Stats && typeof T.Stats.getDerived === 'function' ? (() => { try { return T.Stats.getDerived(); } catch (e) { return null; } })() : null;
    if (!s || !D) return null;

    const realm = (D.REALMS && D.REALMS[s.realmIdx]) || { name: 'Luyện Khí', xp: 100, lifespan: 120 };
    const place = (D.PLACES && D.PLACES.find(p => p.id === s.placeId)) || { name: s.placeId || 'Phàm Trần' };
    const el = (D.ELEMENTS && D.ELEMENTS[s.element]) || { name: s.element || 'Chưa rõ' };
    const root = (D.ROOT_QUALITIES && D.ROOT_QUALITIES[s.rootIdx]) || { name: 'Phàm Linh Căn' };
    const xpReq = Number(realm.xp || realm.reqXp || 100);
    const xpPct = xpReq > 0 ? Math.min(100, Math.round((Number(s.xp || 0) / xpReq) * 100)) : 0;
    const canBreak = xpPct >= 100;
    const age = Number(s.age || 18);
    const maxAge = Number(s.maxAge || realm.lifespan || 120);
    const ageLeft = Math.max(0, Math.round(maxAge - age));
    const maxHp = derived ? Number(derived.maxHp || s.hp || 100) : Number(s.hp || 100);
    const maxMp = derived ? Number(derived.maxMp || s.mp || 50) : Number(s.mp || 50);
    const demon = Number(s.karma || 0);
    const stones = Number(s.stones || 0);
    const daoVan = Number(s.daoVan || 0);
    const flying = !!(T.World && T.World.fly);
    const flyTier = T.World && T.World.flyTier ? T.World.flyTier : 0;

    return {
      name: s.name || 'Đạo hữu',
      realmName: realm.name || 'Luyện Khí',
      realmIdx: Number(s.realmIdx || 0),
      placeName: place.name || 'Phàm Trần',
      placeId: s.placeId || 'thon',
      elementName: el.name || s.element || 'Vô',
      rootName: root.name || 'Linh căn',
      xp: Number(s.xp || 0),
      xpReq,
      xpPct,
      canBreak,
      hp: Math.round(Number(s.hp || 0)),
      maxHp: Math.round(maxHp),
      mp: Math.round(Number(s.mp || 0)),
      maxMp: Math.round(maxMp),
      atk: derived ? Math.round(Number(derived.atk || 0)) : 0,
      def: derived ? Math.round(Number(derived.def || 0)) : 0,
      stones,
      age: Math.round(age),
      maxAge: Math.round(maxAge),
      ageLeft,
      demon: Math.round(demon),
      daoVan,
      isMeditating: !!s.isMeditating,
      flying,
      flyTier,
      inv: s.bag || {},
      arts: s.arts || {},
      raw: s,
      derived,
      D,
      T
    };
  }

  // Tìm công thức đan có thể luyện hoặc còn thiếu nguyên liệu
  function getAlchemyAdvice(snap) {
    if (!snap || !snap.D || !Array.isArray(snap.D.ALCHEMY_RECIPES)) {
      return 'Hiện chưa đọc được bảng công thức luyện đan. Hãy thử mở tab **Túi & Đan** rồi hỏi lại nhé.';
    }
    const items = snap.D.ITEMS || {};
    const inv = snap.inv || {};
    const craftable = [];
    const almost = [];
    for (const r of snap.D.ALCHEMY_RECIPES) {
      if ((r.minRealm || 0) > snap.realmIdx) continue;
      const mats = r.req || {};
      const missing = [];
      let ok = true;
      for (const [id, need] of Object.entries(mats)) {
        const have = Number(inv[id] || 0);
        if (have < need) {
          ok = false;
          missing.push(`${(items[id] && items[id].name) || id} (có ${have}/${need})`);
        }
      }
      const outName = (items[r.output || r.result] && items[r.output || r.result].name) || r.name || 'Đan dược';
      if (ok) craftable.push(outName);
      else if (missing.length <= 2) almost.push(`**${outName}**: thiếu ${missing.join(', ')}`);
    }
    let msg = `Ở cảnh giới **${snap.realmName}**, bạn `;
    if (craftable.length) {
      msg += `có thể luyện ngay: **${craftable.slice(0, 5).join(', ')}**.`;
    } else {
      msg += `chưa đủ nguyên liệu để luyện đan nào.`;
    }
    if (almost.length) {
      msg += `\n\nCác đan gần đủ nguyên liệu:\n• ${almost.slice(0, 4).join('\n• ')}`;
    }
    msg += '\n\nMẹo kiếm nguyên liệu: đi tới bụi Linh Thảo (hái thuốc), mỏ Huyền Thiết (đào quặng) trong cảnh 3D hoặc đánh quái/boss trong **Bí Cảnh**.';
    return msg;
  }

  // Kho kiến thức cốt lõi tích hợp sẵn (game + bách khoa + kiến thức phổ thông)
  const STATIC_KB = [
    {
      id: 'dot_pha',
      title: 'Đột phá cảnh giới & Bình cảnh',
      keys: ['dot pha', 'binh canh', 'len cap', 'canh gioi', 'do kiep', 'thien loi', 'tien cap', 'vien man'],
      brief: 'Khi thanh Tu Vi đạt **100%**, bấm nút **Đột Phá (破)** trên thanh Pháp Quyết Nhanh. Nên dùng đan hỗ trợ và trấn áp Tâm ma trước khi độ kiếp để tăng tỷ lệ thành công.',
      teach: 'Đột phá giống như mở một cánh cửa sang tầng sức mạnh mới:\n1. **Tích lũy Tu Vi**: bật **Bế Quan (坐)** hoặc bấm **Vận Công (氣)** cho đến khi thanh Tu Vi đầy **100%**.\n2. **Chuẩn bị trước khi phá**: hạ **Tâm ma** (nếu có) và dùng đan đột phá (như Trúc Cơ Đan, Ngưng Kim Đan...).\n3. **Độ Kiếp**: ở cảnh giới cao sẽ có **Thiên Lôi** đánh xuống. Thành công sẽ tăng mạnh Sinh Lực, Linh Lực, Công/Thủ và **Thọ nguyên**.',
      deep: 'Mỗi cảnh giới trong bảng `REALMS` quy định riêng lượng Tu Vi cần đạt (`xp`), chỉ số nền và `lifespan` (từ 120 năm ở Luyện Khí Tầng 1 đến 30.000 năm ở Độ Kiếp Phi Thăng). Khi vượt qua đại cảnh giới, phần chênh lệch thọ nguyên sẽ được cộng thêm. Nếu Tâm ma cao, tỷ lệ thất bại tăng lên — hãy trấn áp trước khi bấm **破 Đột Phá**.'
    },
    {
      id: 'tam_ma',
      title: 'Tâm ma & Cách trấn áp',
      keys: ['tam ma', 'tran ma', 'ma chuong', 'roi loan'],
      brief: 'Tâm ma làm giảm tỷ lệ đột phá. Khi nút **Trấn Ma (鎮)** hiện trên thanh Pháp Quyết Nhanh, bấm vào để hóa giải (tốn 20 Linh thạch).',
      teach: 'Hãy tưởng tượng **Tâm ma** như nỗi lo lắng trong đầu người tu tiên khi sức mạnh tăng nhanh:\n• Khi Tâm ma tăng cao, bạn rất dễ bị phân tâm lúc đột phá và giảm tỷ lệ thành công.\n• **Cách xử lý**: nhìn lên thanh Pháp Quyết Nhanh, nếu thấy nút **鎮 Trấn Ma** thì bấm ngay để tiêu tốn 20 Linh thạch xóa bỏ nó.\n• Khi **Luân Hồi** do hết thọ nguyên, Tâm ma cũng được tự động thanh tẩy sạch.',
      deep: 'Trạng thái Tâm ma ảnh hưởng trực tiếp tới xác suất đột phá trong `cultivation.js`. Huy hiệu trên nút **鎮 Trấn Ma** hiển thị phần trăm tích tụ. Tốt nhất nên giữ Tâm ma ở mức **0%** trước mọi lần đột phá đại cảnh giới hoặc khi bước vào Độ Kiếp.'
    },
    {
      id: 'ngu_hanh',
      title: 'Ngũ Hành tương sinh tương khắc',
      keys: ['ngu hanh', 'tuong sinh', 'tuong khac', 'kim moc thuy hoa tho', 'he gi', 'linh can'],
      brief: '**Tương sinh**: Kim → Thủy → Mộc → Hỏa → Thổ → Kim.\n**Tương khắc**: Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim.',
      teach: 'Bạn có thể nhớ Ngũ Hành cực dễ bằng hình ảnh tự nhiên:\n\n**Vòng Tương Sinh (nuôi dưỡng nhau):**\n• **Mộc sinh Hỏa**: gỗ cháy tạo ra lửa.\n• **Hỏa sinh Thổ**: lửa đốt cháy thành tro đất.\n• **Thổ sinh Kim**: trong lòng đất có quặng kim loại.\n• **Kim sinh Thủy**: kim loại nung chảy thành nước.\n• **Thủy sinh Mộc**: nước tưới cho cây lớn lên.\n\n**Vòng Tương Khắc (áp chế nhau):**\n• **Thủy khắc Hỏa**: nước dập tắt lửa.\n• **Hỏa khắc Kim**: lửa làm chảy kim loại.\n• **Kim khắc Mộc**: rìu sắt chặt được cây.\n• **Mộc khắc Thổ**: rễ cây hút chất đất.\n• **Thổ khắc Thủy**: đê đất ngăn nước lũ.',
      deep: 'Trong game, **Ngũ Hành** gắn liền với hệ nhân vật, màu hào quang, công pháp và hiệu ứng kỹ năng. **Linh căn** càng phẩm chất cao thì tốc độ hấp thu linh khí và tu luyện càng nhanh. Bạn có thể kiểm tra hệ hiện tại và màu tương ứng ngay trên thanh trạng thái đầu màn hình hoặc trong mục **Chỉ Số**.'
    },
    {
      id: 'ngu_kiem',
      title: 'Ngự kiếm phi hành 6 tầng',
      keys: ['ngu kiem', 'bay', 'phi hanh', 'tang bay', 'phim f', 'phim g', 'toc do bay', 'dap kiem'],
      brief: 'Từ cảnh giới **Trúc Cơ**, bấm nút **飛** (hoặc phím **F**) để ngự kiếm bay. Đổi tầng bằng nút số La Mã (hoặc phím **G**).',
      teach: 'Khi đạt **Trúc Cơ**, bạn đã đủ linh lực đứng trên phi kiếm bay lên trời!\n• **Cách bật/tắt bay**: bấm nút **飛** cạnh cần điều khiển hoặc phím **F**.\n• **Lợi ích lớn**: bay nhanh hơn rất nhiều, bay xuyên cây đá, **không dính Đầm Độc / Nham Nóng / Băng Trơn**, và quái dưới đất **không thể đuổi hay chạm** vào bạn.\n• **6 tầng bay**:\n  1. Đạp Kiếm (30 m/s, 2 Linh lực/giây — Trúc Cơ)\n  2. Ngự Phong (150 m/s, 4 Linh lực/giây — Trúc Cơ)\n  3. Lăng Vân (1,2 km/s, 9 Linh lực/giây — Kim Đan)\n  4. Phá Không (10 km/s, 22 Linh lực/giây — Nguyên Anh)\n  5. Tinh Hà (80 km/s, 55 Linh lực/giây — Hóa Thần)\n  6. Thuấn Di Vạn Lý (600 km/s, 140 Linh lực/giây — Luyện Hư)',
      deep: 'Hành tinh trong game có kích thước thật cỡ Trái Đất (bán kính **6.371 km**, chu vi **40.030 km**). Bay đứng yên trên kiếm chỉ tốn **25%** linh lực. Càng lên tầng cao, độ cao tăng dần (tới **40 km**), bầu trời tối dần lộ sao vũ trụ và tầm nhìn mở rộng tới **480 km**. Khi linh lực sắp cạn, hệ thống tự hạ về tầng vừa sức hoặc hạ cánh an toàn.'
    },
    {
      id: 'luan_hoi',
      title: 'Luân Hồi & Đạo Vận',
      keys: ['luan hoi', 'dao van', 'het tho', 'chuyen sinh', 'giu cong phap', 'tho nguyen'],
      brief: 'Khi hết thọ nguyên sẽ tự **Luân Hồi** và nhận **Đạo Vận** để mua bonus vĩnh viễn tại **Luân Hồi Các** (tab Tông & Thú). Đá, túi đồ, trang bị, linh thú đều được giữ lại!',
      teach: 'Đừng sợ khi nhân vật hết tuổi thọ — đó là cơ chế giúp bạn mạnh hơn ở kiếp sau!\n• **Công thức Đạo Vận**: `floor((cảnh giới + 1)^1.35)` (tối thiểu 1). Cảnh giới càng cao, kiếp sau càng giàu Đạo Vận.\n• **Được giữ lại**: Linh thạch, túi đồ, trang bị, trận pháp, linh thú, tông môn và **1 công pháp bạn tự chọn**.\n• **Dùng Đạo Vận ở đâu?**: mở **Tông & Thú** → kéo xuống cuối → **Luân Hồi Các** để mua 11 nâng cấp vĩnh viễn (tốc độ tu luyện, đột phá, công, thủ, thọ nguyên...).\n• **Mẹo sống lâu hơn**: luyện và dùng **Diên Thọ Đan** (+8% thọ nguyên, tối thiểu 30 năm).',
      deep: 'Lưu ý quan trọng: chỉ khi **hết thọ nguyên tự nhiên** bạn mới nhận thêm Đạo Vận. Nút Chuyển Sinh thủ công ở tab Tùy Chỉnh vẫn giữ Đạo Vận cũ nhưng không cộng thêm Đạo Vận mới. Trong lúc hộp thoại chọn công pháp giữ lại đang mở, quái vật, cổng và vùng nguy hiểm sẽ tạm dừng để tránh lỗi bị kéo vào trận.'
    },
    {
      id: 'ban_do_hanh_tinh',
      title: 'Hành tinh, Bản đồ & Kết giới',
      keys: ['ban do', 'hanh tinh', 'tu bay', 'ket gioi', 'dia diem', 'san giua', 'bi lac', 've nha'],
      brief: 'Bấm **圖 (phím M)** để mở **Bản Đồ Tinh Cầu**, chọn điểm đến rồi bấm **導 (phím H)** để tự bay. Bấm **歸** để về Sân Giữa gần nhất.',
      teach: 'Thế giới trong game là một **hành tinh liền mạch**!\n• Chiều Đông – Tây nối vòng (bay thẳng mãi sẽ quay về chỗ cũ).\n• Chiều Bắc – Nam đi từ Xích Đạo (**Phàm Trần**) ra hai cực (**Tông Môn → Thái Cổ Linh Sơn → Dao Trì Tiên Mạch → Hư Không Đạo Tràng**).\n• Nếu thấy **Kết Giới** đẩy lùi nghĩa là bạn chưa đủ cảnh giới để sang vùng đó.\n• Lỡ đi xa bị lạc? Bấm nút **歸** (chữ Quy) ở cạnh phải sân khấu để quay về **Sân Giữa** ngay.',
      deep: 'Cảnh vật sinh theo hàm băm (procedural chunk 128 m) nên đi đâu cũng có rừng, đá, hồ, điểm hái thuốc, quặng, quái và hang động mà không tốn bộ nhớ lưu toàn bộ. Sương mù khám phá lưu dưới dạng lưới `96×48` ô trong `planetFog`. Bạn có thể chấm bất kỳ vị trí nào trên Bản Đồ Tinh Cầu để xem quãng đường, thời gian bay và lượng Linh lực cần thiết.'
    },
    {
      id: 'chien_dau_tu_cay',
      title: 'Chiến đấu, Tự Động Chiến & Tự Cày',
      keys: ['chien dau', 'tu cay', 'tu dong chien', 'danh quai', 'thu trieu', 'boss', 'thu linh', 'bi canh'],
      brief: 'Trong **Bí Cảnh**, bật **Tự Động Chiến** để AI tự tung chiêu mạnh nhất; bật **Tự Cày** để tự đánh liên tục, thắng xong tự nghỉ hồi 70% sinh lực rồi đánh tiếp!',
      teach: 'Để cày nguyên liệu và linh thạch nhẹ nhàng nhất:\n1. **Tự Động Chiến**: tự chọn kỹ năng mạnh nhất còn đủ Linh lực mỗi 0,9 giây. Tự dừng khi Sinh lực xuống dưới **25%**.\n2. **Tự Cày**: sau khi thắng trận, nhân vật tự nghỉ cho hồi tới **70% Sinh lực** rồi vào trận kế ở cùng bí cảnh.\n3. **Thủ lĩnh lang thang**: hạ đủ **10 quái** ngoài khu rộng sẽ gọi ra Thủ Lĩnh rơi nguyên liệu quý.\n4. **Thú Triều**: mỗi 6–8 phút sẽ có 12 quái tràn ra trong 90 giây — thắng được **x2 Linh thạch**!',
      deep: 'Tự Cày không tốn đan dược và sẽ tự dừng an toàn khi thua, rút lui, Sinh lực dưới 25%, hết thọ nguyên hoặc chờ hồi sức quá 90 giây. Ở chế độ God Mode, nhân vật không phải chờ hồi sức giữa các trận. Hệ số rơi đồ (`drop`/`drop2`) của Boss thủ lĩnh lang thang được nhân **1,5×** và `drop2` tối thiểu **60%**.'
    },
    {
      id: 'vung_nguy_hiem',
      title: 'Vùng nguy hiểm & Điểm bất ngờ (POI)',
      keys: ['dam doc', 'nham nong', 'bang tron', 'nguy hiem', 'ruong co', 'linh tuyen', 'bia da', 'poi'],
      brief: 'Trên bản đồ có 3 vùng nguy hiểm: **Đầm Độc** (−2% HP/giây), **Nham Nóng** (−3% HP/giây), **Băng Trơn** (dễ trượt). Ngự kiếm bay qua sẽ miễn nhiễm!',
      teach: 'Khi đi khám phá khu rộng, hãy để ý màu vòng tròn dưới đất và trên bản đồ nhỏ:\n• **Đầm Độc (xanh độc)**: rút máu 2%/giây.\n• **Nham Nóng (đỏ cam)**: rút máu 3%/giây.\n• **Băng Trơn (xanh băng)**: làm nhân vật trượt đi không dừng ngay được.\n\nNgoài ra có các chấm **hồng** (Điểm bất ngờ, hồi sau 20 phút):\n• **Rương Cổ**: nhận Linh thạch + nguyên liệu.\n• **Linh Tuyền**: hồi đầy Sinh lực và Linh lực.\n• **Bia Đá Cổ**: cộng Tu Vi bằng 3 phút tu luyện!',
      deep: 'Sát thương từ vùng nguy hiểm tính mỗi 0,25 giây, không bao giờ đưa Sinh lực xuống dưới **1**, và tạm ngừng khi đang trong trận hoặc bật God Mode. Cả **Linh Tuyền** và **Bia Đá Cổ** không bị tính là đã dùng nếu bạn chưa thực sự cần đến (ví dụ máu đã đầy).'
    },
    {
      id: 'doi_song_lab',
      title: 'Đời sống, Bách khoa & Phòng thực hành',
      keys: ['doi song', 'an uong', 'ngu', 'doi', 'khat', 'met', 'benh', 'bach khoa', 'thuc hanh', 'phong thi nghiem', 'book', 'lab'],
      brief: 'Game tích hợp hệ thống **Đời sống chân thực** (đói, khát, mệt, ngủ, ướt/khô, nhiệt độ, bệnh), **Bách khoa toàn thư** có chứng minh và **23 bài Phòng Thực Hành**!',
      teach: 'Bạn có thể hỏi mình trực tiếp bất kỳ chủ đề nào trong **Bách khoa** của game! Chỉ cần gõ tên chủ đề (ví dụ: lực hấp dẫn, quang hợp, nhịp tim, nhiệt độ, ánh sáng, vi khuẩn...), mình sẽ tự động tra từ sách trong game rồi **giảng lại thật dễ hiểu** kèm phát âm chuẩn.',
      deep: 'Hệ thống `life20.js` và `life24.js` mô phỏng chu kỳ lịch, khí hậu, y phục, độ ẩm, chỉ số UV, lửa sưởi và giấc ngủ của cả nhân vật lẫn NPC. Dữ liệu `book21.js`/`bookx22.js`/`bookx24.js` nối trực tiếp với 23 thí nghiệm tương tác trong `lab23.js`/`lab24.js`/`lab24b.js`.'
    },
    {
      id: 'phat_am_giong_noi',
      title: 'Cách chỉnh giọng nói & phát âm chuẩn',
      keys: ['giong noi', 'phat am', 'khong nghe', 'doc cham', 'doc nhanh', 'micro', 'noi chuyen', 'tts', 'voice'],
      brief: 'Bấm biểu tượng **⚙** góc trên khung chat của mình để chọn **giọng tiếng Việt**, chỉnh **tốc độ đọc (0.75× – 1.35×)**, **cao độ** hoặc bật/tắt **Tự động đọc**.',
      teach: 'Để mình nói chuyện và phát âm tiếng Việt chuẩn nhất:\n1. Mở **⚙ Cài đặt AI** ngay trong khung chat này.\n2. Ở mục **Giọng đọc**, chọn giọng có chữ **Google Tiếng Việt**, **HoaiMy**, **NamMinh** hoặc **Linh** (nếu máy bạn có).\n3. Nếu nghe hơi nhanh hoặc hơi chậm, kéo thanh **Tốc độ đọc** về mức **0.95× – 1.05×** là tự nhiên nhất.\n4. Bạn có thể bấm nút **🎤** cạnh ô nhập để **nói trực tiếp** bằng tiếng Việt với mình!\n5. Trên mỗi tin nhắn của mình đều có nút **🔊 Nghe lại**.',
      deep: 'Mình dùng Web Speech API (`speechSynthesis`) tích hợp sẵn trên trình duyệt nên hoàn toàn miễn phí và không cần tải file âm thanh nặng. Trước khi đọc, văn bản được lọc sạch ký hiệu Markdown, chuyển các từ viết tắt (`HP` → `sinh lực`, `MP` → `linh lực`, `km/s` → `ki lô mét trên giây`) và tách theo từng câu ngắn để tránh lỗi ngắt giọng giữa chừng trên Android/Chrome.'
    },
    {
      id: 'quang_hop',
      title: 'Quang hợp (Khoa học Tự nhiên)',
      keys: ['quang hop', 'cay xanh tao oxi', 'diep luc', 'co2'],
      brief: 'Quang hợp là quá trình cây xanh dùng **ánh sáng mặt trời**, **nước** và **khí CO₂** để tạo ra **đường (glucose)** nuôi cây và thải ra **khí O₂ (oxy)**.',
      teach: 'Hãy tưởng tượng mỗi chiếc lá xanh là một **nhà bếp tí hon**:\n• **Nguyên liệu**: nước (hút từ rễ) + khí CO₂ (lấy từ không khí).\n• **Bếp nấu**: chất **diệp lục** (thứ làm lá có màu xanh).\n• **Năng lượng**: ánh sáng Mặt Trời.\n• **Món ăn tạo ra**: đường glucose nuôi cây lớn, đồng thời nhả ra **khí oxy (O₂)** để con người và động vật hít thở!\n\nPhương trình dễ nhớ: `6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂` (nhờ ánh sáng & diệp lục).',
      deep: 'Quang hợp gồm 2 pha: **Pha sáng** (xảy ra ở màng thylakoid, chuyển quang năng thành ATP và NADPH, giải phóng O₂ từ quang phân li nước) và **Pha tối / Chu trình Calvin** (xảy ra ở chất nền stroma, dùng ATP & NADPH để cố định CO₂ thành đường C₆H₁₂O₆).'
    },
    {
      id: 'dinh_luat_newton',
      title: '3 Định luật Newton (Vật lý)',
      keys: ['newton', 'dinh luat newton', 'quan tinh', 'luc f ma', 'tac dung phan luc'],
      brief: '1. **Quán tính**: vật giữ nguyên đứng yên/chuyển động thẳng đều nếu không có lực tác dụng.\n2. **F = m × a**: lực càng lớn vật tăng tốc càng nhanh.\n3. **Tác dụng & phản lực**: đẩy vật nào, vật đó đẩy lại ngược chiều bằng đúng lực ấy.',
      teach: 'Mình giải thích 3 định luật Newton bằng ví dụ đời thường nhé:\n• **Định luật 1 (Quán tính)**: khi xe buýt thắng gấp, người bạn bị chúi về phía trước vì cơ thể vẫn muốn đi tiếp!\n• **Định luật 2 (F = m × a)**: đẩy một chiếc xe đạp nhẹ dễ hơn đẩy một chiếc ô tô nặng — cùng 1 lực thì vật nhẹ tăng tốc nhanh hơn.\n• **Định luật 3 (Phản lực)**: khi bạn bơi, tay đẩy nước về phía sau thì nước đẩy bạn tiến về phía trước!',
      deep: 'Công thức chuẩn: $\\vec{F}_{net} = m\\vec{a}$ (đơn vị: Newton `N = kg·m/s²`), và $\\vec{F}_{AB} = -\\vec{F}_{BA}$. Cả 3 định luật đúng trong hệ quy chiếu quán tính ở tốc độ thấp hơn nhiều so với tốc độ ánh sáng.'
    },
    {
      id: 'pythagore',
      title: 'Định lý Pythagore (Toán học)',
      keys: ['pythagore', 'pytago', 'pitago', 'tam giac vuong', 'canh huyen'],
      brief: 'Trong tam giác vuông: **bình phương cạnh huyền bằng tổng bình phương hai cạnh góc vuông** (`a² + b² = c²`).',
      teach: 'Cách hiểu cực nhanh:\n• Vẽ 1 tam giác có 1 góc vuông (90°). Cạnh dài nhất đối diện góc vuông gọi là **cạnh huyền (c)**.\n• Ví dụ nổi tiếng nhất là bộ số **3 – 4 – 5**:\n  `3² + 4² = 9 + 16 = 25 = 5²`!\n• Dùng để tính đường chéo màn hình TV, khoảng cách ngắn nhất giữa 2 điểm trên bản đồ (như khi tính quãng đường ngự kiếm!).',
      deep: 'Hệ thức `c = √(a² + b²)` là trường hợp riêng (khi góc C = 90°) của định lý cosin `c² = a² + b² − 2ab·cos(C)`. Trong game `planet.js`, tính khoảng cách giữa 2 tọa độ trên mặt phẳng cục bộ cũng dùng trực tiếp công thức Euclid dựa trên Pythagore.'
    }
  ];

  // Quét động toàn bộ mục Bách khoa trong game (TuTien.Book) nếu đã load
  function searchBook(qNorm) {
    const T = window.TuTien;
    if (!T || !T.Book || typeof T.Book.all !== 'function') return null;
    let list = [];
    try {
      list = T.Book.all() || [];
    } catch (e) {
      return null;
    }
    if (!Array.isArray(list) || !list.length) return null;
    const words = qNorm.split(' ').filter(w => w.length >= 2);
    if (!words.length) return null;

    let best = null;
    let bestScore = 0;
    for (const item of list) {
      const title = item.t || item.title || item.name || '';
      const body = item.d || item.desc || item.body || item.text || '';
      const hayTitle = norm(title);
      const hayAll = hayTitle + ' ' + norm(body);
      let sc = 0;
      if (hayTitle && qNorm.includes(hayTitle)) sc += 25;
      if (hayTitle && hayTitle.includes(qNorm) && qNorm.length >= 3) sc += 20;
      for (const w of words) {
        if (hayTitle.includes(w)) sc += 6;
        else if (hayAll.includes(w)) sc += 2;
      }
      if (sc > bestScore) {
        bestScore = sc;
        best = item;
      }
    }
    if (!best || bestScore < 6) return null;
    const ext = (T.Book.ext && T.Book.ext[best.id]) || null;
    const title = best.t || best.title || best.name || 'Bách khoa';
    const desc = best.d || best.desc || best.body || best.text || '';
    const extra = ext ? [
      ext.why ? `**Vì sao lại vậy:** ${ext.why}` : '',
      ext.ex ? `**Ví dụ dễ hiểu:** ${ext.ex}` : '',
      ext.proof ? `**Giải thích/Chứng minh:** ${ext.proof}` : '',
      ext.src ? `**Nguồn tham khảo:** ${ext.src}` : ''
    ].filter(Boolean).join('\n') : '';
    return {
      title,
      text: `**${title}**\n${desc}${extra ? '\n\n' + extra : ''}`
    };
  }

  // Tra cứu động dữ liệu game từ TuTien.DATA (công pháp, kỹ năng, vật phẩm, bí cảnh, cảnh giới, tông môn, linh thú...)
  function searchGameData(qNorm) {
    const T = window.TuTien;
    const D = T && T.DATA;
    if (!D) return null;
    const words = qNorm.split(' ').filter(w => w.length >= 2);
    if (!words.length) return null;

    const candidates = [];
    const pushArr = (arr, type, fmt) => {
      if (!Array.isArray(arr)) return;
      for (const it of arr) {
        if (!it || !it.name) continue;
        const n = norm(it.name);
        if (!n) continue;
        let sc = 0;
        if (qNorm.includes(n) && n.length >= 4) sc += 28;
        else if (n.includes(qNorm) && qNorm.length >= 4) sc += 18;
        else {
          let hit = 0;
          for (const w of words) if (n.includes(w)) hit++;
          if (hit >= 2) sc += hit * 5;
        }
        if (sc >= 10) candidates.push({ sc, type, text: fmt(it) });
      }
    };

    pushArr(D.REALMS, 'Cảnh giới', r => `**Cảnh giới: ${r.name}**\n• Tu Vi cần: ${fmtNum(r.xp || r.reqXp)}\n• Sinh lực nền: ${fmtNum(r.hp)} • Linh lực nền: ${fmtNum(r.mp)}\n• Thọ nguyên: ${fmtNum(r.lifespan)} năm`);
    pushArr(D.ARTS, 'Công pháp', a => `**Công pháp: ${a.name}**\n• ${a.desc || 'Tăng tốc độ tu luyện và chỉ số nền.'}${a.cost ? `\n• Giá: ${fmtNum(a.cost)} Linh thạch` : ''}`);
    pushArr(D.SKILLS, 'Kỹ năng', s => `**Kỹ năng: ${s.name}**\n• ${s.desc || 'Chiêu thức chiến đấu.'}${s.mpCost ? `\n• Tiêu hao: ${s.mpCost} Linh lực` : ''}${s.power ? `\n• Uy lực: ${s.power}` : ''}`);
    pushArr(D.DUNGEONS, 'Bí cảnh', d => {
      const drops = [];
      if (d.drop && D.ITEMS && D.ITEMS[d.drop]) drops.push(D.ITEMS[d.drop].name);
      if (d.drop2 && D.ITEMS && D.ITEMS[d.drop2]) drops.push(D.ITEMS[d.drop2].name);
      const minR = D.REALMS && D.REALMS[d.minRealm || 0] ? D.REALMS[d.minRealm || 0].name : '';
      return `**Bí cảnh: ${d.name}**\n• Cảnh giới khuyến nghị: ${minR || 'Tự do'}${drops.length ? `\n• Rơi nguyên liệu: ${drops.join(', ')}` : ''}${d.desc ? `\n• ${d.desc}` : ''}`;
    });
    pushArr(D.SECTS, 'Tông môn', s => `**Tông môn: ${s.name}**\n• ${s.desc || 'Nơi tu luyện, nhận nhiệm vụ và cống hiến.'}`);
    pushArr(D.PETS, 'Linh thú', p => `**Linh thú: ${p.name}**\n• ${p.desc || 'Bạn đồng hành trợ chiến và hỗ trợ tu luyện.'}`);
    if (D.ITEMS && typeof D.ITEMS === 'object') {
      pushArr(Object.values(D.ITEMS), 'Vật phẩm', it => `**Vật phẩm: ${it.name}**\n• ${it.desc || 'Vật phẩm tu tiên.'}${it.price ? `\n• Giá tham khảo: ${fmtNum(it.price)} Linh thạch` : ''}`);
    }

    candidates.sort((a, b) => b.sc - a.sc);
    return candidates.length ? candidates[0].text : null;
  }

  // Tạo lời khuyên thông minh theo đúng tình huống nhân vật hiện tại
  function buildNextStepAdvice(snap) {
    if (!snap) {
      return 'Hãy chờ game tải xong nhân vật, mình sẽ xem chỉ số trực tiếp và chỉ bạn bước tiếp theo tối ưu nhất nhé!';
    }
    const tips = [];
    if (snap.demon >= 25) {
      tips.push(`⚠️ **Ưu tiên số 1:** Tâm ma đang ở mức **${snap.demon}%**. Bấm **鎮 Trấn Ma** ngay để tránh giảm tỷ lệ đột phá.`);
    }
    if (snap.canBreak) {
      tips.push(`✨ **Đột phá được ngay!** Thanh Tu Vi của bạn đã đầy **100%** ở **${snap.realmName}**. Hãy dùng đan hỗ trợ (nếu có) rồi bấm **破 Đột Phá**.`);
    } else if (!snap.isMeditating) {
      tips.push(`🧘 Bạn đang tắt **Bế Quan**. Bật **坐 Bế Quan** trên thanh Pháp Quyết Nhanh để tăng Tu Vi nhanh hơn.`);
    } else {
      tips.push(`📈 Tu Vi hiện đạt **${snap.xpPct}%** (${fmtNum(snap.xp)}/${fmtNum(snap.xpReq)}). Vừa Bế Quan vừa bấm **氣 Vận Công** hoặc **悟 Ngộ Đạo** để mau đầy.`);
    }
    if (snap.ageLeft <= Math.max(15, snap.maxAge * 0.15)) {
      tips.push(`⏳ **Cảnh báo thọ nguyên:** Bạn chỉ còn **${snap.ageLeft} năm**. Hãy đột phá cảnh giới hoặc dùng **Diên Thọ Đan** ngay!`);
    }
    if (snap.hp < snap.maxHp * 0.45) {
      tips.push(`❤️ Sinh lực đang thấp (**${snap.hp}/${snap.maxHp}**). Bấm nút **血 Hồi Huyết** hoặc nghỉ ngơi trước khi vào trận.`);
    }
    if (snap.T.World && snap.T.World.flyRealm && snap.realmIdx >= snap.T.World.flyRealm() && !snap.flying) {
      tips.push(`⚔️ Bạn đã có thể **Ngự kiếm phi hành** (nút **飛** hoặc phím **F**) để khám phá nhanh và tránh quái/vùng nguy hiểm.`);
    }
    if (snap.stones >= 200) {
      tips.push(`💎 Bạn đang có **${fmtNum(snap.stones)} Linh thạch** — có thể nâng cấp Công Pháp, mua đan dược hoặc trang bị mới.`);
    }
    return `Tình hình hiện tại của **${snap.name}** (${snap.realmName} • ${snap.placeName}):\n\n` + tips.map((t, i) => `${i + 1}. ${t}`).join('\n');
  }

  // Biến một câu trả lời thành bản giảng lại dễ hiểu hơn (cho nút "Chưa hiểu? Giảng lại dễ hơn!")
  function simplifyLastAnswer(topicTitle, rawText) {
    const clean = String(rawText || '').replace(/\*\*([^*]+)\*\*/g, '$1').split('\n').filter(Boolean);
    const keyPoints = clean.slice(0, 4).map((line, i) => `**Bước ${i + 1}:** ${line.replace(/^[•\-*\d.)]+\s*/, '')}`).join('\n');
    return `Mình giảng lại thật ngắn và dễ nhớ${topicTitle ? ` về **${topicTitle}**` : ''} nhé:\n\n${keyPoints}\n\n💡 **Tóm gọn 1 câu:** Cứ làm từng bước một, nếu chỗ nào vẫn khó hiểu, bạn gõ đúng từ đó (ví dụ: *"giải thích..."*) để mình lấy ví dụ gần gũi hơn!`;
  }

  // Engine trả lời offline thông minh
  function answerOffline(query, mode, lastCtx) {
    const q = String(query || '').trim();
    const qNorm = norm(q);
    const snap = getSnapshot();

    if (!qNorm) {
      return { text: 'Bạn muốn hỏi hoặc muốn mình giảng về điều gì nào? Cứ gõ hoặc bấm nút **🎤** để nói với mình nhé!', topic: '' };
    }

    // Yêu cầu giảng lại
    if (/giang lai|chua hieu|khong hieu|noi de hieu|de hieu hon|giai thich lai/.test(qNorm) && lastCtx && lastCtx.text) {
      return { text: simplifyLastAnswer(lastCtx.topic, lastCtx.text), topic: lastCtx.topic };
    }

    // Chào hỏi / giới thiệu
    if (/^(chao|xin chao|hi|hello|alo|ban la ai|ten gi|tro ly|thu linh)\b/.test(qNorm)) {
      const who = snap ? `**${snap.name}** (${snap.realmName})` : 'đạo hữu';
      return {
        text: `Chào ${who}! Mình là **Thư Linh** — trợ lý AI kiêm gia sư ngay trong **Vạn Cổ Tu Tiên Lộ 3D**.\n\nMình có thể:\n• Theo dõi chỉ số và chỉ bạn **nên làm gì tiếp theo**\n• Tra cứu **công pháp, kỹ năng, đan dược, bí cảnh, bách khoa**\n• **Giảng giải dễ hiểu** từng bước kèm ví dụ\n• **Nói chuyện và phát âm tiếng Việt chuẩn** (bấm 🎤 để nói với mình!)`,
        topic: 'Giới thiệu Thư Linh'
      };
    }

    // Tính toán nhanh
    if (/(^|tinh|bang bao nhieu|ket qua)\s*[0-9(]/.test(qNorm) || /^[0-9\s+\-*/().,×÷]+$/.test(q)) {
      const val = safeEvalMath(q);
      if (val !== null) {
        return {
          text: `Phép tính \`${q.replace(/[^0-9+\-*/().,×÷\s]/g, '').trim()}\` có kết quả là **${val.toLocaleString('vi-VN')}**.\n\nBạn muốn mình giải thích từng bước tính theo thứ tự nhân/chia trước, cộng/trừ sau không?`,
          topic: 'Toán học'
        };
      }
    }

    // Trạng thái nhân vật / làm gì tiếp theo
    if (/lam gi tiep|nen lam gi|chi so|trang thai|nhan vat cua toi|suc manh|bao nhieu tuoi|tho nguyen con|hien tai/.test(qNorm)) {
      return { text: buildNextStepAdvice(snap), topic: 'Tình trạng nhân vật' };
    }

    // Luyện đan / nguyên liệu còn thiếu
    if (/luyen dan|thieu nguyen lieu|che tao|cong thuc dan|dan nao|muon luyen/.test(qNorm)) {
      return { text: getAlchemyAdvice(snap), topic: 'Luyện đan & nguyên liệu' };
    }

    // Tra cứu KB tĩnh (ưu tiên chấm điểm theo từ khóa)
    let bestKb = null;
    let bestScore = 0;
    for (const item of STATIC_KB) {
      let sc = 0;
      for (const k of item.keys) {
        if ((' ' + qNorm + ' ').includes(' ' + norm(k) + ' ')) sc += k.length >= 8 ? 14 : 9;
      }
      if (qNorm.includes(norm(item.title))) sc += 15;
      if (sc > bestScore) {
        bestScore = sc;
        bestKb = item;
      }
    }
    if (bestKb && bestScore >= 9) {
      const txt = mode === 'brief' ? bestKb.brief : (mode === 'deep' ? bestKb.deep : bestKb.teach);
      return { text: `**${bestKb.title}**\n${txt}`, topic: bestKb.title };
    }

    // Tra cứu trực tiếp từ Bách khoa của game (book21/bookx22/bookx24)
    const bookHit = searchBook(qNorm);
    if (bookHit) {
      return { text: bookHit.text, topic: bookHit.title };
    }

    // Tra cứu trực tiếp từ TuTien.DATA (công pháp, kỹ năng, vật phẩm, bí cảnh, cảnh giới...)
    const dataHit = searchGameData(qNorm);
    if (dataHit) {
      return { text: dataHit, topic: 'Dữ liệu game' };
    }

    // Fallback thông minh: gợi ý cụ thể + chỉ cách bật Gemini API nếu muốn hỏi mọi kiến thức ngoài game
    const hasKey = !!(loadPrefs().apiKey || '').trim();
    return {
      text: `Mình chưa tìm thấy mục khớp chính xác cho **"${q}"** trong kho kiến thức tích hợp sẵn.\n\nBạn thử hỏi theo cách khác nhé:\n• Về game: *"tôi nên làm gì tiếp?"*, *"đột phá"*, *"luyện đan"*, *"ngự kiếm"*, *"ngũ hành"*, *"luân hồi"*, hoặc gõ đúng tên công pháp/bí cảnh/vật phẩm.\n• Về học tập: *"quang hợp"*, *"định luật Newton"*, *"Pythagore"*, hoặc phép tính như \`125 * 4 + 50\`.\n${hasKey ? '' : '\n💡 *Mẹo:* Nếu muốn mình trả lời **mọi câu hỏi ngoài đời như một AI toàn tri thực thụ**, bạn bấm nút **⚙** trong khung chat và dán khóa **Gemini API Key** miễn phí của mình vào nhé!'}`,
      topic: q
    };
  }

  // Chế độ Online nâng cao (nếu người chơi nhập Gemini API Key của riêng họ)
  async function answerWithGemini(query, prefs, mode, history) {
    const key = String(prefs.apiKey || '').trim();
    if (!key) return null;
    const snap = getSnapshot();
    const styleDesc = mode === 'brief'
      ? 'Trả lời thật ngắn gọn trong 2-4 câu, súc tích, dễ nghe.'
      : (mode === 'deep'
        ? 'Trả lời chuyên sâu, đầy đủ công thức, con số, cơ chế và lưu ý.'
        : 'Giảng giải như một gia sư tận tâm: chia từng bước rõ ràng, có ví dụ gần gũi, dễ hiểu cho người mới.');

    const ctxLine = snap
      ? `Nhân vật đang chơi: ${snap.name}, cảnh giới ${snap.realmName} (Tu vi ${snap.xpPct}%), địa điểm ${snap.placeName}, hệ ${snap.elementName}, HP ${snap.hp}/${snap.maxHp}, MP ${snap.mp}/${snap.maxMp}, Linh thạch ${snap.stones}, Tâm ma ${snap.demon}%, Thọ nguyên còn ${snap.ageLeft} năm.`
      : 'Chưa có dữ liệu nhân vật trực tiếp.';

    const sysPrompt = `Bạn là Thư Linh (書靈), trợ lý AI có đầy đủ kiến thức sống ngay trong game nhập vai 3D "Vạn Cổ Tu Tiên Lộ 3D".
Luôn trả lời bằng tiếng Việt chuẩn, tự nhiên, lịch sự, thân thiện, phát âm dễ đọc khi chuyển sang giọng nói.
${styleDesc}
${ctxLine}
Nếu người chơi hỏi về kiến thức phổ thông (Toán, Lý, Hóa, Sinh, Lịch sử, Tiếng Anh, lập trình...), hãy giảng thật chính xác và dễ hiểu. Không bịa số liệu game.` + (window.TuTien.AIAgent ? window.TuTien.AIAgent.prompt() : '');

    const contents = [];
    for (const h of (history || []).slice(0, -1).slice(-6)) {
      contents.push({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: String(h.text || '').slice(0, 8000) }]
      });
    }
    contents.push({ role: 'user', parts: [{ text: query }] });

    const model = (/^gemini-2/.test(prefs.apiModel || '') || !prefs.apiModel ? 'gemini-3.8-flash' : prefs.apiModel).replace(/[^a-zA-Z0-9._-]/g, '');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sysPrompt }] },
        contents,
        generationConfig: { maxOutputTokens: 32768 }
      })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const out = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts
      ? data.candidates[0].content.parts.map(p => (!p.thought && p.text) || '').join('').trim()
      : '';
    return out || null;
  }

  // Giao diện Thư Linh AI đồng bộ phong cách Mực · Ngọc · Kim của game
  const UI = {
    mounted: false,
    open: false,
    showSettings: false,
    prefs: loadPrefs(),
    history: [],
    lastCtx: null,
    recognition: null,
    listening: false,
    busy: false,
    els: {},

    injectStyles() {
      if (document.getElementById('ai-thulin-style')) return;
      const st = document.createElement('style');
      st.id = 'ai-thulin-style';
      st.textContent = `
#ai-fab{position:fixed;right:12px;bottom:78px;z-index:45;display:flex;align-items:center;gap:6px;padding:8px 13px;border-radius:999px;background:linear-gradient(135deg,#0f4c45,#0b1d26 60%,#3b2d0d);border:1.5px solid #cf9c34;color:#fef3c7;font:600 13px/1 system-ui,-apple-system,sans-serif;box-shadow:0 6px 22px rgba(0,0,0,.55),0 0 14px rgba(46,175,134,.35);cursor:pointer;touch-action:manipulation;transition:transform .16s ease,box-shadow .16s ease;user-select:none}
#ai-fab:hover{transform:translateY(-2px);box-shadow:0 8px 26px rgba(0,0,0,.65),0 0 18px rgba(207,156,52,.5)}
#ai-fab:active{transform:scale(.95)}
#ai-fab .ai-orb{width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fde68a,#2eaf86 58%,#064e3b);box-shadow:0 0 10px rgba(94,234,212,.85);flex-shrink:0;animation:aiPulse 2.4s ease-in-out infinite}
@keyframes aiPulse{0%,100%{transform:scale(1);opacity:.95}50%{transform:scale(1.12);opacity:1}}
body.ng-open #ai-fab{bottom:14px;right:14px}
body.ng-clean #ai-fab{opacity:.28}
#ai-drawer{position:fixed;right:12px;bottom:130px;z-index:60;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100dvh - 150px));display:flex;flex-direction:column;border-radius:16px;background:rgba(7,14,22,.96);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1.5px solid #cf9c34;box-shadow:0 18px 48px rgba(0,0,0,.78),0 0 24px rgba(46,175,134,.18);color:#efe8d4;overflow:hidden;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
#ai-drawer[hidden]{display:none!important}
@media(max-width:600px){#ai-drawer{left:8px;right:8px;bottom:10px;width:auto;height:min(82dvh,600px);border-radius:16px}}
.ai-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;background:linear-gradient(90deg,rgba(15,76,69,.7),rgba(11,22,34,.95));border-bottom:1px solid rgba(207,156,52,.45)}
.ai-title{display:flex;align-items:center;gap:8px;min-width:0}
.ai-title-txt{font-weight:700;font-size:14px;color:#fde68a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ai-sub{font-size:11px;color:#99f6e4;opacity:.9}
.ai-hd-btns{display:flex;align-items:center;gap:4px;flex-shrink:0}
.ai-ib{width:32px;height:32px;min-width:32px!important;min-height:32px!important;border-radius:8px;border:1px solid rgba(148,163,184,.35);background:rgba(15,23,42,.85);color:#efe8d4;font-size:14px;display:flex;align-items:center;justify-content:center;cursor:pointer}
.ai-ib:hover{border-color:#5eead4;color:#fff}
.ai-ib.on{background:#0f5c54;border-color:#5eead4;color:#fff}
.ai-modes{display:flex;gap:4px;padding:6px 10px;background:rgba(10,18,28,.9);border-bottom:1px solid rgba(51,65,85,.6)}
.ai-mode-btn{flex:1;padding:5px 6px;min-height:30px!important;border-radius:8px;border:1px solid rgba(71,85,105,.6);background:rgba(15,23,42,.8);color:#cbd5e1;font-size:11px;font-weight:600;cursor:pointer}
.ai-mode-btn.on{background:rgba(207,156,52,.22);border-color:#cf9c34;color:#fde68a}
.ai-msgs{flex:1;min-height:0;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px;scroll-behavior:smooth}
.ai-msg{max-width:90%;padding:9px 11px;border-radius:12px;font-size:13px;line-height:1.48;word-break:break-word}
.ai-msg.user{align-self:flex-end;background:linear-gradient(135deg,#134e4a,#1e3a5f);border:1px solid rgba(94,234,212,.45);color:#f0fdfa;border-bottom-right-radius:3px}
.ai-msg.bot{align-self:flex-start;background:rgba(19,30,44,.95);border:1px solid rgba(207,156,52,.35);color:#efe8d4;border-bottom-left-radius:3px}
.ai-msg .ai-b{color:#fde68a;font-weight:700}
.ai-msg .ai-code{background:rgba(15,23,42,.95);color:#5eead4;padding:1px 5px;border-radius:4px;font-family:ui-monospace,monospace;font-size:12px}
.ai-msg-acts{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px}
.ai-mini{padding:3px 8px;min-height:26px!important;border-radius:999px;border:1px solid rgba(94,234,212,.35);background:rgba(15,76,69,.35);color:#ccfbf1;font-size:11px;cursor:pointer}
.ai-mini:hover{border-color:#fde68a;color:#fde68a}
.ai-chips{display:flex;gap:5px;overflow-x:auto;padding:6px 10px;border-top:1px solid rgba(51,65,85,.5);scrollbar-width:none}
.ai-chips::-webkit-scrollbar{display:none}
.ai-chip{white-space:nowrap;padding:5px 10px;min-height:28px!important;border-radius:999px;border:1px solid rgba(207,156,52,.4);background:rgba(28,36,52,.9);color:#fde68a;font-size:11px;cursor:pointer;flex-shrink:0}
.ai-chip:hover{background:rgba(207,156,52,.22)}
.ai-inp-row{display:flex;align-items:center;gap:6px;padding:8px 10px;background:rgba(7,12,20,.98);border-top:1px solid rgba(207,156,52,.35)}
#ai-input{flex:1;min-width:0;min-height:38px!important;padding:7px 10px;border-radius:10px;border:1px solid rgba(100,116,139,.6);background:#0f172a;color:#f8fafc;font-size:13px;outline:none}
#ai-input:focus{border-color:#5eead4}
.ai-send{padding:0 13px;min-height:38px!important;border-radius:10px;border:1px solid #cf9c34;background:linear-gradient(135deg,#cf9c34,#926b1a);color:#0b1120;font-weight:700;font-size:13px;cursor:pointer}
.ai-send:disabled{opacity:.5;cursor:not-allowed}
.ai-mic.listening{background:#b91c1c!important;border-color:#fca5a5!important;color:#fff!important;animation:aiPulse 1s infinite}
.ai-set{flex:1;min-height:0;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px;font-size:12px;color:#cbd5e1}
.ai-set[hidden]{display:none!important}
.ai-set label{display:flex;flex-direction:column;gap:4px;color:#fde68a;font-weight:600}
.ai-set select,.ai-set input[type=password],.ai-set input[type=text]{min-height:36px!important;padding:6px 8px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#f8fafc;font-size:12px}
.ai-set input[type=range]{width:100%}
.ai-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.ai-note{font-size:11px;line-height:1.4;color:#94a3b8;background:rgba(15,23,42,.8);padding:8px;border-radius:8px;border:1px solid rgba(51,65,85,.6)}
.ai-speak-bar{display:none;align-items:center;justify-content:space-between;padding:4px 10px;background:rgba(15,76,69,.65);color:#ccfbf1;font-size:11px}
.ai-speak-bar.show{display:flex}
`;
      document.head.appendChild(st);
    },

    mount() {
      if (this.mounted || !document.body) return;
      this.mounted = true;
      this.injectStyles();

      const fab = document.createElement('button');
      fab.id = 'ai-fab';
      fab.type = 'button';
      fab.setAttribute('aria-label', 'Mở trợ lý AI Thư Linh');
      fab.innerHTML = '<span class="ai-orb"></span><span>Thư Linh AI</span>';

      const drawer = document.createElement('div');
      drawer.id = 'ai-drawer';
      drawer.hidden = true;
      drawer.setAttribute('role', 'dialog');
      drawer.setAttribute('aria-label', 'Trợ lý AI Thư Linh');
      drawer.innerHTML = `
<div class="ai-hd">
  <div class="ai-title">
    <span class="ai-orb" style="width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fde68a,#2eaf86 58%,#064e3b);display:inline-block;flex-shrink:0"></span>
    <div style="min-width:0">
      <div class="ai-title-txt">Thư Linh AI · Gia Sư Toàn Tri</div>
      <div class="ai-sub" id="ai-status">Sẵn sàng • Giọng Việt chuẩn</div>
    </div>
  </div>
  <div class="ai-hd-btns">
    <button type="button" class="ai-ib" id="ai-btn-speak-toggle" title="Bật/tắt tự động đọc">🔊</button>
    <button type="button" class="ai-ib" id="ai-btn-settings" title="Cài đặt giọng nói & AI">⚙</button>
    <button type="button" class="ai-ib" id="ai-btn-clear" title="Xóa lịch sử chat">🗑</button>
    <button type="button" class="ai-ib" id="ai-btn-close" title="Đóng">✕</button>
  </div>
</div>
<div class="ai-speak-bar" id="ai-speak-bar">
  <span>🔊 Đang phát âm tiếng Việt...</span>
  <button type="button" class="ai-mini" id="ai-btn-stop-speak">Dừng đọc</button>
</div>
<div class="ai-modes" id="ai-modes">
  <button type="button" class="ai-mode-btn" data-mode="brief">Ngắn gọn</button>
  <button type="button" class="ai-mode-btn" data-mode="teach">Giảng dễ hiểu</button>
  <button type="button" class="ai-mode-btn" data-mode="deep">Chuyên sâu</button>
</div>
<div class="ai-msgs" id="ai-msgs"></div>
<div class="ai-set" id="ai-set" hidden>
  <label>Giọng đọc tiếng Việt
    <select id="ai-voice-sel"></select>
  </label>
  <label>Tốc độ đọc: <span id="ai-rate-val">1.00×</span>
    <input type="range" id="ai-rate" min="0.7" max="1.4" step="0.05" value="1.0" />
  </label>
  <label>Cao độ giọng: <span id="ai-pitch-val">1.00</span>
    <input type="range" id="ai-pitch" min="0.8" max="1.25" step="0.05" value="1.0" />
  </label>
  <div class="ai-row">
    <span style="color:#fde68a;font-weight:600">Tự động đọc câu trả lời</span>
    <input type="checkbox" id="ai-auto-speak" style="width:20px;height:20px" />
  </div>
  <button type="button" class="ai-send" id="ai-btn-test-voice">🔊 Nghe thử phát âm chuẩn</button>
  <div class="ai-note">
    <strong>Chế độ Siêu Trí Tuệ (tùy chọn):</strong><br>
    Mặc định Thư Linh đã hoạt động 100% offline với đầy đủ kiến thức game, bách khoa và chỉ số trực tiếp. Nếu muốn hỏi thêm <em>mọi kiến thức ngoài đời</em>, bạn có thể dán Gemini API Key cá nhân bên dưới (chỉ lưu trên máy bạn).
  </div>
  <label>Gemini API Key (không bắt buộc)
    <input type="password" id="ai-api-key" placeholder="AIza..." autocomplete="off" />
  </label>
  <button type="button" class="ai-mode-btn on" id="ai-btn-save-set" style="min-height:36px!important">Lưu cài đặt</button>
</div>
<div class="ai-chips" id="ai-chips">
  <button type="button" class="ai-chip" data-q="Tôi nên làm gì tiếp theo?">Nên làm gì tiếp?</button>
  <button type="button" class="ai-chip" data-q="Cách đột phá cảnh giới">Cách đột phá</button>
  <button type="button" class="ai-chip" data-q="Luyện đan thiếu nguyên liệu nào?">Nguyên liệu đan</button>
  <button type="button" class="ai-chip" data-q="Giải thích Ngũ Hành tương sinh tương khắc">Ngũ Hành</button>
  <button type="button" class="ai-chip" data-q="Cách ngự kiếm phi hành">Ngự kiếm</button>
  <button type="button" class="ai-chip" data-q="Luân Hồi và Đạo Vận">Luân Hồi</button>
  <button type="button" class="ai-chip" data-q="Giải thích Tâm ma">Tâm ma</button>
  <button type="button" class="ai-chip" data-q="Quang hợp là gì?">Quang hợp</button>
</div>
<div class="ai-inp-row">
  <button type="button" class="ai-ib ai-mic" id="ai-btn-mic" title="Nói câu hỏi bằng giọng nói tiếng Việt">🎤</button>
  <input id="ai-input" type="text" placeholder="Hỏi game, kiến thức hoặc nói với mình..." autocomplete="off" />
  <button type="button" class="ai-send" id="ai-btn-send">Gửi</button>
</div>`;

      document.body.appendChild(fab);
      document.body.appendChild(drawer);

      const $ = id => drawer.querySelector('#' + id);
      this.els = {
        fab, drawer,
        status: $('ai-status'),
        speakToggle: $('ai-btn-speak-toggle'),
        settingsBtn: $('ai-btn-settings'),
        clearBtn: $('ai-btn-clear'),
        closeBtn: $('ai-btn-close'),
        speakBar: $('ai-speak-bar'),
        stopSpeakBtn: $('ai-btn-stop-speak'),
        modes: $('ai-modes'),
        msgs: $('ai-msgs'),
        set: $('ai-set'),
        voiceSel: $('ai-voice-sel'),
        rate: $('ai-rate'),
        rateVal: $('ai-rate-val'),
        pitch: $('ai-pitch'),
        pitchVal: $('ai-pitch-val'),
        autoSpeak: $('ai-auto-speak'),
        testVoiceBtn: $('ai-btn-test-voice'),
        apiKey: $('ai-api-key'),
        saveSetBtn: $('ai-btn-save-set'),
        chips: $('ai-chips'),
        micBtn: $('ai-btn-mic'),
        input: $('ai-input'),
        sendBtn: $('ai-btn-send')
      };

      this.bindEvents();
      this.syncPrefsUI();
      this.populateVoices();
      this.addWelcomeMessage();
    },

    bindEvents() {
      const e = this.els;
      e.fab.addEventListener('click', ev => { ev.stopPropagation(); this.toggle(); });
      e.closeBtn.addEventListener('click', () => this.setOpen(false));
      e.stopSpeakBtn.addEventListener('click', () => Voice.stop());

      e.speakToggle.addEventListener('click', () => {
        this.prefs.autoSpeak = !this.prefs.autoSpeak;
        savePrefs(this.prefs);
        if (!this.prefs.autoSpeak) Voice.stop();
        this.syncPrefsUI();
      });

      e.settingsBtn.addEventListener('click', () => {
        this.showSettings = !this.showSettings;
        e.set.hidden = !this.showSettings;
        e.msgs.hidden = this.showSettings;
        e.modes.style.display = this.showSettings ? 'none' : 'flex';
        e.chips.style.display = this.showSettings ? 'none' : 'flex';
        e.settingsBtn.classList.toggle('on', this.showSettings);
        if (this.showSettings) this.populateVoices();
      });

      e.clearBtn.addEventListener('click', () => {
        Voice.stop();
        this.history = [];
        this.lastCtx = null;
        e.msgs.innerHTML = '';
        this.addWelcomeMessage();
      });

      e.modes.addEventListener('click', ev => {
        const b = ev.target.closest('[data-mode]');
        if (!b) return;
        this.prefs.mode = b.dataset.mode;
        savePrefs(this.prefs);
        this.syncPrefsUI();
      });

      e.chips.addEventListener('click', ev => {
        const b = ev.target.closest('[data-q]');
        if (!b) return;
        this.ask(b.dataset.q);
      });

      e.sendBtn.addEventListener('click', () => this.ask(e.input.value));
      e.input.addEventListener('keydown', ev => {
        ev.stopPropagation(); // Không để phím di chuyển/bay trong game bắt khi đang gõ
        if (ev.key === 'Enter') {
          ev.preventDefault();
          this.ask(e.input.value);
        } else if (ev.key === 'Escape') {
          this.setOpen(false);
        }
      });

      e.rate.addEventListener('input', () => {
        e.rateVal.textContent = Number(e.rate.value).toFixed(2) + '×';
      });
      e.pitch.addEventListener('input', () => {
        e.pitchVal.textContent = Number(e.pitch.value).toFixed(2);
      });

      e.testVoiceBtn.addEventListener('click', () => {
        const tmp = {
          voiceURI: e.voiceSel.value,
          rate: Number(e.rate.value),
          pitch: Number(e.pitch.value)
        };
        Voice.speak('Xin chào đạo hữu! Ta là Thư Linh, trợ lý AI có thể giảng giải và trò chuyện bằng giọng tiếng Việt chuẩn xác ngay trong game của bạn.', tmp);
      });

      e.saveSetBtn.addEventListener('click', () => {
        this.prefs.voiceURI = e.voiceSel.value;
        this.prefs.rate = Number(e.rate.value);
        this.prefs.pitch = Number(e.pitch.value);
        this.prefs.autoSpeak = !!e.autoSpeak.checked;
        this.prefs.apiKey = e.apiKey.value.trim();
        savePrefs(this.prefs);
        this.syncPrefsUI();
        this.showSettings = false;
        e.set.hidden = true;
        e.msgs.hidden = false;
        e.modes.style.display = 'flex';
        e.chips.style.display = 'flex';
        e.settingsBtn.classList.remove('on');
        this.appendMsg('bot', 'Đã lưu cài đặt giọng nói & AI thành công! Bạn cứ hỏi hoặc bấm **🎤** để trò chuyện nhé.', 'Cài đặt');
      });

      e.micBtn.addEventListener('click', () => this.toggleMic());

      // Chặn event xuyên xuống canvas 3D phía sau
      e.drawer.addEventListener('pointerdown', ev => ev.stopPropagation());
    },

    syncPrefsUI() {
      const e = this.els;
      if (!e.speakToggle) return;
      e.speakToggle.textContent = this.prefs.autoSpeak ? '🔊' : '🔇';
      e.speakToggle.classList.toggle('on', this.prefs.autoSpeak);
      e.modes.querySelectorAll('[data-mode]').forEach(b => {
        b.classList.toggle('on', b.dataset.mode === this.prefs.mode);
      });
      e.rate.value = String(this.prefs.rate);
      e.rateVal.textContent = Number(this.prefs.rate).toFixed(2) + '×';
      e.pitch.value = String(this.prefs.pitch);
      e.pitchVal.textContent = Number(this.prefs.pitch).toFixed(2);
      e.autoSpeak.checked = !!this.prefs.autoSpeak;
      e.apiKey.value = this.prefs.apiKey || '';
      e.status.textContent = this.prefs.apiKey ? 'Chế độ AI Toàn Tri • Giọng Việt' : 'Sẵn sàng (Offline) • Giọng Việt';
    },

    populateVoices() {
      if (!this.els.voiceSel) return;
      const sel = this.els.voiceSel;
      sel.innerHTML = '';
      if (!Voice.supported) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = 'Trình duyệt không hỗ trợ đọc giọng nói';
        sel.appendChild(opt);
        return;
      }
      const vi = Voice.getViVoices();
      const all = Voice.voices || [];
      const list = vi.length ? vi : all.slice(0, 15);
      const autoOpt = document.createElement('option');
      autoOpt.value = '';
      autoOpt.textContent = vi.length ? `Tự chọn giọng Việt chuẩn nhất (${vi.length} giọng)` : 'Mặc định hệ thống (chưa thấy giọng vi-VN)';
      sel.appendChild(autoOpt);
      for (const v of list) {
        const opt = document.createElement('option');
        opt.value = v.voiceURI;
        opt.textContent = `${v.name} (${v.lang})`;
        if (v.voiceURI === this.prefs.voiceURI) opt.selected = true;
        sel.appendChild(opt);
      }
    },

    updateSpeakStatus(on) {
      if (!this.els.speakBar) return;
      this.els.speakBar.classList.toggle('show', !!on);
    },

    toggle() {
      this.setOpen(!this.open);
    },

    setOpen(flag) {
      this.open = !!flag;
      this.els.drawer.hidden = !this.open;
      if (this.open) {
        this.populateVoices();
        this.syncPrefsUI();
        setTimeout(() => { try { this.els.input.focus(); } catch (e) {} }, 60);
      } else {
        Voice.stop();
        this.stopMic();
      }
    },

    addWelcomeMessage() {
      const snap = getSnapshot();
      const hi = snap
        ? `Chào **${snap.name}**! Hiện bạn đang ở **${snap.realmName}** tại **${snap.placeName}**.`
        : 'Chào đạo hữu!';
      this.appendMsg('bot', `${hi}\n\nMình là **Thư Linh AI** — có thể trả lời, giảng dễ hiểu mọi kiến thức game lẫn bách khoa và **phát âm tiếng Việt chuẩn**. Gõ **kỹ năng** để xem các lệnh mình làm được.`, 'Chào mừng', false);
    },

    appendMsg(role, text, topic, autoRead = false) {
      const box = document.createElement('div');
      box.className = 'ai-msg ' + role;
      const content = document.createElement('div');
      content.innerHTML = renderRichText(text);
      box.appendChild(content);

      if (role === 'bot') {
        const acts = document.createElement('div');
        acts.className = 'ai-msg-acts';

        const btnRead = document.createElement('button');
        btnRead.type = 'button';
        btnRead.className = 'ai-mini';
        btnRead.textContent = '🔊 Nghe lại';
        btnRead.addEventListener('click', () => Voice.speak(text, this.prefs));
        acts.appendChild(btnRead);

        if (topic && topic !== 'Chào mừng' && topic !== 'Cài đặt') {
          const btnSimple = document.createElement('button');
          btnSimple.type = 'button';
          btnSimple.className = 'ai-mini';
          btnSimple.textContent = '💡 Chưa hiểu? Giảng dễ hơn';
          btnSimple.addEventListener('click', () => {
            const simpler = simplifyLastAnswer(topic, text);
            this.appendMsg('bot', simpler, topic, true);
          });
          acts.appendChild(btnSimple);
        }
        box.appendChild(acts);
      }

      this.els.msgs.appendChild(box);
      this.els.msgs.scrollTop = this.els.msgs.scrollHeight;

      if (role === 'bot' && autoRead && this.prefs.autoSpeak) {
        Voice.speak(text, this.prefs);
      }
      if (role === 'bot') {
        this.lastCtx = { text, topic: topic || '' };
      }
      this.history.push({ role, text });
      if (this.history.length > MAX_HISTORY) this.history.shift();
    },

    async ask(rawText) {
      const q = String(rawText || '').trim();
      if (!q || this.busy) return;
      this.els.input.value = '';
      if (this.showSettings) {
        this.showSettings = false;
        this.els.set.hidden = true;
        this.els.msgs.hidden = false;
        this.els.modes.style.display = 'flex';
        this.els.chips.style.display = 'flex';
        this.els.settingsBtn.classList.remove('on');
      }

      this.appendMsg('user', q, '', false);
      this.busy = true;
      this.els.sendBtn.disabled = true;

      try {
        const sk = window.TuTien.AISkills && window.TuTien.AISkills.run(q, t => this.appendMsg('bot', t, '', true));
        if (sk) { this.appendMsg('bot', sk.text, sk.topic, true); return; }
        // Nếu người chơi có cấu hình API Key, thử trả lời toàn tri trước
        if (this.prefs.apiKey && this.prefs.apiKey.trim()) {
          this.els.status.textContent = 'Đang suy nghĩ...';
          try {
            const aiText = await answerWithGemini(q, this.prefs, this.prefs.mode, this.history);
            if (aiText) {
              const ag = window.TuTien.AIAgent;
              this.appendMsg('bot', ag ? ag.strip(aiText) : aiText, q, true);
              if (ag) { this.history[this.history.length - 1].text = aiText; ag.attach(aiText, this.els.msgs.lastElementChild, t => this.appendMsg('bot', t, '', false)); }
              return;
            }
          } catch (err) {
            this.appendMsg('bot', 'Không gọi được AI online (' + err.message + '). Kiểm tra mạng, API key, tên model. Tạm trả lời offline.', '', false);
          } finally {
            this.syncPrefsUI();
          }
        }
        const res = answerOffline(q, this.prefs.mode, this.lastCtx);
        this.appendMsg('bot', res.text, res.topic, true);
      } catch (err) {
        this.appendMsg('bot', 'Xin lỗi, mình vừa gặp trục trặc nhỏ khi tra cứu. Bạn thử hỏi lại câu ngắn hơn nhé!', '', false);
      } finally {
        this.busy = false;
        this.els.sendBtn.disabled = false;
      }
    },

    toggleMic() {
      if (this.listening) {
        this.stopMic();
        return;
      }
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        this.appendMsg('bot', 'Trình duyệt của bạn chưa hỗ trợ nhận diện giọng nói. Bạn cứ gõ câu hỏi, mình vẫn **phát âm tiếng Việt chuẩn** để trả lời nhé!', 'Cài đặt', false);
        return;
      }
      try {
        Voice.stop();
        const rec = new SR();
        rec.lang = 'vi-VN';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        this.recognition = rec;
        this.listening = true;
        this.els.micBtn.classList.add('listening');
        this.els.status.textContent = '🎤 Đang nghe bạn nói...';

        rec.onresult = ev => {
          const txt = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : '';
          if (txt) this.ask(txt);
        };
        rec.onerror = () => {
          this.stopMic();
        };
        rec.onend = () => {
          this.stopMic();
        };
        rec.start();
      } catch (e) {
        this.stopMic();
      }
    },

    stopMic() {
      this.listening = false;
      if (this.els.micBtn) this.els.micBtn.classList.remove('listening');
      if (this.recognition) {
        try { this.recognition.stop(); } catch (e) {}
        this.recognition = null;
      }
      this.syncPrefsUI();
    }
  };

  // Expose API an toàn để các module khác hoặc console kiểm tra được
  window.TuTien = window.TuTien || {};
  window.TuTien.AI = {
    open: () => UI.setOpen(true),
    close: () => UI.setOpen(false),
    toggle: () => UI.toggle(),
    ask: q => UI.ask(q),
    speak: t => Voice.speak(t, UI.prefs),
    stopSpeak: () => Voice.stop(),
    cleanForSpeech,
    safeEvalMath,
    answerOffline
  };

  const boot = () => {
    try { UI.mount(); } catch (e) {}
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 120));
  } else {
    setTimeout(boot, 120);
  }
})();

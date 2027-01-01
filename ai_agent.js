/* Thư Linh Agent: viết code, giải bài, tạo tệp/ảnh, chỉnh game (có nút xác nhận + hoàn tác) */
(() => {
  const T = window.TuTien = window.TuTien || {};
  const PROMPT = `
Bạn còn là trợ lý toàn năng:
- Giải bài tập: nêu đáp án, rồi các bước giải ngắn; không chắc thì nói rõ.
- Code / tạo tệp: dùng khối \`\`\`ngôn_ngữ tên_tệp, nội dung đầy đủ.
- Hình ảnh: một khối \`\`\`svg hoàn chỉnh (có xmlns, width, height).
- Chỉnh game, CHỈ khi người chơi yêu cầu: khối \`\`\`game chứa JSON {"set":{"stones":0,"xp":0,"hp":0,"mp":0,"karma":0,"realmIdx":0},"add":{"id_vật_phẩm":1},"run":["bật bế quan"]}, chỉ ghi mục cần đổi. Người chơi phải bấm Áp dụng, đừng nói là đã đổi.`;
  const context = () => { try {
    return `\nsave hiện tại: stones=${T.State.data.stones}, xp=${T.State.data.xp}, realmIdx=${T.State.data.realmIdx}/${T.DATA.REALMS.length - 1}. id vật phẩm: ${Object.entries(T.DATA.ITEMS).map(([k, v]) => k + '=' + v.name).join('; ').slice(0, 5000)}`;
  } catch (e) { return ''; } };
  const FENCE = /```([\w+-]*)[ \t]*([^\n]*)\n([\s\S]*?)```/g;
  const strip = t => t.replace(FENCE, (m, l, n) => l === 'game' ? '(đề xuất chỉnh game bên dưới)' : `(tệp ${n || l || 'mã'} bên dưới)`);

  function button(box, label, fn) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'ai-mini'; b.textContent = label;
    b.onclick = () => fn(b); box.appendChild(b); return b;
  }
  async function save(blob, name) {
    const file = new File([blob], name, { type: blob.type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file] }).catch(() => {});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  function png(svg) {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = img.width || 1024; c.height = img.height || 1024;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      c.toBlob(b => save(b, 'thu-linh.png'));
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  const refresh = () => { T.State.save(); try { T.UI.renderAll(); } catch (e) {} };

  function apply(cmd, say) {
    const s = T.State.data, log = [];
    for (const [k, v] of Object.entries(cmd.set || {})) {
      if (!['stones', 'xp', 'hp', 'mp', 'karma', 'realmIdx'].includes(k) || !Number.isFinite(v) || v < 0) continue;
      s[k] = k === 'realmIdx' ? Math.min(Math.floor(v), T.DATA.REALMS.length - 1) : Math.min(v, 1e15);
      log.push(`${k} = ${s[k]}`);
    }
    for (const [id, q] of Object.entries(cmd.add || {})) {
      if (!Object.prototype.hasOwnProperty.call(T.DATA.ITEMS, id) || !(q > 0)) continue;
      s.bag[id] = (s.bag[id] || 0) + Math.min(Math.floor(q), 9999);
      log.push(`+${q} ${T.DATA.ITEMS[id].name}`);
    }
    for (const c of cmd.run || []) { const r = T.AISkills.run(String(c), say); if (r) log.push(r.text); }
    refresh();
    return log.join('\n') || 'Không có thay đổi hợp lệ.';
  }

  function attach(text, el, say) {
    if (!el) return;
    for (const [, lang, name, body] of text.matchAll(FENCE)) {
      const box = document.createElement('div'); box.className = 'ai-msg-acts';
      if (lang === 'game') {
        let cmd; try { cmd = JSON.parse(body); } catch (e) { continue; }
        const pre = document.createElement('pre'); pre.textContent = JSON.stringify(cmd); pre.style.cssText = 'white-space:pre-wrap;width:100%';
        box.appendChild(pre);
        button(box, '⚡ Áp dụng vào game', b => {
          const backup = JSON.stringify(T.State.data); b.disabled = true;
          say(apply(cmd, say));
          button(box, '↩ Hoàn tác', u => { Object.assign(T.State.data, JSON.parse(backup)); refresh(); u.remove(); b.disabled = false; });
        });
      } else {
        const file = (name.trim() || 'thu-linh.' + ({ javascript: 'js', python: 'py', '': 'txt' }[lang] ?? lang)).replace(/[\\/:*?"<>|]/g, '_');
        let view;
        if (lang === 'svg') { view = new Image(); view.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(body); view.style.maxWidth = '100%'; }
        else { view = document.createElement('pre'); view.textContent = body; view.style.cssText = 'max-height:220px;overflow:auto;width:100%;font-size:11px;user-select:text'; }
        box.appendChild(view);
        button(box, '📋 Chép', b => navigator.clipboard.writeText(body).then(() => b.textContent = '✓ Đã chép'));
        button(box, '💾 Lưu tệp', () => save(new Blob([body], { type: 'text/plain' }), file));
        if (lang === 'svg') button(box, '🖼 Lưu PNG', () => png(body));
      }
      el.appendChild(box);
    }
  }
  T.AIAgent = { prompt: () => PROMPT + context(), strip, attach };
})();

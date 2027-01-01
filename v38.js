// v38: thẻ việc nên làm, combo vận công, báo lỗi khi thiếu thư viện 3D
(() => {
  const el = (tag, id, html) => Object.assign(document.createElement(tag), { id, innerHTML: html });
  document.head.appendChild(el('style', 'v38css', `
#v38{position:fixed;top:calc(6px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);width:min(340px,60vw);z-index:28;background:#08161ce6;border:1px solid #d9b45a;border-radius:10px;padding:6px 10px;color:#f3efe2;font-size:12px}
.h7-on #v38,.ng-open #v38,#v38.min>:not(.top){display:none}
#v38 .top,#v38 .act{display:flex;justify-content:space-between;gap:8px}
#v38 .bar{height:5px;margin:4px 0;background:#fff2;border-radius:3px;overflow:hidden}
#v38 i{display:block;height:100%}
button.v38{flex:1;min-height:38px;border:0;border-radius:8px;background:#e6c165;color:#1b1404;font-weight:700}
#v38 .med{background:#fff2;color:#f3efe2}
#v38err{position:fixed;inset:18% 12%;z-index:99;background:#1b0f10;color:#fff;border-radius:12px;padding:16px;text-align:center;overflow:auto}`));

  setTimeout(() => {
    if (window.THREE) return;
    const d = el('div', 'v38err', '<p>Chưa tải được thư viện 3D. Hãy bật mạng rồi thử lại.</p><button class="v38" style="padding:0 24px">Thử lại</button>');
    d.querySelector('button').onclick = () => location.reload();
    document.body.appendChild(d);
  }, 8000);

  const T = window.TuTien;
  const box = el('div', 'v38', '<div class="top"><b></b><span></span></div><div class="bar"><i style="background:#e5484d"></i></div><div class="bar"><i style="background:#34d399"></i></div><div class="act"><button class="v38"></button><button class="v38 med"></button></div><div class="tip"></div>');
  const q = s => box.querySelector(s);
  const [go, med] = box.querySelectorAll('button');
  const [hp, xp] = box.querySelectorAll('i');
  const read = () => ({ s: T.State.data, d: T.Stats.getDerived() });
  let combo = 0, last = 0;

  const paint = () => {
    if (!T.State.data) return;
    const { s, d } = read(), need = d.realm.reqXp, full = s.xp >= need;
    q('b').textContent = d.realm.name;
    q('span').textContent = `Tu vi ${Math.floor(s.xp / need * 100)}%`;
    hp.style.width = Math.min(100, s.hp / d.maxHp * 100) + '%';
    xp.style.width = Math.min(100, s.xp / need * 100) + '%';
    go.textContent = full ? 'Đột phá' : 'Vận công';
    med.textContent = s.isMeditating ? 'Dừng bế quan' : 'Bế quan';
    q('.tip').textContent = full ? 'Tu vi đã đầy, bấm Đột phá.'
      : s.hp < d.maxHp * 0.35 ? 'Máu thấp, tạm tránh giao chiến.'
      : combo && Date.now() - last < 1200 ? `Combo x${(1 + combo / 20).toFixed(2)}`
      : 'Bấm Vận công liên tục để tăng combo, tối đa x2.';
  };

  go.onclick = ev => {
    const { s, d } = read(), need = d.realm.reqXp;
    if (s.xp >= need) T.Cultivation.breakthrough();
    else {
      combo = Date.now() - last < 1200 ? Math.min(combo + 1, 20) : 0;
      last = Date.now();
      const before = s.xp;
      T.Cultivation.tapCultivate(ev);
      s.xp = Math.min(need, s.xp + Math.round((s.xp - before) * combo / 20));
    }
    paint();
  };
  med.onclick = () => { T.Cultivation.toggleMeditate(); paint(); };
  q('.top').onclick = () => box.classList.toggle('min');
  box.onpointerdown = e => e.stopPropagation();
  document.body.appendChild(box);
  setInterval(paint, 500);
})();

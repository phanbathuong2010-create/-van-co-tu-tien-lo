// v39: lộ trình mục tiêu có thưởng, sao lưu bản lưu, sửa che khuất giao diện
(() => {
  const T = window.TuTien, KEY = T.DATA.STORAGE_KEY + '_bk';
  const css = document.createElement('style');
  css.textContent = `#toast-container{top:auto!important;bottom:calc(128px + env(safe-area-inset-bottom,0px))}
#v38 .bar{height:12px;position:relative}#v38 .bar::after{position:absolute;left:6px;top:-1px;font-size:9px;line-height:14px;text-shadow:0 0 3px #000}
#v38 .bar:nth-of-type(2)::after{content:"Sinh lực"}#v38 .bar:nth-of-type(3)::after{content:"Tu vi"}
button:active{transform:scale(.95)}
#v39b{position:fixed;top:calc(8px + env(safe-area-inset-top,0px));right:calc(8px + env(safe-area-inset-right,0px));z-index:28;min-height:40px;padding:0 12px;border-radius:10px;background:#08161ce6;border:1px solid #d9b45a;color:#f3d98b;font-size:12px}
#v39p{position:fixed;inset:6% 18%;z-index:60;overflow:auto;background:#0b1a20;border:1px solid #d9b45a;border-radius:12px;padding:12px;color:#f3efe2;font-size:13px}
#v39p div{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #fff2}
#v39p button{min-height:36px;padding:0 12px;border-radius:8px;background:#e6c165;color:#1b1404;font-weight:700}
#v39p button:disabled{opacity:.35}.h7-on #v39b,.ng-open #v39b{display:none}`;
  document.head.appendChild(css);

  const GOALS = [['Vận công 20 lần','taps',20,30],['Đột phá 1 lần','breaks',1,50],['Diệt 10 quái','kills',10,80],
    ['Hái 5 dược thảo','herbs',5,80],['Luyện đan 1 lần','crafts',1,100],['Rèn 1 lần','forges',1,120],
    ['Ngộ đạo 5 lần','enlightens',5,150],['Diệt 50 quái','kills',50,250],['Đột phá 10 lần','breaks',10,400],['Hạ 3 boss','bossKills',3,600]];

  const backups = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const backup = () => { if (!T.State.data) return; try {
    localStorage.setItem(KEY, JSON.stringify([{ t: Date.now(), d: JSON.stringify(T.State.data) }, ...backups()].slice(0, 3)));
  } catch {} };
  setTimeout(backup, 4000); setInterval(backup, 300000);

  const btn = Object.assign(document.createElement('button'), { id: 'v39b', textContent: 'Lộ trình' });
  let panel;
  const close = () => { panel?.remove(); panel = null; };
  const row = (text, label, on, off) => {
    const r = document.createElement('div'), s = document.createElement('span'), b = document.createElement('button');
    s.textContent = text; b.textContent = label; b.disabled = off; b.onclick = on; r.append(s, b); panel.append(r);
  };
  const open = () => {
    close(); const s = T.State.data; if (!s) return;
    panel = document.createElement('section'); panel.id = 'v39p'; document.body.append(panel);
    row('Lộ Trình Nhập Đạo', 'Đóng', close);
    const done = s.v39 || (s.v39 = {});
    GOALS.forEach(([name, k, n, pay], i) => {
      const have = Math.min(n, s.stats?.[k] || 0);
      row(`${name} (${have}/${n}) · +${pay} đá`, done[i] ? 'Đã nhận' : 'Nhận', () => {
        done[i] = 1; s.stones += pay; T.State.save(); navigator.vibrate?.(30); open();
      }, !!done[i] || have < n);
    });
    backups().forEach(b => row(`Bản sao lưu ${new Date(b.t).toLocaleString('vi-VN')}`, 'Khôi phục', () => {
      if (!confirm('Thay tiến trình hiện tại bằng bản sao lưu này?')) return;
      backup(); T.State.data = JSON.parse(b.d); T.State.save(); location.reload();
    }));
  };
  btn.onclick = () => (panel ? close() : open());
  document.body.append(btn);
})();

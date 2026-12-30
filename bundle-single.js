// Gộp game thành MỘT file HTML (CSS và JS nhúng sẵn) để mở được ở bất cứ đâu,
// không cần các file css, js, three.min.js nằm cạnh. Dùng: npm run bundle  ->  tu-tien-3d.html
const fs = require('fs');
const path = require('path');

const root = __dirname;
const out = process.argv[2] || path.join(__dirname, 'tu-tien-3d.html');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const has = f => fs.existsSync(path.join(root, f));
const safe = s => s.replace(/<\/script/gi, '<\\/script');
const THREE_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const THREE_CDN2 = 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js';
const FIT_CSS = `
/* Bản một file: vừa khít màn hình điện thoại, tránh tai thỏ */
:root { box-sizing: border-box; padding-top: env(safe-area-inset-top, 0px); padding-bottom: env(safe-area-inset-bottom, 0px); }
html, body { height: 100%; }
html { scroll-padding-top: env(safe-area-inset-top, 0px); }
.app-shell { height: 100%; }
`;

let html = read('index.html');
const swap = (re, rep) => {
  if (!re.test(html)) throw new Error('Không tìm thấy trong index.html: ' + re);
  html = html.replace(re, () => rep);
};

// Tailwind: nhúng CSS đã build nếu có (npm run build), nếu không thì dùng CDN
swap(/<link rel="stylesheet" href="tailwind\.css"[^>]*\/>\s*/,
  has('tailwind.css') ? `<style>${read('tailwind.css')}</style>\n  ` : '<script src="https://cdn.tailwindcss.com/3.4.17"></script>\n  ');
swap(/<link rel="stylesheet" href="blox\.css">\s*/, `<style>${read('blox.css')}</style>\n  `);
swap(/<link rel="stylesheet" href="style\.css" \/>\s*/, `<style>\n${read('style.css')}${FIT_CSS}</style>\n  `);
// Three.js: nhúng nếu đã chép vào www/lib, nếu không thì dùng CDN
swap(/<script src="three\.min\.js"><\/script>\s*<script>window\.THREE[^\n]*<\/script>/,
  has('three.min.js') ? `<script>${safe(read('three.min.js'))}</script>` : `<script src="${THREE_CDN}"></script>\n  <script>window.THREE || document.write('<script src="${THREE_CDN2}"><\\/script>')</script>`);
html = html.replace(/\s*<link rel="(?:manifest|icon)"[^>]*>/g, '');
swap(/\s*<script>\s*if \('serviceWorker' in navigator\)[\s\S]*?<\/script>/, '');
html = html.replace(/<script src="((?!https?:)[^"]+\.js)"><\/script>/g, (m, src) => `<script>\n${safe(read(src))}\n</script>`);

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(`Đã tạo ${out} (${Math.round(html.length / 1024)} KB)`);

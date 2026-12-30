// Tạo thư mục www/ (chỉ dùng cho đóng gói APK Capacitor) từ các file phẳng ở đây.
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const files = new Set(['index.html', 'manifest.json', 'sw.js', 'icon-192.png', 'icon-512.png', 'style.css', 'tailwind.css', 'three.min.js']);
for (const m of html.matchAll(/src="((?!https?:)[^"]+\.js)"/g)) files.add(m[1]);
const out = path.join(__dirname, 'www');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
for (const f of files) {
  const from = path.join(__dirname, f);
  if (fs.existsSync(from)) fs.copyFileSync(from, path.join(out, f));
}
console.log(`Đã tạo www/ với ${fs.readdirSync(out).length} file.`);

// Khoá màn hình ngang cho bản APK (chạy lại sau khi đã có thư mục android)
{ const fs = require('fs'), f = __dirname + '/android/app/src/main/AndroidManifest.xml';
  if (fs.existsSync(f)) { const x = fs.readFileSync(f, 'utf8');
    if (!x.includes('screenOrientation')) fs.writeFileSync(f, x.replace('android:name=".MainActivity"', '$& android:screenOrientation="sensorLandscape"')); } }

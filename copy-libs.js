// Chép Three.js (r128, bản global THREE) vào www/lib để game chạy offline trong APK.
const fs = require('fs');
const path = require('path');
const out = path.join(__dirname, '..', 'www', 'lib');
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(require.resolve('three/build/three.min.js'), path.join(out, 'three.min.js'));
console.log('Đã chép three.min.js vào www/lib');

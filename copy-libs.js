// Chép Three.js (r128, bản global THREE) vào thư mục này để game chạy offline trong APK.
const fs = require('fs');
const path = require('path');
const out = __dirname;
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(require.resolve('three/build/three.min.js'), path.join(out, 'three.min.js'));
console.log('Đã chép three.min.js vào thư mục này');

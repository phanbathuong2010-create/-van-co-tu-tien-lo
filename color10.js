/* v28: chỉnh màu điện ảnh Thủy Mặc Tiên Hiệp — ACES Filmic mềm, ánh kim ấm, bóng ngọc lam mát, tương phản mượt */
(function () {
  if (!window.THREE || !THREE.CustomToneMapping) return;
  const re = /vec3 CustomToneMapping\([^)]*\)\s*\{[^}]*\}/, C = THREE.ShaderChunk;
  if (!re.test(C.tonemapping_pars_fragment)) return;
  C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace(re, `vec3 CustomToneMapping(vec3 c){
    // Chuyển sang không gian tuyến tính với exposure dịu điện ảnh
    vec3 x = pow(max(c, 0.0), vec3(2.2)) * toneMappingExposure * 0.90;
    // ACES Filmic curve — giữ chi tiết vùng sáng rực (khí toàn vàng kim, kiếm quang)
    x = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    // Phục hồi gamma mềm
    x = pow(x, vec3(1.0 / 2.2));
    // Cân bằng sắc độ thông minh: giữ da/vải tự nhiên, tăng chiều sâu vùng màu dịu
    float l = dot(x, vec3(0.2126, 0.7152, 0.0722));
    float mx = max(x.r, max(x.g, x.b));
    float mn = min(x.r, min(x.g, x.b));
    float s = mx - mn;
    x = mix(vec3(l), x, 1.0 + 0.20 * (1.0 - s));
    // Split-tone tiên hiệp: bóng tối ánh lam ngọc lạnh nhẹ, vùng sáng ánh vàng ấm huyền ảo
    vec3 shadowTint = vec3(0.95, 0.985, 1.055);
    vec3 midTint    = vec3(1.00, 1.00, 1.01);
    vec3 highTint   = vec3(1.045, 1.008, 0.945);
    vec3 tint = mix(shadowTint, midTint, smoothstep(0.05, 0.45, l));
    tint = mix(tint, highTint, smoothstep(0.45, 0.88, l));
    x *= tint;
    // Soft highlight rolloff tránh cháy trắng
    x = x / (1.0 + max(vec3(0.0), x - 0.85) * 0.22);
    return clamp(x, 0.0, 1.0);
  }`);
  window.COLOR10 = THREE.CustomToneMapping;
})();

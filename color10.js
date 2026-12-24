/* v26: chỉnh màu điện ảnh: ACES trong không gian tuyến tính, tăng độ tươi nhẹ, bóng mát, sáng ấm */
(function () {
  if (!window.THREE || !THREE.CustomToneMapping) return;
  const re = /vec3 CustomToneMapping\([^)]*\)\s*\{[^}]*\}/, C = THREE.ShaderChunk;
  if (!re.test(C.tonemapping_pars_fragment)) return;
  C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace(re, `vec3 CustomToneMapping(vec3 c){
    vec3 x=pow(max(c,0.0),vec3(2.2))*toneMappingExposure*0.85;
    x=clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);
    x=pow(x,vec3(1.0/2.2));
    float l=dot(x,vec3(0.2126,0.7152,0.0722));
    float s=max(x.r,max(x.g,x.b))-min(x.r,min(x.g,x.b));
    x=mix(vec3(l),x,1.0+0.16*(1.0-s));
    x*=mix(vec3(0.97,0.99,1.04),vec3(1.03,1.0,0.96),smoothstep(0.15,0.8,l));
    return clamp(x,0.0,1.0);
  }`);
  window.COLOR10 = THREE.CustomToneMapping;
})();

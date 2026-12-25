export default {
  colors: ['#3b0a45', '#c2185b', '#ff8a5c', '#ffe6c9'],
  glsl: `
float fold(vec2 p, float t) {
  for (int i = 1; i < 6; i++) { float k = float(i); p += vec2(.52, .4) / k * sin(k * 1.35 * p.yx + vec2(.31, .23) * t + k * vec2(1.7, .9)); }
  return sin(p.x * 1.9 + p.y * 2.7);
}
vec3 scene(vec2 p, float t) {
  p *= .85;
  float e = .02, h = fold(p, t), x = (fold(p + vec2(e, 0), t) - h) / e, y = (fold(p + vec2(0, e), t) - h) / e;
  vec3 n = normalize(vec3(-x, -y, 5.));
  float lit = dot(n, normalize(vec3(-.5, .7, .55))), shine = pow(max(lit, 0.), 9.);
  vec3 c = mix(C0, C1, smoothstep(-.15, .62, lit));
  c = mix(c, C2, smoothstep(.45, .95, lit) * .85);
  return mix(c, C3, clamp(shine, 0., 1.) * .85) * (.86 + .14 * h);
}`,
}

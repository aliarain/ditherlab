export default {
  colors: ['#120a1f', '#fff4c9', '#ffa52e', '#ff3d3d'],
  glsl: `
vec3 scene(vec2 p, float t) {
  vec2 o = vec2(.12 * sin(t * .5), .12 + .07 * cos(t * .37));
  vec3 c = C0 + C3 * .32 * exp(-length(p - o) * 2.1);
  vec2 w = p - o;
  if (w.y < 0. && abs(w.x + w.y * .12) < .013) c = mix(C0, C2, .3 + .5 * exp(w.y * 3.));
  float heat = 0.;
  for (int i = 0; i < 64; i++) {
    float k = float(i), life = t * (.75 + .6 * hash(vec2(k, 1.))) + hash(vec2(k, 2.)), n = floor(life), u = fract(life);
    float a = 6.2832 * hash(vec2(k, n)), v = .35 + .85 * hash(vec2(n, k + 3.));
    vec2 dir = vec2(cos(a), sin(a)) * v, head = dir * (1. - exp(-2.2 * u)) - vec2(0, .38 * u * u), u0 = vec2(max(u - .09, 0.), 0);
    vec2 tail = dir * (1. - exp(-2.2 * u0.x)) - vec2(0, .38 * u0.x * u0.x), line = head - tail;
    float s = clamp(dot(w - tail, line) / max(dot(line, line), 1e-5), 0., 1.), d = length(w - tail - line * s);
    heat += smoothstep(.017, .004, d) * (.25 + .75 * s) * (1. - u) * 1.35;
    vec2 star = abs(w - head);
    heat += step(.8, hash(vec2(k, n + 9.))) * step(.45, u) * (1. - u) * 1.6 * (exp(-star.x * 90. - star.y * 24.) + exp(-star.y * 90. - star.x * 24.));
  }
  heat += 1.7 * exp(-length(w) * 17.);
  c = mix(c, C3, clamp(heat * 2.2, 0., 1.));
  c = mix(c, C2, clamp(heat * 1.8 - .3, 0., 1.));
  return mix(c, C1, clamp(heat * 1.5 - .7, 0., 1.));
}`,
}

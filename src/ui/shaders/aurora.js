export default {
  colors: ['#070b24', '#1fe5a0', '#3f7bff', '#ff6bd6'],
  glsl: `
vec3 scene(vec2 p, float t) {
  vec3 c = mix(C0 * 1.9, C0, smoothstep(-.7, .6, p.y));
  vec2 g = p * 17.;
  float s = hash(floor(g));
  c += step(.93, s) * smoothstep(.34, .0, length(fract(g) - .5)) * (.5 + .5 * sin(t * 1.4 + s * 90.));
  for (int i = 0; i < 3; i++) {
    float k = float(i), x = p.x + k * 1.7, base = -.28 + .24 * k + .22 * sin(x * 1.25 + t * .16 + k) + .12 * sin(x * 3.1 - t * .11);
    float d = p.y - base, folds = .35 + .65 * noise(vec2(x * 8. + 2. * sin(x * 2. + t * .2), t * .3 + k * 9.));
    float veil = smoothstep(-.02, .05, d) * exp(-max(d, 0.) * (2.7 - .5 * k)) * folds * (.55 + .45 * sin(x * .9 - t * .13 + k * 2.));
    vec3 tint = mix(mix(C1, C2, smoothstep(.05, .6, d)), C3, smoothstep(.45, 1.1, d));
    c += tint * veil * (1.35 - .18 * k);
  }
  float hill = -.66 + .28 * abs(noise(vec2(p.x * 1.7, 2.)) - .4) + .07 * noise(vec2(p.x * 6., 7.));
  if (p.y < hill) c = C0 * .55 + C1 * .07 * smoothstep(.12, 0., hill - p.y);
  return c;
}`,
}

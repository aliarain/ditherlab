export default {
  colors: ['#0b1f2a', '#2c5d4f', '#d8ff5e', '#f2b872'],
  glsl: `
vec3 scene(vec2 p, float t) {
  vec3 c = mix(mix(C1, C3, .75), C0 * 1.5, smoothstep(-.45, .75, p.y));
  float tree = -.18 + .32 * fbm(vec2(p.x * 2.2, 3.)) + .08 * noise(vec2(p.x * 11., 5.));
  if (p.y < tree) c = mix(C0 * .9, C1, .75 * smoothstep(.0, .75, tree - p.y));
  float light = 0.;
  for (int i = 0; i < 26; i++) {
    float k = float(i), blink = pow(.5 + .5 * sin(t * (.6 + .5 * hash(vec2(k, 1.))) + k * 2.7), 3.);
    vec2 q = vec2((hash(vec2(k, 2.)) * 2. - 1.) * A.x, -.72 + 1.15 * hash(vec2(k, 3.)));
    q += .13 * vec2(sin(t * .4 + k * 3.), cos(t * .53 + k * 1.9) * .8);
    float d = length(p - q), s = .55 + .6 * hash(vec2(k, 5.));
    light += blink * s * (exp(-d * 13.) * .5 + 1.4 * smoothstep(.026, .008, d / s));
  }
  c += C2 * light;
  for (int i = 0; i < 3; i++) {
    float k = float(i), x = p.x * (13. - 3. * k) + k * 5.3, id = floor(x), sway = .5 * sin(t * .9 + id * .7 + k) * (p.y + 1.);
    float tall = -.86 + .4 * hash(vec2(id, k)) - .06 * k, u = abs(fract(x) - .5 - sway * .7 * smoothstep(-1., 0., p.y) * 2.);
    if (p.y < tall && u < .42 * smoothstep(tall, -1., p.y) + .05) c = mix(C1 * .8, C0 * .6, .3 + .35 * k) + C2 * light * .1;
  }
  return c;
}`,
}

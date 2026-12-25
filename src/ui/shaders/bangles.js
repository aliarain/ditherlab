export default {
  colors: ['#fff1dc', '#e0115f', '#0f9d76', '#f2a900'],
  glsl: `
vec3 scene(vec2 p, float t) {
  vec3 c = C0 * (1. - .12 * length(p));
  for (int i = 0; i < 9; i++) {
    float k = float(i), r = .5 + .16 * hash(vec2(k, 2.)), w = .05 + .03 * hash(vec2(k, 7.));
    vec2 q = vec2((k / 8. * 2. - 1.) * A.x * .8, .34 * sin(k * 2.3 + t * .35) * A.y);
    vec2 d = rot(.4 * sin(t * .4 + k)) * (p - q) / vec2(.82 + .18 * sin(t * .5 + k * 1.3), 1);
    float l = length(d), e = (l - r) / w, a = atan(d.y, d.x);
    c *= 1. - .22 * smoothstep(1.6, .5, abs((length(d + vec2(-.03, .05)) - r) / w));
    if (abs(e) > 1.) continue;
    int m = i % 3;
    vec3 tint = m == 0 ? C1 : m == 1 ? C2 : C3;
    float z = sqrt(1. - e * e);
    c = mix(c * tint * 1.25, tint, .45 + .3 * z);
    c = mix(c, C3 * 1.15, step(.55, sin(a * 26.)) * step(abs(e), .38) * float(m != 2));
    c += (pow(.5 + .5 * cos(a - 2.2), 24.) + .5 * pow(.5 + .5 * cos(a + .8), 40.)) * smoothstep(.75, .1, abs(e + .35));
  }
  return c;
}`,
}

export default {
  colors: ['#bfe3f2', '#f9f3dc', '#e63946', '#1d3557'],
  glsl: `
vec3 scene(vec2 p, float t) {
  vec3 c = mix(C1, C0, smoothstep(-1., .5, p.y));
  for (int i = 0; i < 3; i++) {
    float k = float(i), y = -.62 - .14 * k + .1 * noise(vec2(p.x * 2. + k * 7., k)) + .05 * step(.5, noise(vec2(floor(p.x * 7. + k * 3.), k * 5.)));
    c *= 1. - .16 * smoothstep(.05, 0., abs(p.y - y - .02)) * step(y, p.y);
    if (p.y < y) c = mix(C0, C3, .35 + .22 * k);
  }
  for (int i = 0; i < 9; i++) {
    float k = float(i), z = (k + 2.) / 10., s = mix(.1, .3, z * z), wind = sin(t * .8 + k * 2.1) + .5 * sin(t * 1.9 + k);
    vec2 q = vec2((fract(k * .618 + .1) * 2. - 1.) * A.x * .86 + .09 * wind, -.2 + .85 * hash(vec2(k, 4.)) + .06 * cos(t * .7 + k * 1.4));
    float drop = q.y - p.y, line = q.x + (hash(vec2(k, 8.)) - .5) * .6 * drop + .12 * drop * drop + .015 * wind * sin(drop * 5.);
    if (drop > 0.) c = mix(c, C3, smoothstep(.011, .006, abs(p.x - line)) * .6);
    vec2 d = rot(.35 * wind * .5 + .2 * (hash(vec2(k, 1.)) - .5)) * (p - q) / s, u = abs(d) / vec2(.92, 1);
    vec2 sh = d + vec2(-.16, .2) / (.5 + z);
    c *= 1. - .16 * step(abs(sh.x) / .92 + abs(sh.y), 1.);
    if (d.y < -.8 && d.y > -1.35 && abs(d.x) < (-d.y - .8) * .62) c = k > 4. ? C1 : C2 * .85;
    if (u.x + u.y > 1.) continue;
    bool odd = d.x * d.y > 0.;
    int m = i % 3;
    c = m == 0 ? (odd ? C2 : C1) : m == 1 ? (odd ? C3 : C2) : (odd ? C1 : mix(C3, C0, .35));
    if (length(d - vec2(0, .1)) < .24) c = m == 1 ? C1 : m == 0 ? C3 : C2;
    c *= .92 + .12 * d.x - .3 * smoothstep(.05, .02, abs(d.x)) - .25 * smoothstep(.05, .02, abs(length(d - vec2(0, -.85)) - 1.12));
  }
  return c;
}`,
}

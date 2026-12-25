export default {
  colors: ['#14213d', '#e63946', '#ffd166', '#06a77d'],
  glsl: `
vec3 scene(vec2 p, float t) {
  vec3 c = C0;
  vec2 g = p * 4.;
  c = mix(c, C3 * .55, smoothstep(.17, .13, length(fract(g) - .5)));
  float r = length(p), under = 0.;
  for (int i = 0; i < 9; i++) {
    float k = float(i), n = i < 3 ? 16. : i < 6 ? 12. : 8., turn = t * .09 * (mod(k, 2.) * 2. - 1.) + k * .2, R = 1.12 * pow(.8, k);
    vec2 u = rot(turn) * p, s = rot(turn) * (p - vec2(.02, -.035));
    float bump = .84 + .16 * sqrt(abs(cos(atan(u.y, u.x) * n * .5))), low = .84 + .16 * sqrt(abs(cos(atan(s.y, s.x) * n * .5)));
    if (length(s) < R * low + .015) c *= .72;
    if (r > R * bump) continue;
    int m = i % 4;
    vec3 tint = m == 0 ? C1 : m == 1 ? C2 : m == 2 ? C3 : vec3(1, .97, .9);
    c = tint * (.8 + .22 * r / R);
    float rim = r / (R * bump), a = atan(u.y, u.x), bead = length(vec2((fract(a * n / 6.2832 + .5) - .5) * 6.2832 / n * rim, rim - .9)) * R;
    if (rim > .955) c = m == 1 ? C1 : C2;
    if (bead < .017) c = m == 1 ? C0 : vec3(1, .97, .9);
  }
  vec2 e = p * vec2(1, 1.5);
  if (length(e) < .13) c = vec3(1, .98, .93);
  if (length(p - vec2(.02 * sin(t * .7), 0)) < .065) c = C0;
  if (length(p - vec2(.02 * sin(t * .7) - .02, .025)) < .018) c = vec3(1);
  return c;
}`,
}

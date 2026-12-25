export default {
  colors: ['#fff4df', '#c1121f', '#003049', '#f77f00'],
  glsl: `
vec3 pick(float h) { return h < .25 ? C0 : h < .52 ? C1 : h < .78 ? C2 : C3; }
vec3 scene(vec2 p, float t) {
  p += .035 * vec2(sin(p.y * 3. + t * .7), cos(p.x * 2.6 + t * .6));
  float lit = .9 + .13 * sin(p.x * 3.1 + p.y * 1.7 + t * .7);
  vec2 g = p * 1.9, id = floor(g), f = fract(g) - .5, q = abs(f);
  float beat = t * .25 + hash(id) * 4., spin = (floor(beat) + smoothstep(.75, 1., fract(beat))) * 1.5708;
  float h = hash(id + 3.), k = mod(id.x + id.y, 2.);
  vec3 a = k > .5 ? C0 : pick(.26 + .74 * h), b = k > .5 ? pick(.26 + .74 * fract(h * 7.3)) : C0, c = a;
  vec2 u = rot(spin) * f, w = abs(u);
  if (h < .34) { if (w.x + w.y < .47) c = b; if (max(w.x, w.y) < .19) c = a; if (w.x + w.y < .14) c = C3; }
  else if (h < .67) { float pin = u.x * u.y > 0. ? w.x - w.y : w.y - w.x; if (max(w.x, w.y) < .43 && pin > 0.) c = b; }
  else { float s = min(max(w.x, w.y), (w.x + w.y) * .7071); if (s < .3) c = b; if (length(u) < .15) c = C3; }
  float edge = .5 - max(q.x, q.y);
  if (edge < .035) c = C2;
  float run = q.x > q.y ? f.y : f.x;
  if (abs(edge - .075) < .012 && fract(run * 12.) < .55) c = mix(c, c == C0 ? C1 : C0, .85);
  return c * lit * (.96 + .07 * noise(p * 46.));
}`,
}

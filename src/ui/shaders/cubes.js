export default {
  colors: ['#1c1633', '#ff5d8f', '#ffc15e', '#5f4bd8'],
  glsl: `
vec3 scene(vec2 p, float t) {
  vec4 h = hex(p * 2.1 + vec2(.0, t * .06));
  float wave = .5 + .5 * sin(h.z * 1.3 + h.w * .9 - t * .8), size = mix(.34, .98, smoothstep(.05, .95, wave));
  vec2 g = h.xy / size;
  float d = max(abs(g.x), dot(abs(g), vec2(.5, .866)));
  if (d > .5) return C0 * (.8 + .5 * smoothstep(.5, .9, d * size + .4));
  bool top = g.y > abs(g.x) * .5774;
  vec3 c = top ? C2 : g.x < 0. ? C1 : C3;
  vec2 v = top ? vec2(g.x, (g.y - abs(g.x) * .5774)) : vec2(g.x, g.y);
  float in1 = top ? .9 + .3 * g.y : .8 + .5 * (g.y + .5) * .7;
  c *= in1;
  float seam = min(abs(g.y - abs(g.x) * .5774) * .866 + (g.y < 0. ? 9. : 0.), g.y < 0. ? abs(g.x) : 9.);
  return mix(c, vec3(1), .35 * smoothstep(.022, .008, seam)) * mix(.62, 1., wave);
}`,
}

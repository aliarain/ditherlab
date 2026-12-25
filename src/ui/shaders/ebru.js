export default {
  colors: ['#f7efe0', '#0f4c81', '#d1495b', '#edae49'],
  glsl: `
vec3 scene(vec2 p, float t) {
  vec2 q = p * 1.15;
  q += .16 * vec2(sin(q.y * 3.1 + t * .17), cos(q.x * 2.7 - t * .13));
  q.x += .2 * sin(q.y * 7. + 1.2 * sin(q.x * 2. + t * .1));
  q.y += .14 * abs(sin(q.x * 6.5)) + .18 * (fbm(q * 1.4 + t * .04) - .5);
  float v = q.y * 5.4 + 2.2 * fbm(q * vec2(1.1, .7) + 7.) - t * .12, id = floor(v), f = fract(v);
  float pick = hash(vec2(id, 3.));
  vec3 c = pick < .34 ? C0 : pick < .6 ? C1 : pick < .82 ? C2 : C3;
  float vein = smoothstep(.1, .05, min(f, 1. - f));
  c = mix(c, C1 * .55, vein * .8);
  vec2 g = q * 5.;
  float stone = length(fract(g) - .5 - .3 * (vec2(hash(floor(g)), hash(floor(g) + 5.)) - .5)) - .2 * hash(floor(g) + 9.);
  return mix(c, pick < .34 ? C2 : C0, smoothstep(.04, .0, stone) * step(.55, hash(floor(g) + 2.)));
}`,
}

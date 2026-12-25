export default {
  colors: ['#ff6f59', '#ffd6a5', '#254441', '#43aa8b'],
  glsl: `
float lift(vec2 v, float t) { return sin(v.x * 1.1 + t * .5) + cos(v.y * 1.3 - t * .4 + v.x * .6) + .8 * hash(v); }
vec3 scene(vec2 p, float t) {
  vec2 q = rot(.2) * p * 2.4, g = vec2(q.x + q.y * .5774, q.y * 1.1547), id = floor(g), f = fract(g);
  float up = step(f.x, f.y);
  vec2 far = up > .5 ? vec2(0, 1) : vec2(1, 0);
  float a = lift(id, t), b = lift(id + 1., t), m = lift(id + far, t);
  vec2 slope = vec2(up > .5 ? b - m : m - a, up > .5 ? m - a : b - m);
  float lit = clamp(.5 + .2 * slope.x - .17 * slope.y, 0., 1.), pick = hash(id + up * 31.);
  vec3 c = pick < .3 ? C0 : pick < .55 ? C1 : pick < .78 ? C3 : C2;
  c = mix(c * .55, mix(c, vec3(1), .28), lit);
  float edge = min(min(f.x, f.y), min(min(1. - f.x, 1. - f.y), abs(f.x - f.y) * .7));
  return mix(mix(c, vec3(1), .3), c, smoothstep(.0, .035, edge)) * (.97 + .06 * noise(p * 40.));
}`,
}

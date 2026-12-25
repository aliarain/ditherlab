export default {
  colors: ['#3a1c12', '#d9824b', '#ffd99a', '#fff7e0'],
  glsl: `
float hole(vec2 p) {
  vec2 q = abs(fract(p) - .5), w = .5 - q;
  float star = min(max(q.x, q.y), (q.x + q.y) * .7071) - .29, gem = (w.x + w.y) * .7071 - .13;
  return min(star, gem);
}
vec3 scene(vec2 p, float t) {
  vec2 g = p * 2.3, sun = vec2(.9 * sin(t * .15) * A.x, .55 + .25 * cos(t * .11));
  float d = hole(g), e = .03;
  vec2 lean = normalize(sun - p + .001);
  float bevel = smoothstep(.09, 0., d) * (hole(g + lean * e) - hole(g - lean * e)) / (2. * e);
  float near = exp(-length(p - sun) * 1.1);
  vec3 wall = mix(C0, C1, .3 + .75 * near) - bevel * .3 * C1;
  vec3 c = d < 0. ? mix(C2, C3, smoothstep(.1, .9, near)) * (.72 + .5 * near) : wall;
  if (abs(d - .045) < .012) c *= .72;
  float shaft = 0.;
  for (int i = 0; i < 18; i++) {
    float k = (float(i) + hash(p * 91.)) / 18.;
    shaft += smoothstep(.02, -.05, hole(mix(g, sun * 2.3, k * .55))) * (1. - k);
  }
  return c + C2 * shaft / 18. * .75 * (.35 + near);
}`,
}

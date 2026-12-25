export default {
  colors: ['#0a0f24', '#ff2e88', '#19d3f3', '#ffc857'],
  glsl: `
vec3 scene(vec2 p, float t) {
  vec2 push = vec2(0);
  float crest = 0.;
  for (int k = 0; k < 2; k++) {
    vec2 g = p * (1.5 + .8 * float(k)) + float(k) * 3.7, id = floor(g);
    for (int i = 0; i < 9; i++) {
      vec2 cell = id + vec2(i % 3 - 1, i / 3 - 1);
      float life = t * .55 + hash(cell + float(k) * 9.) * 5., n = floor(life), u = fract(life);
      vec2 d = g - cell - .2 - .6 * vec2(hash(cell + n), hash(cell + n + 4.));
      float l = length(d), x = l - u * 1.15, ring = sin(x * 34.) * exp(-x * x * 70.) * (1. - u);
      push += d / max(l, .01) * ring * .16;
      crest += max(ring, 0.);
    }
  }
  vec2 q = p + push + .02 * vec2(sin(p.y * 24. + t * 1.6), 0);
  vec3 c = C0;
  for (int i = 0; i < 7; i++) {
    float k = float(i), x = ((k + .5) / 7. * 2. - 1.) * A.x + .1 * (hash(vec2(k, 2.)) - .5), w = .05 + .09 * hash(vec2(k, 5.));
    int m = i % 3;
    vec3 tint = m == 0 ? C1 : m == 1 ? C2 : C3;
    float d = abs(q.x - x - .03 * sin(q.y * 9. + t + k)), buzz = .82 + .18 * sin(t * 2. + k * 4.);
    c += tint * buzz * (smoothstep(w, w * .5, d) * .75 + .22 * exp(-d * 7.)) * smoothstep(1.2, -.6 + .9 * hash(vec2(k, 8.)), q.y) * (.55 + .5 * noise(vec2(k * 5., q.y * 7. - t * .3)));
  }
  return c + crest * vec3(.3, .34, .42);
}`,
}

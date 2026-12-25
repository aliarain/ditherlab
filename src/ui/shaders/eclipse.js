export default {
  colors: ['#05060f', '#ffb35c', '#8f5bff', '#fff6e0'],
  glsl: `
vec3 scene(vec2 p, float t) {
  float r = length(p), R = .4;
  vec2 u = p / max(r, .001);
  float streak = fbm(u * 2.6 + vec2(t * .05, 3.)) * .65 + fbm(u * 8. - t * .04) * .5, far = max(r - R, 0.);
  float corona = exp(-far * mix(8.5, 1.9, smoothstep(.25, .85, streak))) * step(R, r);
  vec3 c = C0 + C2 * .3 * exp(-far * 1.5) * step(R, r);
  c += mix(C2, C1, smoothstep(.12, .6, corona)) * corona * 1.05;
  c = mix(c, C3, smoothstep(.62, 1., corona));
  vec2 g = p * 15.;
  float s = hash(floor(g));
  c += step(.955, s) * smoothstep(.3, 0., length(fract(g) - .5)) * smoothstep(.5, 1., r) * (.6 + .4 * sin(t + s * 80.));
  if (r < R) c = C0 + C2 * .1 * smoothstep(R * .75, R, r);
  float a = t * .16 + .8;
  vec2 bead = p - R * vec2(cos(a), sin(a));
  float b = length(bead), ray = exp(-abs(bead.x) * 60.) + exp(-abs(bead.y) * 60.);
  return c + C3 * (exp(-b * 17.) * 1.6 + ray * .7 * exp(-b * 6.));
}`,
}

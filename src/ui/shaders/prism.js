export default {
  colors: ['#0b0d1f', '#ff3d5a', '#ffd23f', '#3d7bff'],
  glsl: `
float side3(vec2 p) { p.y += .12; return max(abs(p.x) * .866 + p.y * .5, -p.y) - .36; }
vec3 scene(vec2 p, float t) {
  float sway = .05 * sin(t * .4), d = side3(p), dust = .65 + .7 * fbm(p * 3. + vec2(-t * .12, t * .05));
  vec3 c = C0 * (1. + .5 * exp(-length(p) * 1.5));
  vec2 from = vec2(-.3, -.04 + sway * .4);
  float beam = p.y - from.y - (p.x - from.x) * (.24 + sway);
  if (p.x < from.x + .02) c += vec3(.95, .97, 1) * exp(-beam * beam * 1400.) * dust;
  vec2 o = p - vec2(.12, .1), e = vec2(length(o), atan(o.y, o.x));
  float h = (e.y + .52 - sway) / .62;
  if (o.x > 0. && d > -.03) {
    vec3 ray = h < .5 ? mix(C3, mix(C3, C2, .5) + vec3(0, .25, 0), h * 2.) : h < .75 ? mix(mix(C3, C2, .5) + vec3(0, .25, 0), C2, h * 4. - 2.) : mix(C2, C1, h * 4. - 3.);
    c += ray * smoothstep(0., .08, h) * smoothstep(1., .92, h) * dust * (1.25 - .3 * e.x / A.x);
  }
  if (d < 0.) {
    vec2 g = p - from;
    float in1 = smoothstep(.02 + g.x * .16, .0, abs(g.y - g.x * .3)) * step(0., g.x);
    c = mix(c, vec3(.55, .65, .9), .13) + in1 * vec3(.5, .52, .6) + .16 * smoothstep(.35, -.4, p.y);
  }
  return c + vec3(.7, .8, 1) * smoothstep(.022, .0, abs(d)) * (.55 + .45 * sin(p.x * 4. + p.y * 3. + t * .6));
}`,
}

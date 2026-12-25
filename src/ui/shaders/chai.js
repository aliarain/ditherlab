export default {
  colors: ['#2a1410', '#a4502a', '#c98a4b', '#fff0dc'],
  glsl: `
vec3 scene(vec2 p, float t) {
  vec3 c = mix(C0, C1, .75 * exp(-length(p + vec2(0, .45)) * 1.5));
  c = mix(c, C0 * .75, smoothstep(-.86, -.89, p.y));
  float h = p.y + .42;
  vec2 q = p;
  q.x += (.1 * sin(p.y * 3.6 - t * .8) + .5 * (fbm(vec2(p.y * 1.7 - t * .45, 3.)) - .5)) * max(h, 0.);
  float body = exp(-q.x * q.x / (.035 + .13 * max(h, 0.))) * smoothstep(0., .22, h) * smoothstep(1.5, .25, h);
  float n = fbm(vec2(q.x * 3.4, p.y * 1.5 - t * .5) + 1.3 * fbm(q * 2. - vec2(0, t * .32)));
  c = mix(c, C3, clamp(body * smoothstep(.36, .92, n) * 1.7, 0., .92));
  vec2 u = p - vec2(0, -.62);
  float half1 = .37 - .13 * smoothstep(.12, -.3, u.y), dish = length((p - vec2(0, -.9)) / vec2(.62, .055));
  if (dish < 1.) c = C3 * (.72 + .28 * smoothstep(.2, 1., dish) - .3 * smoothstep(.5, 0., length((p - vec2(.03, -.89)) / vec2(.5, .06))));
  float grip = abs(length((u - vec2(.37, -.03)) * vec2(1, .92)) - .13) - .032;
  if (grip < 0. && u.x > .2) c = C3 * (.86 - grip * -3.);
  if (abs(u.x) < half1 && u.y < .2 && u.y > -.27) {
    float v = u.x / half1;
    c = C3 * (.56 + .46 * cos((v + .35) * 1.25));
    float band = smoothstep(.045, .035, abs(u.y - .03));
    c = mix(c, C1 * (.7 + .45 * cos((v + .35) * 1.25)), band * step(.0, sin(v * 24.) + .55));
  }
  float top = length((u - vec2(0, .2)) / vec2(.37, .065));
  if (top < 1.) c = top > .88 ? C3 : C2 * (.86 + .3 * noise(vec2(u.x * 9. + t * .3, u.y * 40.)) + .25 * smoothstep(.55, .85, top));
  return c;
}`,
}

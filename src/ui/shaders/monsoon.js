export default {
  colors: ['#0d1b2e', '#40617f', '#b9cbd6', '#fff3c4'],
  glsl: `
vec3 scene(vec2 p, float t) {
  float beat = t / 3.1, when = floor(beat), since = fract(beat) * 3.1, on = step(.35, hash(vec2(when, 3.)));
  float flash = on * exp(-since * 3.4), at = (hash(vec2(when, 8.)) * 2. - 1.) * A.x * .7;
  float n = fbm(p * vec2(1.2, 1.8) + vec2(t * .07, 0) + 1.2 * fbm(p * 1.7 + vec2(t * .05, 4.)));
  float bank = smoothstep(-.5, .35, p.y + .3 * (n - .5));
  vec3 c = mix(C0 * 1.25, C1, smoothstep(.28, .8, n) * bank);
  c = mix(c, C2, smoothstep(.62, 1.05, n + .25 * p.y) * bank * .8);
  c = mix(c, C1 * .85, (1. - bank) * smoothstep(-.9, -.2, p.y) * .55);
  float bolt = at + .34 * (noise(vec2(p.y * 3.5, when)) - .5) + .1 * (noise(vec2(p.y * 13., when + 5.)) - .5);
  c += C3 * flash * (.85 * exp(-length((p - vec2(at, .35)) * vec2(1, 1.3)) * 1.7) * (.35 + n));
  c = mix(c, C3, step(.12, flash) * smoothstep(.035, .012, abs(p.x - bolt)) * smoothstep(.4, .25, p.y) * smoothstep(-.8, -.7, p.y));
  float hill = -.72 + .1 * noise(vec2(p.x * 2.3, 1.)) + .03 * noise(vec2(p.x * 9., 4.));
  if (p.y < hill) c = C0 * (.5 + .8 * flash);
  vec2 r = vec2(p.x * 26. + p.y * 5., p.y * 1.7 + t * 3.6);
  r.y += hash(vec2(floor(r.x), 1.)) * 7.;
  float drop = step(.62, hash(floor(r))) * smoothstep(.5, .1, abs(fract(r.x) - .5)) * smoothstep(0., .5, fract(r.y));
  return c + drop * .16 * smoothstep(.45, -.2, p.y) * C2;
}`,
}

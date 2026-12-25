export default {
  colors: ['#1a1033', '#ffcf6b', '#ff6a2b', '#5b2a78'],
  glsl: `
vec3 scene(vec2 p, float t) {
  vec3 c = mix(C3, C0, smoothstep(-1., .35, p.y));
  c = mix(c, C2, .35 * exp(-(p.y + 1.) * 3.));
  for (int i = 0; i < 24; i++) {
    float k = float(i), z = (k + 1.) / 24., s = mix(.035, .24, z * z), run = A.y + .35;
    float y = mod(hash(vec2(k, 2.)) * 6. + t * mix(.02, .09, z), 2. * run) - run;
    vec2 q = vec2((hash(vec2(k, 6.)) * 2. - 1.) * A.x * 1.05 + .06 * sin(t * .4 + k), y), d = rot(.12 * sin(t * .7 + k)) * (p - q) / s;
    float beat = .86 + .14 * noise(vec2(t * 3., k * 7.));
    c += C2 * .55 * beat * exp(-dot(d, d) * .28) * (.4 + .6 * z);
    float w = .72 + .16 * d.y;
    if (abs(d.x) < w && abs(d.y) < 1.) {
      float glow = exp(-length((d - vec2(0, -.62)) * vec2(1.1, .8)) * 1.25) * 1.75 * beat;
      c = mix(C2 * .62, C1, clamp(glow, 0., 1.)) * (1. - .28 * pow(abs(d.x) / w, 4.)) * mix(.6, 1., z);
      c *= 1. - .3 * smoothstep(.1, .04, abs(abs(d.x) - .3 * w)) * step(.35, z);
      if (d.y < -.9) c = C2 * .4;
    }
  }
  return c;
}`,
}

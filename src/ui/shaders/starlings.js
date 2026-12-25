export default {
  colors: ['#ffcf9f', '#f08a7c', '#fff3d6', '#2b2140'],
  glsl: `
float flock(vec2 p, float t) {
  vec2 q = p - vec2(.55 * sin(t * .21) * A.x, .22 + .2 * sin(t * .33));
  q = rot(.7 * sin(t * .17)) * q;
  q.y += .3 * sin(q.x * 2.6 + t * .7);
  q += .24 * vec2(fbm(q * 2. + t * .2) - .5, fbm(q * 2.4 - t * .23) - .5);
  return exp(-dot(q * vec2(1.25, 2.7), q * vec2(1.25, 2.7)) * 2.1) * (.45 + .9 * fbm(q * 3.2 + vec2(t * .4, 0)));
}
vec3 scene(vec2 p, float t) {
  vec3 c = mix(C0, C1, smoothstep(-.7, 1., p.y + .1 * fbm(p * vec2(1., 4.) + t * .02)));
  c = mix(c, C2, smoothstep(.27, .25, length(p - vec2(-.35 * A.x, -.42))) + .45 * exp(-length(p - vec2(-.35 * A.x, -.42)) * 2.6));
  for (int i = 0; i < 2; i++) {
    float k = float(i);
    vec2 g = p * (24. + 9. * k) + vec2(t * (.8 - 1.5 * k), t * .5) + k * 7., id = floor(g), j = vec2(hash(id), hash(id + 7.)) - .5;
    vec2 at = (id + .5 + .6 * j - vec2(t * (.8 - 1.5 * k), t * .5) - k * 7.) / (24. + 9. * k);
    float n = flock(at, t), d = length(fract(g) - .5 - .6 * j);
    if (n > .1 + .55 * hash(id + 3.)) c = mix(c, C3, smoothstep(.44, .26, d));
  }
  float land = -.76 + .1 * noise(vec2(p.x * 1.6, 1.)) + .05 * noise(vec2(p.x * 12., 6.));
  float reed = step(.72, hash(vec2(floor(p.x * 22.), 4.))) * .13 * hash(vec2(floor(p.x * 22.), 9.));
  return p.y < land + reed * step(abs(fract(p.x * 22.) - .5), .22) ? C3 : c;
}`,
}

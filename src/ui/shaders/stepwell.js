export default {
  colors: ['#2b1d14', '#d9a066', '#f7e0b5', '#1aa6a6'],
  glsl: `
vec3 scene(vec2 p, float t) {
  vec2 q = abs(p);
  float d = max(q.x, q.y), pool = .24;
  if (d < pool) {
    float w = sin(length(p - vec2(.05, .02)) * 60. - t * 2.2) * .5 + sin(p.x * 34. + p.y * 21. + t) * .5;
    return mix(C3 * .55, C3 * 1.15, .5 + .32 * w) + .35 * smoothstep(.75, 1., w) + C2 * .25 * smoothstep(.07, 0., length(p - vec2(.07 * sin(t * .2), .06)));
  }
  float v = log(d / pool) / log(1.27), ring = floor(v), f = fract(v);
  bool tall = q.y > q.x;
  float along = (tall ? p.x : p.y) / d, a = atan(tall ? p.y : 0., tall ? 0. : p.x);
  float sun = .5 + .5 * cos(a - t * .12 - .8), z = along * (1.5 + .5 * ring) + ring * .5;
  float stair = abs(fract(z) - .5) * 2.;
  vec3 stone = mix(C1, C2, sun) * mix(.66, 1.05, f);
  if (f < .8 * (1. - stair)) {
    float tread = fract(f * 3.2 + .1);
    stone = mix(C1 * .62, C2, sun * .8) * (tread < .45 ? .6 : 1.02) * (fract(z) < .5 ? 1. : .8);
  } else if (f > .86) stone = mix(C1, C2, .35 + .65 * sun) * 1.08;
  stone = mix(stone, C0, .55 * smoothstep(.13, 0., f) * step(.8 * (1. - stair), f));
  return mix(C0 * 1.1, stone, clamp(.42 + ring * .16, 0., 1.)) + C3 * .12 * exp(-(d - pool) * 9.) * (.7 + .3 * sin(t * 1.7 + along * 9.));
}`,
}

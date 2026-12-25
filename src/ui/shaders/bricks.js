export default {
  colors: ['#231123', '#b5402e', '#f0805a', '#ffd9a0'],
  glsl: `
vec3 scene(vec2 p, float t) {
  vec2 q = p * vec2(2.2, 4.6);
  float row = floor(q.y);
  q.x += .5 * mod(row, 2.);
  vec2 id = vec2(floor(q.x), row), f = fract(q);
  float h = smoothstep(.2, 1., .5 + .5 * sin(id.x * 1.1 + id.y * .55 - t * .9 + 1.5 * hash(id))), out1 = .13 * h;
  vec2 size = vec2(2.2, 4.6), low = vec2(.035, .07), d = f - vec2(-out1 * .35, out1) * vec2(1, 1);
  vec2 in0 = min(f - low, 1. - low - f), in1 = min(d - low, 1. - low - d);
  vec3 c = C0, tint = mix(C1, C2, .25 + .5 * hash(id + 4.)) * mix(.72, 1.12, h);
  if (min(in0.x, in0.y) > 0.) c = tint * .42;
  float up = row + 1., x2 = q.x;
  if (min(in1.x, in1.y) > 0.) {
    c = tint * (.92 + .16 * noise(q * vec2(9., 7.)));
    if (in1.y < .1 && d.y > .5 || in1.x < .045 && d.x < .5) c = mix(c, C3, .35 + .45 * h);
    if (in1.y < .1 && d.y < .5) c *= .72;
  } else c = mix(c, C0, .15);
  return c + C2 * .1 * exp(-length(p) * 1.6);
}`,
}

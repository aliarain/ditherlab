export default {
  colors: ['#3a1d08', '#8a4b12', '#f5a30a', '#fff0b3'],
  glsl: `
vec3 scene(vec2 p, float t) {
  vec4 h = hex(rot(.08) * p * 2.7);
  vec2 g = h.xy;
  float d = max(abs(g.x), dot(abs(g), vec2(.5, .866))), id = hash(floor(h.zw * 4. + .5));
  float full = .5 + .5 * sin(t * .5 + id * 6.283 + h.z * .5), wall = smoothstep(.40, .43, d);
  vec3 comb = mix(C1, C2, .35 + .5 * smoothstep(.43, .5, d)) * (1. + .35 * dot(normalize(g + .001), vec2(-.5, .8)));
  vec3 deep = mix(C0, C1, smoothstep(.42, .1, d) * .5 + .25 * smoothstep(.0, .4, -g.y + g.x * .4));
  float level = mix(.1, .425, full);
  vec3 in1 = deep;
  if (d < level) {
    in1 = mix(C1 * 1.15, C2, smoothstep(.0, .35, level - d + .12 * full));
    in1 = mix(in1, C3, .85 * smoothstep(.13, .06, length((rot(.6) * (g - vec2(-.13, .17) * full)) * vec2(.8, 1.7))));
    in1 = mix(in1, C3, .3 * smoothstep(.22, -.3, g.y) * smoothstep(level - .1, level, d));
  }
  return mix(in1, comb, wall);
}`,
}

export default {
  colors: ['#ffe3c2', '#ff8f6b', '#7b4dff', '#14d3c5'],
  glsl: `
vec3 back(vec2 p, float t) {
  float v = p.y * 1.1 + p.x * .5 + .25 * sin(p.x * 2. + t * .3);
  return mix(mix(C0, C1, smoothstep(-1.2, .3, v)), C2, smoothstep(.1, 1.5, v));
}
vec3 scene(vec2 p, float t) {
  vec3 c = back(p, t);
  for (int i = 0; i < 7; i++) {
    float k = float(i), r = .2 + .2 * hash(vec2(k, 4.));
    vec2 q = vec2(sin(t * (.13 + .03 * k) + k * 2.4) * A.x * .85, cos(t * (.17 + .02 * k) + k * 1.7) * A.y * .66), d = (p - q) / r;
    float l = length(d);
    c *= 1. - .4 * smoothstep(1.45, .8, length(d + vec2(-.12, .22)));
    if (l > 1.) continue;
    float z = sqrt(1. - l * l);
    vec3 n = vec3(d, z), in1 = back(q - d * .7, t) * (.62 + .5 * z);
    vec2 u = rot(k * 2. + t * .35) * d / (.55 + .45 * z);
    float ribbon = smoothstep(.3, .2, abs(u.y - .32 * sin(u.x * 3. + t * .5 + k)));
    in1 = mix(in1, mix(C3, C1, .5 + .5 * sin(u.x * 4. + k)), ribbon * .9 * z);
    c = mix(in1, vec3(1), .5 * pow(1. - z, 3.));
    c += pow(max(dot(n, normalize(vec3(-.5, .6, .65))), 0.), 40.) + .22 * pow(max(dot(n, normalize(vec3(.5, -.7, .4))), 0.), 5.);
  }
  return c;
}`,
}

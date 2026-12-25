export default {
  colors: ['#cfe9ff', '#ff7ac8', '#6be3d2', '#8a6bff'],
  glsl: `
vec3 scene(vec2 p, float t) {
  vec3 c = mix(C0, C0 * vec3(.62, .72, .98), smoothstep(.9, -1., p.y));
  for (int i = 0; i < 13; i++) {
    float k = float(i), z = hash(vec2(k, 3.)), r = mix(.08, .36, z * z), run = A.y + r + .1;
    float up = mod(hash(vec2(k, 9.)) * 9. + t * (.05 + .09 * (1. - z)), 2. * run) - run;
    vec2 q = vec2((hash(vec2(k, 5.)) * 2. - 1.) * A.x + .08 * sin(t * .6 + k * 2.), up), d = (p - q) / r;
    d *= 1. + .03 * vec2(sin(t * 2. + k), -sin(t * 2. + k));
    float l = length(d);
    if (l > 1.) continue;
    float rim = pow(l, 5.), film = fbm(d * 1.6 + vec2(k, t * .22)) * 2.2 + l * 1.4 + t * .07;
    float a = .5 + .5 * cos(film * 6.283), b = .5 + .5 * cos(film * 6.283 + 2.1);
    vec3 skin = mix(mix(C1, C2, a), C3, b * .6);
    c = mix(c, skin, .16 + .72 * rim) + .25 * rim * a;
    float s1 = length((rot(.75) * (d - vec2(-.42, .5))) / vec2(.2, .1)), s2 = length((rot(.75) * (d - vec2(.45, -.52))) / vec2(.13, .05));
    c += .9 * smoothstep(1., .5, s1) + .5 * smoothstep(1., .5, s2);
  }
  return c;
}`,
}

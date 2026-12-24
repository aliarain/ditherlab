// Built-in animated sources. Each defines `float scene(vec2 p, float t)`:
// p is centred, y up, and spans -1..1 on the shorter side. Return ink density 0..1.
// Available helpers: hash(vec2), noise(vec2), fbm(vec2), land(vec2 lonlatRadians).
export const scenes = {
  globe: `
float scene(vec2 p, float t) {
  p /= .94;
  float r = length(p);
  if (r > 1.) return 0.;
  vec3 n = vec3(p, sqrt(1. - r * r));
  float c = cos(.35), s = sin(.35);
  n.yz = mat2(c, s, -s, c) * n.yz;
  vec2 ll = vec2(atan(n.x, n.z) + t * .25, asin(clamp(n.y, -1., 1.)));
  vec2 id = floor(ll * 14.);
  float heat = .02 + .72 * smoothstep(.1, .9, noise(ll * 4.5)) * (.6 + .4 * hash(id + 5.)) + .22 * hash(id);
  float rim = r > .94 ? .35 + .4 * hash(vec2(floor(atan(p.y, p.x) * 14.), 3.)) : 0.;
  return max(land(ll) * heat, rim);
}`,
  bloom: `
float scene(vec2 p, float t) {
  p += .1 * vec2(fbm(p * 2. + t * .12), fbm(p * 2. - t * .1 + 9.)) - .05;
  float r = length(p), v = 0.;
  for (int i = 0; i < 9; i++) { // outer petals first, each layer shades the one below
    float k = float(i), n = 5. + mod(k * 2., 3.);
    float turn = k * 2.4 + .1 * sin(t * .35 + k);
    vec2 d = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * p; // rotate first: noise on d has no angle seam
    float s = (atan(d.y, d.x) + .25 * (noise(d * 2.5 + k * 7.) - .5)) * n / 6.2832 + n;
    float id = mod(floor(s), n), f = abs(fract(s) * 2. - 1.);
    float edge = 1.7 * pow(.78, k) * (.42 + .58 * sqrt(1. - f * f)) * (.88 + .24 * noise(normalize(d + 1e-4) * 5. + k));
    if (r > edge) { v += .5 * exp((edge - r) * 11.); continue; }
    float q = r / edge;
    float vein = noise(vec2(fract(s) * 9., r * 2.5 + id * 5. + k));
    v = .06 + .34 * hash(vec2(id, k)) + .3 * vein * (1. - .6 * q) + .55 * pow(1. - q, 1.6) + .12 * pow(q, 12.);
  }
  return clamp(v, 0., 1.);
}`,
  membrane: `
float scene(vec2 p, float t) {
  p /= .84;
  float r = length(p);
  float wob = 1. + .06 * (noise(p / max(r, 1e-3) * 2. + t * .2) - .5);
  float dust = .1 * smoothstep(1.16, 1., r / wob) * noise(p * 14.);
  if (r > wob) return dust;
  vec2 w = p + .35 * vec2(fbm(p * 1.6 + t * .12), fbm(p * 1.6 + 5. - t * .1)) - .17;
  float waist = .1 + .13 * sin(w.x * 2.6 + t * .3);
  float up = smoothstep(waist, waist + .5, w.y), down = smoothstep(waist - .15, waist - .75, w.y);
  vec2 ray = normalize(vec2(w.x, w.y - waist) + 1e-4);
  float fan = noise(ray * 7. + t * .15) * .6 + noise(ray * 19. + 4.) * .4;
  float core = exp(-pow(w.x * 2.1, 2.));
  float ridge = pow(1. - abs(2. * fbm(w * 2.2 + 3. + t * .08) - 1.), 9.);
  float fine = pow(1. - abs(2. * fbm(w * 4.5 - t * .06) - 1.), 12.);
  float rim = pow(r / wob, 14.);
  return clamp(.1 + (up + down) * (core * .85 + fan * .32) + ridge * .55 + fine * .3 + rim * .6, 0., 1.);
}`,
  flow: `
float scene(vec2 p, float t) {
  vec2 q = vec2(fbm(p * 1.3 + t * .1), fbm(p * 1.3 + 4. - t * .08));
  float v = fbm(p * 1.2 + 2.2 * q);
  return smoothstep(.28, .78, v);
}`,
  blackhole: `
float scene(vec2 p, float t) {
  // March a ray past the hole and bend it towards the centre each step
  float tilt = .16 + .05 * sin(t * .2);
  vec3 pos = vec3(p.x * 1.15, p.y * 1.15, 3.2), dir = normalize(vec3(p * .32, -1.));
  float c = cos(tilt), s = sin(tilt), light = 0.;
  pos.yz = mat2(c, -s, s, c) * pos.yz;
  dir.yz = mat2(c, -s, s, c) * dir.yz;
  for (int i = 0; i < 90; i++) {
    float r = length(pos);
    if (r < .3) return clamp(light, 0., 1.);
    if (r > 5.) break;
    float h = .035 + .05 * r * .5;
    dir = normalize(dir - pos / (r * r * r) * h * .42 / r);
    vec3 next = pos + dir * h;
    if (pos.y * next.y < 0.) {
      vec3 hit = mix(pos, next, abs(pos.y) / (abs(pos.y) + abs(next.y)));
      float R = length(hit.xz);
      if (R > .5 && R < 1.5) {
        float spin = t * 1.2 / pow(R, 1.5), cs = cos(spin), sn = sin(spin);
        vec2 q = mat2(cs, sn, -sn, cs) * hit.xz;
        float gas = .35 + .9 * fbm(q * 3. + R * 9.);
        float side = 1. - .55 * hit.x / R; // the side turning towards us is brighter
        light += gas * side * smoothstep(.5, .6, R) * pow(smoothstep(1.5, .5, R), 1.3) * .95;
      }
    }
    pos = next;
  }
  vec2 sky = floor(dir.xy * 130.);
  float star = step(.9965, hash(sky)) * (.5 + .5 * sin(t * 2. + hash(sky + 3.) * 40.));
  return clamp(light + star, 0., 1.);
}`,
  ocean: `
float scene(vec2 p, float t) {
  float sky = .12;
  if (p.y > sky) {
    float d = length(p - vec2(.35, .52));
    return max(d < .2 ? 1. : .0, .3 * smoothstep(.5, .75, fbm(vec2(p.x * 1.5 - t * .05, p.y * 6.))));
  }
  float z = .32 / (sky + .03 - p.y);                     // distance to the water at this height
  vec2 w = vec2(p.x * z * 1.1, z * 5.);
  float wave = 0., amp = .5;
  for (int i = 0; i < 4; i++) {
    wave += amp * (1. - abs(sin(w.x * 1.3 + w.y * 1.7 + t * (1. + .2 * float(i)) + 2.2 * noise(w * .7 + t * .2))));
    w = mat2(1.5, 1.1, -1.1, 1.5) * w; amp *= .55;
  }
  float glint = exp(-pow((p.x - .35) / (.1 + (sky - p.y) * .35), 2.)) * smoothstep(.45, .8, wave);
  return clamp(.88 - wave * .75 * smoothstep(6., .3, z) - z * .03 - glint * .7, .03, 1.);
}`,
  tunnel: `
float scene(vec2 p, float t) {
  p += .14 * vec2(sin(t * .5), cos(t * .37));
  float r = length(p) + 1e-3, z = .55 / r + t * .9;
  float a = atan(p.y, p.x) + .35 * sin(z * .35) + t * .1;
  float arms = 12., cellA = floor(a / 6.28318 * arms), ring = floor(z * 2.);
  float tile = hash(vec2(mod(cellA + mod(ring, 2.) * 3., arms), ring));
  vec2 f = abs(fract(vec2(a / 6.28318 * arms, z * 2.)) - .5);
  float seam = smoothstep(.5, .43, max(f.x, f.y));
  return clamp(tile * tile * 1.15 * seam * smoothstep(.0, .55, r) + smoothstep(.16, .0, r), 0., 1.);
}`,
  jellyfish: `
float scene(vec2 p, float t) {
  float v = 0.;
  for (int k = 0; k < 3; k++) {
    float i = float(k), size = .5 - i * .14, beat = sin(t * 2.2 + i * 2.);
    vec2 c = vec2(i * .62 * (k == 1 ? -1. : .5) + .1 * sin(t * .3 + i), .25 - i * .34 * (k == 2 ? 1.7 : -.6) + .1 * sin(t * .5 + i * 2.));
    vec2 q = (p - c) / size;
    q.x /= 1. + .1 * beat; q.y /= 1. - .08 * beat;
    float r = length(q * vec2(1., q.y > 0. ? 1.15 : 2.6));
    if (r < 1.) v = max(v, .22 + .7 * pow(r, 5.) + .3 * pow(abs(cos(q.x * 7.)), 8.) * step(0., q.y) + .5 * exp(-dot(q - vec2(0, .3), q - vec2(0, .3)) * 9.));
    if (q.y < 0. && q.y > -3.) for (int j = 0; j < 7; j++) {
      float s = float(j) - 3., wave = sin(q.y * 3.2 + t * 2.2 + s) * .13 * -q.y;
      float d = abs(q.x - s * .22 * (1. + q.y * .08) - wave);
      v = max(v, smoothstep(.07, .0, d) * (1. + q.y / (1.7 + hash(vec2(s, i)) * 1.3)) * .85);
    }
  }
  float dust = step(.988, hash(floor((p + vec2(0, -t * .03)) * 40.))) * .5;
  return clamp(max(v, dust), 0., 1.);
}`,
  galaxy: `
float scene(vec2 p, float t) {
  p = mat2(.94, .34, -.34, .94) * p;
  p.y *= 1.9;
  float r = length(p) + 1e-3, turn = 2.6 * log(r + .06) - t * .22;
  vec2 d = p / r;                                        // spiral arms without an angle seam
  float arm = .5 + .5 * ((d.x * d.x - d.y * d.y) * cos(turn * 2.) + 2. * d.x * d.y * sin(turn * 2.));
  vec2 q = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p;
  float dust = fbm(q * 5.), body = exp(-r * 1.9);
  float star = step(.985, hash(floor(q * 60.))) * smoothstep(1.3, .2, r) + step(.997, hash(floor(p * 70.) + 9.));
  return clamp(body * (.2 + 1.5 * pow(arm, 2.2)) * (.4 + dust * 1.2) + exp(-r * r * 26.) + star * .8, 0., 1.);
}`,
  helix: `
float scene(vec2 p, float t) {
  p = mat2(.88, .47, -.47, .88) * p;
  float v = 0., front = -2.;
  float phase = p.y * 4.2 + t;
  float rung = p.y * 4.2 / .52, at = (floor(rung) + .5) * .52 + t;
  float reach = abs(cos(at)) * .44;
  if (abs(fract(rung) - .5) < .17 && abs(p.x) < reach) v = .32 + .3 * step(0., p.x * cos(at));
  for (int k = 0; k < 2; k++) {
    float a = phase + float(k) * 3.14159, x = cos(a) * .44, z = sin(a);
    float w = .085 + .035 * z, d = abs(p.x - x) / w / sqrt(1. + pow(sin(a) * 1.85, 2.) * .55);
    if (d < 1. && z > front) { front = z; v = clamp(.5 + .32 * z + .3 * (d * d) - .35 * exp(-pow(d + .3, 2.) * 7.), .06, 1.); }
  }
  return v;
}`,
}

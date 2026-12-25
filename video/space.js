// The film's engine: 129,600 dots in 3D space that fly between two shapes, plus flat panels, seen by a real camera.
// Every picture is the average of many moments and many points on the lens, which gives true motion blur and focus.
export const COLS = 480, ROWS = 270, N = COLS * ROWS
const HASH = 'float hash(float n) { return fract(sin(n * 127.1 + 4.7) * 43758.5453); }'
const DOTS = `#version 300 es
precision highp float;
uniform highp sampler2D posA, posB;
uniform sampler2D colA, colB;
uniform mat4 view;
uniform vec2 lens, wide;
uniform float go, swirl, order, seed;
uniform vec3 heart;
out vec2 at;
out vec3 ink;
flat out float square;
${HASH}
void main() {
  ivec2 t = ivec2(gl_InstanceID % ${COLS}, gl_InstanceID / ${COLS});
  vec4 a = texelFetch(posA, t, 0), b = texelFetch(posB, t, 0);
  vec4 ca = texelFetch(colA, t, 0), cb = texelFetch(colB, t, 0);
  float id = float(gl_InstanceID), r = hash(id * .137 + seed), far = clamp(length(b.xyz - heart) / 11., 0., 1.);
  float late = order < .5 ? r : order < 1.5 ? far * .8 + r * .2 : order < 2.5 ? (1. - far) * .8 + r * .2 : (b.x / 16. + .5) * .8 + r * .2;
  float m = clamp((go * 1.75 - late * .75), 0., 1.);
  m = clamp(m * m * m * (m * (m * 6. - 15.) + 10.), 0., 1.);
  vec3 p = mix(a.xyz, b.xyz, m);
  float arc = sin(m * 3.14159);
  float an = r * 6.2832 + p.y * .35 + m * 3.;
  p += arc * swirl * vec3(cos(an) * (.4 + hash(id * .71)), sin(an * 1.3) * (.4 + hash(id * .37)), sin(an) * 1.4);
  float size = mix(a.w, b.w, m) * (1. + arc * .25 * min(swirl, 1.));
  vec4 v = view * vec4(p, 1);
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  at = q;
  ink = pow(clamp(mix(ca.rgb, cb.rgb, m), 0., 1.), vec3(2.2)); // m can pass 1 by a hair, and a negative colour would spread
  square = mix(ca.a, cb.a, m) > .75 && arc < .02 ? 1. : 0.;
  v.xy += q * size;
  v.xy += lens * (1. + v.z / wide.y); // points off the focal plane slide as the lens is sampled
  gl_Position = size < .0005 || v.z > -.05 ? vec4(2, 2, 2, 1) : vec4(v.x * wide.x * .5625, v.y * wide.x, -v.z * 1.0002 - .1, -v.z);
}`
const DOT = `#version 300 es
precision highp float;
in vec2 at;
in vec3 ink;
flat in float square;
uniform float glow;
out vec4 o;
void main() { if (square < .5 && dot(at, at) > 1.) discard; o = vec4(ink * glow, 1); }`
const PANELS = `#version 300 es
precision highp float;
uniform mat4 view, place;
uniform vec4 crop;
uniform vec2 lens, wide;
out vec2 uv;
void main() {
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  uv = crop.xy + vec2(q.x, 1. - q.y) * crop.zw;
  vec4 v = view * place * vec4(q - .5, 0, 1);
  v.xy += lens * (1. + v.z / wide.y);
  gl_Position = vec4(v.x * wide.x * .5625, v.y * wide.x, -v.z * 1.0002 - .1, -v.z);
}`
const PANEL = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D art;
uniform float fade;
out vec4 o;
void main() { vec4 c = texture(art, uv); if (c.a < .35) discard; o = vec4(pow(c.rgb / c.a, vec3(2.2)) * fade, 1); }`
const FULL = `#version 300 es
out vec2 uv;
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); uv = p; gl_Position = vec4(p * 2. - 1., 0, 1); }`
const ADD = `#version 300 es
precision highp float;
in vec2 uv; uniform sampler2D one; uniform float part; out vec4 o;
void main() { o = vec4(texture(one, uv).rgb * part, 1); }`
const LAST = `#version 300 es
precision highp float;
in vec2 uv; uniform sampler2D light, words; uniform vec3 flashInk; uniform float bloom, time, flash, edge; out vec4 o;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 soft(vec2 p, float l) { // smooth between the texels of a small copy, so the glow has no blocks
  vec2 size = vec2(textureSize(light, int(l))), q = p * size - .5, f = fract(q); q = floor(q);
  vec2 a = f * f, c = a * f, w0 = (1. - 3. * f + 3. * a - c) / 6., w1 = (4. - 6. * a + 3. * c) / 6., w2 = (1. + 3. * f + 3. * a - 3. * c) / 6., w3 = c / 6.;
  vec2 g0 = w0 + w1, g1 = w2 + w3, h0 = (q + w1 / g0 - .5) / size, h1 = (q + 1.5 + w3 / g1) / size;
  return (textureLod(light, vec2(h0.x, h0.y), l).rgb * g0.x + textureLod(light, vec2(h1.x, h0.y), l).rgb * g1.x) * g0.y + (textureLod(light, vec2(h0.x, h1.y), l).rgb * g0.x + textureLod(light, vec2(h1.x, h1.y), l).rgb * g1.x) * g1.y;
}
void main() {
  vec3 c = texture(light, uv).rgb, b = vec3(0);
  for (int i = 2; i < 7; i++) { // light spilling from bright dots, wider each time
    b += soft(uv, float(i));
  }
  c += b / 5. * bloom;
  vec2 d = uv - .5;
  c += flash * flashInk * exp(-dot(d, d) * 5.);
  c *= 1. - dot(d, d) * edge;
  c = pow(max(c, 0.), vec3(1. / 2.2));
  vec4 w = texture(words, vec2(uv.x, 1. - uv.y));
  c = c * (1. - w.a) + w.rgb;
  o = vec4(c + (hash(gl_FragCoord.xy + fract(time) * 91.) - .5) * .014, 1);
}`

export function space(canvas) {
  const W = canvas.width, H = canvas.height, gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false })
  if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('This browser cannot draw to float textures')
  gl.getExtension('OES_texture_float_linear')
  gl.bindVertexArray(gl.createVertexArray())
  const make = (v, f) => {
    const p = gl.createProgram()
    for (const [t, x] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(t); gl.shaderSource(s, x); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s) }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
    const at = {}, u = n => at[n] ??= gl.getUniformLocation(p, n)
    return { use: () => gl.useProgram(p), set: (n, ...v) => v[0].length === 16 ? gl.uniformMatrix4fv(u(n), false, v[0]) : gl['uniform' + v.length + 'f'](u(n), ...v), tex: (n, unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u(n), unit) } }
  }
  const dots = make(DOTS, DOT), panels = make(PANELS, PANEL), add = make(FULL, ADD), last = make(FULL, LAST)
  const texture = (w, h, inside, format, type, filter = gl.NEAREST) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t)
    if (w) gl.texImage2D(gl.TEXTURE_2D, 0, inside, w, h, 0, format, type, null)
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    return t
  }
  const pos = [0, 1].map(() => texture(COLS, ROWS, gl.RGBA32F, gl.RGBA, gl.FLOAT)), col = [0, 1].map(() => texture(COLS, ROWS, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE))
  const one = texture(W, H, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT), sum = texture(W, H, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR_MIPMAP_LINEAR)
  const words = texture(0, 0, 0, 0, 0, gl.LINEAR), art = texture(0, 0, 0, 0, 0, gl.LINEAR_MIPMAP_LINEAR)
  const frame = (t, deep) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (deep) { const d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d) } return f }
  const fOne = frame(one, true), fSum = frame(sum)
  const image = (t, c) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false) }
  const lin = c => c.map(v => v ** 2.2)
  /** Look from `eye` to `to`, leaning by `roll`. */
  const look = ({ eye, to, roll = 0 }) => {
    const n = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l) }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
    const f = n(to.map((v, i) => v - eye[i])), r0 = n(x(f, [0, 1, 0])), u0 = x(r0, f), c = Math.cos(roll), s = Math.sin(roll), r = r0.map((v, i) => v * c + u0[i] * s), u = u0.map((v, i) => v * c - r0[i] * s)
    return new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -d(r, eye), -d(u, eye), d(f, eye), 1])
  }
  /**
   * shot(k) describes the moment k (0..1) while the shutter is open: { cam, go, panels }.
   * a and b are shapes: { pos: Float32Array, col: Uint8Array }.
   */
  return function draw(shot, { a, b, atlas, wordsCanvas, passes = 16, ground, swirl = 0, order = 0, heart = [0, 0, 0], glow = 1, bloom = .5, flash = 0, flashInk = [1, 1, 1], edge = .5, seed = 0, time }) {
    gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0)
    ;[a, b].forEach((s, i) => { gl.bindTexture(gl.TEXTURE_2D, pos[i]); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, COLS, ROWS, gl.RGBA, gl.FLOAT, s.pos); gl.bindTexture(gl.TEXTURE_2D, col[i]); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, COLS, ROWS, gl.RGBA, gl.UNSIGNED_BYTE, s.col) })
    if (atlas) { image(art, atlas); gl.generateMipmap(gl.TEXTURE_2D) }
    image(words, wordsCanvas)
    gl.viewport(0, 0, W, H)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fSum); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT)
    const [R, G, B] = lin(ground)
    for (let i = 0; i < passes; i++) {
      const k = (i + .5) / passes, m = shot(k), c = m.cam, an = i * 2.39996, rad = Math.sqrt((i + .5) / passes) * (c.blur ?? 0), view = look(c), f = 1 / Math.tan((c.fov ?? 40) * Math.PI / 360), focus = c.focus ?? Math.hypot(...c.to.map((v, j) => v - c.eye[j]))
      const px = focus / f / H // half a pixel either way, on the focal plane: smooth edges
      const jx = ((i * .7549) % 1 - .5) * 2 * px, jy = ((i * .5698) % 1 - .5) * 2 * px
      gl.bindFramebuffer(gl.FRAMEBUFFER, fOne); gl.enable(gl.DEPTH_TEST); gl.clearColor(R, G, B, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      const lx = Math.cos(an) * rad, ly = Math.sin(an) * rad
      if (glow) {
        dots.use(); dots.tex('posA', 0, pos[0]); dots.tex('posB', 1, pos[1]); dots.tex('colA', 2, col[0]); dots.tex('colB', 3, col[1])
        dots.set('view', view); dots.set('lens', lx + jx, ly + jy); dots.set('wide', f, focus); dots.set('go', m.go); dots.set('swirl', swirl); dots.set('order', order); dots.set('seed', seed); dots.set('heart', ...heart); dots.set('glow', glow)
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N)
      }
      if (m.panels) {
        panels.use(); panels.tex('art', 0, art); panels.set('view', view); panels.set('lens', lx + jx, ly + jy); panels.set('wide', f, focus)
        for (const p of m.panels) { panels.set('place', p.place); panels.set('crop', ...p.crop); panels.set('fade', p.fade); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fSum); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE)
      add.use(); add.tex('one', 0, one); add.set('part', 1 / passes); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND)
    }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sum); gl.generateMipmap(gl.TEXTURE_2D)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    last.use(); last.tex('light', 0, sum); last.tex('words', 1, words); last.set('bloom', bloom); last.set('time', time); last.set('flash', flash); last.set('edge', edge); last.set('flashInk', ...flashInk)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}

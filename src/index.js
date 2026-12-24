import { LAND, LAND_W, LAND_H } from './land.js'
import { scenes } from './scenes.js'
export { scenes }

export const ALGORITHMS = ['bayer2', 'bayer4', 'bayer8', 'blue', 'noise', 'lines', 'floyd', 'atkinson', 'none']
export const SHAPES = ['square', 'dot', 'diamond', 'plus', 'glyph', 'number']
export const MAX_COLORS = 8

export const defaults = {
  source: 'bloom',        // scene name, { glsl }, URL, 'camera', or image / video / canvas element
  algorithm: 'bayer4',
  shape: 'square',
  cell: 4,                // CSS px
  fill: 1,                // share of the cell a mark covers
  grow: false,            // scale marks by tone (halftone)
  colors: ['#ffffff', '#4a63ff'], // [paper, lightest ink, ..., darkest ink]
  original: false,        // ink marks with the source's own colours
  intensity: 1,           // 0 = hard bands, 1 = full dither
  brightness: 0,
  contrast: 1,
  gamma: 1,
  sharpen: 0,
  weights: [.299, .587, .114],
  invert: false,
  fit: 'cover',
  zoom: 1,
  speed: 1,
  hover: 0,               // pointer push, 0..1
  ripple: 0,              // shockwave on press, 0..1
  edge: 0,                // 0 = tone, 1 = line drawing
  trail: 0,               // how much ink stays from the last frame, 0..1
  drift: [0, 0],          // which way trails move, in cells per frame at 60fps
  morph: 0,               // seconds to dissolve into a new source
  accent: '#ff8a4c',
  sparkle: 0,             // share of inked cells flashing the accent
  glyphs: '.:-=+*#%@',
  font: '600 1px ui-sans-serif, system-ui, sans-serif',
  paused: false,
}

export const presets = {
  bloom: { source: 'bloom', algorithm: 'bayer2', shape: 'dot', cell: 5, fill: .85, colors: ['#ffffff', '#4a63ff'] },
  membrane: { source: 'membrane', algorithm: 'blue', shape: 'square', cell: 1.5, colors: ['#f2f2f2', '#2f1b4d'] },
  liquidity: { source: 'globe', algorithm: 'none', shape: 'number', cell: 26, fill: .92, sparkle: .004,
    colors: ['#fdfdfd', '#e8edee', '#ccd6d8', '#b8abf7', '#a08bf6', '#7b5cf4', '#5a40c0', '#1f2630'] },
  atlas: { source: 'globe', algorithm: 'none', shape: 'dot', cell: 8, grow: true, colors: ['#0b2b26', '#f3c9a5'] },
  etching: { source: 'flow', algorithm: 'atkinson', shape: 'square', cell: 3, colors: ['#fffdf8', '#96661b'] },
  horizon: { source: 'blackhole', zoom: 1.6, algorithm: 'blue', cell: 2, colors: ['#0c0a14', '#c2410c', '#ffb35c', '#fff4dc'] },
  tide: { source: 'ocean', algorithm: 'bayer4', cell: 3, colors: ['#e9f1ee', '#7fb5b0', '#0f4c5c'] },
  medusa: { source: 'jellyfish', algorithm: 'bayer8', shape: 'dot', cell: 4, trail: .9, drift: [0, -.25], colors: ['#150c33', '#8d6bff', '#ffd1f0'] },
  warp: { source: 'tunnel', algorithm: 'bayer2', cell: 4, ripple: .6, colors: ['#fff', '#e11d48'] },
  contour: { source: 'flow', algorithm: 'none', shape: 'square', cell: 2, edge: 1, contrast: 1.4, colors: ['#f6f7f4', '#17352a'] },
  terminal: { source: 'membrane', algorithm: 'none', shape: 'glyph', cell: 11, colors: ['#1a0f2e', '#ff9ecb'] },
}

const KERNELS = { // [dx, dy, weight]
  floyd: [[1, 0, 7 / 16], [-1, 1, 3 / 16], [0, 1, 5 / 16], [1, 1, 1 / 16]],
  atkinson: [[1, 0, 1 / 8], [2, 0, 1 / 8], [-1, 1, 1 / 8], [0, 1, 1 / 8], [1, 1, 1 / 8], [0, 2, 1 / 8]],
}

/** Error diffusion. Takes ink values 0..1, returns integer levels 0..levels. */
export function diffuse(tone, w, h, levels = 1, kind = 'floyd', intensity = 1) {
  const err = Float32Array.from(tone), out = new Uint8Array(w * h), kernel = KERNELS[kind]
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x
    const level = Math.max(0, Math.min(levels, Math.round(err[i] * levels)))
    out[i] = level
    const e = (err[i] - level / levels) * intensity
    for (const [dx, dy, k] of kernel) {
      if (x + dx >= 0 && x + dx < w && y + dy < h) err[i + dy * w + dx] += e * k
    }
  }
  return out
}

/** Tiling blue-noise ranks (0..n*n-1): each point lands in the emptiest spot so far. */
export function blueNoise(n = 64) {
  const N = n * n, energy = new Float32Array(N), rank = new Uint16Array(N), used = new Uint8Array(N)
  const falloff = new Float32Array(N)
  for (let i = 0; i < N; i++) {
    const dx = Math.min(i % n, n - i % n), dy = Math.min(i / n | 0, n - (i / n | 0))
    falloff[i] = Math.exp(-(dx * dx + dy * dy) / 4.5)
    energy[i] = ((i * 7919) % N) / N * 1e-3 // breaks ties without Math.random, so output is repeatable
  }
  for (let r = 0; r < N; r++) {
    let best = -1
    for (let i = 0; i < N; i++) if (!used[i] && (best < 0 || energy[i] < energy[best])) best = i
    used[best] = 1
    rank[best] = r
    const bx = best % n, by = best / n | 0
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      energy[y * n + x] += falloff[((y - by + n) % n) * n + (x - bx + n) % n]
    }
  }
  return rank
}

const VERT = `#version 300 es
void main() { gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1., 0, 1); }`

const HEAD = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 u_res, u_origin;
uniform float u_cell, u_time;
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
`

// Pass 1: one texel per cell. rgb = source colour, a = ink 0..1.
const tonePass = scene => `${HEAD}
uniform sampler2D u_src, u_land;
uniform vec2 u_srcSize, u_pointer;
uniform float u_brightness, u_contrast, u_gamma, u_sharpen, u_zoom, u_hover;
uniform vec3 u_weights, u_waves[4]; // x, y, age in seconds; age < 0 is unused
uniform float u_ripple, u_lod;
uniform bool u_invert, u_contain;
out vec4 o;
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0., a = .5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; }
  return v;
}
float land(vec2 ll) { return step(.5, texture(u_land, vec2(ll.x / 6.28318 + .5, ll.y / 3.14159 + .5)).r); }
${scene ?? ''}
void main() {
  vec2 px = gl_FragCoord.xy * u_cell + u_origin - u_res * .5;
  float side = min(u_res.x, u_res.y) * .5;
  vec2 away = px - u_pointer;
  float d = length(away) / side;
  px -= away * u_hover * exp(-d * d * 9.);
  for (int i = 0; i < 4; i++) if (u_waves[i].z >= 0.) {
    vec2 from = px - u_waves[i].xy;
    float far = length(from) / side, front = far - u_waves[i].z * 1.5;
    px -= from / max(far, .02) * u_ripple * .22 * sin(front * 16.) * exp(-front * front * 22. - u_waves[i].z * 1.6);
  }
  px /= u_zoom;
${scene ? `
  vec4 c = vec4(vec3(1. - clamp(scene(px / side, u_time), 0., 1.)), 1);
  float lum = c.r;` : `
  vec2 ratio = u_res / u_srcSize;
  float s = u_contain ? min(ratio.x, ratio.y) : max(ratio.x, ratio.y);
  vec2 uv = .5 + px / (s * u_srcSize);
  if (uv != clamp(uv, 0., 1.)) { o = vec4(0); return; }
  float lod = log2(u_cell / (s * u_zoom)) + u_lod; // set by hand: automatic mip choice breaks where a neighbour cell is off the image
  vec4 c = textureLod(u_src, uv, lod);
  vec3 w = u_weights / max(dot(u_weights, vec3(1)), 1e-4);
  vec4 soft = textureLod(u_src, uv, max(lod, 0.) + 2.);
  float lum = dot(c.rgb + 1. - c.a, w);
  lum += u_sharpen * (lum - dot(soft.rgb + 1. - soft.a, w));
  c.rgb /= max(c.a, 1e-4);`}
  lum = clamp((lum - .5) * u_contrast + .5 + u_brightness, 0., 1.);
  lum = pow(lum, 1. / u_gamma);
  o = vec4(c.rgb, (u_invert ? lum : 1. - lum) * c.a);
}`

// Pass 2: effects on the cell grid, where a frame is tiny and the last one is still at hand.
const FX = `${HEAD}
uniform sampler2D u_raw, u_prev, u_held;
uniform float u_edge, u_keep, u_morph;
uniform vec2 u_drift;
out vec4 o;
float at(ivec2 p) { return texelFetch(u_raw, clamp(p, ivec2(0), textureSize(u_raw, 0) - 1), 0).a; }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec2 size = vec2(textureSize(u_raw, 0));
  o = texelFetch(u_raw, p, 0);
  if (u_edge > 0.) {
    ivec2 e = ivec2(1, 0);
    vec2 g = vec2(at(p + e) - at(p - e), at(p + e.yx) - at(p - e.yx)) * 2.
      + vec2(at(p + 1) - at(p + ivec2(-1, 1)) + at(p + ivec2(1, -1)) - at(p - 1), at(p + 1) - at(p + ivec2(1, -1)) + at(p + ivec2(-1, 1)) - at(p - 1));
    o.a = mix(o.a, clamp(length(g) * 1.6 - .12, 0., 1.), u_edge);
  }
  if (u_morph < 1.) {
    float order = hash(vec2(p) + 31.) * .6 + .4 * length(gl_FragCoord.xy / size - .5) * 1.41;
    if (order > u_morph) o = texture(u_held, gl_FragCoord.xy / size);
  }
  if (u_keep > 0.) {
    vec4 was = texture(u_prev, (gl_FragCoord.xy - u_drift) / size);
    was.a = was.a * u_keep - .004; // the small step stops 8-bit rounding from leaving ghosts
    if (was.a > o.a) o = was;
  }
}`

// Pass 3: threshold each cell and draw its mark.
const MARK = `${HEAD}
uniform sampler2D u_grid, u_blue, u_glyphs;
uniform vec4 u_colors[${MAX_COLORS}], u_accent;
uniform int u_count, u_algorithm, u_shape, u_glyphCount;
uniform float u_fill, u_intensity, u_sparkle;
uniform bool u_grow, u_original;
out vec4 o;
float bayer(ivec2 p, int bits) {
  int v = 0;
  for (int i = 0; i < bits; i++) {
    int x = (p.x >> i) & 1, y = (p.y >> i) & 1;
    v |= (((x ^ y) << 1) | y) << (2 * (bits - 1 - i));
  }
  return (float(v) + .5) / float(1 << (2 * bits));
}
float glyph(int i, vec2 f) {
  vec2 at = vec2(i % 16, i / 16), rows = vec2(16, (u_glyphCount + 15) / 16);
  return textureGrad(u_glyphs, (at + vec2(f.x, 1. - f.y)) / rows, vec2(1. / (u_cell * 16.), 0), vec2(0, 1. / (u_cell * rows.y))).a;
}
void main() {
  vec2 q = (gl_FragCoord.xy - u_origin) / u_cell;
  ivec2 id = ivec2(q);
  vec2 f = fract(q);
  vec4 g = texelFetch(u_grid, id, 0);
  float n = float(u_count - 1), ink = g.a, level;
  if (u_algorithm == 8 && (u_grow || u_shape >= 4)) level = ink < .004 ? 0. : ceil(ink * n); // the mark itself shows the tone
  else if (u_algorithm >= 6) level = floor(ink * n + .5); // nearest ink; floyd and atkinson arrive already diffused
  else {
    float th = u_algorithm < 3 ? bayer(id, u_algorithm + 1)
      : u_algorithm == 3 ? texelFetch(u_blue, id % 64, 0).r * (255. / 256.) + .5 / 256.
      : u_algorithm == 4 ? hash(vec2(id) + 7.)
      : (float((id.x + id.y) & 3) + .5) / 4.;
    level = floor(ink * n + 1. - (.5 + (th - .5) * u_intensity));
  }
  level = clamp(level, 0., n);
  vec4 paper = u_colors[0];
  if (level < .5) { o = paper; return; }

  vec4 col = u_original ? vec4(g.rgb, 1) : u_colors[int(level)];
  bool hot = u_sparkle > 0. && ink > .25 && hash(vec2(id) + floor(u_time * 1.5) * 17.) < u_sparkle;
  if (hot) col = u_accent;

  float size = u_fill;
  if (u_shape == 5) size *= smoothstep(0., .05, ink);
  else if (u_grow) size *= sqrt(ink) * (u_shape == 1 ? 1.2 : 1.);
  vec2 e = abs(f - .5) * 2.;
  float dist = u_shape == 1 ? length(e) : u_shape == 2 ? (e.x + e.y) * .75
    : u_shape == 3 ? max(max(e.x, e.y), min(e.x, e.y) * 3.) : max(e.x, e.y);
  float aa = 1. / u_cell;
  float cover = u_cell < 3. || size >= 1. && (u_shape == 0 || u_shape == 5) ? 1. : smoothstep(size + aa, size - aa, dist);
  if (u_shape == 4) cover = glyph(clamp(int(ink * float(u_glyphCount)), 0, u_glyphCount - 1), f);
  o = mix(paper, col, cover);
  if (u_shape == 5 && ink >= .05) {
    float lum = dot(col.rgb, vec3(.299, .587, .114));
    vec4 text = vec4(vec3(lum > .55 ? .13 : 1.), 1);
    o = mix(o, text, glyph(int(ink * 100. + .5), f) * cover);
  }
}`

function program(gl, frag) {
  const p = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      throw new Error('ditherlab: shader failed to compile\n' + gl.getShaderInfoLog(s))
    }
    gl.attachShader(p, s)
    gl.deleteShader(s)
  }
  gl.linkProgram(p)
  const at = {}
  return { p, u: name => at[name] ??= gl.getUniformLocation(p, name) }
}

let probe
function rgba(css) { // any CSS colour, as premultiplied 0..1
  probe ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
  if (!CSS.supports('color', css)) throw new Error(`ditherlab: "${css}" is not a CSS colour`)
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = css
  probe.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data
  const k = a / 255
  return [r / 255 * k, g / 255 * k, b / 255 * k, k]
}

function check(o) {
  if (!ALGORITHMS.includes(o.algorithm)) throw new Error(`ditherlab: unknown algorithm "${o.algorithm}". Use ${ALGORITHMS.join(', ')}`)
  if (!SHAPES.includes(o.shape)) throw new Error(`ditherlab: unknown shape "${o.shape}". Use ${SHAPES.join(', ')}`)
  if (!(o.colors.length >= 2 && o.colors.length <= MAX_COLORS)) throw new Error(`ditherlab: colors needs 2 to ${MAX_COLORS} entries`)
  if (!(o.cell > 0)) throw new Error('ditherlab: cell must be above 0')
  if (!o.glyphs.length) throw new Error('ditherlab: glyphs is empty')
}

const clampTo = (v, max) => Math.max(0, Math.min(max - 1, Math.floor(v)))
const isVideoUrl = url => /\.(mp4|webm|mov|m4v)([?#]|$)/i.test(url)

/** Draw a dithered source into a canvas. Size the canvas with CSS. */
export function dither(canvas, options = {}) {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false })
  if (!gl) throw new Error('ditherlab: WebGL2 is not available')
  let o = { ...defaults, ...options }
  check(o)

  let mark, tone, fx, tex, fbo, grid, palette, accent, glyphKey, blueReady
  let lodShift = 0, now = 0, hold = 0, morph = 1, shown = false, waves = [] // now: which of the three fx textures holds this frame
  let media, owned, dirty, token = 0
  let raf = 0, last = 0, time = 2, visible = true, dead = false
  const pointer = { x: 0, y: 0, on: 0, target: 0 }
  const still = matchMedia('(prefers-reduced-motion: reduce)')

  const live = () => media instanceof HTMLVideoElement || media instanceof HTMLCanvasElement
  const moving = () => !o.paused && !still.matches && (!media || live())

  function texture(unit, filter, wrap = gl.CLAMP_TO_EDGE) {
    const t = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? filter : gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return t
  }

  function setup() {
    mark = program(gl, MARK)
    // Each texture keeps its own unit for life: 0 raw grid, 1 source, 2 land, 3 blue noise, 4 glyphs, 5 to 7 effects.
    tex = {
      grid: texture(0, gl.NEAREST),
      src: texture(1, gl.LINEAR_MIPMAP_LINEAR),
      land: texture(2, gl.LINEAR, gl.REPEAT),
      blue: texture(3, gl.NEAREST),
      glyphs: texture(4, gl.LINEAR_MIPMAP_LINEAR),
      fx0: texture(5, gl.LINEAR), fx1: texture(6, gl.LINEAR), fx2: texture(7, gl.LINEAR), // this frame, last frame, held for morphs
    }
    fx = program(gl, FX)
    shown = false
    const bits = atob(LAND), map = new Uint8Array(LAND_W * LAND_H)
    for (let i = 0; i < map.length; i++) map[i] = bits.charCodeAt(i >> 3) & (128 >> (i & 7)) ? 255 : 0
    gl.activeTexture(gl.TEXTURE2)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, LAND_W, LAND_H, 0, gl.RED, gl.UNSIGNED_BYTE, map)
    fbo = gl.createFramebuffer()
    grid = glyphKey = blueReady = null
    dirty = true
  }

  function buildTone() {
    if (tone) gl.deleteProgram(tone.p)
    tone = null
    if (gl.isContextLost()) return // the restored event loads again
    const s = o.source
    tone = program(gl, tonePass(media ? null : typeof s === 'string' ? scenes[s] : s.glsl))
  }

  function discard(el) {
    if (!(el instanceof HTMLVideoElement)) return
    el.pause()
    el.srcObject?.getTracks().forEach(t => t.stop()) // turns the camera light off
    el.srcObject = null
    el.removeAttribute('src')
    el.load()
  }
  function release() {
    if (owned) discard(media)
    owned = false
  }
  function beginMorph() {
    if (!shown || !o.morph || still.matches) { morph = 1; return }
    hold = now
    morph = 0
  }

  async function load() {
    const mine = ++token, s = o.source
    if ((typeof s === 'string' && Object.hasOwn(scenes, s)) || s?.glsl) {
      beginMorph()
      release()
      media = null
      buildTone()
      return wake()
    }
    let next = s, own = false
    if (typeof s === 'string') {
      own = s === 'camera' || isVideoUrl(s)
      next = own ? Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true }) : new Image()
      next.crossOrigin = 'anonymous'
      if (s === 'camera') next.srcObject = await navigator.mediaDevices.getUserMedia({ video: true })
      else next.src = s
    }
    if (next instanceof HTMLVideoElement) {
      if (own) next.play().catch(() => {}) // autoplay refusal still leaves a first frame
      if (next.readyState < 2) await new Promise((ok, no) => {
        next.addEventListener('loadeddata', ok, { once: true })
        next.addEventListener('error', () => no(new Error(`ditherlab: could not load video ${next.currentSrc || s}`)), { once: true })
      })
    } else if (next instanceof HTMLImageElement) {
      await next.decode().catch(() => { throw new Error(`ditherlab: could not load image ${next.src}`) })
    } else if (!(next instanceof HTMLCanvasElement)) {
      throw new Error('ditherlab: source must be a scene name, { glsl }, URL, image, video or canvas')
    }
    if (mine !== token || dead) { if (own) discard(next); return }
    beginMorph()
    release()
    media = next
    owned = own
    buildTone()
    try { upload() } catch (e) {
      release()
      tone = media = null
      throw new Error('ditherlab: the browser blocked reading this source. It needs CORS headers and crossorigin="anonymous"', { cause: e })
    }
    syncVideo()
    wake()
  }

  function syncVideo() {
    if (!owned) return
    if (moving() && visible) media.play().catch(() => {})
    else media.pause()
  }

  function applyOptions() {
    palette = new Float32Array(MAX_COLORS * 4)
    o.colors.forEach((c, i) => palette.set(rgba(c), i * 4))
    accent = rgba(o.accent)
  }

  function buildGlyphs() {
    const list = o.shape === 'number' ? Array.from({ length: 101 }, (_, i) => String(i)) : [...o.glyphs]
    const key = o.font + '\n' + list.join('\n')
    if (key === glyphKey) return list.length
    glyphKey = key
    const c = document.createElement('canvas'), x = c.getContext('2d')
    c.width = 16 * 64
    c.height = Math.ceil(list.length / 16) * 64
    x.font = o.font.replace(/\b1px\b/, (o.shape === 'number' ? 29 : 60) + 'px')
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    list.forEach((s, i) => x.fillText(s, i % 16 * 64 + 32, (i >> 4) * 64 + 34))
    gl.activeTexture(gl.TEXTURE4)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
    gl.generateMipmap(gl.TEXTURE_2D)
    return list.length
  }

  const sizeOf = m => [m.videoWidth || m.naturalWidth || m.width, m.videoHeight || m.naturalHeight || m.height]
  function upload() {
    const [w, h] = sizeOf(media), k = Math.min(1, gl.getParameter(gl.MAX_TEXTURE_SIZE) / Math.max(w, h))
    let pixels = media
    if (k < 1) { // a phone photo can be larger than the GPU accepts
      pixels = Object.assign(document.createElement('canvas'), { width: Math.floor(w * k), height: Math.floor(h * k) })
      pixels.getContext('2d').drawImage(media, 0, 0, pixels.width, pixels.height)
    }
    gl.activeTexture(gl.TEXTURE1)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pixels) }
    finally {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    }
    gl.generateMipmap(gl.TEXTURE_2D)
    lodShift = Math.log2(k)
    dirty = false
  }

  function draw(dt = 0) {
    if (dead || !tone || gl.isContextLost()) return
    const dpr = Math.min(devicePixelRatio || 1, 2)
    const W = Math.max(1, Math.round(canvas.clientWidth * dpr)), H = Math.max(1, Math.round(canvas.clientHeight * dpr))
    if (canvas.width !== W || canvas.height !== H) {
      const w = canvas.clientWidth, h = canvas.clientHeight
      canvas.width = W
      canvas.height = H
      // A canvas with no CSS size takes it from these attributes, so it would grow every frame.
      if (canvas.clientWidth !== w) canvas.style.width = w + 'px'
      if (canvas.clientHeight !== h) canvas.style.height = h + 'px'
    }
    const cell = Math.max(1, Math.round(o.cell * dpr)) // whole device pixels, or the pattern shows moire
    const cols = Math.ceil(W / cell), rows = Math.ceil(H / cell)
    const ox = Math.floor((W - cols * cell) / 2), oy = Math.floor((H - rows * cell) / 2)

    if (media && (dirty || live())) upload()
    gl.activeTexture(gl.TEXTURE0)
    if (grid !== cols + 'x' + rows) {
      for (const unit of [0, 5, 6, 7]) {
        gl.activeTexture(gl.TEXTURE0 + unit)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      }
      morph = 1
      grid = cols + 'x' + rows
    }

    const shared = ({ u }) => {
      gl.uniform2f(u('u_res'), W, H)
      gl.uniform2f(u('u_origin'), ox, oy)
      gl.uniform1f(u('u_cell'), cell)
      gl.uniform1f(u('u_time'), time)
    }

    const t = tone.u
    gl.useProgram(tone.p)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex.grid, 0)
    gl.viewport(0, 0, cols, rows)
    shared(tone)
    gl.uniform1i(t('u_src'), 1)
    gl.uniform1i(t('u_land'), 2)
    if (media) gl.uniform2f(t('u_srcSize'), ...sizeOf(media))
    gl.uniform1f(t('u_lod'), lodShift)
    gl.uniform2f(t('u_pointer'), pointer.x * dpr, pointer.y * dpr)
    gl.uniform1f(t('u_hover'), o.hover * pointer.on)
    gl.uniform1f(t('u_ripple'), o.ripple)
    for (let i = 0; i < 4; i++) gl.uniform3f(t(`u_waves[${i}]`), (waves[i]?.x ?? 0) * dpr, (waves[i]?.y ?? 0) * dpr, waves[i]?.age ?? -1)
    for (const k of ['brightness', 'contrast', 'gamma', 'sharpen', 'zoom']) gl.uniform1f(t('u_' + k), o[k])
    gl.uniform3fv(t('u_weights'), o.weights)
    gl.uniform1i(t('u_invert'), +o.invert)
    gl.uniform1i(t('u_contain'), +(o.fit === 'contain'))
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    // While a morph runs, two slots alternate and the third stays held.
    const last = now, held = (morph < 1 ? hold : -1)
    do now = (now + 1) % 3; while (now === held)
    const f = fx.u
    gl.useProgram(fx.p)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex['fx' + now], 0)
    gl.uniform1i(f('u_raw'), 0)
    gl.uniform1i(f('u_prev'), 5 + last)
    gl.uniform1i(f('u_held'), 5 + (held < 0 ? last : held))
    gl.uniform1f(f('u_edge'), o.edge)
    gl.uniform1f(f('u_keep'), shown && !still.matches && o.trail ? Math.min(o.trail, .995) ** (dt * 60) : 0)
    gl.uniform2f(f('u_drift'), o.drift[0] * dt * 60, -o.drift[1] * dt * 60)
    gl.uniform1f(f('u_morph'), morph)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    shown = true

    if (KERNELS[o.algorithm]) {
      // shortcut: synchronous readback, move diffusion to a worker if full-screen cells under 3px drop frames
      const px = new Uint8Array(cols * rows * 4), ink = new Float32Array(cols * rows), n = o.colors.length - 1
      gl.readPixels(0, 0, cols, rows, gl.RGBA, gl.UNSIGNED_BYTE, px)
      for (let i = 0; i < ink.length; i++) ink[i] = px[i * 4 + 3] / 255
      const out = diffuse(ink, cols, rows, n, o.algorithm, o.intensity)
      for (let i = 0; i < ink.length; i++) px[i * 4 + 3] = out[i] / n * 255
      gl.activeTexture(gl.TEXTURE0) // the raw slot is free by now, and trails must not see dithered ink
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RGBA, gl.UNSIGNED_BYTE, px)
    }
    if (o.algorithm === 'blue' && !blueReady) {
      gl.activeTexture(gl.TEXTURE3)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 64, 64, 0, gl.RED, gl.UNSIGNED_BYTE, Uint8Array.from(blueNoise(64), r => r >> 4))
      blueReady = true
    }
    const glyphCount = o.shape === 'glyph' || o.shape === 'number' ? buildGlyphs() : 1

    const m = mark.u
    gl.useProgram(mark.p)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, W, H)
    shared(mark)
    gl.uniform1i(m('u_grid'), KERNELS[o.algorithm] ? 0 : 5 + now)
    gl.uniform1i(m('u_blue'), 3)
    gl.uniform1i(m('u_glyphs'), 4)
    gl.uniform4fv(m('u_colors'), palette)
    gl.uniform4fv(m('u_accent'), accent)
    gl.uniform1i(m('u_count'), o.colors.length)
    gl.uniform1i(m('u_algorithm'), ALGORITHMS.indexOf(o.algorithm))
    gl.uniform1i(m('u_shape'), SHAPES.indexOf(o.shape))
    gl.uniform1i(m('u_glyphCount'), glyphCount)
    for (const k of ['fill', 'intensity', 'sparkle']) gl.uniform1f(m('u_' + k), o[k])
    gl.uniform1i(m('u_grow'), +o.grow)
    gl.uniform1i(m('u_original'), +(o.original && !!media))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  function frame(at) {
    raf = 0
    const dt = Math.min((at - last) / 1000, .1)
    last = at
    if (morph < 1) morph = Math.min(1, morph + dt / (o.morph || .001))
    waves = waves.filter(w => (w.age += dt) < 2.5)
    if (moving()) time += dt * o.speed
    pointer.on += (pointer.target - pointer.on) * Math.min(1, dt * 8)
    const settling = morph < 1 || waves.length || (o.hover && Math.abs(pointer.target - pointer.on) > .005)
    draw(dt)
    if (visible && (moving() || settling)) raf = requestAnimationFrame(frame)
  }
  function wake() {
    if (dead || raf || !visible) return
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }

  const place = e => {
    const r = canvas.getBoundingClientRect()
    return { x: e.clientX - r.left - r.width / 2, y: r.height / 2 - (e.clientY - r.top) }
  }
  const onMove = e => {
    if (!o.hover) return
    Object.assign(pointer, place(e), { target: 1 })
    wake()
  }
  const onDown = e => {
    if (!o.ripple || still.matches) return
    waves = [...waves.slice(-3), { ...place(e), age: 0 }]
    wake()
  }
  const onLeave = () => { pointer.target = 0; if (o.hover) wake() }
  const onLost = e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; tone = null }
  const onRestored = () => { setup(); load().catch(console.error) }
  const onMotion = () => { syncVideo(); wake() }
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)
  still.addEventListener('change', onMotion)
  const sizes = new ResizeObserver(wake)
  sizes.observe(canvas)
  const views = new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting
    syncVideo()
    wake()
  })
  views.observe(canvas)

  applyOptions()
  setup()
  const api = {
    /** Resolves when the current source is on screen; rejects if it cannot load. */
    ready: null,
    get options() { return { ...o } },
    set(next) {
      if (dead) return api
      const merged = { ...o, ...next }
      check(merged)
      const before = o
      o = merged
      try { applyOptions() } catch (e) { o = before; applyOptions(); throw e }
      if (o.source !== before.source) api.ready = load()
      if (media instanceof HTMLCanvasElement) dirty = true // it may have been redrawn since
      syncVideo()
      wake()
      return api
    },
    /** Current frame as a PNG blob. */
    snapshot() {
      draw()
      return new Promise((ok, no) => canvas.toBlob(b => b ? ok(b) : no(new Error('ditherlab: snapshot failed'))))
    },
    /** Current frame as an SVG string, one path per colour. Not for `glyph` or `number`. */
    svg() {
      if (SHAPES.indexOf(o.shape) > 3) throw new Error('ditherlab: svg() draws square, dot, diamond and plus only')
      draw()
      const dpr = Math.min(devicePixelRatio || 1, 2), cell = Math.max(1, Math.round(o.cell * dpr)), W = canvas.width, H = canvas.height
      const [cols, rows] = grid.split('x').map(Number), px = new Uint8Array(W * H * 4), ink = new Uint8Array(cols * rows * 4)
      gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px)
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
      gl.readPixels(0, 0, cols, rows, gl.RGBA, gl.UNSIGNED_BYTE, ink)
      const ox = Math.floor((W - cols * cell) / 2), oy = Math.floor((H - rows * cell) / 2), n = v => +(v / dpr).toFixed(2)
      const css = c => c[3] ? `rgb(${[0, 1, 2].map(i => Math.min(255, Math.round(c[i] / c[3] * 255))).join(' ')} / ${+(c[3] / 255).toFixed(3)})` : 'none'
      const paper = css(rgba(o.colors[0]).map(v => Math.round(v * 255))), paths = {}
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const cx = ox + (x + .5) * cell, cy = oy + (y + .5) * cell
        const at = (clampTo(cy, H) * W + clampTo(cx, W)) * 4, c = css(px.subarray(at, at + 4))
        if (c === 'none' || c === paper) continue
        const size = o.fill * (o.grow ? Math.sqrt(ink[(y * cols + x) * 4 + 3] / 255) * (o.shape === 'dot' ? 1.2 : 1) : 1) * cell / 2
        const X = n(cx), Y = n(H - cy), r = n(size), k = n(size / 3), d = n(size / .75)
        paths[c] = (paths[c] ?? '') + {
          square: `M${n(cx - size)} ${n(H - cy - size)}h${n(size * 2)}v${n(size * 2)}h${-n(size * 2)}z`,
          dot: `M${n(cx - size)} ${Y}a${r} ${r} 0 1 0 ${n(size * 2)} 0a${r} ${r} 0 1 0 ${-n(size * 2)} 0z`,
          diamond: `M${X} ${n(H - cy - size / .75)}l${d} ${d}l${-d} ${d}l${-d} ${-d}z`,
          plus: `M${n(cx - size / 3)} ${n(H - cy - size)}h${2 * k}v${n(size * 2 / 3)}h${n(size * 2 / 3)}v${2 * k}h${-n(size * 2 / 3)}v${n(size * 2 / 3)}h${-2 * k}v${-n(size * 2 / 3)}h${-n(size * 2 / 3)}v${-2 * k}h${n(size * 2 / 3)}z`,
        }[o.shape]
      }
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(W)} ${n(H)}"><rect width="100%" height="100%" fill="${paper}"/>`
        + Object.entries(paths).map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('') + '</svg>'
    },
    /** Record the canvas for some seconds. Resolves to a video blob. */
    async record(seconds = 5, bitsPerSecond = 16e6) {
      const stream = canvas.captureStream(60), parts = [], tape = new MediaRecorder(stream, { videoBitsPerSecond: bitsPerSecond })
      tape.ondataavailable = e => parts.push(e.data)
      const done = new Promise((ok, no) => { tape.onstop = ok; tape.onerror = e => no(e.error) })
      tape.start()
      wake() // a still picture needs one new frame to have anything to record
      setTimeout(() => tape.stop(), seconds * 1000)
      await done
      stream.getTracks().forEach(t => t.stop())
      return new Blob(parts, { type: tape.mimeType })
    },
    destroy() {
      if (dead) return
      dead = true
      cancelAnimationFrame(raf)
      sizes.disconnect()
      views.disconnect()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      still.removeEventListener('change', onMotion)
      release()
      for (const t of Object.values(tex)) gl.deleteTexture(t)
      gl.deleteFramebuffer(fbo)
      gl.deleteProgram(mark.p)
      gl.deleteProgram(fx.p)
      if (tone) gl.deleteProgram(tone.p)
    },
  }
  api.ready = load()
  return api
}

/** Turn element attributes into options, typed by the matching default. */
export function parseAttributes(attrs) {
  const out = {}
  for (const [name, value] of Object.entries(attrs)) {
    if (!Object.hasOwn(defaults, name)) continue
    const like = defaults[name]
    if (Array.isArray(like)) {
      const parts = value.split(/,(?![^(]*\))/).map(s => s.trim()) // commas inside rgb() stay put
      out[name] = typeof like[0] === 'number' ? parts.map(Number) : parts
    } else if (typeof like === 'number') out[name] = Number(value)
    else if (typeof like === 'boolean') out[name] = value !== 'false'
    else out[name] = value
  }
  return out
}

// <dither-lab preset="liquidity" cell="20"></dither-lab>
if (globalThis.customElements && !customElements.get('dither-lab')) {
  customElements.define('dither-lab', class extends HTMLElement {
    static observedAttributes = ['preset', 'alt', ...Object.keys(defaults)]
    #read() {
      const attrs = Object.fromEntries([...this.attributes].map(a => [a.name, a.value]))
      return { ...defaults, ...presets[attrs.preset], ...parseAttributes(attrs) }
    }
    #label() {
      const alt = this.getAttribute('alt')
      if (alt) { this.canvas.setAttribute('role', 'img'); this.canvas.setAttribute('aria-label', alt); this.canvas.removeAttribute('aria-hidden') }
      else { this.canvas.removeAttribute('role'); this.canvas.setAttribute('aria-hidden', 'true') }
    }
    #watch() {
      this.instance.ready.catch(error => {
        console.error(error)
        this.dispatchEvent(new CustomEvent('error', { detail: error }))
      })
    }
    connectedCallback() {
      const root = this.shadowRoot ?? this.attachShadow({ mode: 'open' })
      root.innerHTML = '<style>:host{display:block;min-height:1px}canvas{display:block;width:100%;height:100%}</style><canvas></canvas>'
      this.canvas = root.querySelector('canvas')
      this.#label()
      this.instance = dither(this.canvas, this.#read())
      this.#watch()
    }
    disconnectedCallback() { this.instance?.destroy(); this.instance = null }
    attributeChangedCallback(name) {
      if (!this.instance) return
      if (name === 'alt') return this.#label()
      const before = this.instance.ready
      this.instance.set(this.#read())
      if (this.instance.ready !== before) this.#watch()
    }
  })
}

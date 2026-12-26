import { bytes, clamp, DitherElement } from './base.js'
import { HASH, NOISE } from '../glsl.js'

const KINDS = {
  marbles: () => import('./shaders/marbles.js'),
  bangles: () => import('./shaders/bangles.js'),
  prism: () => import('./shaders/prism.js'),
  bubbles: () => import('./shaders/bubbles.js'),
  chai: () => import('./shaders/chai.js'),
  monsoon: () => import('./shaders/monsoon.js'),
  silk: () => import('./shaders/silk.js'),
  ebru: () => import('./shaders/ebru.js'),
  aurora: () => import('./shaders/aurora.js'),
  lanterns: () => import('./shaders/lanterns.js'),
  eclipse: () => import('./shaders/eclipse.js'),
  jali: () => import('./shaders/jali.js'),
  kites: () => import('./shaders/kites.js'),
  origami: () => import('./shaders/origami.js'),
  truckart: () => import('./shaders/truckart.js'),
  ralli: () => import('./shaders/ralli.js'),
  cubes: () => import('./shaders/cubes.js'),
  stepwell: () => import('./shaders/stepwell.js'),
  bricks: () => import('./shaders/bricks.js'),
  honey: () => import('./shaders/honey.js'),
  fireflies: () => import('./shaders/fireflies.js'),
  starlings: () => import('./shaders/starlings.js'),
  sparkler: () => import('./shaders/sparkler.js'),
  puddle: () => import('./shaders/puddle.js'),
}
const SHAPES = ['square', 'dot', 'glyph'], CELLS = [3, 6, 10], GLYPHS = ' .:-=+*#%@'

const HEAD = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 size, origin;
uniform float cell;
uniform vec3 C0, C1, C2, C3;
out vec4 o;
`
// Runs once per dot, so even a full page needs only as many steps as it has dots.
// p is centred, y up, -1..1 on the short side. A is how far p reaches each way. C0 is the background, C1 to C3 the inks.
const paint = glsl => `${HEAD}
uniform vec2 mouse;
uniform float time, push;
#define A (size / min(size.x, size.y))
${HASH}${NOISE}
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
vec4 hex(vec2 p) { // place inside the nearest hexagon, then its centre
  vec2 r = vec2(1, 1.7320508), h = r * .5, a = mod(p, r) - h, b = mod(p - h, r) - h, g = dot(a, a) < dot(b, b) ? a : b;
  return vec4(g, p - g);
}
${glsl}
void main() {
  vec2 px = gl_FragCoord.xy * cell + origin - size * .5, away = px - mouse;
  float side = min(size.x, size.y) * .5, d = length(away) / side;
  px -= away * push * .4 * exp(-d * d * 9.);
  o = vec4(clamp(scene(px / side, time), 0., 1.), 1);
}`
const MARK = `${HEAD}
uniform sampler2D grid, glyphs;
uniform int shape;
uniform float levels;
float bayer(ivec2 p) {
  int v = 0;
  for (int i = 0; i < 3; i++) { int x = (p.x >> i) & 1, y = (p.y >> i) & 1; v |= (((x ^ y) << 1) | y) << (2 * (2 - i)); }
  return (float(v) + .5) / 64.;
}
void main() {
  vec2 q = (gl_FragCoord.xy - origin) / cell, f = fract(q);
  vec3 c = texelFetch(grid, ivec2(q), 0).rgb;
  // Steps are counted from the background, so an empty background stays flat instead of speckled
  if (shape == 0) { o = vec4(clamp(C0 + floor((c - C0) * (levels - 1.) + bayer(ivec2(q)) * .98 + .005) / (levels - 1.), 0., 1.), 1); return; }
  float k = clamp(length(c - C0) * 1.15, 0., 1.); // how far this dot is from the background
  vec3 ink = clamp(C0 + (c - C0) * min(1. / max(k, .01), 1.7), 0., 1.);
  float cover = shape == 1
    ? smoothstep(sqrt(k) * 1.1 + 1. / cell, sqrt(k) * 1.1 - 1. / cell, length(f - .5) * 2.) * step(.03, k)
    : textureGrad(glyphs, vec2((min(floor(k * 10.), 9.) + f.x) / 10., 1. - f.y), vec2(.1 / cell, 0), vec2(0, 1. / cell)).a;
  o = vec4(mix(C0, ink, cover), 1);
}`

// Every shader on a page shares one WebGL context, because browsers allow only a few.
let shared
function start() {
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true })
  if (!gl) return null
  const build = text => {
    const p = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, `#version 300 es
void main() { gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1., 0, 1); }`], [gl.FRAGMENT_SHADER, text]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(p, s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('dheet: shader failed to compile\n' + gl.getShaderInfoLog(s))
    }
    gl.linkProgram(p)
    return { p, u: new Proxy({}, { get: (all, name) => all[name] ??= gl.getUniformLocation(p, name) }) }
  }
  const texture = (unit, filter) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, unit ? gl.LINEAR : gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    return t
  }
  const letters = Object.assign(document.createElement('canvas'), { width: 640, height: 64 }), x = letters.getContext('2d')
  x.font = '700 58px ui-monospace, Menlo, monospace'
  x.textAlign = 'center'; x.textBaseline = 'middle'
  ;[...GLYPHS].forEach((g, i) => x.fillText(g, i * 64 + 32, 34))
  texture(1, gl.LINEAR_MIPMAP_LINEAR)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, letters)
  gl.generateMipmap(gl.TEXTURE_2D)
  const grid = texture(0, gl.NEAREST), fbo = gl.createFramebuffer()
  return { canvas, gl, grid, fbo, mark: build(MARK), build, programs: new Map(), cols: 0, rows: 0 }
}

/** A moving background in full colour, drawn in dots. Pick one with `kind`. `colors` takes a background and three inks. */
export class DitherShader extends DitherElement {
  static attrs = ['kind', 'colors', 'speed', 'levels']
  static live = true
  static css = ':host { height: 420px; }'
  static kinds = Object.keys(KINDS)
  /** The colours and GLSL behind a kind. */
  static async load(kind) {
    if (!Object.hasOwn(KINDS, kind)) throw new Error(`dheet: there is no shader "${kind}". Use ${Object.keys(KINDS).join(', ')}`)
    return (await KINDS[kind]()).default
  }
  clock = 4
  describe() { return ['img', `Moving background: ${this.getAttribute('kind') ?? 'silk'}`] }
  /** The art is a separate file. paint() asks for it, so a page only loads the ones people scroll to. */
  changed(name) { if (name === 'kind') this.ask = null }
  async #load() {
    const ask = this.ask = {}, kind = this.getAttribute('kind') ?? 'silk'
    try {
      const art = await DitherShader.load(kind)
      if (ask !== this.ask) return // the kind changed again while this one was loading
      Object.assign(this, { art, name: kind })
      this.wake()
    } catch (error) { if (ask === this.ask) this.#fail(error) }
  }
  #fail(error) {
    this.art = null
    console.error(error)
    this.dispatchEvent(new CustomEvent('error', { detail: error }))
  }
  paint() {
    if (!this.ask) this.#load()
    const { canvas, g, art } = this, dpr = Math.min(devicePixelRatio || 1, 2), W = Math.round(canvas.clientWidth * dpr), H = Math.round(canvas.clientHeight * dpr)
    if (!W || !H || !art) return
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
    this.cols = W; this.rows = H // the pointer is measured in these
    if (!this.still) this.clock += this.dt * this.num('speed', 1)
    const push = this.ease('push', this.over && !this.still ? 1 : 0, 7), given = this.list('colors').filter(c => CSS.supports('color', c))
    const colors = art.colors.map((c, i) => given[i] ?? c)
    if (shared?.gl.isContextLost()) shared = undefined
    if (shared === undefined) shared = start()
    if (!shared) { // no WebGL2: a still blend of the same colours
      const fill = g.createLinearGradient(0, 0, W, H)
      colors.forEach((c, i) => fill.addColorStop(i / 3, c))
      g.fillStyle = fill; g.fillRect(0, 0, W, H)
      return
    }
    const { gl, canvas: out, grid, fbo, mark, programs } = shared
    if (!programs.has(this.name)) {
      try { programs.set(this.name, shared.build(paint(art.glsl))) } catch (error) { return this.#fail(error) }
    }
    const run = programs.get(this.name), shape = Math.max(0, SHAPES.indexOf(this.getAttribute('shape')))
    const cell = Math.max(1, Math.round(Math.max(1, this.num('cell', CELLS[shape])) * dpr)), cols = Math.ceil(W / cell), rows = Math.ceil(H / cell)
    if (out.width < W || out.height < H) { out.width = Math.max(out.width, W); out.height = Math.max(out.height, H) }
    gl.activeTexture(gl.TEXTURE0)
    if (shared.cols < cols || shared.rows < rows) {
      shared.cols = Math.max(shared.cols, cols); shared.rows = Math.max(shared.rows, rows)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, shared.cols, shared.rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    }
    const common = ({ p, u }) => {
      gl.useProgram(p)
      gl.uniform2f(u.size, W, H)
      gl.uniform2f(u.origin, Math.floor((W - cols * cell) / 2), Math.floor((H - rows * cell) / 2))
      gl.uniform1f(u.cell, cell)
      colors.forEach((c, i) => { const [r, g, b] = bytes(c); gl.uniform3f(u['C' + i], r / 255, g / 255, b / 255) })
      return u
    }
    let u = common(run)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, grid, 0)
    gl.viewport(0, 0, cols, rows)
    gl.uniform2f(u.mouse, this.px - W / 2, H / 2 - this.py)
    gl.uniform1f(u.time, this.clock)
    gl.uniform1f(u.push, push)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    u = common(mark)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, W, H)
    gl.uniform1i(u.grid, 0)
    gl.uniform1i(u.glyphs, 1)
    gl.uniform1i(u.shape, shape)
    gl.uniform1f(u.levels, clamp(Math.round(this.num('levels', 4)), 2, 16))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    g.drawImage(out, 0, out.height - H, W, H, 0, 0, W, H)
  }
}

DitherShader.register('dither-shader')

import { clamp, DitherElement } from './base.js'
import { HIGH, kit, WIDE } from './scenes/kit.js'

const PLACES = {
  coast: () => import('./scenes/coast.js'),
  egypt: () => import('./scenes/egypt.js'),
  kyoto: () => import('./scenes/kyoto.js'),
  rome: () => import('./scenes/rome.js'),
  petra: () => import('./scenes/petra.js'),
  maya: () => import('./scenes/maya.js'),
  santorini: () => import('./scenes/santorini.js'),
  agra: () => import('./scenes/agra.js'),
  wall: () => import('./scenes/wall.js'),
  castle: () => import('./scenes/castle.js'),
  venice: () => import('./scenes/venice.js'),
  paris: () => import('./scenes/paris.js'),
  istanbul: () => import('./scenes/istanbul.js'),
  holland: () => import('./scenes/holland.js'),
  fjord: () => import('./scenes/fjord.js'),
  alps: () => import('./scenes/alps.js'),
  savanna: () => import('./scenes/savanna.js'),
  newyork: () => import('./scenes/newyork.js'),
  quaid: () => import('./scenes/quaid.js'),
  mars: () => import('./scenes/mars.js'),
}

// Every scene on a page shares one WebGL context, because browsers allow only a few.
let shared
const VERTEX = `#version 300 es
precision highp float;
uniform sampler2D art;
uniform vec2 size, mouse;
uniform vec4 crop, ink;
uniform float gap, time, grow, fade, push, mono, night, pale;
uniform int cols;
out vec4 tint;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec2 id = vec2(gl_VertexID % cols, gl_VertexID / cols);
  float a = hash(id + 1.7), b = hash(id + 9.2), c = hash(id + 23.1);
  vec2 p = (id + vec2(mod(id.y, 2.) * .5, 0) + (vec2(a, b) - .5) * .8) * gap * vec2(1, .87), at = p / size;
  vec4 paint = texture(art, crop.xy + at * crop.zw);
  float light = dot(paint.rgb, vec3(.3, .59, .11));
  float there = paint.a * smoothstep(0., fade + .001, at.y - .04 * c) * mix(1., mix(smoothstep(1., .18, light), smoothstep(.12, .85, light), pale), mono);
  // Dots arrive from below, each in its own time
  float k = clamp((grow * 1.5 - (1. - at.y) * .8 - c * .3) / .4, 0., 1.);
  k = 1. - pow(1. - k, 3.);
  p += (1. - k) * vec2(a - .5, b - .2) * gap * 34.;
  p += vec2(sin(time * 1.3 + a * 40.), cos(time * 1.1 + b * 40.)) * gap * .09;
  vec2 far = p - mouse;
  float near = push * exp(-dot(far, far) / (gap * gap * 420.));
  p += normalize(far + .01) * near * gap * 9.;
  bool shown = k > 0. && there > b * .96 + .02;
  gl_Position = shown ? vec4(p / size * vec2(2, -2) + vec2(-1, 1), 0, 1) : vec4(2, 2, 2, 1);
  gl_PointSize = max(1., gap * (.86 + .42 * a) * k);
  float shine = smoothstep(.42, .68, min(paint.r, paint.b) - paint.g) * night;
  vec3 dusk = mix(vec3(light), paint.rgb, .8) * vec3(.5, .56, .86) + vec3(.02, .03, .07);
  vec3 lamp = mix(vec3(.93, .95, 1.), vec3(1., .8, .42), smoothstep(.8, .95, paint.r));
  vec3 seen = mix(mix(paint.rgb, dusk, night), lamp, shine) * (.94 + .13 * c);
  tint = vec4(mix(clamp(seen, 0., 1.), ink.rgb, mono), 1);
}`
const FRAGMENT = `#version 300 es
precision mediump float;
in vec4 tint;
out vec4 color;
void main() { float d = length(gl_PointCoord - .5); color = tint * smoothstep(.5, .4, d); }`
function start() {
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const s = gl.createShader(type)
    gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error('dheet: ' + gl.getProgramInfoLog(program)); return null }
  gl.useProgram(program)
  gl.bindVertexArray(gl.createVertexArray())
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  const u = new Proxy({}, { get: (all, name) => all[name] ??= gl.getUniformLocation(program, name) })
  return { canvas, gl, u }
}
const surface = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d') }

/** A living landscape made of dots. Pick a place with `kind`, or give your own picture with `src`. Dark pages see it at night. */
export class DitherScene extends DitherElement {
  static attrs = ['kind', 'src', 'night', 'fade', 'focus', 'mono']
  static live = true
  static css = ':host { height: 420px; }'
  static places = Object.keys(PLACES)
  grown = 0
  describe() { return ['img', this.getAttribute('src') ? 'Landscape' : `Landscape: ${this.getAttribute('kind') ?? 'coast'}`] }
  /** The art is a separate file. paint() asks for it, so a page only loads the ones people scroll to. */
  changed(name) { if (name === 'kind' || name === 'src') this.ask = null }
  async #load() {
    const ask = this.ask = {}, src = this.getAttribute('src'), kind = this.getAttribute('kind') ?? 'coast'
    let place, art
    try {
      if (src) {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.src = src
        await img.decode()
        const s = Math.min(1, 1600 / Math.max(img.width, img.height))
        art = surface(Math.round(img.width * s), Math.round(img.height * s))
        art.drawImage(img, 0, 0, art.canvas.width, art.canvas.height)
      } else {
        if (!Object.hasOwn(PLACES, kind)) throw new Error(`dheet: there is no scene "${kind}". Use ${Object.keys(PLACES).join(', ')}`)
        place = (await PLACES[kind]()).default
      }
    } catch (error) {
      if (ask === this.ask) this.dispatchEvent(new CustomEvent('error', { detail: error }))
      return
    }
    if (ask !== this.ask) return // the kind changed again while this one was loading
    Object.assign(this, { place, art, ready: true, mix: null, light: null, grown: 0 })
    this.wake()
  }
  /** Paint the place again when day turns to night or back. */
  #light(dark, W) {
    const px = W > 900 ? 6 : 3, light = `${dark} ${px}` // small elements get a small picture
    if (this.light === light) return
    Object.assign(this, { light, dark, fresh: true })
    if (!this.place) return
    this.art = surface(WIDE * px, HIGH * px)
    this.mix = surface(WIDE * px, HIGH * px)
    this.brush = kit(this.mix, 1, false, px)
    this.zoom = px
    this.art.scale(px, px)
    this.place.paint(kit(this.art, 7, dark, px))
  }
  /** Play the entrance again. */
  replay() { this.grown = 0; this.wake() }
  disconnectedCallback() {
    super.disconnectedCallback()
    if (this.tex) this.from.gl.deleteTexture(this.tex)
    this.tex = null
  }
  paint() {
    if (!this.ask) this.#load()
    const { canvas, g } = this, dpr = Math.min(devicePixelRatio || 1, 2), W = Math.round(canvas.clientWidth * dpr), H = Math.round(canvas.clientHeight * dpr)
    if (!W || !H || !this.ready) return
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
    this.cols = W; this.rows = H // the pointer is measured in these
    this.grown = this.still ? 1 : Math.min(1, this.grown + this.dt / 2.4)
    const push = this.ease('push', this.over && !this.still ? 1 : 0, 7)
    // Boats, birds and glints are painted 15 times a second. The dots themselves move every frame.
    if (shared?.gl.isContextLost()) shared = undefined
    if (shared === undefined) shared = start()
    const ink = this.readInk(), mono = this.hasAttribute('mono'), night = this.getAttribute('night')
    this.#light(!!shared && !mono && !this.place?.dark && (night === 'on' || (night !== 'off' && this.pale)), W)
    let picture = this.art.canvas, changed = this.fresh
    if (this.mix) {
      const beat = Math.floor(this.t * 15)
      if (beat !== this.beat || this.fresh) {
        this.mix.setTransform(1, 0, 0, 1, 0, 0)
        this.mix.drawImage(this.art.canvas, 0, 0)
        this.mix.scale(this.zoom, this.zoom)
        this.place.live(this.brush, this.t)
        this.beat = beat
        changed = true
      }
      picture = this.mix.canvas
    }
    this.fresh = false
    // Fill the element, keep the ground at the bottom, and keep `focus` in view when the sides are cut
    const scale = Math.max(W / picture.width, H / picture.height), w = W / picture.width / scale, h = H / picture.height / scale
    const crop = [clamp(this.num('focus', this.place?.focus ?? .5) - w / 2, 0, 1 - w), 1 - h, w, h]
    g.clearRect(0, 0, W, H)
    if (!shared) { g.drawImage(picture, crop[0] * picture.width, crop[1] * picture.height, w * picture.width, h * picture.height, 0, 0, W, H); return }
    const { gl, u } = shared, out = shared.canvas
    if (out.width < W || out.height < H) { out.width = Math.max(out.width, W); out.height = Math.max(out.height, H) }
    if (this.from !== shared) { this.from = shared; this.tex = null }
    if (!this.tex) {
      gl.bindTexture(gl.TEXTURE_2D, this.tex = gl.createTexture())
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
      changed = true
    } else gl.bindTexture(gl.TEXTURE_2D, this.tex)
    if (changed) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture)
    const gap = Math.max(1.5, this.num('cell', 3)) * dpr, cols = Math.ceil(W / gap) + 1, rows = Math.ceil(H / gap / .87) + 1
    gl.viewport(0, 0, W, H)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(u.size, W, H)
    gl.uniform2f(u.mouse, this.px, this.py)
    gl.uniform4f(u.crop, ...crop)
    gl.uniform4f(u.ink, ink[0] / 255, ink[1] / 255, ink[2] / 255, 1)
    gl.uniform1f(u.gap, gap)
    gl.uniform1f(u.time, this.still ? 0 : this.t)
    gl.uniform1f(u.grow, this.grown)
    gl.uniform1f(u.fade, clamp(this.num('fade', this.place?.fade ?? .45)))
    gl.uniform1f(u.push, push)
    gl.uniform1f(u.mono, mono ? 1 : 0)
    gl.uniform1f(u.night, this.dark ? 1 : 0)
    gl.uniform1f(u.pale, this.pale ? 1 : 0)
    gl.uniform1i(u.cols, cols)
    gl.drawArrays(gl.POINTS, 0, cols * rows)
    g.drawImage(out, 0, out.height - H, W, H, 0, 0, W, H)
  }
}

DitherScene.register('dither-scene')

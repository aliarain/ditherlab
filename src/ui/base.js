// Shared base for the components. They paint with canvas 2D, not WebGL, so a page can hold hundreds.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16)

export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v
export const smooth = (a, b, v) => (v = clamp((v - a) / (b - a)), v * v * (3 - 2 * v))
export const mix = (a, b, k) => a + (b - a) * k
export const hash = (x, y = 0) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j)
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v)
}
export const fbm = (x, y) => noise(x, y) * .53 + noise(x * 2.1 + 5, y * 2.1) * .27 + noise(x * 4.3, y * 4.3 + 9) * .2
/** Distance from a point to a line segment. */
export function segment(x, y, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))
  return Math.hypot(x - ax - dx * k, y - ay - dy * k)
}
/** Is a point inside a polygon of [x, y] corners? */
export function within(x, y, points) {
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[i], [bx, by] = points[j]
    if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside
  }
  return inside
}
export const star = (cx, cy, r, turn = 0, tips = 5) => Array.from({ length: tips * 2 }, (_, i) => {
  const a = turn + i * Math.PI / tips, s = i % 2 ? r * .45 : r
  return [cx + Math.sin(a) * s, cy - Math.cos(a) * s]
})
/** "1,2; 3,4" as [[1, 2], [3, 4]]. Rows with anything but numbers are dropped. */
export const rows = text => (text ?? '').split(';').map(r => r.split(',').map(v => v.trim() === '' ? NaN : Number(v))).filter(r => r.every(Number.isFinite))
export const seedOf = text => [...text].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0, 2166136261) % 1e5

let pixel
const colors = new Map()
/** A CSS colour as four bytes. */
export function bytes(css) {
  if (colors.has(css)) return colors.get(css)
  pixel ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
  pixel.clearRect(0, 0, 1, 1)
  pixel.fillStyle = css
  pixel.fillRect(0, 0, 1, 1)
  if (colors.size > 99) colors.clear() // a colour transition can pass through hundreds
  const data = pixel.getImageData(0, 0, 1, 1).data
  colors.set(css, data)
  return data
}
const word = data => new Uint32Array(data.buffer)[0]

export const Base = globalThis.HTMLElement ?? class {} // lets a server import this file
export const define = (name, element) => { if (globalThis.customElements && !customElements.get(name)) customElements.define(name, element) }

/**
 * A subclass implements scene(w, h), called every frame, returning (x, y) => ink for each cell.
 * Ink is 0..1. A negative value paints the same amount in the accent colour.
 */
export class DitherElement extends Base {
  static attrs = []
  static observedAttributes = []
  static live = false     // true: animate all the time
  static lit = false      // true: ink is shadow, so swap it for light when the ink is lighter than the paper
  static fit = false      // true: stretch the grid by a hair to end exactly at the edges, for things with a border
  static focusable = false // true: the element itself takes focus, not a control inside it
  static css = ''
  static html = '<canvas></canvas>'
  /** Lists extra attributes and registers the tag. */
  static register(name) {
    this.observedAttributes = ['cell', 'label', 'shape', ...this.attrs]
    define(name, this)
  }

  v = {}
  t = 3
  px = 0
  py = 0
  over = false
  #raf = 0
  #last = 0
  #acc = 0
  #visible = false
  #stop
  #until = 0
  #tiny
  #cells

  constructor() {
    super()
    this.internals = this.attachInternals()
  }

  num(name, fallback = 0) {
    const raw = this.getAttribute(name), v = Number(raw)
    return raw === null || raw.trim() === '' || !Number.isFinite(v) ? fallback : v
  }
  list(name) { return (this.getAttribute(name) ?? '').split(',').map(s => s.trim()).filter(Boolean) }
  $(selector) { return this.shadowRoot.querySelector(selector) }

  /** Move a named value towards a target. Jumps there under reduced motion. */
  ease(key, target, rate = 10) {
    let v = this.v[key] ?? target
    v = this.still ? target : v + (target - v) * (1 - Math.exp(-rate * this.dt))
    if (Math.abs(target - v) < .002) v = target
    else this.busy = true
    return this.v[key] = v
  }
  /** Run a simulation step at a fixed rate, whatever the screen's refresh rate. */
  tick(hz, step) {
    this.#acc = Math.min(this.#acc + this.dt * hz, 4)
    while (this.#acc >= 1) { this.#acc--; step() }
  }

  describe() { return null }        // [role, label], when the element is not a native control
  inkColor(style) { return style.color }
  mounted() {}

  connectedCallback() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open', delegatesFocus: !this.constructor.focusable }).innerHTML = `<style>
        :host { display: block; position: relative; max-width: 100%; box-sizing: border-box; }
        :host([hidden]) { display: none; }
        canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
        input, button, label { margin: 0; }
        input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
        :focus-visible ~ canvas, button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
        ${this.constructor.css}</style>${this.constructor.html}`
      this.canvas = this.$('canvas')
      this.g = this.canvas.getContext('2d')
      this.mounted()
    }
    this.#stop = new AbortController()
    const on = { signal: this.#stop.signal }
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    this.still = media.matches
    media.addEventListener('change', () => { this.still = media.matches; this.wake() }, on)
    this.addEventListener('pointermove', e => {
      const r = this.canvas.getBoundingClientRect()
      this.px = (e.clientX - r.left) / r.width * this.cols
      this.py = (e.clientY - r.top) / r.height * this.rows
      this.over = true
      this.wake()
    }, on)
    this.addEventListener('pointerleave', () => { this.over = false; this.wake() }, on)
    // currentColor may change with a theme or a hover rule on the host
    this.addEventListener('transitionrun', () => this.wake(), on)
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => this.wake(), on)
    this.connected?.(on)
    const sizes = new ResizeObserver(() => this.wake()), views = new IntersectionObserver(list => {
      this.#visible = list.at(-1).isIntersecting
      this.wake()
    })
    sizes.observe(this.canvas)
    views.observe(this.canvas)
    this.#stop.signal.addEventListener('abort', () => { sizes.disconnect(); views.disconnect() })
    this.#announce()
  }
  disconnectedCallback() {
    this.#stop?.abort()
    cancelAnimationFrame(this.#raf)
    this.#raf = 0
  }
  attributeChangedCallback(name) {
    if (!this.shadowRoot) return
    this.changed?.(name)
    this.#announce()
    this.wake()
  }
  #announce() {
    const said = this.describe()
    if (!said) return
    this.internals.role = said[0]
    this.internals.ariaLabel = this.getAttribute('label') ?? said[1]
  }

  /** Repaint on the next frame. Call it after changing CSS colours from script. */
  wake() {
    this.#until = performance.now() + 400 // full frame rate while something is changing
    if (this.#raf || !this.#visible || !this.isConnected) return
    this.#last = performance.now()
    this.#raf = requestAnimationFrame(now => this.#frame(now))
  }
  #frame(now) {
    if (!this.#visible) { this.#raf = 0; return }
    // Ink grids look the same at 30 frames a second, for half the work
    if (now > this.#until && now - this.#last < 30) { this.#raf = requestAnimationFrame(n => this.#frame(n)); return }
    this.dt = clamp((now - this.#last) / 1000, 0, .1)
    this.#last = now
    this.#raf = 0
    this.busy = false
    if (!this.still) this.t += this.dt
    this.paint()
    if (this.busy || (this.constructor.live && !this.still)) this.#raf = requestAnimationFrame(n => this.#frame(n))
  }
  /** The ink as [r, g, b, a] bytes. Also notes whether it is pale, which means the page is dark. */
  readInk(ink = this.inkColor(getComputedStyle(this))) {
    const out = bytes(ink)
    this.pale = (out[0] * .299 + out[1] * .587 + out[2] * .114) / 255 > .6
    return out
  }
  /** Draws one frame. Most components only need scene(). */
  paint() {
    const { canvas, g } = this, dpr = Math.min(devicePixelRatio || 1, 2)
    const W = Math.round(canvas.clientWidth * dpr), H = Math.round(canvas.clientHeight * dpr)
    if (!W || !H) return
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
    const size = this.size = Math.max(1, Math.round(this.num('cell', this.constructor.cell ?? 3) * dpr))
    const count = this.constructor.fit ? Math.round : Math.ceil
    this.cols = Math.max(1, count(W / size))
    this.rows = Math.max(1, count(H / size))
    const style = getComputedStyle(this), ink = this.inkColor(style)
    const accent = style.getPropertyValue('--dither-accent').trim() || ink, inkBytes = this.readInk(ink)
    const draw = this.scene(this.cols, this.rows), swap = this.constructor.lit && this.pale
    const tone = swap ? (x, y) => { const v = draw(x, y); return v > 0 ? Math.max(0, 1.02 - v) : v } : draw
    const { cols, rows } = this
    g.clearRect(0, 0, W, H)
    if (this.getAttribute('shape') === 'dot') {
      const inked = new Path2D(), hot = new Path2D()
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const v = tone(x, y)
        if (Math.abs(v) <= BAYER[(y & 3) * 4 + (x & 3)]) continue
        const path = v < 0 ? hot : inked
        path.moveTo((x + .92) * size, (y + .5) * size)
        path.arc((x + .5) * size, (y + .5) * size, size * .42, 0, 7)
      }
      g.fillStyle = ink
      g.fill(inked)
      g.fillStyle = accent
      g.fill(hot)
      return
    }
    // One pixel a cell, scaled up without smoothing. Much cheaper than drawing thousands of squares.
    const tiny = this.#tiny ??= document.createElement('canvas').getContext('2d')
    if (tiny.canvas.width !== cols || tiny.canvas.height !== rows) { tiny.canvas.width = cols; tiny.canvas.height = rows; this.#cells = null }
    const image = this.#cells ??= tiny.createImageData(cols, rows), out = new Uint32Array(image.data.buffer), dark = word(inkBytes), hot = word(bytes(accent))
    for (let y = 0, i = 0; y < rows; y++) for (let x = 0; x < cols; x++, i++) {
      const v = tone(x, y)
      out[i] = Math.abs(v) > BAYER[(y & 3) * 4 + (x & 3)] ? v < 0 ? hot : dark : 0
    }
    tiny.putImageData(image, 0, 0)
    g.imageSmoothingEnabled = false
    g.drawImage(tiny.canvas, 0, 0, this.constructor.fit ? W : cols * size, this.constructor.fit ? H : rows * size)
  }
}

/** Base for native inputs wrapped in ink. The real input stays on top, so keyboards and screen readers work. */
export class DitherControl extends DitherElement {
  static formAssociated = true
  get input() { return this.shadowRoot?.querySelector('input') }
  get name() { return this.getAttribute('name') }
  get form() { return this.internals.form }
  mounted() {
    this.reset()
    this.input.addEventListener('input', () => { this.store(); this.wake() })
    // `change` does not leave a shadow root by itself
    this.input.addEventListener('change', () => this.dispatchEvent(new Event('change', { bubbles: true })))
  }
  changed(name) {
    const { value, checked } = this.input
    this.reset()
    if (name === 'value' || name === 'checked' || this.input.type === 'file') return
    // Any other attribute keeps what the person has entered
    this.input.value = value
    this.input.checked = checked
    this.store()
  }
  formResetCallback() { this.reset(); this.wake() }
  formDisabledCallback(off) { if (this.input) this.input.disabled = off }
  reset() {
    this.input.setAttribute('aria-label', this.getAttribute('label') ?? '')
    this.input.disabled = this.hasAttribute('disabled')
    this.fill()
    this.store()
  }
}

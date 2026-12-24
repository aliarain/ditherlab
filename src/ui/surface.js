import { dither } from '../index.js'
import { Base, DitherElement, clamp, define, fbm, hash, noise, smooth, star, within } from './base.js'

/** One line of large text in ink. Changing `text` dissolves the old words into the new. */
export class DitherText extends DitherElement {
  static attrs = ['text']
  static cell = 2
  static css = ':host { display: inline-block; white-space: pre; line-height: 1.1; } span { visibility: hidden; }'
  static html = '<span></span><canvas></canvas>'
  mounted() { this.old = ''; this.now = this.$('span').textContent = this.getAttribute('text') ?? ''; this.v.k = 0 }
  changed(name) {
    if (name !== 'text') return
    this.old = this.now
    this.now = this.$('span').textContent = this.getAttribute('text') ?? ''
    this.v.k = 0
  }
  describe() { return ['img', this.getAttribute('text') ?? ''] }
  mask(text, w, h, font) {
    const c = this.pad ??= document.createElement('canvas')
    c.width = w; c.height = h
    const x = c.getContext('2d', { willReadFrequently: true })
    x.font = font
    x.letterSpacing = this.spacing
    x.textBaseline = 'middle'
    x.fillText(text, 0, h * .53)
    return x.getImageData(0, 0, w, h).data
  }
  scene(w, h) {
    const s = getComputedStyle(this), scale = w / this.canvas.clientWidth
    const font = `${s.fontStyle} ${s.fontWeight} ${parseFloat(s.fontSize) * scale}px ${s.fontFamily}`
    this.spacing = `${(parseFloat(s.letterSpacing) || 0) * scale}px`
    const a = this.mask(this.old, w, h, font), b = this.mask(this.now, w, h, font), k = this.ease('k', 1, 3.2)
    const hover = this.ease('hover', this.over ? 1 : 0, 8)
    return (x, y) => {
      const i = (y * w + x) * 4 + 3, turn = k * 1.6 - .3 > noise(x * .12, y * .12) * .6 + x / w * .6
      const near = hover * Math.exp(-((x - this.px) ** 2 + (y - this.py) ** 2) / (h * h * .12))
      return smooth(.25, .75, (turn ? b : a)[i] / 255) * (1 - near * .85)
    }
  }
}

/** A ragged fade between two sections. `flip` turns it over. */
export class DitherDivider extends DitherElement {
  static attrs = ['flip']
  static live = true
  static cell = 4
  static css = ':host { height: 96px; }'
  scene(w, h) {
    const flip = this.hasAttribute('flip')
    return (x, y) => {
      const k = (flip ? h - 1 - y : y) / (h - 1)
      return k >= .985 ? 1 : clamp(k * 1.25 - .15 + (fbm(x * .04 + this.t * .1, k * 2 - this.t * .12) - .5) * .9 * (1 - k))
    }
  }
}

/** Covers its content with paper, which breaks up as it scrolls into view. */
export class DitherReveal extends DitherElement {
  static cell = 6
  static css = ':host { overflow: clip; }'
  static html = '<slot></slot><canvas></canvas>'
  inkColor(style) { return style.getPropertyValue('--dither-paper').trim() || '#fff' }
  replay() { this.v.k = 0; this.wake() }
  scene(w, h) {
    this.v.k ??= 0
    const k = this.ease('k', 1, 1.9)
    return k > .985 ? () => 0 : (x, y) => clamp(1.25 - k * 2.6 + y / h * .7 + noise(x * .08, y * .08) * .5)
  }
}

/** Scratch the ink away to see what is under it. Enter or Space clears it. Fires `reveal`. */
export class DitherScratch extends DitherElement {
  static cell = 4
  static css = ':host { overflow: clip; touch-action: none; } canvas { transition: opacity .2s; } button { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: grab; } :host([open]) button { display: none; }'
  static html = '<slot></slot><button type="button"></button><canvas></canvas>'
  mounted() {
    this.$('button').ariaLabel = this.getAttribute('label') ?? 'Reveal'
    // detail is 0 for a keyboard or screen-reader click, so a mouse click does not skip the scratching
    this.$('button').addEventListener('click', e => { if (!e.detail) this.open() })
  }
  open() {
    if (this.hasAttribute('open')) return
    this.setAttribute('open', '')
    this.wake()
    this.dispatchEvent(new Event('reveal', { bubbles: true }))
  }
  scene(w, h) {
    if (this.left?.length !== w * h) this.left = new Float32Array(w * h).fill(1)
    const R = Math.max(4, Math.min(w, h) * .13), gone = this.ease('gone', this.hasAttribute('open') ? 1 : 0, 4)
    let clear = 0
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (this.over) this.left[i] = Math.min(this.left[i], smooth(R * .55, R, Math.hypot(x - this.px, y - this.py) + noise(x * .7, y * .7) * 3))
      clear += this.left[i] < .1
    }
    if (clear > w * h * .55) this.open()
    return (x, y) => this.left[y * w + x] * (1 - gone) * (.8 + .4 * noise(x * .08 + y * .08, y * .02))
  }
}

/** A border that thickens towards the pointer. The middle stays clear for text. */
export class DitherFrame extends DitherElement {
  static css = ':host { padding: 32px; } slot { position: relative; }'
  static html = '<canvas></canvas><slot></slot>'
  scene(w, h) {
    const near = this.ease('near', this.over ? 1 : 0, 6), most = 24 / this.canvas.clientWidth * w
    this.at ??= [0, 0]
    if (this.over) this.at = [this.px, this.py]
    return (x, y) => {
      const edge = Math.min(x, y, w - 1 - x, h - 1 - y)
      if (edge < 1) return 1
      const thick = 3 + near * (most - 3) * Math.exp(-((x - this.at[0]) ** 2 + (y - this.at[1]) ** 2) / (most * most * 4))
      return edge > thick ? 0 : .8 * (1 - edge / thick)
    }
  }
}

/** Original on the left, dithered on the right. Takes src, alt and any engine option. Uses WebGL. */
export class DitherCompare extends Base {
  static observedAttributes = ['src', 'algorithm', 'cell', 'shape', 'colors']
  connectedCallback() {
    const root = this.shadowRoot ?? this.attachShadow({ mode: 'open', delegatesFocus: true })
    root.innerHTML = `<style>:host { display: block; position: relative; aspect-ratio: 4 / 3; overflow: clip; }
      img, canvas, input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; } img { object-fit: cover; }
      canvas { clip-path: inset(0 0 0 var(--at, 50%)); } input { opacity: 0; cursor: ew-resize; }
      i { position: absolute; inset: 0 auto 0 var(--at, 50%); width: 3px; margin-left: -1.5px; background: currentColor; pointer-events: none; }
      input:focus-visible ~ i { outline: 2px solid; outline-offset: 2px; }</style>
      <img crossorigin="anonymous"><canvas aria-hidden="true"></canvas><input type="range" aria-label="Compare original and dithered" value="50" step=".1"><i></i>`
    const img = root.querySelector('img')
    img.alt = this.getAttribute('alt') ?? ''
    root.querySelector('input').oninput = e => this.style.setProperty('--at', e.target.value + '%')
    this.instance = null
    this.attributeChangedCallback()
  }
  attributeChangedCallback() {
    const src = this.getAttribute('src'), root = this.shadowRoot
    if (!root || !src) return
    root.querySelector('img').src = src
    const options = { source: src, algorithm: this.getAttribute('algorithm') ?? 'atkinson', shape: this.getAttribute('shape') ?? 'square', cell: Number(this.getAttribute('cell') ?? 3) }
    const colors = this.getAttribute('colors')
    if (colors) options.colors = colors.split(/,(?![^(]*\))/).map(s => s.trim())
    if (this.instance) this.instance.set(options)
    else this.instance = dither(root.querySelector('canvas'), options)
    this.instance.ready.catch(error => { console.error(error); this.dispatchEvent(new CustomEvent('error', { detail: error })) })
  }
  disconnectedCallback() { this.instance?.destroy(); this.instance = null }
}

/** Fill the screen with ink, run `update`, then clear it. For page and theme changes. */
export async function dissolve(update, { color = getComputedStyle(document.body).color, cell = 14, duration = 420 } = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return update()
  const c = document.createElement('canvas'), g = c.getContext('2d')
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483647;pointer-events:none'
  c.width = innerWidth
  c.height = innerHeight
  document.body.append(c)
  const w = Math.ceil(innerWidth / cell), h = Math.ceil(innerHeight / cell)
  const at = (x, y) => (x / w + y / h) * .3 + hash(x, y) * .15 + noise(x * .15, y * .15) * .25
  const run = clearing => new Promise(done => {
    const start = performance.now()
    const frame = now => {
      const k = clamp((now - start) / duration)
      g.clearRect(0, 0, c.width, c.height)
      g.fillStyle = color
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) <= k !== clearing) g.fillRect(x * cell, y * cell, cell, cell)
      if (k < 1) requestAnimationFrame(frame); else done()
    }
    requestAnimationFrame(frame)
  })
  try {
    await run(false)
    await update()
    await run(true)
  } finally { c.remove() }
}

DitherText.register('dither-text')
DitherDivider.register('dither-divider')
DitherReveal.register('dither-reveal')
DitherScratch.register('dither-scratch')
DitherFrame.register('dither-frame')
define('dither-compare', DitherCompare)

/** Text that travels along a line. Pauses under the pointer. */
export class DitherMarquee extends DitherText {
  static attrs = ['text', 'speed']
  static live = true
  static css = ':host { overflow: clip; contain: inline-size; white-space: pre; line-height: 1.2; } span { visibility: hidden; }'
  changed(name) { if (name === 'text') this.now = this.$('span').textContent = this.getAttribute('text') ?? '' }
  scene(w, h) {
    const s = getComputedStyle(this), scale = w / this.canvas.clientWidth
    const font = `${s.fontStyle} ${s.fontWeight} ${parseFloat(s.fontSize) * scale}px ${s.fontFamily}`
    this.spacing = `${(parseFloat(s.letterSpacing) || 0) * scale}px`
    const long = Math.max(1, Math.ceil(this.$('span').getBoundingClientRect().width * scale + h * .6)), key = font + this.now + long + h
    if (key !== this.key) { this.key = key; this.strip = this.mask(this.now, long, h, font) }
    const pace = this.ease('pace', this.over ? 0 : this.num('speed', 60) * scale, 5)
    this.run = ((this.run ?? 0) + pace * this.dt * !this.still) % long
    const at = Math.floor(this.run + long)
    return (x, y) => smooth(.25, .75, this.strip[(y * long + (x + at) % long) * 4 + 3] / 255) * smooth(-1, w * .08, x) * smooth(w, w * .92, x)
  }
}

/** A round seal with text around the rim. */
export class DitherStamp extends DitherElement {
  static attrs = ['text']
  static live = true
  static cell = 1.5
  static css = ':host { width: 180px; aspect-ratio: 1; font-weight: 700; }'
  describe() { return ['img', this.getAttribute('text') ?? 'Stamp'] }
  scene(w, h) {
    const text = [...(this.getAttribute('text') ?? 'Approved')], R = Math.min(w, h) / 2, family = getComputedStyle(this).fontFamily, key = text.join('') + w + family
    if (key !== this.key) {
      this.key = key
      const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true })
      const size = Math.min(R * .27, R * 4.4 / text.length * 1.25)
      g.font = `700 ${size}px ${family}`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      text.forEach((ch, i) => { g.setTransform(1, 0, 0, 1, w / 2, h / 2); g.rotate(i / text.length * 2 * Math.PI); g.fillText(ch, 0, -R * .75) })
      this.ring = g.getImageData(0, 0, w, h).data
    }
    const a = this.t * (this.over ? .9 : .18), c = Math.cos(a), s = Math.sin(a), mid = star(0, 0, .36, -a * 1.5)
    return (x, y) => {
      const X = x + .5 - w / 2, Y = y + .5 - h / 2, r = Math.hypot(X, Y) / R, worn = .72 + .5 * noise(x * .09, y * .09)
      if (r > 1) return 0
      if (r > .93 || r > .5 && r < .54) return worn
      if (r < .5) return within(X / R, Y / R, mid) ? -worn : .14
      const u = Math.floor(X * c + Y * s + w / 2), v = Math.floor(Y * c - X * s + h / 2)
      return u >= 0 && v >= 0 && u < w && v < h ? this.ring[(v * w + u) * 4 + 3] / 255 * worn * 1.2 : 0
    }
  }
}

/** A moving background. kind: waves, rings, contour, moire, weave or plasma. */
export class DitherPattern extends DitherElement {
  static attrs = ['kind']
  static live = true
  static css = ':host { height: 200px; }'
  scene(w, h) {
    const t = this.t, kind = this.getAttribute('kind') ?? 'waves'
    if (kind === 'rings') return (x, y) => .5 + .5 * Math.sin(Math.hypot(x - w * (.5 + .3 * Math.sin(t * .3)), y - h * (.5 + .3 * Math.cos(t * .4))) * .28 - t * 2.4)
    if (kind === 'contour') return (x, y) => { const v = fbm(x * .022 + t * .05, y * .022) * 9; return Math.abs(v - Math.round(v)) < .09 ? 1 : .06 * Math.floor(v) - .1 > 0 ? .06 * Math.floor(v) - .1 : 0 }
    if (kind === 'moire') return (x, y) => (Math.sin(Math.hypot(x - w * .4, y - h * .5) * .9 - t) > 0) !== (Math.sin(Math.hypot(x - w * (.6 + .06 * Math.sin(t * .4)), y - h * .5) * .9 + t) > 0) ? .9 : 0
    if (kind === 'weave') return (x, y) => { const s = 9, a = Math.floor(x / s), b = Math.floor(y / s), over = (a + b + Math.floor(t * .5)) % 2; const k = Math.sin(((over ? y : x) % s + .5) / s * Math.PI); return (over ? x : y) % s < 1 ? 0 : 1.05 - k * .85 }
    if (kind === 'plasma') return (x, y) => .5 + .25 * (Math.sin(x * .07 + t) + Math.sin(y * .09 - t * 1.2) * .7 + Math.sin((x + y) * .05 + Math.sin(t * .4) * 3)) 
    return (x, y) => smooth(.1, 1, .5 + .5 * Math.sin(y * .3 + Math.sin(x * .05 + t) * 3 + Math.sin(x * .021 - t * .6) * 4))
  }
}

/** A dithered image without WebGL, so a page can hold as many as it likes. It resolves as it loads. */
export class DitherPhoto extends DitherElement {
  static attrs = ['src', 'alt', 'contrast', 'invert']
  static css = ':host { aspect-ratio: 4 / 3; }'
  describe() { return ['img', this.getAttribute('alt') ?? ''] }
  mounted() { this.changed('src') }
  changed(name) {
    if (name !== 'src' || !this.getAttribute('src')) return
    const img = new Image(), src = this.getAttribute('src')
    img.crossOrigin = 'anonymous'
    img.src = src
    img.decode().then(() => {
      if (src !== this.getAttribute('src')) return // a newer image has replaced this one
      this.img = img
      this.key = null
      this.v.k = 0
      this.wake()
    }, () => this.dispatchEvent(new CustomEvent('error', { detail: new Error(`ditherlab: could not load image ${src}`) })))
  }
  scene(w, h) {
    if (!this.img) return () => 0
    const contrast = this.num('contrast', 1.15), flip = this.hasAttribute('invert') !== this.pale, key = [w, h, contrast, flip].join()
    if (key !== this.key) {
      this.key = key
      const { naturalWidth: W, naturalHeight: H } = this.img, s = Math.max(w / W, h / H), g = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true })
      g.imageSmoothingQuality = 'high'
      g.drawImage(this.img, (w - W * s) / 2, (h - H * s) / 2, W * s, H * s)
      const d = g.getImageData(0, 0, w, h).data
      this.ink = Float32Array.from({ length: w * h }, (_, i) => {
        const l = clamp(((d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114) / 255 - .5) * contrast + .5)
        return (flip ? l : 1 - l) * d[i * 4 + 3] / 255
      })
    }
    const k = this.ease('k', 1, 2.2), block = Math.max(1, Math.round((1 - k) * 14))
    return (x, y) => this.ink[Math.min(h - 1, Math.floor(y / block) * block) * w + Math.min(w - 1, Math.floor(x / block) * block)] * smooth(0, .3, k)
  }
}

DitherMarquee.register('dither-marquee')
DitherStamp.register('dither-stamp')
DitherPattern.register('dither-pattern')
DitherPhoto.register('dither-photo')

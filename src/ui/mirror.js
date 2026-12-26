import { clamp, DitherElement } from './base.js'

/** Your camera, live in ink. It starts only when someone presses the button, and the picture never leaves the page. */
export class DitherMirror extends DitherElement {
  static attrs = ['contrast', 'invert']
  static css = `:host { aspect-ratio: 4 / 3; } video { display: none; }
    button { position: absolute; left: 50%; bottom: 8%; transform: translateX(-50%); min-height: 44px; padding: 8px 18px; border: 0; border-radius: 6px; color: inherit; background: currentColor; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; white-space: nowrap; }
    button span { color: var(--dither-paper, Canvas); }`
  static html = '<video muted playsinline></video><canvas></canvas><button type="button"><span>Turn on the camera</span></button>'
  mounted() { this.$('button').onclick = () => this.start() }
  describe() { return ['group', 'Mirror'] }
  /** Asks for the camera. Browsers allow it only on https and localhost. */
  async start() {
    const button = this.$('button'), words = this.$('button span')
    if (this.stream || button.disabled) return
    button.disabled = true
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 } } })
      if (!this.isConnected) return stream.getTracks().forEach(t => t.stop())
      this.stream = stream
      const video = this.$('video')
      video.srcObject = stream
      await video.play()
      button.hidden = true
      this.dispatchEvent(new Event('start', { bubbles: true }))
    } catch (error) {
      this.stop()
      words.textContent = error.name === 'NotAllowedError' ? 'Camera blocked. Allow it, then try again' : 'No camera found. Try again'
      this.dispatchEvent(new CustomEvent('error', { detail: error }))
    }
    button.disabled = false
    this.wake()
  }
  stop() {
    this.stream?.getTracks().forEach(t => t.stop())
    this.stream = null
    this.$('video').srcObject = null
    this.$('button').hidden = false
    this.wake()
  }
  disconnectedCallback() { super.disconnectedCallback(); this.stop() }
  /** The picture right now, as a PNG on paper. */
  snapshot() {
    const c = Object.assign(document.createElement('canvas'), { width: this.canvas.width, height: this.canvas.height }), g = c.getContext('2d')
    g.fillStyle = getComputedStyle(this).getPropertyValue('--dither-paper').trim() || (this.pale ? '#0b0e2a' : '#ffffff')
    g.fillRect(0, 0, c.width, c.height)
    g.drawImage(this.canvas, 0, 0)
    return new Promise(done => c.toBlob(done, 'image/png'))
  }
  scene(w, h) {
    const video = this.$('video'), flip = this.hasAttribute('invert') !== this.pale
    if (!this.stream || !video.videoWidth) { // a head and shoulders, waiting
      const s = Math.min(w, h), t = this.still ? 0 : Math.sin(this.t * 1.4) * .008
      this.busy = !this.still
      return (x, y) => {
        const X = (x + .5 - w / 2) / s, Y = (y + .5 - h * .42) / s + t, head = Math.hypot(X / .15, Y / .19), body = Math.hypot(X / .36, (Y - .53) / .33)
        return Math.min(head, body) < 1 ? .25 + .5 * clamp(.5 - X * 1.6 + Y * .3) : .05
      }
    }
    this.busy = true
    this.pad ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const g = this.pad, W = video.videoWidth, H = video.videoHeight, s = Math.max(w / W, h / H), n = w * h
    if (g.canvas.width !== w || g.canvas.height !== h) { g.canvas.width = w; g.canvas.height = h }
    g.setTransform(-1, 0, 0, 1, w, 0) // like a mirror
    g.drawImage(video, (w - W * s) / 2, (h - H * s) / 2, W * s, H * s)
    const d = g.getImageData(0, 0, w, h).data, l = this.light?.length === n ? this.light : this.light = new Float32Array(n)
    let low = 1, high = 0, mean = 0
    for (let i = 0; i < n; i++) { const v = l[i] = (d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114) / 255; low = Math.min(low, v); high = Math.max(high, v); mean += v / n }
    // Dim rooms and bright windows both end up in the middle
    const a = this.ease('low', low, 3), b = this.ease('high', Math.max(high, low + .2), 3), m = this.ease('mean', clamp((mean - low) / (high - low || 1), .15, .85), 3), bend = Math.log(.5) / Math.log(m), contrast = this.num('contrast', 1.3)
    const tone = v => clamp((clamp((v - a) / (b - a)) ** bend - .5) * contrast + .5)
    return (x, y) => {
      const i = y * w + x, edge = x && y ? (l[i] * 2 - l[i - 1] - l[i - w]) * 1.5 : 0, v = clamp(tone(l[i]) + edge)
      return flip ? v : 1 - v
    }
  }
}

DitherMirror.register('dither-mirror')

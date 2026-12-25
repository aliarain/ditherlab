import { clamp, smooth, DitherElement } from './base.js'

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
    }, () => this.dispatchEvent(new CustomEvent('error', { detail: new Error(`dheet: could not load image ${src}`) })))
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

DitherPhoto.register('dither-photo')

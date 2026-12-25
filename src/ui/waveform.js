import { clamp, hash, noise, seedOf } from './base.js'
import { Chart } from './chart.js'

/** An audio waveform. `progress` 0 to 100. Give `values`, or a `seed` for a stand-in. Fires `seek`. */
export class DitherWaveform extends Chart {
  static attrs = ['values', 'seed', 'progress']
  static css = Chart.css + ':host { height: 72px; cursor: pointer; }'
  describe() { return ['img', `Waveform, ${this.num('progress')}% played`] }
  connected(on) {
    this.addEventListener('click', e => {
      const r = this.getBoundingClientRect(), at = clamp((e.clientX - r.left) / r.width) * 100
      this.setAttribute('progress', at.toFixed(1))
      this.dispatchEvent(new CustomEvent('seek', { detail: at, bubbles: true }))
    }, on)
  }
  scene(w, h) {
    const bars = Math.floor(w / 3), s = seedOf(this.getAttribute('seed') ?? 'dheet'), k = this.grow()
    const d = this.data.length ? this.data : Array.from({ length: bars }, (_, i) => (.25 + .75 * noise(i * .09 + s, 1)) * (.3 + .7 * hash(i, s)))
    const max = Math.max(...d, 1e-9), at = this.ease('at', clamp(this.num('progress') / 100), 14) * w
    return (x, y) => {
      if (x % 3 === 2) return 0
      const v = d[Math.min(d.length - 1, Math.floor(Math.floor(x / 3) / bars * d.length))] / max
      if (Math.abs(y + .5 - h / 2) > Math.max(1, v * h / 2 * k)) return 0
      if (this.over && Math.abs(x - this.px) < 2) return -1
      return x < at ? 1 : .32
    }
  }
}

DitherWaveform.register('dither-waveform')

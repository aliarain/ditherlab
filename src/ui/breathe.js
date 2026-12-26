import { clamp, smooth, DitherElement } from './base.js'

const SAY = ['Breathe in', 'Hold', 'Breathe out', 'Hold']

/** A flower to breathe with. `pattern` is seconds in, hold, out, hold. Under reduced motion it stays one size and only the words and the ring move. */
export class DitherBreathe extends DitherElement {
  static attrs = ['pattern']
  static css = ':host { width: 280px; aspect-ratio: 1; } span { position: absolute; inset: 0; display: grid; place-content: center; font-weight: 600; pointer-events: none; } b { padding: 3px 10px; background: currentColor; } i { font-style: normal; color: var(--dither-paper, #fff); }'
  static html = '<canvas></canvas><span aria-hidden="true"><b><i></i></b></span>'
  at = 0
  get beats() { const p = this.list('pattern').map(Number).map(v => v > 0 ? v : 0); return p.length > 1 && p[0] && (p[2] || p.length < 3) ? [p[0], p[1] ?? 0, p[2] ?? p[0], p[3] ?? 0] : [4, 4, 4, 4] }
  describe() { const [a, b, c, d] = this.beats; return ['img', `Breathing exercise: in for ${a} seconds, ${b ? `hold for ${b}, ` : ''}out for ${c}${d ? `, hold for ${d}` : ''}`] }
  scene(w, h) {
    const beats = this.beats, whole = beats.reduce((a, b) => a + b, 0)
    this.at = (this.at + this.dt) % whole
    this.busy = true
    let part = 0, into = this.at
    while (part < 3 && into >= beats[part]) into -= beats[part++]
    const p = beats[part] ? into / beats[part] : 1, s = [smooth(0, 1, p), 1, 1 - smooth(0, 1, p), 0][part], words = this.$('i')
    if (words.textContent !== SAY[part]) words.textContent = SAY[part]
    const grown = this.still ? .8 : .34 + .66 * s, R = Math.min(w, h) / 2, r = R * .43 * grown, turn = this.still ? 0 : s * .9 + this.t * .05
    const petals = Array.from({ length: 7 }, (_, i) => [w / 2 + Math.cos(turn + i * .8976) * r, h / 2 + Math.sin(turn + i * .8976) * r])
    return (x, y) => {
      const X = x + .5 - w / 2, Y = y + .5 - h / 2, far = Math.hypot(X, Y)
      if (far > R * .92) { // how far through this step you are
        if (far > R * .98) return 0
        const a = (Math.atan2(X, -Y) / 6.2832 + 1) % 1
        return a < p ? -1 : .12
      }
      let ink = 0
      for (const [a, b] of petals) { const q = Math.hypot(x + .5 - a, y + .5 - b) / (r * 1.04); if (q < 1) ink += .1 + .2 * q ** 5 }
      return clamp(ink)
    }
  }
}

DitherBreathe.register('dither-breathe')

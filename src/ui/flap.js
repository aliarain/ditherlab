import { DitherElement } from './base.js'

const SET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,:;!?-+/&\'"()@#%$'

/** A split-flap board, like the ones in old airports. Changing `text` flips each letter round to the new one. Use | for a new line. */
export class DitherFlap extends DitherElement {
  static attrs = ['text']
  static cell = 2
  static css = ':host { display: inline-block; font: 700 40px/1.5 ui-monospace, Menlo, Consolas, monospace; } span { visibility: hidden; white-space: pre; letter-spacing: .2em; display: block; }'
  static html = '<span></span><canvas></canvas>'
  mounted() { this.at = []; this.changed('text') }
  changed(name) {
    if (name !== 'text') return
    const lines = (this.getAttribute('text') ?? '').toUpperCase().split('|'), wide = Math.max(1, ...lines.map(l => [...l].length))
    this.lines = lines.map(l => [...l.padEnd(wide)].map(c => Math.max(0, SET.indexOf(c))))
    this.$('span').textContent = lines.map(l => l.padEnd(wide)).join('\n')
  }
  describe() { return ['img', (this.getAttribute('text') ?? '').replaceAll('|', ', ')] }
  /** Every letter once, side by side, as big as one flap. */
  letters(w, h) {
    const font = getComputedStyle(this).fontFamily, key = [w, h, font].join()
    if (key === this.key) return this.sheet
    this.key = key
    const g = Object.assign(document.createElement('canvas'), { width: w * SET.length, height: h }).getContext('2d', { willReadFrequently: true })
    g.font = `700 ${h * .74}px ${font}`
    g.textAlign = 'center'; g.textBaseline = 'middle'
    ;[...SET].forEach((c, i) => g.fillText(c, (i + .5) * w, h * .54))
    return this.sheet = g.getImageData(0, 0, w * SET.length, h).data
  }
  scene(w, h) {
    const { lines } = this, R = lines.length, C = lines[0].length, fw = Math.max(4, Math.floor(w / C)), fh = Math.max(6, Math.floor(h / R)), N = SET.length
    const tw = fw - 1, th = fh - 2, sheet = this.letters(tw, th), mid = th / 2
    const flaps = lines.map((line, r) => line.map((to, c) => {
      const i = r * 1e3 + c
      let at = this.at[i] ?? 0
      const left = (to - at % N + N) % N
      if (left > 0) { // the last few flaps slow down
        at = this.still ? to : at + Math.min(left, this.dt * Math.min(30, 9 + left * 3 - (c % 3)))
        this.busy = true
      }
      return this.at[i] = at % N
    }))
    const ink = (n, x, y) => x < 0 || x >= tw || y < 0 || y >= th ? 1 : 1 - sheet[(Math.floor(y) * tw * N + (n % N) * tw + x) * 4 + 3] / 255
    return (x, y) => {
      const c = Math.floor(x / fw), r = Math.floor(y / fh), X = x - c * fw, Y = y - r * fh
      if (c >= C || r >= R || X >= tw || Y >= th) return 0
      if ((X === 0 || X === tw - 1) && (Y === 0 || Y === th - 1)) return 0
      const at = flaps[r][c], n = Math.floor(at + 1e-6), p = at - n
      if (Y === Math.floor(mid)) return 0 // the hinge
      if (p < .001) return ink(n, X, Y)
      if (Y < mid) { // the old top folds down and shows the new one behind it
        const k = 1 - Math.min(1, p * 2), from = mid - (mid - Y) / (k || 1e-6)
        return from >= 0 ? ink(n, X, from) * .75 : ink(n + 1, X, Y)
      }
      const k = Math.max(0, p * 2 - 1), from = mid + (Y - mid) / (k || 1e-6)
      return from < th ? ink(n + 1, X, from) : ink(n, X, Y)
    }
  }
}

DitherFlap.register('dither-flap')

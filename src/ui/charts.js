import { DitherElement, clamp, hash, noise, rows, segment, seedOf, smooth, within } from './base.js'

/** values="3,5,8" and optional labels="Mon,Tue,Wed". Hover shows a value; screen readers get them all. */
class Chart extends DitherElement {
  static attrs = ['values', 'labels', 'max']
  static css = `:host { height: 180px; } output { position: absolute; left: 0; top: 0; padding: 1px 7px; background: currentColor; pointer-events: none; font-variant-numeric: tabular-nums; }
    output span { color: var(--dither-paper, #fff); } output:empty { display: none; }`
  static html = '<canvas></canvas><output aria-hidden="true"></output>'
  get data() { return this.list('values').map(Number).map(v => Number.isFinite(v) ? v : 0) }
  get top() { return this.num('max', Math.max(...this.data, 0)) || 1 }
  text(i) { const l = this.list('labels')[i]; return (l ? l + ' ' : '') + this.data[i] }
  describe() { return ['img', this.data.map((_, i) => this.text(i)).join(', ')] }
  grow() { this.v.grow ??= 0; return this.ease('grow', 1, 4) }
  /** Which value the pointer is on, and its label. x is 0..1 across the chart. */
  pick(i, x) {
    const out = this.$('output'), shown = this.over && i >= 0 && i < this.data.length ? this.text(i) : ''
    if (out.textContent !== shown) out.replaceChildren(...(shown ? [Object.assign(document.createElement('span'), { textContent: shown })] : []))
    if (shown) out.style.left = `${clamp(x) * (this.clientWidth - out.offsetWidth)}px`
    return shown ? i : -1
  }
}

export class DitherBars extends Chart {
  scene(w, h) {
    const d = this.data, n = d.length, max = this.top, k = this.grow(), step = w / n
    const hot = this.pick(Math.floor(this.px / step), (Math.floor(this.px / step) + .5) / n)
    return (x, y) => {
      const i = Math.floor(x / step), gap = x - i * step
      if (gap < Math.min(2, step * .2) || !(i < n)) return 0
      const height = d[i] / max * (h - 10) * smooth(i / n * .5, i / n * .5 + .5, k), up = h - y
      if (up > height) return 0
      if (i === hot) return -1
      return up > height - 2 ? 1 : .15 + .75 * (up / height) ** 1.4
    }
  }
}

export class DitherArea extends Chart {
  scene(w, h) {
    const d = this.data, n = d.length - 1, max = this.top, k = this.grow()
    const hot = this.pick(Math.round(this.px / w * n), Math.round(this.px / w * n) / (n || 1))
    const line = Array.from({ length: w }, (_, x) => {
      const at = x / (w - 1) * n, i = Math.min(Math.floor(at), Math.max(n - 1, 0)), a = d[i] ?? 0
      return h - 3 - (a + ((d[i + 1] ?? a) - a) * smooth(0, 1, at - i)) / max * (h - 14)
    })
    const head = k * (w + 20)
    return (x, y) => {
      if (x > head) return 0
      if (hot >= 0 && Math.abs(x - hot / (n || 1) * (w - 1)) < 1 && y > line[x]) return -1
      const prev = line[Math.max(0, x - 1)], from = Math.min(line[x], prev) - 1, to = Math.max(line[x], prev) + 1
      if (y >= from && y <= to) return 1
      return y > to ? .7 * (1 - (y - to) / (h - to + 1)) ** 1.6 * smooth(head, head - 20, x) : 0
    }
  }
}

export class DitherDonut extends Chart {
  static css = Chart.css + ':host { width: 180px; height: auto; aspect-ratio: 1; }'
  scene(w, h) {
    const d = this.data, sum = d.reduce((a, b) => a + b, 0) || 1, k = this.grow(), R = Math.min(w, h) / 2
    let run = 0
    const ends = d.map(v => run += v / sum)
    const angle = (x, y) => (Math.atan2(x + .5 - w / 2, h / 2 - y - .5) / (2 * Math.PI) + 1) % 1
    const at = (x, y) => ends.findIndex(e => angle(x, y) < e)
    const far = Math.hypot(this.px - w / 2, this.py - h / 2) / R
    const hot = this.pick(far < 1 && far > .5 ? at(this.px, this.py) : -1, .5)
    return (x, y) => {
      const r = Math.hypot(x + .5 - w / 2, y + .5 - h / 2), a = angle(x, y), i = at(x, y)
      if (i < 0 || a > k || r < R * .56 || r > R * (i === hot ? 1 : .94)) return 0
      const edge = Math.min(Math.abs(a - ends[i]), Math.abs(a - (ends[i - 1] ?? 0))) * 2 * Math.PI * r
      if (edge < 1 && d.length > 1) return 0
      return i === hot ? -1 : 1 - .88 * i / Math.max(d.length - 1, 1)
    }
  }
}

/** Calendar heatmap: columns of seven, oldest first. */
export class DitherHeat extends Chart {
  static css = Chart.css + ':host { height: auto; aspect-ratio: var(--weeks, 20) / 7; }'
  connected() { this.changed() }
  changed() { this.style.setProperty('--weeks', Math.max(1, Math.ceil(this.data.length / 7))) }
  scene(w, h) {
    const d = this.data, max = this.top, k = this.grow(), s = h / 7, weeks = Math.ceil(d.length / 7)
    const hot = this.pick(Math.floor(this.px / s) * 7 + Math.floor(this.py / s), (Math.floor(this.px / s) + .5) / weeks)
    return (x, y) => {
      const c = Math.floor(x / s), r = Math.floor(y / s), i = c * 7 + r
      if (i >= d.length || x - c * s < 1 || y - r * s < 1) return 0
      return i === hot ? -1 : (.08 + .92 * d[i] / max) * smooth(c / weeks * .6, c / weeks * .6 + .4, k)
    }
  }
}

export class DitherRadar extends Chart {
  static css = Chart.css + ':host { width: 200px; height: auto; aspect-ratio: 1; }'
  scene(w, h) {
    const d = this.data, n = d.length, max = this.top, k = this.grow(), R = Math.min(w, h) / 2 - 2
    const spot = (i, s) => [w / 2 + Math.sin(i / n * 2 * Math.PI) * R * s, h / 2 - Math.cos(i / n * 2 * Math.PI) * R * s]
    const rim = d.map((_, i) => spot(i, 1)), pts = d.map((v, i) => spot(i, v / max * k))
    const near = pts.reduce((b, p, i) => Math.hypot(p[0] - this.px, p[1] - this.py) < Math.hypot(pts[b][0] - this.px, pts[b][1] - this.py) ? i : b, 0)
    const hot = this.pick(n ? near : -1, (pts[near]?.[0] ?? 0) / w)
    const line = (x, y, set) => Math.min(...set.map((p, i) => segment(x, y, ...p, ...set[(i + 1) % n])))
    return (x, y) => {
      const X = x + .5, Y = y + .5
      if (hot >= 0 && Math.hypot(X - pts[hot][0], Y - pts[hot][1]) < 3.5) return -1
      if (line(X, Y, pts) < 1) return 1
      if (within(X, Y, pts)) return .2 + .5 * Math.hypot(X - w / 2, Y - h / 2) / R
      return line(X, Y, rim) < .7 ? .5 : 0
    }
  }
}

/** One value on a half circle. */
export class DitherGauge extends DitherElement {
  static attrs = ['value', 'max']
  static css = ':host { width: 200px; aspect-ratio: 2 / 1.1; }'
  get part() { return clamp(this.num('value') / (this.num('max', 100) || 1)) }
  describe() { return ['img', `${this.num('value')} of ${this.num('max', 100)}`] }
  scene(w, h) {
    this.v.p ??= 0
    const p = this.ease('p', this.part, 5), R = Math.min(w / 2, h * .9) - 1, cy = h * .92, a = Math.PI * (1 - p)
    const tip = [w / 2 + Math.cos(a) * R * .9, cy - Math.sin(a) * R * .9]
    return (x, y) => {
      const X = x + .5 - w / 2, Y = cy - y - .5, r = Math.hypot(X, Y) / R
      if (r < .09 || segment(x + .5, y + .5, w / 2, cy, ...tip) < 1) return -1
      if (Y < 0 || r > 1 || r < .66) return 0
      const at = 1 - Math.atan2(Y, X) / Math.PI
      return at < p ? .15 + .85 * at : r > .94 ? .4 : .06
    }
  }
}

DitherBars.register('dither-bars')
DitherArea.register('dither-area')
DitherDonut.register('dither-donut')
DitherHeat.register('dither-heat')
DitherRadar.register('dither-radar')
DitherGauge.register('dither-gauge')

/** points="x,y; x,y". Hover picks the nearest one. */
export class DitherScatter extends Chart {
  static attrs = ['points']
  get data() { return rows(this.getAttribute('points')).filter(p => p.length === 2) }
  text(i) { return this.data[i].join(', ') }
  scene(w, h) {
    const d = this.data, xs = d.map(p => p[0]), ys = d.map(p => p[1]), k = this.grow()
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
    const at = d.map(([x, y]) => [6 + (x - x0) / (x1 - x0 || 1) * (w - 13), h - 7 - (y - y0) / (y1 - y0 || 1) * (h - 15)])
    const near = at.reduce((b, p, i) => Math.hypot(p[0] - this.px, p[1] - this.py) < Math.hypot(at[b][0] - this.px, at[b][1] - this.py) ? i : b, 0)
    const hot = this.pick(d.length ? near : -1, (at[near]?.[0] ?? 0) / w)
    return (x, y) => {
      if (x < 1 || y >= h - 1) return 1
      let glow = 0
      for (let i = 0; i < at.length; i++) {
        const r = Math.hypot(x + .5 - at[i][0], y + .5 - at[i][1])
        if (r < (i === hot ? 4 : 1.8) * k) return i === hot ? -1 : 1
        glow += .1 * Math.exp(-r * r / 60) * k // dense areas darken, so clusters show
      }
      return Math.min(.45, glow)
    }
  }
}

/** Stacked areas. series="3,4,5; 2,2,6" */
export class DitherStream extends Chart {
  static attrs = ['series', 'labels']
  get data() { return rows(this.getAttribute('series')) }
  text(i) { return `${this.list('labels')[i] ?? `Series ${i + 1}`} ${this.data[i].at(-1)}` }
  scene(w, h) {
    const d = this.data, n = Math.max(...d.map(r => r.length), 2) - 1, k = this.grow()
    const col = Array.from({ length: w }, (_, x) => {
      const t = x / (w - 1) * n, i = Math.min(Math.floor(t), n - 1), f = smooth(0, 1, t - i)
      let sum = 0
      return d.map(r => sum += (r[i] ?? 0) * (1 - f) + (r[i + 1] ?? 0) * f)
    })
    const most = Math.max(...col.map(c => c.at(-1) ?? 0), 1e-9)
    // Centred, so every band wobbles as little as possible
    const layer = (x, y) => { const c = col[x], v = (y / h - .5) * most * 1.06 / k + (c.at(-1) ?? 0) / 2; return v < 0 ? -1 : c.findIndex(e => v < e) }
    const hot = this.pick(this.over ? layer(clamp(Math.floor(this.px), 0, w - 1), this.py) : -1, this.px / w)
    return (x, y) => {
      const i = layer(x, y)
      if (i < 0) return 0
      if (y && layer(x, y - 1) !== i && i) return 0
      return i === hot ? -1 : 1 - .85 * i / Math.max(d.length - 1, 1)
    }
  }
}

/** Price candles. candles="open,high,low,close; ..." Falling ones use the accent. */
export class DitherCandles extends Chart {
  static attrs = ['candles', 'labels']
  get data() { return rows(this.getAttribute('candles')).filter(c => c.length === 4) }
  text(i) { const [o, h, l, c] = this.data[i], name = this.list('labels')[i]; return `${name ? name + ' ' : ''}open ${o}, high ${h}, low ${l}, close ${c}` }
  scene(w, h) {
    const d = this.data, k = this.grow(), step = w / (d.length || 1), low = Math.min(...d.map(c => c[2])), high = Math.max(...d.map(c => c[1]))
    const Y = v => h - 3 - (v - low) / (high - low || 1) * (h - 6), i0 = Math.floor(this.px / step)
    const hot = this.pick(i0, (i0 + .5) / d.length)
    return (x, y) => {
      const i = Math.floor(x / step)
      if (!d[i] || i / d.length > k) return 0
      const [o, hi, lo, c] = d[i], off = Math.abs(x + .5 - (i + .5) * step), up = c >= o
      const a = Math.min(Y(o), Y(c)) - .5, b = Math.max(Y(o), Y(c)) + .5
      if (off < Math.max(1.5, step * .33) && y >= a && y <= b) return up ? (off > step * .33 - 1.1 || y < a + 1 || y > b - 1 ? 1 : i === hot ? .8 : .3) : -1
      if (off < .8 && y >= Y(hi) && y <= Y(lo)) return up ? 1 : -1
      return i === hot && (y & 1) && off < .8 ? .4 : 0
    }
  }
}

/** Treemap. Each value gets its share of the area. */
export class DitherTree extends Chart {
  static css = Chart.css + ':host { height: 220px; }'
  scene(w, h) {
    const d = this.data, k = this.grow(), boxes = []
    const split = (items, x, y, W, H) => {
      if (items.length < 2) { if (items[0]) boxes.push([items[0][1], x, y, W, H]); return }
      const sum = items.reduce((a, [v]) => a + v, 0)
      let run = items[0][0], cut = 1
      while (cut < items.length - 1 && run + items[cut][0] / 2 < sum / 2) run += items[cut++][0]
      const part = run / sum
      if (W > H) { split(items.slice(0, cut), x, y, W * part, H); split(items.slice(cut), x + W * part, y, W * (1 - part), H) }
      else { split(items.slice(0, cut), x, y, W, H * part); split(items.slice(cut), x, y + H * part, W, H * (1 - part)) }
    }
    const order = d.map((v, i) => [Math.max(0, v), i]).filter(([v]) => v).sort((a, b) => b[0] - a[0])
    split(order, 0, 0, w, h)
    const rank = new Map(order.map(([, i], r) => [i, r]))
    const find = (x, y) => boxes.find(([, a, b, W, H]) => x >= a && x < a + W && y >= b && y < b + H)
    const spot = find(this.px, this.py), hot = this.pick(spot ? spot[0] : -1, this.px / w)
    return (x, y) => {
      const box = find(x + .5, y + .5)
      if (!box) return 0
      const [i, a, b, W, H] = box
      if (x + .5 - a < 1 || y + .5 - b < 1) return 0
      return i === hot ? -1 : (1 - .88 * rank.get(i) / Math.max(order.length - 1, 1)) * smooth(0, .4, k * 1.4 - hash(i)) + .1 * (y - b) / H * (W > 0)
    }
  }
}

/** Steps that narrow, first to last. */
export class DitherFunnel extends Chart {
  scene(w, h) {
    const d = this.data, n = d.length, max = this.top, k = this.grow(), i0 = Math.floor(this.px / w * n), hot = this.pick(i0, (i0 + .5) / n)
    return (x, y) => {
      const t = x / w * n, i = Math.floor(t), f = t - i
      if (i >= n || f * w / n < 1 && i) return 0
      const now = d[i] / max, next = (d[i + 1] ?? d[i]) / max, half = (now + (next - now) * smooth(.45, 1, f)) * h / 2 * smooth(i / n * .6, i / n * .6 + .4, k)
      const off = Math.abs(y + .5 - h / 2)
      return off > half ? 0 : i === hot ? -1 : off > half - 1.2 ? 1 : 1 - .75 * i / Math.max(n - 1, 1) - .15 * f
    }
  }
}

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
    const bars = Math.floor(w / 3), s = seedOf(this.getAttribute('seed') ?? 'ditherlab'), k = this.grow()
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

DitherScatter.register('dither-scatter')
DitherStream.register('dither-stream')
DitherCandles.register('dither-candles')
DitherTree.register('dither-tree')
DitherFunnel.register('dither-funnel')
DitherWaveform.register('dither-waveform')

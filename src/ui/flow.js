import { clamp, mix, smooth } from './base.js'
import { Chart } from './chart.js'

/** Where things go: links="Ads,Trial,40; Search,Trial,60; Trial,Paid,30". Bands move from left to right and are as thick as their number. */
export class DitherFlow extends Chart {
  static live = true
  static attrs = ['links']
  static css = Chart.css + ':host { height: 260px; } div { position: absolute; inset: 0; pointer-events: none; } div b { position: absolute; font-weight: 600; font-size: 13px; line-height: 1.5; padding: 0 6px; background: currentColor; transform: translateY(-50%); white-space: nowrap; } i { font-style: normal; color: var(--dither-paper, #fff); }'
  static html = '<canvas></canvas><div aria-hidden="true"></div><output aria-hidden="true"></output>'
  get links() { return (this.getAttribute('links') ?? '').split(';').map(r => r.split(',').map(s => s.trim())).filter(r => r.length === 3 && r[0] && r[1] && r[0] !== r[1] && Number(r[2]) > 0).map(([a, b, n]) => [a, b, Number(n)]) }
  get data() { return this.links.map(l => l[2]) }
  text(i) { const [a, b, n] = this.links[i]; return `${a} to ${b} ${n}` }
  plan(w, h) {
    const { links } = this, nodes = new Map()
    for (const [a, b, n] of links) for (const [name, side] of [[a, 'out'], [b, 'in']]) { const o = nodes.get(name) ?? { name, in: 0, out: 0, col: 0, a: 0, b: 0 }; o[side] += n; nodes.set(name, o) }
    // Each node sits one column after the furthest thing that feeds it. The cap ends the search if the links go round in a circle.
    for (let i = 0; i < nodes.size; i++) for (const [a, b] of links) nodes.get(b).col = Math.min(nodes.size - 1, Math.max(nodes.get(b).col, nodes.get(a).col + 1))
    const cols = []
    for (const o of nodes.values()) (cols[o.col] ??= []).push(o)
    const used = cols.filter(Boolean), gap = h * .07, bar = Math.max(2, Math.round(w * .01)), size = o => Math.max(o.in, o.out)
    const scale = Math.min(...used.map(c => (h - gap * (c.length - 1)) / c.reduce((s, o) => s + size(o), 0)))
    used.forEach((c, i) => {
      let y = (h - gap * (c.length - 1) - c.reduce((s, o) => s + size(o), 0) * scale) / 2
      for (const o of c) { o.last = i === used.length - 1; o.x = Math.round((w - bar) * i / Math.max(1, used.length - 1)); o.y = y; o.h = size(o) * scale; y += o.h + gap }
    })
    const bands = links.map(([a, b, n], i) => ({ i, from: nodes.get(a), to: nodes.get(b), h: n * scale }))
    for (const b of bands.toSorted((p, q) => p.to.y - q.to.y)) { b.a = b.from.y + b.from.a + b.h / 2; b.from.a += b.h }
    for (const b of bands.toSorted((p, q) => p.from.y - q.from.y)) { b.b = b.to.y + b.to.b + b.h / 2; b.to.b += b.h }
    this.$('div').replaceChildren(...[...nodes.values()].map(o => {
      const tag = document.createElement('b'), text = document.createElement('i')
      text.textContent = o.name
      tag.append(text)
      tag.style.top = `${(o.y + o.h / 2) / h * 100}%`
      tag.style[o.last ? 'right' : 'left'] = `${(o.last ? w - o.x : o.x + bar) / w * 100}%`
      return tag
    }))
    return { nodes: [...nodes.values()], bands, bar }
  }
  scene(w, h) {
    const key = [w, h, this.getAttribute('links')].join()
    if (key !== this.key) { this.key = key; this.shape = this.plan(w, h) }
    const { nodes, bands, bar } = this.shape, k = this.grow() * 1.15 * w, t = this.t * .5
    const find = (x, y) => bands.find(b => {
      const x0 = b.from.x + bar, x1 = b.to.x
      return x >= x0 && x < x1 && Math.abs(y - mix(b.a, b.b, smooth(0, 1, (x - x0) / (x1 - x0)))) < b.h / 2
    })
    const hot = this.pick(find(this.px, this.py)?.i ?? -1, this.px / w)
    return (x, y) => {
      if (x > k) return 0
      for (const o of nodes) if (x >= o.x && x < o.x + bar && y >= o.y && y < o.y + o.h) return 1
      const b = find(x + .5, y + .5)
      if (!b) return 0
      const wave = .5 + .5 * Math.sin((x / w * 7 - t + b.i * .7) * 2.4)
      return b.i === hot ? -.55 - .4 * wave : clamp(.12 + .1 * (b.i % 3) + .28 * wave ** 2)
    }
  }
}

DitherFlow.register('dither-flow')

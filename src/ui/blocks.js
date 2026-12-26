import { DitherElement } from './base.js'

const W = 10, H = 20
const KINDS = [[4, [0, 1], [1, 1], [2, 1], [3, 1]], [2, [0, 0], [1, 0], [0, 1], [1, 1]], [3, [1, 0], [0, 1], [1, 1], [2, 1]], [3, [1, 0], [2, 0], [0, 1], [1, 1]], [3, [0, 0], [1, 0], [1, 1], [2, 1]], [3, [0, 0], [0, 1], [1, 1], [2, 1]], [3, [2, 0], [0, 1], [1, 1], [2, 1]]]
const INK = [1, .5, .72, .3, .86, .62, .4]
const spun = (cells, n) => cells.map(([x, y]) => [n - 1 - y, x])

/** Falling blocks. Plays itself until you focus it and press an arrow key, or swipe. Fires `score` with the rows cleared. */
export class DitherBlocks extends DitherElement {
  static focusable = true
  static live = true
  static cell = 2
  static css = ':host { width: 230px; aspect-ratio: 1 / 2; touch-action: none; cursor: pointer; } :host(:focus-visible) { outline: 2px solid; outline-offset: 3px; }'
  describe() { return ['application', 'Falling blocks. Arrow keys move and turn, space drops'] }
  connected(on) {
    if (!this.hasAttribute('tabindex')) this.tabIndex = 0
    const act = what => {
      if (!this.playing) { this.playing = true; this.start() } else if (this.now && !this.flash) this[what]()
      this.wake()
    }
    this.addEventListener('keydown', e => {
      const what = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'spin', ArrowDown: 'down', ' ': 'drop' }[e.key]
      if (what && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); act(what) }
    }, on)
    this.addEventListener('blur', () => { this.playing = false }, on)
    let from
    this.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY, false]; this.setPointerCapture(e.pointerId); this.focus({ focusVisible: false }) }, on)
    this.addEventListener('pointermove', e => {
      const step = this.clientWidth / W
      if (from && Math.abs(e.clientX - from[0]) > step) { act(e.clientX > from[0] ? 'right' : 'left'); from[0] = e.clientX; from[2] = true }
    }, on)
    this.addEventListener('pointerup', e => { if (from && !from[2]) act(e.clientY - from[1] > 40 ? 'drop' : 'spin'); from = null }, on)
    this.addEventListener('pointercancel', () => { from = null }, on)
  }
  start() { this.pile = Array.from({ length: H }, () => Array(W).fill(0)); this.cleared = 0; this.flash = null; this.next() }
  next() {
    if (!this.bag?.length) this.bag = KINDS.map((_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(p => p[1]) // every shape once, in a random order
    const kind = this.bag.pop(), [n, ...cells] = KINDS[kind]
    this.now = { kind, n, cells, x: Math.floor((W - n) / 2), y: 0 }
    if (!this.fits(cells, this.now.x, 0)) { this.start(); return }
    this.aim = this.playing ? null : this.best()
  }
  fits(cells, x, y) { return cells.every(([a, b]) => a + x >= 0 && a + x < W && b + y < H && (b + y < 0 || !this.pile[b + y][a + x])) }
  floor(cells, x, y) { while (this.fits(cells, x, y + 1)) y++; return y }
  move(d) { const o = this.now; if (this.fits(o.cells, o.x + d, o.y)) o.x += d }
  left() { this.move(-1) }
  right() { this.move(1) }
  spin() { const o = this.now, cells = spun(o.cells, o.n); for (const d of [0, -1, 1, -2, 2]) if (this.fits(cells, o.x + d, o.y)) { o.cells = cells; o.x += d; return } }
  down() { const o = this.now; if (this.fits(o.cells, o.x, o.y + 1)) o.y++; else this.land() }
  drop() { const o = this.now; o.y = this.floor(o.cells, o.x, o.y); this.land() }
  land() {
    const { cells, x, y, kind } = this.now
    for (const [a, b] of cells) if (b + y >= 0) this.pile[b + y][a + x] = INK[kind]
    const full = this.pile.flatMap((row, i) => row.every(Boolean) ? [i] : [])
    if (!full.length) return this.next()
    this.now = null
    this.flash = { full, left: .3 }
  }
  clear() {
    const { full } = this.flash
    this.pile = [...full.map(() => Array(W).fill(0)), ...this.pile.filter((_, i) => !full.includes(i))]
    this.cleared += full.length
    this.flash = null
    this.dispatchEvent(new CustomEvent('score', { detail: this.cleared, bubbles: true }))
    this.next()
  }
  /** Try every turn in every column and keep the flattest result with the fewest holes. */
  best() {
    const o = this.now
    let top = [-1e9, 0, o.x], cells = o.cells
    for (let turns = 0; turns < 4; turns++, cells = spun(cells, o.n)) for (let x = -2; x < W; x++) {
      if (!this.fits(cells, x, 0)) continue
      const y = this.floor(cells, x, 0), grid = this.pile.map(r => [...r])
      for (const [a, b] of cells) grid[b + y][a + x] = 1
      const lines = grid.filter(r => r.every(Boolean)).length
      let tall = 0, holes = 0, rough = 0, last
      for (let c = 0; c < W; c++) { const first = grid.findIndex(r => r[c]), high = first < 0 ? 0 : H - first; tall += high; if (first >= 0) for (let r = first; r < H; r++) if (!grid[r][c]) holes++; if (last !== undefined) rough += Math.abs(last - high); last = high }
      const score = lines * .76 - tall * .51 - holes * .9 - rough * .18
      if (score > top[0]) top = [score, turns, x]
    }
    return { turns: top[1], x: top[2] }
  }
  scene(w, h) {
    if (!this.pile) this.start()
    if (this.playing) this.busy = true // a game someone started keeps running under reduced motion
    if (this.playing || !this.still) {
      if (this.flash) { this.flash.left -= this.dt; if (this.flash.left <= 0) this.clear() }
      this.tick(this.playing ? 1.6 + this.cleared * .06 : 15, () => {
        if (!this.now) return
        const { aim } = this
        if (!this.playing && aim) { if (aim.turns) { aim.turns--; const o = this.now; o.cells = spun(o.cells, o.n) } else if (aim.x !== this.now.x) this.now.x += Math.sign(aim.x - this.now.x) }
        this.down()
      })
    }
    const s = Math.max(2, Math.floor(Math.min((w - 2) / W, (h - 2) / H))), left = Math.floor((w - s * W) / 2), top = Math.floor((h - s * H) / 2), o = this.now, live = new Set(), ghost = new Set()
    if (o) { const f = this.floor(o.cells, o.x, o.y); for (const [a, b] of o.cells) { live.add((b + o.y) * W + a + o.x); if (this.playing) ghost.add((b + f) * W + a + o.x) } }
    return (x, y) => {
      const X = x - left, Y = y - top
      if (X < -1 || Y < -1 || X > s * W || Y > s * H) return 0
      if (X < 0 || Y < 0 || X === s * W || Y === s * H) return 1
      const a = Math.floor(X / s), b = Math.floor(Y / s), i = X % s, j = Y % s, rim = i === 0 || j === 0
      if (this.flash?.full.includes(b)) return rim ? 0 : Math.floor(this.flash.left * 20) % 2 ? -1 : 0
      const v = live.has(b * W + a) ? -1 : this.pile[b][a]
      if (!v) return ghost.has(b * W + a) && (i <= 1 || j <= 1 || i === s - 1 || j === s - 1) && !rim ? .5 : i === 0 && j === 0 ? .5 : 0
      return rim ? 0 : i === s - 1 || j === s - 1 ? Math.sign(v) : i < 3 || j < 3 ? v * .45 : v
    }
  }
}

DitherBlocks.register('dither-blocks')

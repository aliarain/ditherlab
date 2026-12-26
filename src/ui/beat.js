import { clamp, DitherElement } from './base.js'

const ROWS = ['Kick', 'Snare', 'Hat', 'Bell'], STEPS = 16
const START = 'x...x...x...x...|....x.......x..x|x.x.x.x.x.x.x.xx|x..x..x...x.x...'

/** A drum machine: four sounds, sixteen steps. Press squares to change the beat. Fires `change`. */
export class DitherBeat extends DitherElement {
  static attrs = ['bpm', 'pattern']
  static focusable = true
  static css = `:host { height: 300px; touch-action: manipulation; user-select: none; -webkit-user-select: none; } canvas { left: 60px; width: calc(100% - 60px); height: calc(100% - 60px); }
    div { position: absolute; left: 0; top: 0; width: 60px; bottom: 60px; display: grid; grid-template-rows: repeat(4, 1fr); align-items: center; font-weight: 600; font-size: 14px; }
    button { all: unset; position: absolute; left: 60px; bottom: 0; padding: 0 24px; height: 44px; cursor: pointer; background: currentColor; font-weight: 600; } button span { color: var(--dither-paper, #fff); }
    :host(:focus-visible) canvas { outline: 2px solid; outline-offset: 4px; } output { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }`
  static html = `<canvas></canvas><div aria-hidden="true">${ROWS.map(r => `<span>${r}</span>`).join('')}</div><button type="button"><span>Play</span></button><output></output>`
  hits = []
  at = -1
  spot = [0, 0]
  describe() { return ['application', 'Drum machine. Arrow keys move, Enter turns a step on or off, space plays'] }
  mounted() { this.changed('pattern'); this.$('button').addEventListener('click', () => this.playing ? this.stop() : this.play()) }
  changed(name) { if (name === 'pattern') this.pattern = this.getAttribute('pattern') || START }
  /** Four rows of x and dot, with | between them. */
  get pattern() { return this.grid.map(r => r.map(v => v ? 'x' : '.').join('')).join('|') }
  set pattern(text) { const rows = String(text).split('|'); this.grid = ROWS.map((_, r) => Array.from({ length: STEPS }, (_, i) => rows[r]?.trim()[i] === 'x')); this.wake() }
  set(r, i, on) {
    if (this.grid[r][i] === on) return
    this.grid[r][i] = on
    if (on && !this.playing && this.sound) this.hit(r, this.sound.currentTime)
    this.dispatchEvent(new Event('change', { bubbles: true }))
    this.wake()
  }
  connected(on) {
    if (!this.hasAttribute('tabindex')) this.tabIndex = 0
    const under = e => { const b = this.canvas.getBoundingClientRect(), i = Math.floor((e.clientX - b.left) / b.width * STEPS), r = Math.floor((e.clientY - b.top) / b.height * ROWS.length); return i >= 0 && i < STEPS && r >= 0 && r < ROWS.length ? [r, i] : null }
    let paint = null
    this.addEventListener('pointerdown', e => { const c = under(e); if (e.button || !c) return; this.open(); paint = !this.grid[c[0]][c[1]]; this.spot = c; this.set(...c, paint) }, on)
    this.addEventListener('pointermove', e => { const c = paint !== null && e.buttons && under(e); if (c) this.set(...c, paint) }, on)
    addEventListener('pointerup', () => { paint = null }, on)
    this.addEventListener('keydown', e => {
      if (e.composedPath()[0] !== this || e.metaKey || e.ctrlKey || e.altKey) return
      const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key], [r, i] = this.spot
      if (d) this.spot = [clamp(r + d[0], 0, ROWS.length - 1), clamp(i + d[1], 0, STEPS - 1)]
      else if (e.key === 'Enter') { this.open(); this.set(r, i, !this.grid[r][i]) }
      else if (e.key === ' ') this.playing ? this.stop() : this.play()
      else return
      e.preventDefault()
      const [a, b] = this.spot
      if (e.key !== ' ') this.$('output').textContent = `${ROWS[a]}, step ${b + 1}, ${this.grid[a][b] ? 'on' : 'off'}`
      this.wake()
    }, on)
    for (const t of ['focus', 'blur']) this.addEventListener(t, () => this.wake(), on)
  }
  disconnectedCallback() { super.disconnectedCallback(); this.stop(); this.sound?.close(); this.sound = null }
  open() {
    if (!this.sound) {
      const a = this.sound = new AudioContext(), size = a.sampleRate / 2, data = (this.hiss = a.createBuffer(1, size, a.sampleRate)).getChannelData(0)
      for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1
      this.out = a.createDynamicsCompressor()
      this.out.connect(a.destination)
    }
    this.sound.resume()
    return this.sound
  }
  play() {
    const a = this.open()
    this.playing = true
    this.$('button span').textContent = 'Stop'
    let step = 0, when = a.currentTime + .06
    this.queue = []
    const ahead = () => { // notes are booked a little early, so a slow page does not make the beat late
      if (when < a.currentTime - .5) when = a.currentTime + .05 // the tab was asleep
      while (when < a.currentTime + .12) {
        ROWS.forEach((_, r) => { if (this.grid[r][step]) this.hit(r, when) })
        this.queue.push([when, step])
        step = (step + 1) % STEPS
        when += 15 / clamp(this.num('bpm', 112), 40, 240)
      }
    }
    clearInterval(this.timer)
    this.timer = setInterval(ahead, 25)
    ahead()
    this.wake()
  }
  stop() {
    clearInterval(this.timer)
    this.playing = false
    this.at = -1
    if (this.shadowRoot) this.$('button span').textContent = 'Play'
    this.wake()
  }
  hit(row, t) {
    const a = this.sound, out = this.out
    const gain = (loud, long) => { const g = a.createGain(); g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(.0001, t + long); g.connect(out); return g }
    const tone = (type, from, to, loud, long) => { const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + long * .6); o.connect(gain(loud, long)); o.start(t); o.stop(t + long) }
    const hiss = (over, loud, long) => { const s = a.createBufferSource(), f = a.createBiquadFilter(); s.buffer = this.hiss; f.type = 'highpass'; f.frequency.value = over; s.connect(f).connect(gain(loud, long)); s.start(t); s.stop(t + long) }
    if (row === 0) tone('sine', 155, 44, .9, .36)
    if (row === 1) { hiss(1400, .42, .18); tone('triangle', 210, 150, .3, .12) }
    if (row === 2) hiss(7500, .2, .055)
    if (row === 3) { tone('square', 540, 538, .05, .3); tone('square', 800, 798, .05, .3) }
  }
  scene(w, h) {
    if (this.playing) {
      this.busy = true
      while (this.queue.length && this.queue[0][0] <= this.sound.currentTime) { this.at = this.queue.shift()[1]; ROWS.forEach((_, r) => { if (this.grid[r][this.at]) this.hits[r * STEPS + this.at] = 1 }) }
    }
    for (const k in this.hits) if (this.hits[k] > 0) { this.hits[k] = this.still ? 0 : Math.max(0, this.hits[k] - this.dt * 4); this.busy = true }
    const cw = w / STEPS, ch = h / ROWS.length, key = this.matches(':focus-visible'), [sr, si] = this.spot
    return (x, y) => {
      const i = Math.floor((x + .5) / cw), r = Math.floor((y + .5) / ch), X = x + .5 - i * cw, Y = y + .5 - r * ch, edge = Math.min(X, cw - X - 1, Y - 1, ch - Y - 1)
      if (edge < .6 || i >= STEPS) return 0
      const beat = this.hits[r * STEPS + i] ?? 0, rim = edge < 1.7
      if (key && r === sr && i === si && rim) return -1
      if (this.grid[r][i]) return beat > .05 ? -clamp(.4 + beat) : i === this.at ? -1 : 1
      return i === this.at ? .5 : rim ? .5 : Math.floor(i / 4) % 2 ? .16 : .04
    }
  }
}

DitherBeat.register('dither-beat')

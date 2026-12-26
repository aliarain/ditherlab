import { clamp, DitherElement } from './base.js'

const WHITE = [0, 2, 4, 5, 7, 9, 11], BLACK = { 0: 1, 1: 3, 3: 6, 4: 8, 5: 10 } // white key in the octave → the black note on its right
const KEYS = 'awsedftgyhujkolp;' // the computer keyboard, from C

/** A piano you can play, with sound. Click or slide over the keys, or press A to K. Notes rise as ink. Fires `note` with a MIDI number. */
export class DitherPiano extends DitherElement {
  static attrs = ['octaves', 'muted']
  static focusable = true
  static css = ':host { height: 260px; touch-action: none; cursor: pointer; user-select: none; -webkit-user-select: none; } :host(:focus-visible) { outline: 2px solid; outline-offset: 3px; }'
  held = new Map() // what holds the key → note
  rising = []
  describe() { return ['application', 'Piano. Press A to K to play'] }
  get whites() { return Math.round(clamp(this.num('octaves', 2), 1, 5)) * 7 + 1 }
  connected(on) {
    if (!this.hasAttribute('tabindex')) this.tabIndex = 0
    const hold = (id, note) => {
      if (this.held.get(id) === note) return
      this.held.delete(id)
      if (note !== undefined) { this.held.set(id, note); this.play(note) }
      this.wake()
    }
    const under = e => { const r = this.getBoundingClientRect(); return this.noteAt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height) }
    this.addEventListener('pointerdown', e => { if (e.button) return; this.setPointerCapture(e.pointerId); hold(e.pointerId, under(e)) }, on)
    this.addEventListener('pointermove', e => { if (this.held.has(e.pointerId)) { const n = under(e); if (n !== undefined) hold(e.pointerId, n) } }, on)
    for (const t of ['pointerup', 'pointercancel']) this.addEventListener(t, e => hold(e.pointerId), on)
    this.addEventListener('keydown', e => {
      const i = KEYS.indexOf(e.key.toLowerCase())
      if (i < 0 || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      e.preventDefault()
      hold(e.code, i)
    }, on)
    this.addEventListener('keyup', e => hold(e.code), on)
    this.addEventListener('blur', () => { this.held.clear(); this.wake() }, on)
  }
  disconnectedCallback() { super.disconnectedCallback(); this.audio?.close(); this.audio = null; this.held.clear() }
  /** Semitones above the lowest C, or nothing above the keys. */
  noteAt(x, y) {
    if (y < .4 || x < 0 || x >= 1) return
    const n = this.whites, at = x * n, i = Math.floor(at)
    if (y < .76) for (const k of [i - 1, i]) if (k >= 0 && k < n - 1 && BLACK[k % 7] !== undefined && Math.abs(at - k - 1) < .3) return Math.floor(k / 7) * 12 + BLACK[k % 7]
    return Math.floor(i / 7) * 12 + WHITE[i % 7]
  }
  /** Play one note. 0 is the lowest C on the piano. */
  play(note) {
    this.rising.push({ note, y: 0, long: 0, from: [...this.held].find(([, n]) => n === note)?.[0] })
    this.wake()
    this.dispatchEvent(new CustomEvent('note', { detail: 60 + note - (this.whites > 8 ? 12 : 0), bubbles: true }))
    if (this.hasAttribute('muted')) return
    const a = this.audio ??= new AudioContext(), t = a.currentTime, hz = 261.63 * 2 ** ((note - (this.whites > 8 ? 12 : 0)) / 12), out = a.createGain()
    a.resume()
    out.connect(a.destination)
    out.gain.setValueAtTime(0, t)
    out.gain.linearRampToValueAtTime(.16, t + .005)
    out.gain.exponentialRampToValueAtTime(.0001, t + 1.8)
    for (const [times, loud] of [[1, 1], [2, .35], [3, .14], [4.01, .06]]) {
      const o = a.createOscillator(), g = a.createGain()
      o.frequency.value = hz * times
      g.gain.setValueAtTime(loud, t)
      g.gain.exponentialRampToValueAtTime(loud * .02, t + 1.8 / times)
      o.connect(g).connect(out)
      o.start(t); o.stop(t + 1.9)
    }
  }
  /** Where a note sits: its middle and half its width, from 0 to 1. */
  spot(note) {
    const n = this.whites, s = note % 12, o = Math.floor(note / 12) * 7, i = WHITE.indexOf(s)
    return i >= 0 ? [(o + i + .5) / n, .42 / n] : [(o + Number(Object.keys(BLACK).find(k => BLACK[k] === s)) + 1) / n, .26 / n]
  }
  scene(w, h) {
    const top = Math.round(h * .4), blackEnd = Math.round(h * .76), n = this.whites, down = new Set(this.held.values())
    for (const r of this.rising) {
      if (r.from !== undefined && this.held.get(r.from) === r.note) r.long += this.dt * .55
      else { r.from = undefined; r.y += this.dt * .55; r.long = Math.max(r.long, .06) }
    }
    this.rising = this.still ? [] : this.rising.filter(r => r.y < 1.1)
    if (this.rising.length) this.busy = true
    const notes = this.rising.map(r => { const [x, s] = this.spot(r.note); return [x * w, s * w, top * (1 - r.y), top * (1 - r.y - r.long), WHITE.includes(r.note % 12)] })
    const dark = this.pale // on a dark page the ink is the ivory
    return (x, y) => {
      if (y < top) {
        for (const [X, s, a, b, white] of notes) if (Math.abs(x + .5 - X) < s && y < a && y >= b) return (white ? 1 : -1) * clamp(y / top * 1.6 + .1)
        return y === top - 1 ? 1 : 0
      }
      const at = (x + .5) / w * n, i = Math.floor(at)
      if (y < blackEnd) for (const k of [i - 1, i]) {
        if (k < 0 || k >= n - 1 || BLACK[k % 7] === undefined || Math.abs(at - k - 1) >= .3) continue
        const on = down.has(Math.floor(k / 7) * 12 + BLACK[k % 7]), rim = Math.abs(at - k - 1) > .3 - 1.4 * n / w || y > blackEnd - 2
        return on ? -1 : dark ? rim ? .5 : 0 : y > blackEnd - h * .07 && !rim ? .75 : 1
      }
      const on = down.has(Math.floor(i / 7) * 12 + WHITE[i % 7]), line = (at - i) * w / n < 1 && i > 0
      if (line) return dark ? 0 : 1
      if (on) return -.7
      const ivory = y > h - h * .05 ? .4 : .04 + .1 * clamp(1 - (y - top) / (h * .1))
      return x === 0 || x === w - 1 || y === h - 1 ? 1 : dark ? 1 - ivory : ivory
    }
  }
}

DitherPiano.register('dither-piano')

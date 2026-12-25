import { clamp } from './base.js'
import { Chance } from './chance.js'

const FACES = { 1: [0, 0], 2: [Math.PI / 2, 0], 3: [0, Math.PI / 2], 4: [0, -Math.PI / 2], 5: [-Math.PI / 2, 0], 6: [0, Math.PI] }
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] }

/** A die. Click it or call `roll()`. Fires `roll` with the number. */
export class DitherDice extends Chance {
  static attrs = ['value']
  static cell = 2
  get value() { return clamp(Math.round(this.num('value', 1)), 1, 6) }
  relabel() { this.$('button').ariaLabel = `Roll the die. It shows ${this.value}` }
  roll() { this.play() }
  play() {
    const v = 1 + Math.floor(Math.random() * 6)
    this.turns = (this.turns ?? 0) + 1
    this.setAttribute('value', v)
    this.dispatchEvent(new CustomEvent('roll', { detail: v, bubbles: true }))
  }
  scene(w, h) {
    const [fb, fa] = FACES[this.value], spin = (this.turns ?? 0) * Math.PI * 2
    const b = this.ease('b', fb + spin, 4.5), a = this.ease('a', fa + spin, 4.5), S = Math.min(w, h) / 2
    const [cb, sb, ca, sa] = [Math.cos(b), Math.sin(b), Math.cos(a), Math.sin(a)], ct = Math.cos(.5), st = Math.sin(.5), cu = Math.cos(-.55), su = Math.sin(-.55)
    const turn = (x, y, z) => {
      let Y = y * ct + z * st, Z = z * ct - y * st, X = x * cu + Z * su; Z = Z * cu - x * su // resting tilt
      ;[Y, Z] = [Y * cb + Z * sb, Z * cb - Y * sb]
      return [X * ca + Z * sa, Y, Z * ca - X * sa]
    }
    const d = turn(0, 0, -1), half = .56
    return (px, py) => {
      const x = (px + .5 - w / 2) / S, y = (h / 2 - py - .5) / S, o = turn(x, y, 3)
      let near = -9, far = 9, side = 0
      for (let i = 0; i < 3; i++) {
        const p = (-half - o[i]) / (d[i] || 1e-9), q = (half - o[i]) / (d[i] || 1e-9)
        if (Math.min(p, q) > near) { near = Math.min(p, q); side = i }
        far = Math.min(far, Math.max(p, q))
      }
      if (near > far) return 0
      const at = o.map((v, i) => (v + d[i] * near) / half), up = at[side] > 0
      const [u, v] = [[at[2], at[1]], [at[0], at[2]], [at[0], at[1]]][side], face = [up ? 3 : 4, up ? 2 : 5, up ? 1 : 6][side]
      if (Math.max(Math.abs(u), Math.abs(v)) > .93) return 1
      for (const [a, c] of PIPS[face]) if (Math.hypot(u - a * .52, v - c * .52) < .19) return face === 1 ? -1 : 1
      return clamp(.72 - Math.abs(d[side]) * .72, .04, .7)
    }
  }
}

DitherDice.register('dither-dice')

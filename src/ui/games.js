import { DitherElement, clamp, hash, mix, noise, segment, smooth, star, within } from './base.js'

/** A cat that naps, wakes when the pointer comes near and watches it. `asleep` keeps it asleep. */
export class DitherCat extends DitherElement {
  static attrs = ['asleep']
  static live = true
  static cell = 2
  static css = ':host { width: 220px; aspect-ratio: 11 / 9; }'
  gaze = [0, 0]
  near = 0
  describe() { return ['img', 'A cat'] }
  connected(on) {
    document.addEventListener('pointermove', e => {
      const r = this.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .32, dy = (e.clientY - r.top) / r.height - .42, d = Math.hypot(dx, dy) || 1
      this.gaze = [dx / d * Math.min(1, d * 2), dy / d * Math.min(1, d * 2)]
      this.near = d < 1.3 ? 1 : 0
      this.wake()
    }, on)
  }
  scene(w, h) {
    const awake = this.ease('awake', this.hasAttribute('asleep') ? 0 : this.near, 3), gx = this.ease('gx', this.gaze[0], 7), gy = this.ease('gy', this.gaze[1], 7)
    const blink = !this.still && this.t % 5 < .14, open = blink ? 0 : awake, breath = Math.sin(this.t * 1.7) * .008, S = h
    const hx = .4 + gx * .02 * awake, hy = mix(.56, .44, awake) + breath + gy * .015 * awake, wag = Math.sin(this.t * (1 + awake * 2)) * (.02 + .05 * awake)
    const ear = side => [[hx + side * .19, hy - .06], [hx + side * .2 + gx * .01, hy - .29], [hx + side * .04, hy - .17]]
    const ears = [ear(-1), ear(1)], tail = [[.98, .84], [1.1, .7 + wag], [1.06, .5 + wag * 2], [1.13 + wag, .4 + wag]]
    const stripe = (x, y) => Math.sin(x * 34 + noise(x * 9, y * 9) * 4) > .45 ? .3 : 0
    return (x, y) => {
      const X = (x + .5) / S, Y = (y + .5) / S, fx = X - hx, fy = Y - hy, head = Math.hypot(fx / .235, fy / .185)
      if (head < 1) {
        for (const side of [-1, 1]) {
          const ex = fx - side * .095, ey = fy + .015
          if (open > .15 && Math.hypot(ex / .05, ey / (.045 * open)) < 1) return Math.hypot((ex - gx * .018) / (.017), (ey - gy * .012) / .034) < 1 ? 1 : -.85
          if (open <= .15 && Math.abs(ex) < .048 && Math.abs(ey - .012 + ex * ex * 9) < .009) return 0
        }
        if (Math.abs(fx) < .02 - (fy - .055) * .5 && fy > .05 && fy < .08) return -1
        if (fy > .08 && fy < .115 && Math.abs(Math.abs(fx) - .025 - (.1 - fy) * .2) < .007) return 0
        for (const k of [-1, 0, 1]) if (Math.abs(fx) > .09 && Math.abs(fy - .08 - k * .028 * Math.abs(fx) * 6) < .005) return 0
        return clamp(.62 + fx * .7 + fy * .5 + (fy < -.07 && Math.abs(fx) < .09 && Math.sin(fx * 130) > .2 ? .35 : 0))
      }
      for (const e of ears) if (within(X, Y, e)) return .95
      if (head < 1.08) return 0
      for (const k of [-1, 0, 1]) if (Math.abs(fx) > .2 && Math.abs(fx) < .36 && Math.abs(fy - .08 - k * .04 * Math.abs(fx) * 5) < .006) return .9
      const body = Math.hypot((X - .7) / .37, (Y - .72) / (.215 + breath))
      if (body < 1 && Y < .9) return clamp(.55 + (Y - .6) * .8 + stripe(X, Y))
      for (let i = 1; i < tail.length; i++) if (segment(X, Y, ...tail[i - 1], ...tail[i]) < .042) return .75 + stripe(Y, X)
      if (Y > .82 && Y < .9 && Math.abs(X - .42) < .12) return Math.abs(X - .42) < .006 ? 0 : .6
      if (Y >= .9 && Y < .915) return .9
      if (awake < .3) for (let i = 0; i < 3; i++) { // z z z
        const k = (this.t * .35 + i / 3) % 1, zx = X - .63 - k * .2 - Math.sin(k * 6) * .02, zy = Y - .36 + k * .32, s = .018 + k * .022
        if (Math.abs(zx) < s && Math.abs(zy) < s && (Math.abs(Math.abs(zy) - s) < .009 || Math.abs(zx + zy) < .009)) return 1 - k * .6
      }
      return 0
    }
  }
}

/** Snake. It plays itself until you focus it and press an arrow key, or swipe. Fires `score`. */
export class DitherSnake extends DitherElement {
  static focusable = true
  static live = true
  static cell = 10
  static css = ':host { height: 240px; touch-action: none; } :host(:focus-visible) { outline: 2px solid; outline-offset: 3px; }'
  describe() { return ['application', 'Snake. Use the arrow keys'] }
  connected(on) {
    if (!this.hasAttribute('tabindex')) this.tabIndex = 0
    const turn = (x, y) => {
      if (!this.playing) { this.playing = true; this.body = null }
      this.next = [x, y]
      this.wake()
    }
    this.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (d) { e.preventDefault(); turn(...d) }
    }, on)
    this.addEventListener('blur', () => { this.playing = false }, on)
    let from
    this.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; this.focus() }, on)
    this.addEventListener('pointerup', e => {
      if (!from) return
      const dx = e.clientX - from[0], dy = e.clientY - from[1]
      if (Math.hypot(dx, dy) > 16) Math.abs(dx) > Math.abs(dy) ? turn(Math.sign(dx), 0) : turn(0, Math.sign(dy))
    }, on)
  }
  scene(w, h) {
    const hit = (x, y) => x < 0 || y < 0 || x >= w || y >= h || this.body.some(([a, b], i) => i < this.body.length - 1 && a === x && b === y)
    const feed = () => { do this.food = [Math.floor(Math.random() * w), Math.floor(Math.random() * h)]; while (this.body.some(([a, b]) => a === this.food[0] && b === this.food[1])) }
    if (!this.body || this.area !== w * h) {
      this.area = w * h
      this.body = Array.from({ length: 5 }, (_, i) => [Math.floor(w / 2) - i, Math.floor(h / 2)])
      this.heading = [1, 0]
      if (!this.playing) this.next = null
      this.crash = 0
      feed()
    }
    const step = () => {
      if (this.crash) { if (--this.crash === 0) this.body = null; return }
      const [x, y] = this.body[0]
      if (!this.playing) {
        const [fx, fy] = this.food
        this.next = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !hit(x + a, y + b))
          .sort((p, q) => Math.abs(x + p[0] - fx) + Math.abs(y + p[1] - fy) - Math.abs(x + q[0] - fx) - Math.abs(y + q[1] - fy))[0]
      }
      if (this.next && (this.next[0] !== -this.heading[0] || this.next[1] !== -this.heading[1])) this.heading = this.next
      const to = [x + this.heading[0], y + this.heading[1]]
      if (hit(...to)) { this.crash = 8; return }
      this.body.unshift(to)
      if (to[0] === this.food[0] && to[1] === this.food[1]) {
        feed()
        this.dispatchEvent(new CustomEvent('score', { detail: this.body.length - 5, bubbles: true }))
      } else this.body.pop()
    }
    if (this.playing) this.busy = true // a game someone started keeps running under reduced motion
    if (this.playing || !this.still) this.tick(this.playing ? 9 : 14, () => this.body && step())
    const shade = new Map(this.body?.map(([x, y]) => [y * w + x, this.crash % 2 ? .3 : 1]))
    return (x, y) => this.food?.[0] === x && this.food[1] === y ? -1 : shade.get(y * w + x) ?? 0
  }
}

/** Base for things you press to get a random result. */
class Chance extends DitherElement {
  static css = ':host { width: 130px; aspect-ratio: 1; } button { all: unset; position: absolute; inset: 0; cursor: pointer; }'
  static html = '<canvas></canvas><button type="button"></button>'
  mounted() { this.$('button').addEventListener('click', () => this.play()); this.relabel() }
  changed() { this.relabel() }
}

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

/** A coin. Click it or call `flip()`. Fires `flip` with heads or tails. */
export class DitherCoin extends Chance {
  static attrs = ['value']
  static cell = 2
  get value() { return this.getAttribute('value') === 'tails' ? 'tails' : 'heads' }
  relabel() { this.$('button').ariaLabel = `Flip the coin. It shows ${this.value}` }
  flip() { this.play() }
  play() {
    const v = Math.random() < .5 ? 'heads' : 'tails'
    this.turns = (this.turns ?? 0) + 3
    this.setAttribute('value', v)
    this.dispatchEvent(new CustomEvent('flip', { detail: v, bubbles: true }))
  }
  scene(w, h) {
    const goal = ((this.turns ?? 0) * 2 + (this.value === 'tails' ? 1 : 0)) * Math.PI, a = this.ease('a', goal, 3.2)
    const S = Math.min(w, h) / 2, c = Math.cos(a), thick = Math.abs(Math.sin(a)) * .12, jump = Math.min(.25, Math.abs(goal - a) * .05), R = .74
    const sign = star(0, 0, .42)
    return (x, y) => {
      const X = (x + .5 - w / 2) / S, Y = (y + .5 - h / 2) / S + jump, flat = Math.max(Math.abs(c), .02)
      const r = Math.hypot(X, Y / flat) / R
      if (r > 1) return Math.hypot(X, (Math.abs(Y) - thick) / flat) / R < 1 || Math.abs(X) < R && Math.abs(Y) < thick ? .55 + .45 * (x & 1) : 0
      if (r > .93) return 1
      if (r > .84) return .1
      const V = Y / flat
      if (c > 0 ? within(X, V, sign) : Math.abs(Math.hypot(X, V) - .3) < .07 || Math.hypot(X, V) < .09) return -1
      return clamp(.35 + (X + V) * .35 + .25 * Math.sin(a * 2), .08, .9)
    }
  }
}

/** Fireworks. Click anywhere, or call `burst(x, y)` with 0 to 1. `auto` keeps them coming. */
export class DitherFireworks extends DitherElement {
  static attrs = ['auto']
  static css = ':host { height: 260px; }'
  sparks = []
  wait = 0
  connected(on) {
    this.addEventListener('click', e => { const r = this.getBoundingClientRect(); this.burst((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height) }, on)
  }
  burst(x = .5, y = .4) {
    if (this.still) return
    const n = 70, hot = Math.random() < .5, power = .7 + Math.random() * .6
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + Math.random() * .1, s = (i % 3 ? 1 : .55) * power * (.85 + Math.random() * .3)
      this.sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, hot })
    }
    this.wake()
  }
  scene(w, h) {
    if (this.buf?.length !== w * h) this.buf = new Float32Array(w * h)
    if (this.hasAttribute('auto') && !this.still) {
      this.busy = true
      if ((this.wait -= this.dt) < 0) { this.wait = .5 + Math.random() * .9; this.burst(.12 + Math.random() * .76, .15 + Math.random() * .45) }
    }
    const fade = .06 ** this.dt, b = this.buf
    let lit = 0
    for (let i = 0; i < b.length; i++) lit += Math.abs(b[i] = Math.abs(b[i]) < .06 ? 0 : b[i] * fade)
    for (const s of this.sparks) {
      const drag = .25 ** this.dt, sx = s.x * w, sy = s.y * h
      s.vx *= drag; s.vy = s.vy * drag + .35 * this.dt
      s.x += s.vx * this.dt * h / w * .62; s.y += s.vy * this.dt * .62; s.life -= this.dt * (.5 + Math.random() * .4)
      const steps = Math.ceil(Math.hypot(s.x * w - sx, s.y * h - sy)) || 1
      for (let i = 0; i <= steps; i++) {
        const X = Math.floor(mix(sx, s.x * w, i / steps)), Y = Math.floor(mix(sy, s.y * h, i / steps))
        if (X >= 0 && Y >= 0 && X < w && Y < h) b[Y * w + X] = (s.hot ? -1 : 1) * clamp(s.life * 1.8)
      }
    }
    this.sparks = this.sparks.filter(s => s.life > 0 && s.y < 1.1)
    if (lit || this.sparks.length) this.busy = true
    return (x, y) => b[y * w + x]
  }
}

/** A lava lamp. */
export class DitherLava extends DitherElement {
  static live = true
  static css = ':host { width: 130px; height: 280px; }'
  describe() { return ['img', 'Lava lamp'] }
  scene(w, h) {
    const t = this.t * .35, blobs = Array.from({ length: 7 }, (_, i) => {
      const s = .03 + hash(i, 2) * .03
      return [Math.sin(t * (.5 + hash(i, 3)) + i * 2) * .1, .47 + Math.sin(t * (.45 + hash(i) * .7) + i * 2.6) * .33, s * s]
    })
    return (x, y) => {
      const X = (x + .5 - w / 2) / h, Y = (y + .5) / h, half = Y < .1 ? .1 + Y * .1 : Y < .83 ? .11 + .075 * Math.sin((Y - .1) / .73 * 2.6) : .12 + (Y - .83) * .45
      if (Math.abs(X) > half) return 0
      if (Y < .1 || Y > .83) return Math.abs(Y - .1) < .008 || Math.abs(Y - .83) < .008 ? 0 : clamp(.75 + X * 1.6)
      if (half - Math.abs(X) < 1.3 / h) return 1
      let v = .0011 / ((Y - .85) ** 2 + .001) + .0005 / ((Y - .08) ** 2 + .001)
      for (const [a, b, s] of blobs) v += s / ((X - a) ** 2 + (Y - b) ** 2 + 1e-4)
      if (v > 1.05) return -clamp(1.25 - (v - 1.05) * .35 + X * 2, .45, 1)
      return .1 + .22 * Y + .3 * smooth(.55, 1.05, v)
    }
  }
}

/** Birds that fly together. The pointer is a hawk. */
export class DitherFlock extends DitherElement {
  static attrs = ['birds']
  static live = true
  static css = ':host { height: 240px; }'
  scene(w, h) {
    const n = clamp(Math.round(this.num('birds', 90)), 1, 400)
    if (this.b?.length !== n) this.b = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: Math.random() * 40 - 20, vy: Math.random() * 40 - 20 }))
    if (this.sky?.length !== w * h) this.sky = new Float32Array(w * h)
    const dt = this.still ? 0 : this.dt, sky = this.sky, fade = .004 ** this.dt
    for (let i = 0; i < sky.length; i++) sky[i] *= fade
    for (const a of this.b) {
      let cx = 0, cy = 0, ax = 0, ay = 0, sx = 0, sy = 0, k = 0
      for (const b of this.b) {
        const dx = b.x - a.x, dy = b.y - a.y, d = dx * dx + dy * dy
        if (d > 260 || a === b) continue
        k++; cx += dx; cy += dy; ax += b.vx; ay += b.vy
        if (d < 22) { sx -= dx; sy -= dy }
      }
      if (k) { a.vx += (cx / k * 1.4 + (ax / k - a.vx) * 2.4 + sx * 7) * dt; a.vy += (cy / k * 1.4 + (ay / k - a.vy) * 2.4 + sy * 7) * dt }
      if (this.over) { const dx = a.x - this.px, dy = a.y - this.py, d = dx * dx + dy * dy; if (d < 900) { a.vx += dx / (d + 9) * 1800 * dt; a.vy += dy / (d + 9) * 1800 * dt } }
      a.vx += ((a.x < w * .1) - (a.x > w * .9)) * 60 * dt + Math.sin(this.t * .5) * 6 * dt
      a.vy += ((a.y < h * .15) - (a.y > h * .85)) * 60 * dt
      const v = Math.hypot(a.vx, a.vy) || 1, go = clamp(v, 22, 46) / v
      a.vx *= go; a.vy *= go; a.x += a.vx * dt; a.y += a.vy * dt
      const ux = a.vx / v / go, uy = a.vy / v / go, flap = Math.sin(this.t * 14 + a.vx) * .8
      for (const [f, s] of [[1, 0], [0, 0], [-.6, 1.3 + flap], [-.6, -1.3 - flap]]) {
        const X = Math.floor(a.x + ux * f - uy * s), Y = Math.floor(a.y + uy * f + ux * s)
        if (X >= 0 && Y >= 0 && X < w && Y < h) sky[Y * w + X] = 1
      }
    }
    return (x, y) => sky[y * w + x]
  }
}

DitherCat.register('dither-cat')
DitherSnake.register('dither-snake')
DitherDice.register('dither-dice')
DitherCoin.register('dither-coin')
DitherFireworks.register('dither-fireworks')
DitherLava.register('dither-lava')
DitherFlock.register('dither-flock')

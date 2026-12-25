import { DitherElement, clamp, hash } from './base.js'

/** A snow globe. Drag it or click it to shake the snow up. Method: `shake()`. */
export class DitherSnowglobe extends DitherElement {
  static live = true
  static cell = 2
  static css = ':host { width: 220px; aspect-ratio: 11 / 12; cursor: grab; touch-action: pan-y; }'
  describe() { return ['img', 'Snow globe'] }
  flakes = Array.from({ length: 190 }, (_, i) => { const a = hash(i) * 6.28, r = Math.sqrt(hash(i, 1)) * .85; return { x: Math.cos(a) * r, y: Math.sin(a) * r, u: 0, v: 0, s: .5 + hash(i, 2) } })
  connected(on) {
    this.addEventListener('click', () => this.shake(), on)
    this.addEventListener('pointermove', e => { if (e.buttons) this.push(e.movementX * .03, e.movementY * .03) }, on)
  }
  push(x, y) { for (const f of this.flakes) { f.u += x * f.s; f.v += y * f.s }; this.wake() }
  shake() { for (const f of this.flakes) { f.u += (Math.random() - .5) * 5; f.v -= Math.random() * 4 }; this.wake() }
  scene(w, h) {
    const S = w * .47, cx = w / 2, cy = S + 1, dt = this.still ? 0 : this.dt, floor = .52
    if (this.snow?.length !== w * h) this.snow = new Uint8Array(w * h)
    this.snow.fill(0)
    for (const f of this.flakes) {
      const drag = .12 ** dt
      f.u = f.u * drag + Math.sin(this.t * 1.3 + f.s * 9) * .12 * dt
      f.v = f.v * drag + .28 * f.s * dt
      f.x += f.u * dt; f.y += f.v * dt
      const r = Math.hypot(f.x, f.y)
      if (r > .9) { f.x *= .9 / r; f.y *= .9 / r; f.u *= -.3; f.v *= -.3 }
      if (f.y > floor) { f.y = floor; f.v = Math.min(0, f.v); f.u *= .5; if (hash(f.s, Math.floor(this.t * 2)) > .985 && dt) { f.y = -.6 * hash(f.s, this.t); f.x = (hash(this.t, f.s) - .5) } }
      const X = Math.floor(cx + f.x * S), Y = Math.floor(cy + f.y * S)
      this.snow[Y * w + X] = 1
      if (f.s > 1.05) this.snow[Y * w + X + 1] = this.snow[(Y + 1) * w + X] = this.snow[(Y + 1) * w + X + 1] = 1
    }
    return (x, y) => {
      const X = (x + .5 - cx) / S, Y = (y + .5 - cy) / S, r = Math.hypot(X, Y), side = Math.abs(X)
      if (Y > .78 && Y < 1.12 && side < .66 + (Y - .78) * .5) return Y > .9 && Y < .94 ? 0 : clamp(.95 - side * .4)
      if (r > 1) return 0
      if (r > .965) return 1
      if (this.snow[y * w + x]) return Y > floor - .03 ? 0 : 1
      if (Y > floor) return .06
      const hx = X + .2, tree = X - .38 // a house and a tree
      if (Y > .16 && Math.abs(hx) < .25) return Math.abs(hx - .1) < .06 && Y < .36 && Y > .24 ? -1 : Math.abs(hx + .08) < .06 && Y > .32 ? 0 : .8
      if (Y > -.1 && Y <= .16 && Math.abs(hx) < .33 * (Y + .1) / .26) return 1
      if (Math.abs(hx - .14) < .04 && Y > -.14 && Y < .1) return .8
      if (Y > .44 && Math.abs(tree) < .03) return 1
      if (Y > -.12 && Y <= .44 && Math.abs(tree) < .04 + (Y + .12) * .28 + ((Y + .12) % .19) * .5 - .06) return .85
      return r > .78 && X < 0 && Y < -.2 && Math.abs(r - .84) < .03 ? .8 : .1 + .1 * (Y + 1)
    }
  }
}

DitherSnowglobe.register('dither-snowglobe')

import { clamp, DitherElement } from './base.js'

const LINKS = 46, TAU = 6.283

/** A long dragon that chases your pointer. Left alone, it circles its own pearl. */
export class DitherDragon extends DitherElement {
  static live = true
  static cell = 2
  static css = ':host { height: 320px; }'
  describe() { return ['img', 'A dragon chasing a pearl'] }
  scene(w, h) {
    const S = Math.min(h, w * .8), step = S * .034, g = this.pad ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    if (g.canvas.width !== w || g.canvas.height !== h) { g.canvas.width = w; g.canvas.height = h; this.body = null }
    // Its path when nobody is there: a slow figure of eight
    const t = this.t * .55, idle = [w / 2 + Math.sin(t) * w * .36, h / 2 + Math.sin(t * 2) * h * .27]
    const over = this.over && !this.still, goal = over ? [this.px, this.py] : idle, blend = this.ease('over', over ? 1 : 0, 3)
    const pearl = this.pearl = this.pearl && !this.still ? this.pearl.map((v, i) => v + (goal[i] - v) * (1 - Math.exp(-(6 + blend * 8) * this.dt))) : goal
    this.body ??= Array.from({ length: LINKS }, (_, i) => { const s = t - .22 - i * .034; return [w / 2 + Math.sin(s) * w * .36, h / 2 + Math.sin(s * 2) * h * .27] })
    const b = this.body, far = Math.hypot(pearl[0] - b[0][0], pearl[1] - b[0][1])
    if (!this.still && far > S * .16) {
      this.turn ??= 0
      const want = Math.atan2(pearl[1] - b[0][1], pearl[0] - b[0][0]) + Math.sin(this.t * 5) * .35
      let d = (want - this.turn) % TAU
      d = d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d
      this.turn += clamp(d, -5 * this.dt, 5 * this.dt)
      const go = Math.min(far - S * .13, S * (over ? 1.25 : .8) * this.dt)
      b[0] = [b[0][0] + Math.cos(this.turn) * go, b[0][1] + Math.sin(this.turn) * go]
    }
    for (let i = 1; i < LINKS; i++) { // each link follows the one in front
      const dx = b[i][0] - b[i - 1][0], dy = b[i][1] - b[i - 1][1], r = Math.hypot(dx, dy) || 1
      b[i] = [b[i - 1][0] + dx / r * step, b[i - 1][1] + dy / r * step]
    }
    const way = i => { const p = b[Math.max(0, i - 1)], q = b[Math.min(LINKS - 1, i + 1)]; return Math.atan2(p[1] - q[1], p[0] - q[0]) }
    const thick = i => S * .052 * Math.min(1, .72 + i * .05) * (1 - (i / LINKS) ** 2.2 * .86)
    // Red is ink, green marks the accent
    const tone = (v, hot) => `rgb(${v * 255} ${hot ? 255 : 0} 0)`, dark = this.pale, line = dark ? .12 : 1, skin = dark ? .62 : .3, belly = dark ? 1 : .06
    const stroke = (points, width, v, hot) => { g.strokeStyle = tone(v, hot); g.lineWidth = width; g.beginPath(); points.forEach(p => g.lineTo(...p)); g.stroke() }
    const from = (i, a, r) => [b[i][0] + Math.cos(a) * r, b[i][1] + Math.sin(a) * r]
    g.clearRect(0, 0, w, h)
    g.lineCap = g.lineJoin = 'round'
    const end = LINKS - 1, back = way(end) + Math.PI
    for (const [a, r] of [[-.55, .1], [0, .14], [.55, .1]]) stroke([b[end], from(end, back + a + Math.sin(this.t * 4) * .15, S * r)], S * .016, 1, true)
    for (const [i, side] of [[12, 1], [13, -1], [28, 1], [29, -1]]) { // legs
      const a = way(i), swing = Math.sin(this.t * 6 + i) * .35, knee = from(i, a + side * (1.9 + swing), S * .1), foot = [knee[0] + Math.cos(a + side * (.5 + swing)) * S * .06, knee[1] + Math.sin(a + side * (.5 + swing)) * S * .06]
      stroke([b[i], knee, foot], S * .034, line)
      if (!dark) stroke([b[i], knee, foot], S * .034 - 2, skin)
      else stroke([b[i], knee, foot], S * .026, skin)
      for (const c of [-.7, 0, .7]) stroke([foot, [foot[0] + Math.cos(a + side * .4 + c) * S * .03, foot[1] + Math.sin(a + side * .4 + c) * S * .03]], S * .009, dark ? 1 : line)
    }
    for (let i = end; i > 0; i--) { // mane along the back, then the body over it
      const a = way(i), r = thick(i), up = Math.cos(a) >= 0 ? -1 : 1
      if (i % 2) stroke([b[i], from(i, a + up * (1.9 + Math.sin(this.t * 5 - i * .6) * .2), r * 1.95)], S * .017, 1, true)
      g.fillStyle = tone(line); g.beginPath(); g.arc(...b[i], r + 1, 0, TAU); g.fill()
    }
    for (let i = end; i > 0; i--) {
      const a = way(i), r = thick(i), up = Math.cos(a) >= 0 ? -1 : 1
      g.fillStyle = tone(i % 3 ? skin : skin + .2); g.beginPath(); g.arc(...b[i], r, 0, TAU); g.fill()
      g.fillStyle = tone(belly); g.beginPath(); g.arc(...from(i, a - up * Math.PI / 2, r * .62), r * .42, 0, TAU); g.fill()
    }
    // The head, drawn facing right, then turned
    const a = way(0), left = Math.cos(a) < 0, s = S * .1
    g.save()
    g.translate(...b[0]); g.rotate(a); if (left) g.scale(1, -1)
    g.scale(s, s)
    const shape = (points, v, hot, edge = .1) => { g.beginPath(); points.forEach(p => g.lineTo(...p)); g.closePath(); g.fillStyle = tone(v, hot); g.fill(); if (edge) { g.lineWidth = edge; g.strokeStyle = tone(line); g.stroke() } }
    const wave = Math.sin(this.t * 5) * .12
    for (const [x, y, X, Y] of [[-.4, -.5, -1.9, -1], [-.6, -.2, -2.1, -.25], [-.5, .2, -1.8, .55], [-.2, .5, -1.3, 1.1]]) shape([[x, y - .22], [X, Y + wave], [x, y + .22]], 1, true, 0)
    for (const y of [-.35, -.6]) { g.lineWidth = .17; g.strokeStyle = tone(dark ? 1 : line); g.beginPath(); g.moveTo(-.1, y); g.quadraticCurveTo(-.9, y - .5, -1.3, y - .95); g.moveTo(-.75, y - .45); g.lineTo(-.72, y - 1); g.stroke() }
    const jaw = .22 + .16 * Math.sin(this.t * 2.2)
    shape([[-.5, .2], [.4, .3], [1.25, .34 + jaw], [1.1, .58 + jaw], [.1, .72], [-.6, .5]], belly)
    shape([[.3, .28], [1.15, .36 + jaw * .9], [1.25, .16]], 1, true, 0) // mouth
    shape([[-.75, -.1], [-.5, -.62], [.05, -.72], [.45, -.42], [1.05, -.42], [1.45, -.2], [1.42, .12], [.5, .24], [-.4, .5]], skin)
    g.fillStyle = tone(belly); g.beginPath(); g.arc(.12, -.34, .2, 0, TAU); g.fill()
    g.fillStyle = tone(dark ? 0 : 1); g.beginPath(); g.arc(.18, -.33, .11, 0, TAU); g.fill()
    g.beginPath(); g.arc(1.2, -.16, .08, 0, TAU); g.fill()
    g.lineWidth = .09; g.strokeStyle = tone(dark ? 1 : line)
    for (const y of [-.1, .15]) { g.beginPath(); g.moveTo(1.3, y); g.bezierCurveTo(1.9, y + (y < 0 ? -.9 : .7), 1.2 - wave * 3, y + (y < 0 ? -1.5 : 1.3), .5, y + (y < 0 ? -1.5 : 1.5) + wave * 2); g.stroke() }
    g.restore()
    const d = g.getImageData(0, 0, w, h).data, R = S * .035, glow = S * (.075 + .012 * Math.sin(this.t * 3))
    return (x, y) => {
      const r = Math.hypot(x + .5 - pearl[0], y + .5 - pearl[1])
      if (r < R) return -(Math.hypot(x + .5 - pearl[0] + R * .35, y + .5 - pearl[1] + R * .35) < R * .3 ? .1 : 1)
      const i = (y * w + x) * 4
      if (d[i + 3] > 100) return d[i + 1] > 127 ? -.9 : d[i] / 255
      return r < glow ? -.35 * (1 - (r - R) / (glow - R)) : 0
    }
  }
}

DitherDragon.register('dither-dragon')

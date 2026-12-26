// Brushes for painting a landscape. Everything is in units: a picture is 240 wide and 100 high, y grows downwards.
export const WIDE = 240, HIGH = 100
const TAU = Math.PI * 2
export const at = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s) }
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v

// Things that shine at night are painted in two colours no scene uses. The shader swaps them for lamplight and starlight.
const LAMP = '#ff00ff', STAR = '#b400ff'
const dim = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 115 }
const blend = (a, b, t) => { const [A, B] = [a, b].map(c => parseInt(c.slice(1), 16)); return `rgb(${[16, 8, 0].map(s => Math.round((A >> s & 255) * (1 - t) + (B >> s & 255) * t))})` }

// Smooth noise from a table, fast enough to ask for every pixel
const GRAIN = Float32Array.from({ length: 65536 }, (_, i) => at(i, 17))
const noise = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy)
  const a = (j & 255) << 8, b = (j + 1 & 255) << 8, c = i & 255, d = i + 1 & 255
  const top = GRAIN[a + c] + (GRAIN[a + d] - GRAIN[a + c]) * u
  return top + (GRAIN[b + c] + (GRAIN[b + d] - GRAIN[b + c]) * u - top) * v
}
const fbm = (x, y) => noise(x, y) * .52 + noise(x * 2.03 + 7, y * 2.03 + 3) * .27 + noise(x * 4.1 + 1, y * 4.1 + 9) * .14 + noise(x * 8.3, y * 8.3) * .07
const step = (a, b, v) => (v = clamp((v - a) / (b - a)), v * v * (3 - 2 * v))
const three = c => { if (c[0] !== '#') return c.match(/\d+/g).map(Number); const n = parseInt(c.slice(1, 7), 16); return [n >> 16, n >> 8 & 255, n & 255] }
const ramps = new WeakMap()
/** A ramp as 64 blended shades. A ramp with lamp or star colours in it keeps its steps, because a blend of those is just purple. */
const shades = ramp => {
  let out = ramps.get(ramp)
  if (out) return out
  const c = ramp.map(three), last = c.length - 1, hard = ramp.includes(LAMP) || ramp.includes(STAR)
  out = new Uint8Array(192)
  for (let i = 0; i < 64; i++) { const v = hard ? Math.min(last, Math.floor(i / 64 * c.length)) : i / 63 * last, a = Math.floor(v), b = Math.min(last, a + 1); for (let j = 0; j < 3; j++) out[i * 3 + j] = c[a][j] + (c[b][j] - c[a][j]) * (v - a) }
  ramps.set(ramp, out)
  return out
}

export function kit(g, seed = 1, night = false, px = 6) {
  let n = seed * 2654435761 >>> 0
  /** Random number: r() is 0..1, r(a, b) is between. Same seed, same picture. */
  const r = (a, b) => {
    n = n + 0x6D2B79F5 >>> 0
    let t = Math.imul(n ^ n >>> 15, 1 | n)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    const v = ((t ^ t >>> 14) >>> 0) / 4294967296
    return a === undefined ? v : a + (b - a) * v
  }
  /** A colour from a ramp that runs dark to light. */
  const tone = (ramp, k) => ramp[clamp(Math.floor(k * ramp.length), 0, ramp.length - 1)]
  const poly = pts => { const p = new Path2D(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); return p }
  const bounds = pts => pts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9])
  /** Smooth random line, -1..1. */
  const wave = (x, s = 0) => (Math.sin(x * .7 + s * 9.1) + Math.sin(x * 1.63 + s * 4.7) * .55 + Math.sin(x * 3.9 + s * 2.3) * .28) / 1.83

  let air = [220, 225, 235] // the colour of far away, set by the sky
  /** Paint every pixel of a box. ask(x, y, out) sets red, green, blue and alpha. */
  const pixels = (x0, y0, x1, y1, ask, rough = 1) => {
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(WIDE, x1); y1 = Math.min(HIGH, y1)
    const q = px / rough, w = Math.ceil((x1 - x0) * q), h = Math.ceil((y1 - y0) * q)
    if (w < 1 || h < 1) return
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), f = c.getContext('2d'), image = f.createImageData(w, h), d = image.data, out = [0, 0, 0, 0]
    for (let j = 0, i = 0; j < h; j++) for (let l = 0; l < w; l++, i += 4) { out[3] = 255; ask(x0 + (l + .5) / q, y0 + (j + .5) / q, out); d[i] = out[0]; d[i + 1] = out[1]; d[i + 2] = out[2]; d[i + 3] = out[3] }
    f.putImageData(image, 0, 0)
    g.drawImage(c, x0, y0, w / q, h / q)
  }
  const dye = (out, table, v) => { const i = (v <= 0 ? 0 : v >= 1 ? 63 : v * 63 | 0) * 3; out[0] = table[i]; out[1] = table[i + 1]; out[2] = table[i + 2] }
  const melt = (out, c, v) => { for (let j = 0; j < 3; j++) out[j] += (c[j] - out[j]) * v }
  /** A smooth roll of colour across a pillar. */
  const barrel = (x, y, w, h, ramp, stops) => { const f = g.createLinearGradient(x, 0, x + w, 0), t = shades(ramp); stops.forEach((v, i) => { const n = Math.round(clamp(v) * 63) * 3; f.addColorStop(i / (stops.length - 1), `rgb(${t[n]},${t[n + 1]},${t[n + 2]})`) }); g.fillStyle = f; g.fillRect(x, y, w, h) }

  const k = {
    g, r, at, tone, poly, wave, night,
    /** A window or lantern: colour c by day, and at night lit with the given chance. */
    lamp(x, y, w, h, c, chance = .6) { k.rect(x, y, w, h, night && r() < chance ? LAMP : c) },
    /** The sun, which is the moon at night. */
    sun(x, y, rad, c) {
      if (night) { k.disc(x, y, rad * .8, STAR); return }
      const f = g.createRadialGradient(x, y, 0, x, y, rad * 5)
      const core = c.length === 7 && three(c)[1] < 200 ? c : '#fffdf2'
      for (const [u, a] of [[0, 'ff'], [.17, 'ff'], [.22, 'b0'], [.4, '55'], [1, '00']]) f.addColorStop(u, (u < .2 ? core : c.length === 7 ? c : '#fff4d0') + a)
      g.fillStyle = f; g.fillRect(x - rad * 5, y - rad * 5, rad * 10, rad * 10)
    },
    rect(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h) },
    disc(x, y, rad, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, rad), 0, TAU); g.fill() },
    oval(x, y, a, b, c, turn = 0) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), turn, 0, TAU); g.fill() },
    fill(pts, c) { g.fillStyle = c; g.fill(poly(pts)) },
    line(pts, w, c) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke() },
    /** A shape with a surface: light(x, y) is 0 dark .. 1 light, and the grain runs along `turn`. `ground` lays the grain flat, small far away and large near you. */
    daub(pts, ramp, light, { size = 1.1, turn = 0, long = 2.2, mess = .3, ground = false } = {}) {
      const [x0, y0, x1, y1] = bounds(pts), table = shades(ramp), s = r(0, 90), low = Math.max(y1, y0 + 1), turns = typeof turn === 'function', wide = x1 - x0 > 45 && y1 > 60 // open ground: no straight bands of light
      let c = Math.cos(turns ? 0 : turn), n = Math.sin(turns ? 0 : turn), lit = 0, row = -1, col = -1
      g.save()
      g.clip(poly(pts))
      pixels(x0 - .2, y0 - .2, x1 + .2, y1 + .2, (x, y, out) => {
        const X = x * px >> 1, Y = y * px >> 1
        if (X !== col || Y !== row) { col = X; row = Y; const odd = wide ? noise(x * .16 + s, y * .3) - .5 : 0; const X0 = x + odd * 9, Y0 = y + odd * 3; lit = wide ? (light(X0, Y0) + light(X0 + 6.1, Y0 + 2.3) + light(X0 - 4.3, Y0 + 3.7) + light(X0 + 1.7, Y0 - 3.1)) / 4 : light(x, y); if (turns) { const a = turn(x, y); c = Math.cos(a); n = Math.sin(a) } }
        let u, v
        if (ground) { const far = (y - y0) / (low - y0) + .16; u = (x - 120) / far * .55 + 90; v = 14 / far }
        else { u = (x * c + y * n) / (size * long * .8); v = (y * c - x * n) / (size * .75) }
        const bend = ground ? 0 : noise(x * .22 + s, y * .22) * 3.4, U = u + s + bend, V = v + s + bend * 1.3 // bent, so the grain never lines up like corduroy
        const a = noise(U * .8, V * .55), e = noise(U * .8 + .34, V * .55 + .34), b = noise(U * 2.3, V * 1.9), big = noise(x * .19 + s, y * .27 + s) // a - e is which way the bump faces
        dye(out, table, lit + ((a - .5) * .5 + (b - .5) * .55 + (big - .5) * (wide ? .95 : .55) + (a - e) * .75) * mess)
      })
      g.restore()
    },
    sky(stops, to = HIGH, calm = false) {
      const all = stops.map((c, i) => night ? three(blend(c, '#0b1140', .9 - i / (stops.length - 1) * .3)) : three(c)), last = all.length - 1 // at night the sky is darker than the land
      const s = r(0, 200), pale = night ? [70, 84, 140] : [255, 250, 244]
      air = all[last].map((v, j) => v * .55 + all[Math.max(0, last - 1)][j] * .45)
      pixels(0, 0, WIDE, HIGH, (x, y, out) => {
        const v = clamp(y / to) * last, a = Math.min(last, Math.floor(v)), b = Math.min(last, a + 1), m = step(0, 1, v - a)
        for (let j = 0; j < 3; j++) out[j] = all[a][j] + (all[b][j] - all[a][j]) * m
        if (calm) return
        // Thin high cloud, pulled out by the wind and packed closer towards the horizon
        const deep = 1 / (1.12 - Math.min(1, y / to) * .8), bend = noise(x * .02 + s, y * .05) * 3
        const veil = step(.5, .82, fbm(x * .02 * deep + s + bend * .3, y * .085 * deep + bend)) * step(.02, .3, y / to)
        melt(out, pale, veil * (night ? .2 : .5))
      }, 2)
      if (night) for (let i = 0; i < 150; i++) k.disc(r(0, WIDE), r(4, to * .8), r(.12, .42), STAR)
    },
    glow(x, y, rad, c) {
      if (night) c = '#5f74c0'
      const f = g.createRadialGradient(x, y, 0, x, y, rad)
      f.addColorStop(0, c); f.addColorStop(1, c + '00') // plain transparent is black, and leaves a dirty ring
      g.fillStyle = f; g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
    },
    stars(many, low, c = '#fff') { for (let i = 0; i < many; i++) k.disc(r(0, WIDE), r(0, low), r(.12, .4), c) },
    /** A heap of cloud with a flat, shaded base, lit from the upper left. */
    cloud(x, y, w, ramp) {
      const s = r(0, 200), table = shades(ramp), high = w * .3
      const thick = (X, Y) => { const u = (X - x) / (w * .56), v = (y - Y) / high, side = 1 - u * u; return side * .95 - Math.max(0, v - .2) * .95 - .12 - (v < .08 ? (.08 - v) * 6 : 0) + (fbm(X * 7 / w + s, Y * 9 / w + s) - .5) * 1.25 }
      pixels(x - w * .75, y - high * 1.6, x + w * .75, y + high * .35, (X, Y, out) => {
        const d = thick(X, Y), a = step(.02, .42, d)
        if (a <= 0) { out[3] = 0; return }
        const lit = d - thick(X - w * .035, Y - w * .05)
        dye(out, table, .5 + lit * -1.9 + (y - Y) / high * .5)
        out[3] = 255 * a * .96
      }, 2)
    },
    /** Everything below the line y = f(x). */
    land(f, ramp, light, o = {}) {
      const { from = 0, to = WIDE, low = HIGH } = o, pts = []
      for (let x = from; x <= to + .01; x += 1.5) pts.push([x, f(x)])
      pts.push([to, low], [from, low])
      k.daub(pts, ramp, light, { ground: low === HIGH && o.turn === undefined && f((from + to) / 2) > 62, ...o })
    },
    /** A mountain: gullies that run down from the top, a lit side and a dark side, haze at the foot, and snow if you want it. */
    peak(x, base, w, h, ramp, { snow = 0, seed: s = x, lean = 0 } = {}) {
      s = Math.abs(s) + 3
      const top = x + lean * w, table = shades(ramp), white = [[104, 124, 172], [176, 194, 224], [238, 243, 251], [255, 255, 255]].map(c => night ? c.map((v, j) => v * .8 + [6, 8, 24][j]) : c)
      const rim = X => { const u = X < top ? (top - X) / (top - x + w / 2) : (X - top) / (x + w / 2 - top); return u >= 1 ? 0 : h * ((1 - u) ** (1.02 + .12 * Math.sin(s)) + (fbm(X * 9 / w + s, s) - .5) * .34 * Math.min(1, u * 5) * (1 - u) ** .5 * 1.1) }
      let col = -1, tall = 0
      pixels(x - w / 2, base - h * 1.12, x + w / 2, base, (X, Y, out) => {
        if (X !== col) { col = X; tall = rim(X) }
        const up = base - Y, t = up / h
        if (up > tall) { const over = (up - tall) * px; if (over > 1) { out[3] = 0; return } out[3] = 255 * (1 - over) }
        // Rays from the summit, bent by noise, so the ridges fan out as they come down
        const spread = Math.max(.12, 1.08 - t), warp = (fbm(X * 11 / w + s, Y * 11 / w) - .5) * .2, ray = ((X - top) / w / spread + warp) * 8 + s
        const n = noise(ray, t * 3 + s), n2 = noise(ray * 2.6, t * 7 + s), e = noise(ray + .22, t * 3 + s + .1), e2 = noise(ray * 2.6 + .3, t * 7 + s + .2)
        const spine = (X - top) / w - (noise(t * 6 + s, 2) - .5) * .16 * (1.1 - t), side = step(.05, -.05, spine)
        const lit = .3 + side * .36 + (n - e) * 1.05 + (n2 - e2) * .8 + (noise(ray * 6, t * 16) - .5) * .22 + (fbm(X * 1.4, Y * 1.4) - .5) * .3
        dye(out, table, lit)
        const line = 1 - snow * (1 + (n - .5) * 1.1 + (n2 - .5) * .5)
        const cap = snow ? step(-.05, .07, t - line + (lit - .5) * .1) * (snow > .4 ? 1 - .55 * step(.62, .8, Math.abs(n2 - e2) * 3 + n2 * .5) : 1) : 0 // steep rock shows through
        if (cap > 0) { const v = clamp(.18 + lit * 1.05) * 3, a = Math.min(2, Math.floor(v)); melt(out, white[a].map((c, j) => c + (white[a + 1][j] - c) * (v - a)), cap) }
        melt(out, air, step(.8, 0, t) * .42 + .06) // the air between you and the foot of it
      })
    },
    /** A boulder: pale and lit on the left, falling into shadow on the right. */
    rock(x, y, w, h, ramp = ROCK) {
      const s = r(0, 99), pts = Array.from({ length: 15 }, (_, i) => { const a = Math.PI * i / 14; return [x - Math.cos(a) * w / 2, y - Math.sin(a) ** .75 * h * (.82 + .2 * wave(i * 1.4, s))] })
      k.daub(pts, ramp, (X, Y) => .5 - (X - x) / w * .95 + (y - Y) / h * .3 + wave(X * 1.6 + Y * .9, s) * .3, { size: 1.5, turn: -.6, long: 1.3, mess: .55 })
      g.globalAlpha = .55; k.oval(x + w * .04, y, w * .54, Math.min(1, h * .12), ramp[0]); g.globalAlpha = 1 // where it meets the ground
    },
    /** A cluster of leaves, light from the upper left. */
    leaves(x, y, a, b, ramp, size = .55) {
      size *= .74
      const many = a * b * 7 / (size * size) * .34, s = r(0, 99)
      for (let i = 0; i < many; i++) {
        const t = r(0, TAU), q = Math.sqrt(r()), X = Math.cos(t) * q, Y = Math.sin(t) * q
        k.oval(x + X * a, y + Y * b, size * r(.6, 1.2), size * r(.45, .9), tone(ramp, .46 - X * .24 - Y * .42 + (noise(X * 3 + s, Y * 3 + s) - .5) * .7 + r(-.16, .16)), r(0, 3))
      }
    },
    bush(x, y, w, ramp) { for (let i = 0; i < 3; i++) k.leaves(x + (i - 1) * w * .27, y - w * (i === 1 ? .26 : .17), w * .3, w * .24, ramp) },
    tree(x, y, h, ramp, bark = '#5a4535') {
      const lean = r(-.08, .08) * h
      k.line([[x, y], [x + lean * .4, y - h * .3], [x + lean, y - h * .55]], h * .09, bark)
      k.line([[x + lean * .3, y - h * .28], [x - h * .2, y - h * .6]], h * .05, bark)
      k.line([[x + lean * .3, y - h * .3], [x + h * .22, y - h * .6]], h * .05, bark)
      for (const [u, v, s] of [[-.24, .58, .24], [.24, .6, .25], [0, .5, .22], [-.1, .76, .25], [.14, .78, .23]]) k.leaves(x + lean + u * h, y - v * h, s * h, s * h * .72, ramp)
    },
    cypress(x, y, h, ramp) { for (let i = 0; i < 6; i++) { const u = i / 5; k.leaves(x, y - h * (.12 + u * .78), h * .11 * Math.sin((.18 + u * .8) * Math.PI) ** .6 + .25, h * .13, ramp, .45) } },
    pine(x, y, h, ramp, snow) {
      k.line([[x, y], [x, y - h * .5]], h * .05, '#4a3a30')
      for (let i = 0; i < 6; i++) { const u = i / 6, w = h * .27 * (1 - u) + .3; for (let j = 0; j < w * 9; j++) { const q = r(-1, 1), Y = y - h * (.12 + u * .8) + Math.abs(q) * h * .09; k.line([[x + q * w * .5, Y - h * .05], [x + q * w, Y]], .42, snow && r() < snow ? '#eef4fb' : tone(ramp, .55 - q * .35 + r(-.25, .25))) } }
      k.line([[x, y - h * .85], [x, y - h]], .4, tone(ramp, .5))
    },
    umbrella(x, y, h, ramp) {
      k.line([[x, y], [x + h * .05, y - h * .5], [x, y - h * .8]], h * .06, '#5a4535')
      for (const u of [-.28, .28]) k.line([[x + h * .04, y - h * .5], [x + u * h, y - h * .82]], h * .035, '#5a4535')
      for (const [u, v, a] of [[-.28, .84, .26], [.28, .85, .26], [0, .92, .34]]) k.leaves(x + u * h, y - v * h, a * h, h * .1, ramp)
    },
    palm(x, y, h, ramp, bend = 0) {
      const top = [x + bend * h, y - h]
      k.line([[x, y], [x + bend * h * .3, y - h * .55], top], h * .05, '#6b4f38'); k.line([[x - h * .009, y], [x + bend * h * .3 - h * .009, y - h * .55], [top[0] - h * .006, top[1]]], h * .022, '#a98a66')
      for (let i = 0; i < 11; i++) {
        const a = -2.95 + i * .275 + r(-.08, .08), l = h * r(.36, .46), end = [top[0] + Math.cos(a) * l, top[1] + Math.sin(a) * l * .62 + l * .42 * Math.abs(Math.cos(a))]
        const mid = [top[0] + Math.cos(a) * l * .55, top[1] + Math.sin(a) * l * .62]
        for (let j = 0; j <= 26; j++) { const u = j / 26, d = j % 2 ? 1 : .55, X = (1 - u) ** 2 * top[0] + 2 * u * (1 - u) * mid[0] + u * u * end[0], Y = (1 - u) ** 2 * top[1] + 2 * u * (1 - u) * mid[1] + u * u * end[1]; k.line([[X, Y], [X + Math.cos(a) * h * (.03 + .05 * u), Y + h * .105 * (1.1 - u * .8) * d]], h * .007 + .07, tone(ramp, .72 - Math.cos(a) * .22 - (d < 1 ? 0 : .22) + r(-.2, .2))) }
      }
    },
    /** Fields of short upright strokes: grass, flowers, reeds. */
    blades(x0, x1, y0, y1, ramp, many, tall = 1) { for (let i = 0; i < many; i++) { const v = Math.sqrt(r()), x = r(x0, x1), y = y0 + (y1 - y0) * v; k.line([[x, y], [x + r(-.3, .3) * tall, y - tall * (.4 + v)]], .2 + .25 * v, tone(ramp, r())) } },
    /** A wall with a lit front and, if `side` is set, a shaded side to the right. */
    wall(x, y, w, h, ramp, { side = 0, size = .8, drop = side * .28 } = {}) {
      k.daub([[x, y - h], [x + w, y - h], [x + w, y], [x, y]], ramp, (X, Y) => .86 - .2 * (Y - y + h) / h - .08 * (X - x) / w, { size, long: 1.8, mess: .2 })
      if (side) k.daub([[x + w, y - h], [x + w + side, y - h + drop], [x + w + side, y - drop * .4], [x + w, y]], ramp, (X, Y) => .2 + .14 * (Y - y + h) / h, { size, long: 1.8, mess: .18 })
    },
    /** A sloping tiled roof over a wall. */
    roof(x, y, w, h, ramp, { side = 0, over = .8, flat = .22 } = {}) {
      k.daub([[x - over, y], [x + w * flat, y - h], [x + w * (1 - flat * .4), y - h], [x + w + over * .4, y]], ramp, () => .7, { size: .7, turn: 1.35 })
      if (side) k.daub([[x + w * (1 - flat * .4), y - h], [x + w + side + over, y + side * .28], [x + w + over * .4, y]], ramp, () => .25, { size: .7, turn: 1.9 })
    },
    windows(x, y, cols, rows, dx, dy, w, h, c, chance = 1) { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if (chance === 1 || r() < chance) k.lamp(x + i * dx, y + j * dy, w, h, Array.isArray(c) ? c[Math.floor(r() * c.length)] : c, .5) },
    arch(x, y, w, h, c) { g.fillStyle = night && w < 4.6 && c[0] === '#' && dim(c) && r() < .5 ? LAMP : c; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h + w / 2); g.arc(x, y - h + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y); g.fill() },
    column(x, y, w, h, ramp) { barrel(x, y - h, w, h, ramp, [.45, .95, .85, .5, .12, .25]); k.rect(x - w * .2, y - h - w * .3, w * 1.4, w * .4, tone(ramp, .85)); k.rect(x - w * .15, y - w * .25, w * 1.3, w * .3, tone(ramp, .6)) },
    /** A round dome. bulb above 0 makes it swell like an onion. */
    dome(x, y, rad, ramp, { bulb = 0, tip = 1, high = 1 } = {}) {
      const pts = []
      for (let i = 0; i <= 24; i++) { const a = Math.PI * i / 24, s = Math.sin(a), c = -Math.cos(a), swell = 1 + bulb * Math.sin(Math.min(1, s * 1.35) * Math.PI) * .5; pts.push([x + c * rad * swell, y - (s + bulb * s ** 8 * .55) * rad * high]) }
      k.daub(pts, ramp, (X, Y) => { const a = (X - x) / rad, b = clamp((y - Y) / (rad * high)), z = Math.sqrt(Math.max(0, 1 - a * a - b * b * .8)); return .1 + .9 * clamp(-a * .5 + b * .42 + z * .62) + .12 * step(.7, 1, a) }, { size: .6, turn: 1.57, mess: .1 })
      if (tip) { const t = y - rad * high * (1 + bulb * .55); k.line([[x, t + .2], [x, t - rad * .5 * tip]], Math.max(.2, rad * .06), ramp[1]); k.disc(x, t - rad * .22 * tip, Math.max(.22, rad * .07), ramp[2]) }
    },
    tower(x, y, w, h, ramp, bands = 0) { barrel(x - w / 2, y - h, w, h, ramp, [.5, .95, .85, .5, .15, .25]); for (let i = 1; i <= bands; i++) k.rect(x - w * .72, y - h * i / bands * .97, w * 1.44, Math.max(.35, w * .3), tone(ramp, .7)) },
    /** Water: small waves far off, long ones near you, each bending the reflection of what stands above. */
    water(y, ramp, { depth = HIGH - y, mirror = .45, low = HIGH, from = 0, to = WIDE, shape } = {}) {
      const pts = shape ?? [[from, y], [to, y], [to, low], [from, low]], table = shades(ramp), s = r(0, 200), { canvas } = g, W = canvas.width, rows = Math.max(1, Math.round(y * px))
      const d = g.getImageData(0, 0, W, rows).data
      if (night) for (let i = 0; i < d.length; i += 4) if (Math.min(d[i], d[i + 2]) - d[i + 1] > 110) { const warm = d[i] > 215; d[i] = warm ? 255 : 226; d[i + 1] = warm ? 214 : 232; d[i + 2] = warm ? 120 : 255 } // lamps must be lamp-coloured before they blend into the water
      const seen = [0, 0, 0]
      g.save()
      g.clip(poly(pts))
      pixels(from, y, to, low, (X, Y, out) => {
        const v = Y - y, far = v / (low - y) + .07, u = (X - 120) / far * .16 + 90, q = 5.5 / far
        const a = noise(u * .6 + s, q), b = noise(u * 1.7 + s, q * 2.3 + 5), wavy = (a - .5) * .65 + (b - .5) * .5
        const dip = v * 1.15 + Math.abs(wavy) * (1.5 + v * .5), sx = clamp(Math.round((X + wavy * (.5 + v * .12)) * px), 0, W - 1)
        seen[0] = seen[1] = seen[2] = 0
        for (let i = -1; i < 2; i++) { const p = (clamp(Math.round((y - dip + i * (.3 + v * .05)) * px), 0, rows - 1) * W + sx) * 4; seen[0] += d[p] / 3; seen[1] += d[p + 1] / 3; seen[2] += d[p + 2] / 3 }
        dye(out, table, .66 - far * .5 + wavy * .75)
        const clear = v < depth ? 1 - v / depth : 0
        melt(out, seen, clamp((mirror * (.45 + clear * .75) + .12) * (1 - wavy * 1.1), 0, .92))
        if (wavy > .3) melt(out, [255, 255, 255], (wavy - .3) * (night ? .5 : 1.3)) // crests catch the light
      })
      g.restore()
    },
    /** Moving points of light on water. Call from live(). */
    glints(t, x0, x1, y0, y1, many, c = '#ffffff', seed = 0) {
      g.fillStyle = c
      for (let i = 0; i < many; i++) {
        const v = at(i, seed + 1), on = Math.sin(t * (1 + at(i, seed + 2)) + i * 2.4)
        if (on < .1) continue
        g.globalAlpha = on * .8
        g.fillRect(x0 + (x1 - x0) * at(i, seed) + Math.sin(t * .5 + i) * .6, y0 + (y1 - y0) * v, (.5 + v * 1.5) * on, .16 + v * .16)
      }
      g.globalAlpha = 1
    },
    /** Once, at the end: lift edges away from what is behind them, and add the light in the air around the sun. */
    finish() {
      const { canvas } = g, W = canvas.width, H = canvas.height, small = Object.assign(document.createElement('canvas'), { width: W / 20 | 0, height: H / 20 | 0 }), f = small.getContext('2d', { willReadFrequently: true })
      f.imageSmoothingQuality = 'high'
      f.drawImage(canvas, 0, 0, small.width, small.height)
      const soft = f.getImageData(0, 0, small.width, small.height).data, image = g.getImageData(0, 0, W, H), d = image.data, sw = small.width, sh = small.height
      const grey = Float32Array.from({ length: sw * sh }, (_, i) => soft[i * 4] * .3 + soft[i * 4 + 1] * .59 + soft[i * 4 + 2] * .11)
      for (let y = 0, i = 0; y < H; y++) {
        const v = clamp(y / H * sh - .5, 0, sh - 1.001), b = v | 0, fy = v - b
        for (let x = 0; x < W; x++, i += 4) {
          if (night && Math.min(d[i], d[i + 2]) - d[i + 1] > 60) continue // lamps and stars
          const u = clamp(x / W * sw - .5, 0, sw - 1.001), a = u | 0, fx = u - a, p = b * sw + a
          const mean = (grey[p] * (1 - fx) + grey[p + 1] * fx) * (1 - fy) + (grey[p + sw] * (1 - fx) + grey[p + sw + 1] * fx) * fy
          const lift = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11 - mean) * .3
          d[i] += lift; d[i + 1] += lift; d[i + 2] += lift
        }
      }
      g.putImageData(image, 0, 0)
    },
    /** Something that crosses the picture for ever. Gives its x. */
    cross: (t, speed, start = 0, margin = 14) => { const d = WIDE + margin * 2, x = (start + t * speed) % d; return (x + d) % d - margin },
    birds(t, x, y, many, c, spread = 14) { for (let i = 0; i < many; i++) { const X = k.cross(t, 2.4, x + at(i, 3) * spread), Y = y + at(i, 4) * spread * .4 + Math.sin(t * .6 + i) * .6, f = Math.sin(t * 7 + i * 1.7) * .7; k.line([[X - 1.1, Y - f], [X, Y], [X + 1.1, Y - f]], .32, c) } },
    sail(x, y, s, cloth = '#fff', hull = '#6b4a38', shade = '#cfd8e6') { k.fill([[x - s * .5, y - s * .14], [x + s * .55, y - s * .14], [x + s * .36, y + s * .06], [x - s * .36, y + s * .06]], hull); k.line([[x, y - s * .1], [x, y - s * 1.35]], s * .035 + .1, '#5a4535'); k.fill([[x + s * .05, y - s * 1.3], [x + s * .05, y - s * .22], [x + s * .5, y - s * .22]], cloth); k.fill([[x - s * .05, y - s * 1.15], [x - s * .05, y - s * .22], [x - s * .4, y - s * .22]], shade) },
    flag(t, x, y, w, c) { const pts = []; for (let i = 0; i <= 6; i++) pts.push([x + w * i / 6, y + Math.sin(t * 5 - i) * w * .05 * i / 3]); for (let i = 6; i >= 0; i--) pts.push([x + w * i / 6, y + w * .5 + Math.sin(t * 5 - i) * w * .05 * i / 3]); k.fill(pts, c) },
    smoke(t, x, y, c, s = 1) { for (let i = 0; i < 9; i++) { const u = (t * .12 + i / 9) % 1; g.globalAlpha = (1 - u) * .5; k.disc(x + u * 7 * s + Math.sin(u * 9 + i) * .8 * s, y - u * 14 * s, (.6 + u * 2.6) * s, c) } g.globalAlpha = 1 },
  }
  return k
}

export const ROCK = ['#5b6386', '#8a8fae', '#b9b6c4', '#ddd3cc', '#f2e9dd', '#fffaf0']
export const OLIVE = ['#1f4d4a', '#3f6d62', '#6f9384', '#9db5a3', '#c3cfba']
export const DEEP = ['#0c2f6b', '#17458f', '#2a62b8', '#4f86d6', '#86aee8']
export const GREEN = ['#17402f', '#2a6043', '#4a8455', '#7aa866', '#a9c97f']
export const SAND = ['#b58a5c', '#d3ab78', '#e8c998', '#f5e0b9', '#fdf1d8']
export const STONE = ['#8d7a6b', '#b7a48f', '#d8c8b0', '#efe3cc', '#fdf6e6']
export const TILE = ['#9c4a2e', '#c06a44', '#dc8c5e', '#efb089']
export const SEA = ['#1f63b5', '#3d83d3', '#62a3ea', '#8cc0f6', '#bfe0fd']

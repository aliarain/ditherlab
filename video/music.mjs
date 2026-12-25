// The soundtrack, made from nothing, so it can go anywhere. 92.5 beats a minute with drums at double speed.
// 0-4 one dot, 4-13 the drop, 13-26 full speed, 26-28 a breath, 28-32 the last hit.
// Every sound for the picture is timed from film.js: when a move there changes, change it here.
const SR = 48000, BEAT = 60 / 92.5, BEATS = 32, TAU = Math.PI * 2, LEN = Math.round(BEATS * BEAT * SR)
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), hz = m => 440 * 2 ** ((m - 69) / 12), db = v => 10 ** (v / 20)
let seed = 11; const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647, noise = () => rand() * 2 - 1
const bus = () => [new Float32Array(LEN), new Float32Array(LEN)]
/** A filter that can move while it plays: returns low, band and high. */
const filter = () => { let a = 0, b = 0; return (x, f, q = .7) => { const g = Math.tan(Math.PI * Math.min(f, 20000) / SR), k = 1 / q, d = 1 / (1 + g * (g + k)), v1 = d * (a + g * (x - b)), v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b; return [v2, v1 * k, x - k * v1 - v2] } }
const saw = () => { let p = rand(); return f => { const d = f / SR; p += d; if (p >= 1) p -= 1; let v = p * 2 - 1; if (p < d) { const t = p / d; v -= t + t - t * t - 1 } else if (p > 1 - d) { const t = (p - 1) / d; v -= t * t + t + t + 1 } return v } }
/** Follows how loud a sound is: quick to rise, slow to fall. */
const follow = (up, down) => { const u = Math.exp(-1 / (up * SR)), d = Math.exp(-1 / (down * SR)); let e = 0; return x => e = x > e ? x + (e - x) * u : x + (e - x) * d }

export function track() {
  const drums = bus(), music = bus(), bass = bus(), fx = bus(), room = bus(), echo = bus(), duck = new Float32Array(LEN).fill(1)
  const play = (to, beat, secs, f, { gain = 1, pan = 0, wet = 0, ping = 0 } = {}) => {
    const from = Math.round(beat * BEAT * SR), l = Math.cos((pan + 1) * Math.PI / 4) * 1.414, r = Math.sin((pan + 1) * Math.PI / 4) * 1.414
    for (let i = Math.max(0, -from); i < secs * SR && from + i < LEN; i++) {
      const last = Math.min(1, (secs * SR - i) / 96), v = f(i / SR, i), a = (v.length ? v[0] : v) * gain * l * last, b = (v.length ? v[1] : v) * gain * r * last, j = from + i
      to[0][j] += a; to[1][j] += b; room[0][j] += a * wet; room[1][j] += b * wet; echo[0][j] += a * ping; echo[1][j] += b * ping
    }
  }

  // Drums. The kick rings at F, the note the song is built on
  const kick = (b, g = 1) => {
    const a = filter()
    play(drums, b, .42, t => Math.tanh(Math.sin(TAU * (43.65 * t + 5.6 * (1 - Math.exp(-t * 36)) + 1.7 * (1 - Math.exp(-t * 240)))) * 2.4) * Math.exp(-t * 7.5) * .9 + a(noise(), 3400, .9)[1] * Math.exp(-t * 420) * 1.5 + Math.sin(TAU * 1900 * t) * Math.exp(-t * 600) * .4, { gain: .62 * g })
    const from = Math.round(b * BEAT * SR); for (let i = 0; i < .26 * SR && from + i < LEN; i++) duck[from + i] = Math.min(duck[from + i], 1 - g * .85 * clamp(i / 60) * (1 - clamp(i / SR / .24)) ** 1.5)
  }
  const snare = (b, g = 1) => { // a skin, wires, and four hands clapping just off each other
    const s = [0, 1].map(() => [filter(), filter(), filter()]), claps = [0, .009, .019, .03]
    play(drums, b, .5, t => {
      const skin = (Math.sin(TAU * (187 * t + 1.6 * (1 - Math.exp(-t * 70)))) * Math.exp(-t * 21) + Math.sin(TAU * 331 * t) * Math.exp(-t * 34) * .5) * .95, clap = claps.reduce((v, c, i) => v + (t >= c ? Math.exp(-(t - c) * (i === 3 ? 22 : 190)) : 0), 0)
      return s.map(([w, c, air]) => { const n = noise(); return Math.tanh((skin + w(n, 2300, .5)[1] * Math.exp(-t * 17) * .8 + c(n, 1250, 1.4)[1] * clap * .55 + air(n, 7000)[2] * Math.exp(-t * 12) * .42) * 1.5) })
    }, { gain: .36 * g, wet: .3 * g })
  }
  const METAL = [2051, 3042, 3691, 5237, 5401, 8013]
  const metal = (b, secs, fall, low, gain, { pan = 0, wet = 0, lean = 0 } = {}) => { // six clashing notes and air, a little different in each ear
    const s = [0, 1].map(e => ({ a: filter(), c: filter(), k: 1 + e * .013 }))
    play(drums, b, secs, t => s.map(({ a, c, k }) => { let m = 0; for (const f of METAL) m += Math.sign(Math.sin(TAU * f * k * t + f)); return c(a(m * .13 + noise() * .75, low)[2], low)[2] * Math.exp(-t * fall) * (lean ? 1 - Math.exp(-t * lean) : 1) }), { gain, pan, wet })
  }
  const hat = (b, g, open) => metal(b, open ? .24 : .07, open ? 15 : 62, 6800, g * 1.5, { pan: rand() * .9 - .45, wet: .05 })
  const crash = (b, g) => metal(b, 2.4, 2, 3300, .15 * g, { wet: .3 })
  const shake = (b, g) => metal(b, .09, 40, 8200, g, { pan: .55, lean: 130 })
  for (let b = 4; b < 13; b += 4) { kick(b); kick(b + 1.75, .8); snare(b + 2); if (b + 2.75 < 13) kick(b + 2.75, .85); if (b + 3.5 < 13) kick(b + 3.5, .6) }
  for (let b = 4; b < 13; b += .25) hat(b + (b * 4 % 2 ? .025 : 0), .055 + (b % 1 === .5 ? .05 : 0) + rand() * .02, b % 1 === .5)
  for (const b of [5.75, 7.25, 9.75, 11.25]) snare(b + .02, .14)
  for (let i = 0; i < 8; i++) snare(13 + i / 16, .16 + i * .075) // a roll into full speed
  for (let b = 13.5; b < 26; b += 1) { kick(b); if (b + .5 < 26) snare(b + .5) } // kick and snare, twice as fast
  for (let b = 14.25; b < 26; b += 2) kick(b, .7)
  for (let b = 13.5; b < 26; b += .125) { const s = Math.round((b % .5) * 8); hat(b, [.085, .034, .062, .034][s] + rand() * .014, s === 2 && Math.floor(b * 2) % 2 === 1); if (s === 3 && rand() < .25) snare(b, .13); if (b >= 17 && s % 2) shake(b, .05) }
  for (const b of [20.75, 20.875, 25.5, 25.625, 25.75, 25.875]) snare(b, .3 + (b % 1) * .3)
  kick(28); kick(29.75, .8); snare(30); kick(30.75, .7)
  for (let b = 28.5; b < 31.2; b += .25) hat(b, .05 + rand() * .015, b % 1 === .5)
  crash(4, .9); crash(13.5, 1); crash(17, .9); crash(21, .9); crash(24, .6); crash(28, 1.2)

  // Fm9, D flat maj9, A flat add9, E flat 6: wide saws that open and close
  const chords = [[53, 60, 63, 67, 72], [49, 56, 60, 65, 68], [56, 60, 63, 70, 72], [51, 58, 63, 67, 72]], root = [29, 37, 32, 39], bar = b => Math.floor(b / 4) % 4
  const pad = (b, beats, notes, open, gain, attack = .02) => {
    const secs = beats * BEAT + .12, voices = notes.flatMap((m, n) => [-1, -.62, -.27, .11, .43, .81, 1].map((d, i) => { const w = (n + i) % 2 ? d : -d; return { s: saw(), f: hz(m) * 2 ** (d * 15 / 1200), l: Math.sqrt(.5 - w * .48), r: Math.sqrt(.5 + w * .48) } })), a = filter(), c = filter()
    play(music, b, secs, t => { let l = 0, r = 0; for (const v of voices) { const x = v.s(v.f); l += x * v.l; r += x * v.r } const f = open(t), e = clamp(t / attack) * clamp((secs - t) / .1); return [a(l, f, .9)[0] * e, c(r, f, .9)[0] * e] }, { gain: gain * .72, wet: .28 })
  }
  pad(0, 4, [53, 60, 67], t => 180 + 420 * (t / 2.6) ** 2, .03, 1.2)
  for (const b of [4, 8]) pad(b, b === 8 ? 5 : 4, chords[bar(b)], t => 1500 + 4200 * Math.exp(-t * 2.2) + 900 * Math.sin(t * 2) ** 2, .021)
  for (const b of [13.5, 16, 17, 20, 21, 24, 25]) { const end = { 13.5: 16, 16: 17, 17: 20, 20: 21, 21: 24, 24: 25, 25: 26 }[b]; pad(b, end - b, chords[bar(b)], t => 2400 + b * 110 + 5200 * Math.exp(-((t / BEAT) % 1) * 3), .019) }
  pad(26, 2, chords[2], t => 300 + 3400 * (t / 1.3) ** 3, .016, .3)
  pad(28, 4, [53, 60, 63, 67, 72, 75, 79], t => 1100 + 9000 * Math.exp(-t * .9), .019)

  // Bass: one clean low note in the middle, and a growl around it that differs in each ear
  const low = (b, beats, m, growl = 1) => {
    const secs = beats * BEAT, f = hz(m), e2 = [.994, 1.007].map(k => ({ s: [saw(), saw()], a: filter(), c: filter(), k }))
    play(bass, b, secs, t => {
      const e = clamp(t / .005) * clamp((secs - t) / .035), cut = 260 + growl * (900 + 760 * Math.sin(TAU * t / BEAT * 1.5 + b)), sub = Math.tanh(Math.sin(TAU * f * t) * 1.35) * .6
      return e2.map(({ s, a, c, k }) => (sub + c(Math.tanh(a(s[0](f * 2 * k) + s[1](f * 4 * k) * .6, cut, 2)[0] * 1.7), 150)[2] * .32 * growl) * e)
    }, { gain: .46 })
  }
  for (const b of [4, 8]) { const m = root[bar(b)]; low(b, 1.6, m, .6); low(b + 1.75, .9, m, .8); low(b + 2.75, .7, m + 12, .7); low(b + 3.5, .5, m + 7, .9) }
  low(12, .9, root[3], .7)
  for (let b = 13.5; b < 26; b += 1) { const m = root[bar(b)]; low(b, .45, m, 1); low(b + .5, .2, m, 1.1); low(b + .75, .22, m + (Math.floor(b) % 2 ? 12 : 7), 1.2) }
  low(28, 1.7, root[0], .7); low(29.75, .9, root[0], .6); low(30.75, 1.1, root[0], .4)

  // Bright plucks that answer from side to side
  const pluck = (b, m, g, pan = (Math.round(b * 4) % 2 ? .75 : -.75) * (.6 + rand() * .4)) => { const s = saw(), a = filter(), f = hz(m); play(music, b, .4, t => a(s(f) + Math.sin(TAU * f * 2 * t + 1.6 * Math.exp(-t * 30) * Math.sin(TAU * f * 3 * t)) * .7, 900 + 9000 * Math.exp(-t * 24), 1.4)[0] * Math.exp(-t * 11) * clamp(t / .0015), { gain: g, ping: .5, wet: .25, pan }) }
  const run = [0, 2, 4, 1, 3, 4, 2, 3]
  for (let b = 6; b < 12; b += .25) pluck(b, chords[bar(b)][run[b * 4 % 8]] + 12, .055 + (b - 6) * .004)
  for (let b = 13.5; b < 26; b += .25) pluck(b, chords[bar(b)][run[b * 4 % 8]] + (b >= 21 ? 24 : 12), .07)
  for (let b = 28; b < 31; b += .25) pluck(b, chords[0][run[b * 4 % 8]] + 24, .06 * (1 - (b - 28) / 3.4))

  // A voice: three singers through five filters shaped like a mouth. They slide between the notes
  const vowels = { a: [800, 1150, 2800, 3500, 4950], o: [450, 800, 2830, 3500, 4950], e: [400, 2000, 2800, 3600, 4950] }, loud = [1, .75, .5, .32, .16]
  const sing = (b, beats, from, to, v, gain = 1) => {
    const secs = beats * BEAT, people = [[0, .5, .5], [-9, .85, .15], [8, .15, .85]].map(([c, l, r]) => ({ s: saw(), k: 2 ** (c / 1200), l, r, w: rand() * 6 })), m = [0, 1].map(() => loud.map(filter)), air = filter(), vow = vowels[v[0]], next = vowels[v[1] ?? v[0]]
    play(music, b, secs, t => {
      const u = t / secs, f = hz(to + (from - to) * Math.exp(-t * 18)); let l = 0, r = 0
      for (const p of people) { const x = p.s(f * p.k * (1 + .007 * Math.sin(TAU * 5.4 * t + p.w) * clamp(t * 3 - .4))); l += x * p.l; r += x * p.r }
      const breath = air(noise(), 5200)[2] * (.03 + .12 * Math.exp(-t * 22)), e = clamp(t / .025) * clamp((secs - t) / .07)
      return [l, r].map((x, c) => { let y = breath; for (let i = 0; i < 5; i++) y += m[c][i](x, vow[i] + (next[i] - vow[i]) * u, 7 + i)[1] * loud[i]; return y * e })
    }, { gain: .36 * gain * 2 ** (-Math.max(0, to - 74) / 9), wet: .45, ping: .3 }) // high notes sit right on the mouth's own ring, so they are sung softer
  }
  sing(1, 1.4, 60, 60, 'oa', .4); sing(2.5, 1.1, 60, 63, 'oa', .45)
  for (const [b, d, f, t, v] of [[4, .7, 67, 72, 'ao'], [4.75, .5, 72, 70, 'a'], [5.5, .9, 70, 67, 'oa'], [6.75, 1.1, 63, 67, 'ea'], [8, .7, 65, 72, 'ao'], [8.75, .5, 72, 75, 'e'], [9.5, 1.1, 75, 72, 'ao'], [10.75, 1, 68, 70, 'oa'], [12, .9, 70, 72, 'ea'],
    [13.5, .4, 72, 75, 'a'], [14, .4, 75, 75, 'e'], [14.75, .9, 75, 72, 'ao'], [16, .9, 70, 74, 'oa'], [17, .4, 72, 79, 'a'], [17.5, .4, 79, 77, 'e'], [18, .9, 77, 75, 'ao'], [19.25, .7, 72, 75, 'oa'], [20, .4, 75, 77, 'e'], [20.5, .5, 77, 80, 'a'],
    [21, .9, 80, 79, 'ao'], [22.25, .7, 75, 77, 'ea'], [23, .9, 77, 75, 'ao'], [24, .9, 75, 82, 'ao'], [25, .9, 82, 79, 'ea'], [28, 1.4, 79, 84, 'ao'], [29.5, .4, 84, 82, 'e'], [30, 1.6, 82, 79, 'ao']]) sing(b, d, f, t, v)

  // Tools for the picture
  const whoosh = (b, beats, g = 1, from = -.8, to = .8) => { const s = beats * BEAT, a = filter(), c = filter(); play(fx, b - beats / 2, s, t => { const u = t / s, e = Math.sin(Math.PI * u) ** 2, f = 400 + 6000 * e, p = from + (to - from) * u; return [a(noise(), f, 1.1)[1] * e * Math.sqrt(1 - p), c(noise(), f * 1.12, 1.1)[1] * e * Math.sqrt(1 + p)] }, { gain: .2 * g, wet: .2 }) }
  const boom = (b, g) => { const a = filter(), c = filter(); play(fx, b, 2.4, t => { const f = 200 + 7000 * Math.exp(-t * 6), n = Math.exp(-t * 4) * .7, s = Math.tanh(2 * Math.sin(TAU * (43.65 * t + 10 * (1 - Math.exp(-t * 9))))) * Math.exp(-t * 3.4) * .8; return [s + a(noise(), f)[0] * n, s + c(noise(), f)[0] * n] }, { gain: .46 * g, wet: .3 }) }
  const rise = (to, beats, g) => { const s = beats * BEAT - .07, a = filter(), c = filter(), w = [saw(), saw()]; play(fx, to - beats, s, t => { const u = t / s, f = 600 + 11000 * u * u, e = u ** 2.4 * (.75 + .25 * Math.sin(TAU * t / BEAT * (4 + 4 * Math.floor(u * 3)))); return [(a(noise(), f, 1.6)[1] * .7 + w[0](87.3 * 2 ** (u * 3)) * .08) * e, (c(noise(), f, 1.6)[1] * .7 + w[1](87.9 * 2 ** (u * 3)) * .08) * e] }, { gain: .34 * g, wet: .25 }) }
  const bell = (b, m, g, fall = 3, pan = 0, parts = [[1, 1], [2.76, .5], [5.4, .25], [8.93, .12]]) => { const f = hz(m); play(fx, b, Math.min(3, 7 / fall), t => { let y = 0; for (const [k, v] of parts) y += Math.sin(TAU * f * k * t) * v * Math.exp(-t * fall * (.6 + k * .4)); return y * clamp(t / .0008) }, { gain: g, wet: .55, ping: .2, pan }) }
  /** A plucked string: a burst of noise going round a short loop, losing its edge. `buzz` makes it sing like a sitar. */
  const string = (b, m, secs, g, { bright = .5, buzz = 0, pan = 0, wet = .35 } = {}) => {
    const size = SR / hz(m), line = Float32Array.from({ length: Math.ceil(size) }, noise), n = line.length, frac = n - size; let last = 0, dc = 0
    play(fx, b, secs, (t, i) => { const at = i % n, x = line[at] * (1 - frac) + line[(at + 1) % n] * frac, y = (last + (x - last) * (.35 + bright * .6)) * .9975; last = y; line[at] = y; const v = buzz ? Math.tanh(y * (1 + buzz * 5)) * (1 - buzz * .3) + buzz * .35 * Math.max(0, y - .12) : y; dc += (v - dc) * .002; return (v - dc) * clamp(t / .0015) * clamp((secs - t) / .1) }, { gain: g, wet, pan })
  }
  /** Dots on the move: hundreds of tiny notes from the song's scale, spread wide, then gathering in the middle as they land. */
  const SCALE = [77, 80, 82, 84, 87, 89, 92, 94, 96, 99, 101]
  const swarm = (land, beats, count, g) => { for (let i = 0; i < count; i++) { const u = Math.sqrt((i + rand()) / count), f = hz(SCALE[Math.floor(rand() * SCALE.length)]), far = 1 - u ** 3; play(fx, land - beats * (1 - u), .05, t => Math.sin(TAU * f * t) * Math.exp(-t * 95) * clamp(t / .001), { gain: g * (.3 + .7 * u) * (.5 + rand() * .5), pan: noise() * (.15 + .85 * far), wet: .3 }) } }
  const letters = (b, count, pace, g = 1) => { for (let i = 0; i < count; i++) { const a = filter(), f = 2600 + rand() * 1500; play(fx, b + i * pace, .03, t => a(noise(), f, 3)[1] * Math.exp(-t * 170), { gain: .11 * g, pan: count > 1 ? (i / (count - 1) - .5) * 1.1 : 0, wet: .15 }) } }
  const snap = (b, m, pan) => { const a = filter(); play(fx, b, .16, t => a(noise(), 2400, 1.1)[1] * Math.exp(-t * 60) * .9 + Math.sin(TAU * (hz(m) * t + .8 * (1 - Math.exp(-t * 90)))) * Math.exp(-t * 26) * .5, { gain: .34, pan, wet: .35 }) }

  // One dot appears, and falls. It lands, and bounces on beats 5, 6 and 7
  bell(0, 77, .2, 2.4); bell(.02, 65, .1, 2)
  letters(.9, 21, .022)
  { const f = filter(); play(fx, 3, BEAT, t => { const u = t / BEAT; return Math.sin(TAU * (1050 * t - 560 * t * t)) * .55 * clamp(t / .1) + f(noise(), 900 + 2500 * u, 1.5)[1] * u * u }, { gain: .11, wet: .3 }) }
  boom(4, 1.05)
  { const a = filter(), c = filter(); play(fx, 4, 1.6, t => { const e = clamp(t / .15) * Math.exp(-t * 2.2) * (1 + .5 * Math.sin(Math.PI * 7 * t / BEAT)), f = 5200 * Math.exp(-t * 1.6) + 500; return [a(noise(), f, .8)[1] * e, c(noise(), f, .8)[1] * e] }, { gain: .15, wet: .3 }) } // the ring runs out
  for (const [b, g] of [[5, 1], [6, .6], [7, .35]]) { play(fx, b, .22, t => Math.sin(TAU * (330 * t + 420 * t * t + 1.1 * (1 - Math.exp(-t * 120)))) * Math.exp(-t * 17), { gain: .3 * g, wet: .4 }); snap(b, 72, 0) }
  letters(5, 15, .022, .8); letters(7.9, 14, .022, .8); letters(10.6, 11, .022, .8); letters(12.3, 13, .022, .8)

  // Dots become things: a planet, a cat, a chart
  swarm(7.6, 1.3, 110, .05); bell(7.6, 84, .07, 2.5, -.3)
  swarm(10.55, 1.1, 90, .05); swarm(12.35, .8, 50, .045); swarm(13.7, .7, 60, .05)
  { const s = saw(), m = [0, 1, 2].map(filter); const secs = .52; play(fx, 10.6, secs, t => { const u = t / secs, f = 480 + 330 * Math.sin(Math.PI * clamp(u * 1.15)) ** 1.5, x = s(f) + noise() * .04, w = [[380, 2300, 3100], [900, 1500, 2900], [480, 900, 2700]], k = u * 2, i = Math.min(1, Math.floor(k)); let y = 0; for (let n = 0; n < 3; n++) y += m[n](x, w[i][n] + (w[i + 1][n] - w[i][n]) * (k - i), 6)[1] * [1, .7, .3][n]; return y * clamp(t / .05) * clamp((secs - t) / .16) }, { gain: .3, pan: .4, wet: .3 }) } // the cat says hello
  ;[12, 18, 14, 26, 31, 28, 40, 38, 52, 61, 58, 74, 70, 92].forEach((v, i) => bell(12 + i / 14 * .9, [65, 67, 68, 70, 72, 75, 77, 79, 80, 82, 84, 87, 89][Math.round(v / 92 * 12)], .15, 9, (i / 13 - .5) * 1.5)) // the chart, played

  // Flying past 54 components: a rush of air for every third one, on the side where it is
  const Z = [[13.55, 11], [14.6, -14], [16.4, -44], [16.75, -56]]
  for (let i = 0; i < 54; i += 3) { const z = -2 - i * 1.12, k = Z.findIndex(p => p[1] < z), [b0, z0] = Z[k - 1] ?? [], [b1, z1] = Z[k] ?? []; if (b1) { const side = Math.cos(i * 2.39996); whoosh(b0 + (z - z0) / (z1 - z0) * (b1 - b0), .34, .85, side * .5, side) } }
  for (let i = 0; i < 26; i++) play(fx, 14.2 + (i / 26) ** 1.7 * 1.1, .03, t => Math.sin(TAU * (1300 + i * 45) * t) * Math.exp(-t * 130), { gain: .17, pan: noise() * .5, wet: .1 }) // the count
  bell(15.3, 84, .16, 4); bell(15.32, 91, .1, 4, .3)

  // Each shader is a cut: a sweep of the camera and a snap in the chord
  for (let i = 1; i < 8; i++) { const s = i % 2 ? 1 : -1; whoosh(17 + i * .5, .34, .75, -s, s); snap(17 + i * .5, chords[bar(17 + i * .5)][i % 5] + 12, s * .3); swarm(17.16 + i * .5, .3, 12, .035) }

  // Each city has its own instrument: a temple bell, reeds, an oud, then drum and sitar
  for (const [b, d, g] of [[7, 1.4, 1], [10, 1.1, .9], [12, .8, .8], [13.4, .8, 1.1], [16.8, .8, 1.2], [21.1, .9, 1], [22.6, .5, .8], [23.35, .5, .8], [24.1, .6, .9], [26.3, .9, 1]]) whoosh(b, d, g, b % 1 < .4 ? -.9 : .9, b % 1 < .4 ? .9 : -.9)
  swarm(21.45, .8, 60, .045); swarm(22.75, .5, 30, .04); swarm(23.5, .5, 30, .04); swarm(24.35, .6, 40, .045)
  bell(21.45, 61, .19, 1.5, -.25, [[.5, .5], [1, 1], [1.19, .5], [2, .45], [2.74, .3], [3.76, .2]])
  for (const [b, m] of [[22.62, 77], [22.75, 80], [22.875, 84], [23, 80]]) { const r = [-14, 0, 13].map(c => ({ s: saw(), k: 2 ** (c / 1200) })), a = filter(); play(fx, b, .13, t => a(r.reduce((v, { s, k }) => v + s(hz(m) * k), 0), 3600, .8)[0] * clamp(t / .012) * clamp((.13 - t) / .03), { gain: .075, pan: .35, wet: .4 }) }
  for (const [b, m, g] of [[23.4, 60, .8], [23.5, 61, 1], [23.625, 65, 1], [23.75, 64, .8], [23.8125, 65, .9], [23.875, 61, .9]]) string(b, m, .5, .3 * g, { bright: .35, pan: -.35 })
  for (const [b, f, g] of [[24.25, 92, 1], [24.5, 210, .8], [24.625, 210, .6], [24.75, 92, .9], [25, 210, .9], [25.25, 92, 1], [25.375, 210, .6], [25.5, 210, .8]]) play(fx, b, .3, t => Math.sin(TAU * (f * t + (f < 150 ? 1.2 : .5) * (1 - Math.exp(-t * 28)))) * Math.exp(-t * (f < 150 ? 11 : 26)) + noise() * Math.exp(-t * 420) * .5, { gain: .2 * g, pan: f < 150 ? -.3 : .3, wet: .2 })
  for (const [b, m] of [[24.35, 68], [24.625, 70], [24.75, 72], [25, 75], [25.25, 72], [25.375, 70], [25.5, 68]]) string(b, m, .9, .19, { bright: .85, buzz: .7, pan: .45, wet: .4 })
  for (let i = 0; i < 5; i++) play(fx, 25.2 + i * .16, .07, t => Math.sin(TAU * 4600 * t) * (.5 + .5 * Math.sin(TAU * 62 * t)) * Math.sin(Math.PI * t / .07), { gain: .03, pan: i % 2 ? .9 : -.8, wet: .3 }) // night falls: crickets

  // Typing: a click, the body of the key, and the key coming back up. The long key is deeper
  const CODE = '<dither-scene kind="quaid">'
  for (let i = 0; i < CODE.length; i++) {
    const a = filter(), c = filter(), space = CODE[i] === ' ', f = (space ? 170 : 250) + rand() * 60, tone = 2700 + rand() * 1600, at = 26.4 + (i + 1) / CODE.length * .95, g = .8 + rand() * .3
    play(fx, at, .07, t => a(noise(), tone, 1.6)[1] * Math.exp(-t * 330) * 1.3 + Math.sin(TAU * f * t) * Math.exp(-t * 85) * .55 + (t > .03 ? c(noise(), tone * 1.4, 2)[1] * Math.exp(-(t - .03) * 420) * .35 : 0), { gain: .46 * g, pan: (i / CODE.length - .5) * .8, wet: .1 })
  }

  // The last hit, and the first dot again to close
  boom(13.5, .5); boom(17, .5); boom(21, .4); boom(28, 1.2)
  rise(4, 2, .8); rise(13.5, 1.5, .8); rise(28, 1.5, 1.15)
  swarm(28.75, .74, 120, .06); bell(28.75, 77, .12, 2, -.3); bell(28.75, 84, .1, 2, .3)
  letters(29.4, 28, .012, .7)
  bell(31, 77, .18, 2.6)

  // Echo from side to side
  const step = Math.round(BEAT * .75 * SR), damp = [filter(), filter()], thin = [filter(), filter()]
  for (let j = step; j < LEN; j++) { const l = thin[0](damp[0](echo[1][j - step], 5200)[0], 300)[2] * .5, r = thin[1](damp[1](echo[0][j - step], 5200)[0], 300)[2] * .5; echo[0][j] += l; echo[1][j] += r; music[0][j] += l; music[1][j] += r; room[0][j] += l * .3; room[1][j] += r * .3 }
  // A hall. Sound is smeared first, then goes round eight long lines that feed each other and drift, so it never rings like metal
  const smear = [[229, 401, 613, 877], [241, 419, 587, 911]].map(s => s.map(n => ({ n, q: new Float32Array(n) }))), clean = [filter(), filter()], early = 1050
  const times = [1777, 2087, 2437, 2753, 3109, 3547, 4001, 4513], lines = times.map(() => new Float32Array(8192)), keep = times.map(n => 10 ** (-3 * n / (2.1 * SR))), soft = new Float32Array(8), v = new Float32Array(8), hall = bus()
  for (let j = 0; j < LEN; j++) {
    const input = [0, 1].map(c => { let x = clean[c](j >= early ? room[c][j - early] : 0, 260)[2]; for (const { n, q } of smear[c]) { const old = q[j % n], y = old - x * .62; q[j % n] = x + y * .62; x = y } return x })
    let sum = 0
    for (let i = 0; i < 8; i++) { const at = j - times[i] - 9 + 8 * Math.sin(j / SR * (.5 + i * .11) * TAU + i) + 8192, w = Math.floor(at), k = at - w, x = lines[i][w & 8191] * (1 - k) + lines[i][w + 1 & 8191] * k; soft[i] += (x - soft[i]) * .58; sum += v[i] = soft[i] }
    for (let i = 0; i < 8; i++) lines[i][j & 8191] = (v[i] - sum / 4) * keep[i] + input[i % 2] * .4
    hall[0][j] = v[0] - v[2] + v[4] - v[6]; hall[1][j] = v[1] - v[3] + v[5] - v[7]
  }

  // Mixing. Drums run beside a crushed copy of themselves: still sharp, but thick
  const smooth = (b, a, c, d) => clamp((b - a) / .02) * clamp((c - b) / .012) * d, loudness = follow(.002, .09), notice = follow(.004, .11), mixed = bus()
  const cut = [0, 1].map(() => ({ music: filter(), mud: filter(), clear: filter(), air: filter(), fx: filter() })), narrow = filter()
  for (let j = 0; j < LEN; j++) {
    const b = j / SR / BEAT, hush = 1 - smooth(b, 3.88, 4, .92) - smooth(b, 27.86, 28, .92), press = .34 / Math.max(.06, loudness(Math.max(Math.abs(drums[0][j]), Math.abs(drums[1][j])))), give = duck[j]
    const under = 1 / (1 + 2.6 * notice(Math.max(Math.abs(fx[0][j]), Math.abs(fx[1][j])))) // the music steps back when the picture speaks
    const out = [0, 1].map(c => {
      const f = cut[c], d = drums[c][j] + Math.tanh(drums[c][j] * Math.min(press, 5)) * .22
      let x = f.music(music[c][j], 170)[2] * (.35 + .65 * give) * under * 2.5 + hall[c][j] * (.45 + .55 * give) * .55 + f.fx(fx[c][j], 35)[2] * 1.05
      x += f.clear(x, 2600, .6)[1] * .55 + f.air(x, 8500)[2] * .5 - f.mud(x, 320, .9)[1] * .3
      return (x + d * (b < 13 ? .85 : .95) + bass[c][j] * (.08 + .92 * give) * .34) * hush
    })
    // Below 130 Hz both ears get the same, so the low end stays solid on any speaker
    const mid = (out[0] + out[1]) / 2, side = narrow((out[0] - out[1]) / 2, 130)[2] * 1.25
    mixed[0][j] = mid + side; mixed[1][j] = mid - side
  }
  return wav(master(mixed))
}

/** Holds the mix together gently, then stops every peak a moment before it happens. */
function master(m) {
  const ride = follow(.02, .16), look = 144, need = new Float32Array(LEN + look).fill(1), TOP = db(-1.6), DRIVE = db(-3.6)
  for (let j = 0; j < LEN; j++) { const e = ride(Math.sqrt((m[0][j] ** 2 + m[1][j] ** 2) / 2)) * DRIVE, over = Math.max(0, 20 * Math.log10(e + 1e-9) + 13), g = DRIVE * db(-over * .4), end = clamp((LEN - j) / (SR * .9)) ** 1.5; for (const c of m) c[j] = Math.tanh(c[j] * g * .8) / .8 * end; need[j] = Math.min(1, TOP / Math.max(TOP, Math.abs(m[0][j]), Math.abs(m[1][j]))) }
  // The lowest gain needed in the next 3 ms, averaged over 3 ms: it arrives in time and never jumps
  const floor = new Float32Array(LEN), queue = []; let head = 0
  for (let j = LEN - 1; j >= 0; j--) { while (queue.length > head && need[queue.at(-1)] >= need[j]) queue.pop(); queue.push(j); if (queue[head] > j + look) head++; floor[j] = need[queue[head]] }
  let sum = look, g = 1
  for (let j = 0; j < LEN; j++) { sum += floor[j] - (j >= look ? floor[j - look] : 1); const want = sum / look; g = want < g ? want : g + (want - g) * .0006; for (const c of m) c[j] = clamp(c[j] * g, -TOP, TOP) }
  return m
}
function wav(m) {
  const out = Buffer.alloc(44 + LEN * 4)
  out.write('RIFF'); out.writeUInt32LE(36 + LEN * 4, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(LEN * 4, 40)
  for (let j = 0; j < LEN; j++) for (let c = 0; c < 2; c++) out.writeInt16LE(Math.round(clamp(m[c][j], -1, 1) * 32767 + (Math.random() - Math.random()) * .5), 44 + j * 4 + c * 2)
  return out
}

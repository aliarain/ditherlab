// The soundtrack, made from nothing, so it can go anywhere. 92.5 beats a minute with drums at double speed.
// 0-4 one dot, 4-13 the drop, 13-26 full speed, 26-28 a breath, 28-32 the last hit.
const SR = 48000, BEAT = 60 / 92.5, BEATS = 32, TAU = Math.PI * 2, LEN = Math.round(BEATS * BEAT * SR)
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), hz = m => 440 * 2 ** ((m - 69) / 12)
let seed = 11; const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647, noise = () => rand() * 2 - 1
const bus = () => [new Float32Array(LEN), new Float32Array(LEN)]
/** A filter that can move while it plays: returns low, band and high. */
const filter = () => { let a = 0, b = 0; return (x, f, q = .7) => { const g = Math.tan(Math.PI * Math.min(f, 20000) / SR), k = 1 / q, d = 1 / (1 + g * (g + k)), v1 = d * (a + g * (x - b)), v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b; return [v2, v1 * k, x - k * v1 - v2] } }
const saw = () => { let p = rand(); return f => { const d = f / SR; p += d; if (p >= 1) p -= 1; let v = p * 2 - 1; if (p < d) { const t = p / d; v -= t + t - t * t - 1 } else if (p > 1 - d) { const t = (p - 1) / d; v -= t * t + t + t + 1 } return v } }

export function track() {
  const drums = bus(), music = bus(), bass = bus(), fx = bus(), room = bus(), echo = bus(), duck = new Float32Array(LEN).fill(1)
  const play = (to, beat, secs, f, { gain = 1, pan = 0, wet = 0, ping = 0 } = {}) => {
    const from = Math.round(beat * BEAT * SR), l = Math.cos((pan + 1) * Math.PI / 4) * 1.414, r = Math.sin((pan + 1) * Math.PI / 4) * 1.414
    for (let i = Math.max(0, -from); i < secs * SR && from + i < LEN; i++) {
      const v = f(i / SR, i), a = (v.length ? v[0] : v) * gain * l, b = (v.length ? v[1] : v) * gain * r, j = from + i
      to[0][j] += a; to[1][j] += b; room[0][j] += a * wet; room[1][j] += b * wet; echo[0][j] += a * ping; echo[1][j] += b * ping
    }
  }
  // Drums
  const kick = (b, g = 1) => {
    play(drums, b, .5, t => { const v = Math.sin(TAU * (47 * t + 6.5 * (1 - Math.exp(-t * 34)) + 1.4 * (1 - Math.exp(-t * 220)))); return Math.tanh(v * 2.1) * Math.exp(-t * 6.5) * clamp((.5 - t) * 20) + noise() * Math.exp(-t * 700) * .35 }, { gain: .72 * g })
    const from = Math.round(b * BEAT * SR); for (let i = 0; i < .3 * SR && from + i < LEN; i++) duck[from + i] = Math.min(duck[from + i], 1 - g * .82 * (1 - clamp(i / SR / .26)) ** 1.4)
  }
  const snare = (b, g = 1) => { const a = filter(), c = filter(); play(drums, b, .42, t => { const n = noise(), h = a(n, 1500)[2], air = c(n, 6200, .8)[1]; return Math.tanh((Math.sin(TAU * (182 * t + 1.7 * (1 - Math.exp(-t * 60)))) * Math.exp(-t * 19) * 1.1 + h * Math.exp(-t * 15) * .75 + air * Math.exp(-t * 9) * .4) * 1.5) }, { gain: .43 * g, wet: .22 }) }
  const hat = (b, g, open) => { const a = filter(), pan = rand() * .5 - .25; play(drums, b, open ? .2 : .06, t => { const metal = Math.sign(Math.sin(TAU * 5231 * t)) + Math.sign(Math.sin(TAU * 7919 * t)) + Math.sign(Math.sin(TAU * 6467 * t)); return a(noise() + metal * .22, 7600)[2] * Math.exp(-t * (open ? 17 : 70)) }, { gain: g, pan }) }
  for (let b = 4; b < 13; b += 4) { kick(b); kick(b + 1.75, .8); snare(b + 2); if (b + 2.75 < 13) kick(b + 2.75, .85); if (b + 3.5 < 13) kick(b + 3.5, .6) }
  for (let b = 4; b < 13; b += .25) hat(b + (b * 4 % 2 ? .02 : 0), .05 + (b % 1 === .5 ? .05 : 0) + rand() * .015, b % 1 === .5)
  for (let i = 0; i < 8; i++) snare(13 + i / 16, .2 + i * .07) // a roll into full speed
  for (let b = 13.5; b < 26; b += 1) { kick(b); if (b + .5 < 26) snare(b + .5) } // kick and snare, twice as fast
  for (let b = 14.25; b < 26; b += 2) kick(b, .7)
  for (let b = 13.5; b < 26; b += .125) { const s = Math.round((b % .5) * 8); hat(b, [.085, .03, .062, .03][s] + rand() * .012, s === 2 && Math.floor(b * 2) % 2 === 1); if (s === 3 && rand() < .22) snare(b, .16) }
  kick(28); kick(29.75, .8); snare(30); kick(30.75, .7)
  for (let b = 28.5; b < 31.2; b += .25) hat(b, .045 + rand() * .015, b % 1 === .5)

  // Fm9, D flat maj9, A flat add9, E flat 6: wide saws that open and close
  const chords = [[53, 60, 63, 67, 72], [49, 56, 60, 65, 68], [56, 60, 63, 70, 72], [51, 58, 63, 67, 72]], root = [29, 37, 32, 39], bar = b => Math.floor(b / 4) % 4
  const pad = (b, beats, notes, open, gain, attack = .02) => {
    const secs = beats * BEAT + .12, voices = notes.flatMap(m => [-1, -.6, -.25, .1, .4, .8, 1].map(d => ({ s: saw(), f: hz(m) * 2 ** (d * 13 / 1200), l: .5 - d * .42, r: .5 + d * .42 }))), a = filter(), c = filter()
    play(music, b, secs, t => { let l = 0, r = 0; for (const v of voices) { const x = v.s(v.f); l += x * v.l; r += x * v.r } const f = open(t); const e = clamp(t / attack) * clamp((secs - t) / .1); return [a(l, f, .9)[0] * e, c(r, f, .9)[0] * e] }, { gain, wet: .3 })
  }
  pad(0, 4, [41, 53, 60], t => 160 + 260 * (t / 2.6) ** 2, .03, 1.2)
  for (const b of [4, 8]) pad(b, b === 8 ? 5 : 4, chords[bar(b)], t => 900 + 2600 * Math.exp(-t * 2.2) + 500 * Math.sin(t * 2) ** 2, .021)
  for (const b of [13.5, 16, 17, 20, 21, 24, 25]) { const end = { 13.5: 16, 16: 17, 17: 20, 20: 21, 21: 24, 24: 25, 25: 26 }[b]; pad(b, end - b, chords[bar(b)], t => 1500 + b * 90 + 3200 * Math.exp(-((t / BEAT) % 1) * 3), .019) }
  pad(26, 2, chords[2], t => 300 + 2400 * (t / 1.3) ** 3, .016, .3)
  pad(28, 4, [41, 53, 60, 63, 67, 72, 75], t => 700 + 7000 * Math.exp(-t * .9), .019)

  // Bass: a clean low note under a growling one
  const low = (b, beats, m, growl = 1) => {
    const secs = beats * BEAT, f = hz(m), s = [saw(), saw(), saw()], a = filter(), c = filter()
    play(bass, b, secs, t => { const e = clamp(t / .006) * clamp((secs - t) / .04), cut = 170 + growl * (520 + 480 * Math.sin(TAU * t / BEAT * 1.5 + b)); const g = a(s[0](f * 2) + s[1](f * 2.018) + s[2](f * 1.985), cut, 1.6)[0]; return (Math.tanh(Math.sin(TAU * f * t) * 1.5) * .62 + c(Math.tanh(g * 1.3), 110)[2] * .34 * growl) * e }, { gain: .5 })
  }
  for (const b of [4, 8]) { const m = root[bar(b)]; low(b, 1.6, m, .6); low(b + 1.75, .9, m, .8); low(b + 2.75, .7, m + 12, .7); low(b + 3.5, .5, m + 7, .9) }
  low(12, .9, root[3], .7)
  for (let b = 13.5; b < 26; b += 1) { const m = root[bar(b)]; low(b, .45, m, 1); low(b + .5, .2, m, 1.1); low(b + .75, .22, m + (Math.floor(b) % 2 ? 12 : 7), 1.2) }
  low(28, 1.7, root[0], .7); low(29.75, .9, root[0], .6); low(30.75, 1.1, root[0], .4)

  // Bright plucks that answer from side to side
  const pluck = (b, m, g) => { const s = saw(), a = filter(), f = hz(m); play(music, b, .4, t => a(s(f) + Math.sin(TAU * f * 2 * t) * .5, 700 + 6500 * Math.exp(-t * 26), 1.6)[0] * Math.exp(-t * 11) * clamp(t / .002), { gain: g, ping: .55, wet: .25, pan: rand() - .5 }) }
  const run = [0, 2, 4, 1, 3, 4, 2, 3]
  for (let b = 6; b < 13; b += .25) pluck(b, chords[bar(b)][run[b * 4 % 8]] + 12, .05 + (b - 6) * .003)
  for (let b = 13.5; b < 26; b += .25) pluck(b, chords[bar(b)][run[b * 4 % 8]] + (b >= 21 ? 24 : 12), .062)
  for (let b = 28; b < 31; b += .25) pluck(b, chords[0][run[b * 4 % 8]] + 24, .05 * (1 - (b - 28) / 3.4))

  // A voice, sung by three filters shaped like a mouth. It slides between the notes
  const vowels = { a: [800, 1250, 2700], o: [480, 850, 2600], e: [430, 1950, 2700] }
  const sing = (b, beats, from, to, v, gain = 1) => {
    const secs = beats * BEAT, s = [saw(), saw()], m = [0, 1, 2].map(filter), vow = vowels[v[0]], next = vowels[v[1] ?? v[0]]
    play(music, b, secs, t => { const u = t / secs, f = hz(to + (from - to) * Math.exp(-t * 18)) * (1 + .007 * Math.sin(TAU * 5.6 * t) * clamp(t * 3 - .4)), x = (s[0](f) + s[1](f * 1.004)) * .5 + noise() * .05; let y = 0; for (let i = 0; i < 3; i++) y += m[i](x, vow[i] + (next[i] - vow[i]) * u, [7, 9, 10][i])[1] * [1, .7, .35][i]; return y * clamp(t / .03) * clamp((secs - t) / .07) }, { gain: .3 * gain, wet: .6, ping: .35, pan: Math.sin(b * 3) * .2 })
  }
  sing(1, 1.4, 60, 60, 'oa', .5); sing(2.5, 1.1, 60, 63, 'oa', .5)
  for (const [b, d, f, t, v] of [[4, .7, 67, 72, 'ao'], [4.75, .5, 72, 70, 'a'], [5.5, .9, 70, 67, 'oa'], [6.75, 1.1, 63, 67, 'ea'], [8, .7, 65, 72, 'ao'], [8.75, .5, 72, 75, 'e'], [9.5, 1.1, 75, 72, 'ao'], [10.75, 1, 68, 70, 'oa'], [12, .9, 70, 72, 'ea'],
    [13.5, .4, 72, 75, 'a'], [14, .4, 75, 75, 'e'], [14.75, .9, 75, 72, 'ao'], [16, .9, 70, 74, 'oa'], [17, .4, 72, 79, 'a'], [17.5, .4, 79, 77, 'e'], [18, .9, 77, 75, 'ao'], [19.25, .7, 72, 75, 'oa'], [20, .4, 75, 77, 'e'], [20.5, .5, 77, 80, 'a'],
    [21, .9, 80, 79, 'ao'], [22.25, .7, 75, 77, 'ea'], [23, .9, 77, 75, 'ao'], [24, .9, 75, 82, 'ao'], [25, .9, 82, 79, 'ea'], [28, 1.4, 79, 84, 'ao'], [29.5, .4, 84, 82, 'e'], [30, 1.6, 82, 79, 'ao']]) sing(b, d, f, t, v)

  // Sounds for the picture
  const whoosh = (b, beats, g = 1, from = -.7, to = .7) => { const s = beats * BEAT, a = filter(), c = filter(); play(fx, b - beats / 2, s, t => { const u = t / s, e = Math.sin(Math.PI * u) ** 2, f = 300 + 5200 * e, p = from + (to - from) * u, n = a(noise(), f, 1.3)[1], w = c(noise(), f * 1.1, 1.3)[1]; return [n * e * (1 - p), w * e * (1 + p)] }, { gain: .2 * g, wet: .25 }) }
  for (const [b, d, g] of [[7, 1.4, 1.1], [10, 1.1, 1], [12, .8, .9], [13.4, .8, 1.2], [16.8, .8, 1.2], [21.1, .9, 1], [22.6, .5, .8], [23.35, .5, .8], [24.1, .6, .9], [26.3, .9, 1]]) whoosh(b, d, g, b % 1 < .4 ? -.8 : .8, b % 1 < .4 ? .8 : -.8)
  for (let i = 1; i < 8; i++) whoosh(17 + i * .5, .3, .6, i % 2 ? -.9 : .9, i % 2 ? .9 : -.9)
  const boom = (b, g) => { const a = filter(); play(fx, b, 2.6, t => Math.tanh(2 * Math.sin(TAU * (32 * t + 13 * (1 - Math.exp(-t * 8))))) * Math.exp(-t * 3) + a(noise(), 200 + 5000 * Math.exp(-t * 5))[0] * Math.exp(-t * 4) * .8, { gain: .5 * g, wet: .35 }) }
  boom(4, 1); boom(13.5, .55); boom(17, .5); boom(21, .4); boom(28, 1.15)
  const rise = (to, beats, g) => { const s = beats * BEAT - .07, a = filter(), w = saw(); play(fx, to - beats, s, t => { const u = t / s; return (a(noise(), 500 + 9000 * u * u, 2)[1] * .7 + w(110 * 2 ** (u * 3)) * .1) * u ** 2.4 }, { gain: .34 * g, wet: .3 }) }
  rise(4, 2, .8); rise(13.5, 1.5, .8); rise(28, 1.9, 1.2)
  play(fx, 0, 1.2, t => Math.sin(TAU * (640 * t + 1.5 * (1 - Math.exp(-t * 40)))) * Math.exp(-t * 7), { gain: .22, wet: .8, ping: .4 }) // the dot appears
  play(fx, 3, BEAT, t => Math.sin(TAU * (900 * t - 640 * t * t)) * clamp(t / .1) * clamp((BEAT - t) / .02), { gain: .1, wet: .3 }) // and falls
  for (const b of [5, 6]) play(fx, b, .3, t => Math.sin(TAU * (420 * t + 500 * t * t)) * Math.exp(-t * 15), { gain: .13, wet: .5 })
  for (let i = 0; i < 27; i++) play(fx, 26.4 + i / 27 * .95, .04, t => (noise() * .7 + Math.sin(TAU * (1500 + i % 3 * 220) * t)) * Math.exp(-t * 170), { gain: .16, pan: noise() * .4, wet: .12 })
  for (let i = 0; i < 26; i++) play(fx, 14.2 + (i / 26) ** 1.7 * 1.1, .03, t => Math.sin(TAU * (1300 + i * 45) * t) * Math.exp(-t * 130), { gain: .07, pan: noise() * .3 }) // the count

  // Echo from side to side, then a hall of eight lines feeding each other
  const step = Math.round(BEAT * .75 * SR), damp = [filter(), filter()]
  for (let j = step; j < LEN; j++) { const l = damp[0](echo[1][j - step], 3800)[0] * .52, r = damp[1](echo[0][j - step], 3800)[0] * .52; echo[0][j] += l; echo[1][j] += r; music[0][j] += l; music[1][j] += r; room[0][j] += l * .3; room[1][j] += r * .3 }
  const times = [1433, 1601, 1867, 2053, 2251, 2399, 2617, 2903], lines = times.map(n => new Float32Array(n)), soft = times.map(() => 0), hall = bus()
  for (let j = 0; j < LEN; j++) {
    let sum = 0; const v = lines.map((q, i) => { soft[i] += (q[j % times[i]] - soft[i]) * .42; sum += soft[i]; return soft[i] })
    for (let i = 0; i < 8; i++) lines[i][j % times[i]] = (v[i] - sum / 4) * .87 + room[i % 2][Math.max(0, j - 700)] * .5
    hall[0][j] = v[0] + v[2] - v[4] + v[6]; hall[1][j] = v[1] - v[3] + v[5] + v[7]
  }
  const mixed = bus(), cut = [filter(), filter()]; let top = 0
  for (let c = 0; c < 2; c++) for (let j = 0; j < LEN; j++) {
    const b = j / SR / BEAT, hush = b > 3.9 && b < 4 || b > 27.9 && b < 28 ? .12 : 1, end = clamp((LEN - j) / (SR * 1.1)) // a held breath before each hit
    const wide = cut[c](music[c][j] + hall[c][j] * .3, 130)[2]
    const x = (drums[c][j] * (b < 13 ? .85 : 1) + bass[c][j] * (.1 + .9 * duck[j]) * (b < 13 ? .4 : .46) + wide * (.25 + .75 * duck[j]) * 2.3 + fx[c][j] * .8 + hall[c][j] * .09) * hush
    mixed[c][j] = Math.tanh(x * 1.05) * end; top = Math.max(top, Math.abs(mixed[c][j]))
  }
  const wav = Buffer.alloc(44 + LEN * 4)
  wav.write('RIFF'); wav.writeUInt32LE(36 + LEN * 4, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22); wav.writeUInt32LE(SR, 24); wav.writeUInt32LE(SR * 4, 28); wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(LEN * 4, 40)
  for (let j = 0; j < LEN; j++) for (let c = 0; c < 2; c++) wav.writeInt16LE(Math.round(mixed[c][j] / top * 31000), 44 + j * 4 + c * 2)
  return wav
}

import { DitherElement, clamp, hash } from './base.js'

// [check bytes a block, then data bytes in each block] for versions 1 to 10 at error level M
const repeat = (n, v) => Array(n).fill(v)
const BLOCKS = [[10, 16], [16, 28], [26, 44], [18, 32, 32], [24, 43, 43], [16, ...repeat(4, 27)], [18, ...repeat(4, 31)], [22, 38, 38, 39, 39], [22, 36, 36, 36, 37, 37], [26, ...repeat(4, 43), 44]]
const EXP = [], LOG = []
for (let i = 0, v = 1; i < 255; i++) { EXP[i] = v; LOG[v] = i; v = v << 1 ^ (v > 127 ? 0x11d : 0) }
const times = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0

function check(data, n) {
  let gen = [1]
  for (let i = 0; i < n; i++) gen = [...gen, 0].map((v, j) => v ^ times(gen[j - 1] ?? 0, EXP[i]))
  const rest = [...data, ...repeat(n, 0)]
  for (let i = 0; i < data.length; i++) { const lead = rest[i]; if (lead) gen.forEach((g, j) => { rest[i + j] ^= times(g, lead) }) }
  return rest.slice(data.length)
}
/** Append BCH check bits. */
function bch(value, poly, bits) {
  let v = value << bits
  for (let i = 31 - Math.clz32(v); i >= bits; i--) if (v >> i & 1) v ^= poly << i - bits
  return value << bits | v
}
const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => ((y >> 1) + Math.floor(x / 3)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2]

/** A QR code as rows of 0 and 1. Up to 213 bytes of UTF-8. */
export function qr(text) {
  const bytes = [...new TextEncoder().encode(text)]
  const version = 1 + BLOCKS.findIndex(([, ...d], i) => d.reduce((a, b) => a + b) >= bytes.length + (i < 9 ? 2 : 3))
  if (!version) throw new RangeError(`dheet: this text needs ${bytes.length} bytes, and a dither-qr holds 213`)
  const [extra, ...sizes] = BLOCKS[version - 1], room = sizes.reduce((a, b) => a + b)

  const bits = [], push = (v, n) => { while (n--) bits.push(v >> n & 1) }
  push(4, 4); push(bytes.length, version < 10 ? 8 : 16)
  for (const b of bytes) push(b, 8)
  push(0, Math.min(4, room * 8 - bits.length))
  while (bits.length % 8) bits.push(0)
  const data = []
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2))
  for (let i = 0; data.length < room; i++) data.push(i % 2 ? 17 : 236)
  let at = 0
  const parts = sizes.map(n => data.slice(at, at += n)), checks = parts.map(p => check(p, extra)), stream = []
  for (const set of [parts, checks]) for (let i = 0; i < Math.max(...set.map(p => p.length)); i++) for (const p of set) if (i < p.length) stream.push(p[i])

  const n = 17 + version * 4, grid = Array.from({ length: n }, () => repeat(n, null))
  const put = (x, y, v) => { if (x >= 0 && y >= 0 && x < n && y < n) grid[y][x] = +v }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) {
    const r = Math.max(Math.abs(x), Math.abs(y))
    put(cx + x, cy + y, r < 2 || r === 3)
  }
  const spots = version === 1 ? [] : version < 7 ? [6, n - 7] : [6, (n - 1) / 2, n - 7]
  for (const cy of spots) for (const cx of spots) if (grid[cy][cx] === null) for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) put(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1)
  for (let i = 8; i < n - 8; i++) { put(i, 6, i % 2 === 0); put(6, i, i % 2 === 0) }
  if (version > 6) { const v = bch(version, 0x1f25, 12); for (let i = 0; i < 18; i++) { const a = Math.floor(i / 3), b = n - 11 + i % 3; put(a, b, v >> i & 1); put(b, a, v >> i & 1) } }
  const format = mask => {
    const v = bch(mask, 0x537, 10) ^ 0x5412, bit = i => v >> i & 1 // error level M is 00
    for (let i = 0; i < 15; i++) {
      put(8, i < 6 ? i : i < 8 ? i + 1 : n - 15 + i, bit(i))
      put(i < 8 ? n - 1 - i : i < 9 ? 7 : 14 - i, 8, bit(i))
    }
    put(8, n - 8, 1)
  }
  format(0)
  const free = []
  for (let right = n - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right--
    for (let i = 0; i < n; i++) for (const x of [right, right - 1]) { const y = up ? n - 1 - i : i; if (grid[y][x] === null) free.push([x, y]) }
  }
  let best, least = Infinity
  MASKS.forEach((mask, m) => {
    format(m)
    free.forEach(([x, y], i) => { grid[y][x] = (stream[i >> 3] >> 7 - i % 8 & 1) ^ (mask(x, y) === 0) })
    // Long runs and solid blocks are hard to read, so take the mask with the fewest
    let cost = 0
    for (let a = 0; a < n; a++) for (const line of [b => grid[a][b], b => grid[b][a]]) for (let b = 1, run = 1; b < n; b++) { run = line(b) === line(b - 1) ? run + 1 : 1; if (run >= 5) cost += run === 5 ? 3 : 1 }
    for (let y = 1; y < n; y++) for (let x = 1; x < n; x++) if (grid[y][x] === grid[y - 1][x] && grid[y][x] === grid[y][x - 1] && grid[y][x] === grid[y - 1][x - 1]) cost += 3
    if (cost < least) { least = cost; best = grid.map(r => [...r]) }
  })
  return best
}

/** A working QR code that settles out of noise. `text` holds up to 213 bytes. */
export class DitherQr extends DitherElement {
  static attrs = ['text']
  static cell = 1
  static css = ':host { width: 220px; aspect-ratio: 1; }'
  describe() { return ['img', `QR code: ${this.getAttribute('text') ?? ''}`] }
  scene(w, h) {
    const text = this.getAttribute('text') ?? ''
    if (text !== this.key) {
      this.key = text
      this.code = null
      this.v.k = 0
      try { this.code = qr(text) } catch (error) { console.error(error); this.dispatchEvent(new CustomEvent('error', { detail: error })) }
    }
    if (!this.code) return () => 0
    // Whole cells for every module, inside the four-module margin that scanners need
    const n = this.code.length, s = Math.floor(Math.min(w, h) / (n + 8)), ox = w - n * s >> 1, oy = h - n * s >> 1, k = this.ease('k', 1, 2.4)
    return (x, y) => {
      const X = Math.floor((x - ox) / s), Y = Math.floor((y - oy) / s)
      if (X < -4 || Y < -4 || X >= n + 4 || Y >= n + 4 || !s) return 0
      const on = this.code[Y]?.[X] ?? 0, ink = this.pale ? 1 - on : on // light ink paints the paper instead
      return k >= 1 ? ink : clamp(ink * k * 1.4 + (1 - k) * .5 * hash(X, Y))
    }
  }
}

DitherQr.register('dither-qr')

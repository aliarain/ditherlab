import { DitherElement, hash, seedOf } from './base.js'

/** A maze that draws itself, then finds the way out. Click for a new one, or fix it with `seed`. */
export class DitherMaze extends DitherElement {
  static attrs = ['seed']
  static cell = 5
  static css = ':host { height: 240px; cursor: pointer; }'
  describe() { return ['img', 'Maze'] }
  extra = 0
  connected(on) { this.addEventListener('click', () => { this.extra++; this.key = null; this.wake() }, on) }
  build(w, h) {
    const W = (w - 1 >> 1) * 2 + 1, H = (h - 1 >> 1) * 2 + 1, seed = seedOf(this.getAttribute('seed') ?? 'dheet') + this.extra * 77
    const cut = new Int32Array(W * H).fill(-1), from = new Int32Array(W * H).fill(-1), stack = [W + 1]
    let n = 0
    cut[W + 1] = 0
    while (stack.length) {
      const at = stack.at(-1), x = at % W, y = (at - x) / W
      const ways = [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([a, b]) => x + a > 0 && y + b > 0 && x + a < W && y + b < H && cut[at + a + b * W] < 0)
      if (!ways.length) { stack.pop(); continue }
      const [a, b] = ways[Math.floor(hash(++n, seed) * ways.length)], mid = at + a / 2 + b / 2 * W, to = at + a + b * W
      cut[mid] = cut[to] = n
      from[to] = mid
      from[mid] = at
      stack.push(to)
    }
    // Every room has one way back to the start, so the way out is that path in reverse
    const path = new Int32Array(W * H).fill(-1), back = []
    for (let at = (H - 2) * W + W - 2; at >= 0; at = from[at]) back.push(at)
    back.reverse().forEach((at, i) => { path[at] = i })
    Object.assign(this, { W, H, cut, path, rooms: n, long: back.length })
    this.v.dig = this.v.walk = 0
  }
  scene(w, h) {
    const key = `${w} ${h} ${this.getAttribute('seed')}`
    if (w < 5 || h < 5) return () => 0
    if (key !== this.key) { this.key = key; this.build(w, h) }
    const dug = this.ease('dig', 1, 1.6), walked = this.ease('walk', dug > .97 ? 1 : 0, 1.1)
    const { W, H, cut, path } = this
    return (x, y) => {
      if (x >= W || y >= H) return 0
      const i = y * W + x
      if (path[i] >= 0 && walked && path[i] <= walked * this.long) return -1
      return cut[i] >= 0 && cut[i] <= dug * this.rooms ? 0 : 1
    }
  }
}

DitherMaze.register('dither-maze')

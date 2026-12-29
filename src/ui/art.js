// The drawings behind <dither-dots>. One solid shape each, a thick outline, and at most one moving part.
// Each is { w, h, at(x, y, t) }, which returns what one dot is:
export const NONE = 0, INK = 1, PALE = 2, SPARK = 3, FIELD = 4
import { segment, smooth } from './base.js'

/** A picture typed as text. `#` ink, `o` pale, `*` spark, `+` field colour, anything else is empty. Rows end at a new line or a `/`. */
export function picture(text) {
  const rows = text.split(/[\n/]/).map(r => r.trimEnd()).filter((r, i, all) => r || (i && i < all.length - 1)), kinds = { '#': INK, o: PALE, '*': SPARK, '+': FIELD }
  return { w: Math.max(1, ...rows.map(r => r.length)), h: Math.max(1, rows.length), still: true, at: (x, y) => kinds[rows[y]?.[x]] ?? NONE }
}

// Shapes answer with a distance: below 0 is inside
const box = (x, y, cx, cy, w, h, r) => { const a = Math.abs(x - cx) - w / 2 + r, b = Math.abs(y - cy) - h / 2 + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r }
const disc = (x, y, cx, cy, r) => Math.hypot(x - cx, y - cy) - r
const heart = (x, y, cx, cy, s) => { // two round tops and a point
  const X = Math.abs(x - cx) / s, Y = (y - cy) / s
  return (Y < 0 ? Math.hypot(X - .5, Y) - .52 : Math.max(X + Y * .93 - 1.02, -Y) * .72) * s
}
const hand = (x, y) => Math.min(
  segment(x, y, 9, 3, 9, 20) - 3.2, segment(x, y, 15, 14, 15, 22) - 3.2, segment(x, y, 21, 15, 21, 23) - 3.2, segment(x, y, 26, 17.4, 26, 25) - 2.8,
  segment(x, y, 2.6, 18.6, 9, 26) - 2.9, box(x, y, 17, 26, 23, 14, 6))

export const ART = {
  /** A hand presses a button. With `field`, the press runs out through the floor of dots. */
  press: {
    w: 56, h: 44,
    pulse: t => { const u = t % 3.2 - 1.3; return u > 0 && u < 1.7 ? [21, 11, u * 62] : null },
    at(x, y, t) {
      const u = t % 3.2, down = smooth(1, 1.25, u) * smooth(1.9, 1.6, u), on = u > 1.25 && u < 2.8
      const X = x - 25 - Math.round((1 - down) * 2), Y = y - 6 - Math.round((1 - down) * 3), d = hand(X, Y)
      if (box(X, Y, 17, 36, 17, 6, 1) < 0) return SPARK // the cuff
      if (d < 0) return (Y > 15 && Y < 23 && X > 10 && X < 26 ? X === 12 || X === 18 || X === 24 : d > -1.35) ? INK : PALE
      const top = Math.round(down * 2)
      if (box(x, y, 21, 11 + top, 42, 17, 5) < 0) {
        const mark = Math.min(segment(x, y - top, 9, 11, 13, 15), segment(x, y - top, 13, 15, 21, 7))
        return on && mark < 1.3 ? SPARK : INK
      }
      return !down && box(x, y, 21, 13, 42, 17, 5) < 0 ? PALE : NONE // the edge it stands on, until it is pressed
    },
  },
  /** A switch that flips. */
  toggle: {
    w: 36, h: 20, at(x, y, t) {
      const u = t % 4, on = smooth(.8, 1.1, u) * smooth(3.1, 2.8, u), d = box(x, y, 17.5, 9.5, 36, 20, 10), k = disc(x, y, 9.5 + on * 16, 9.5, 6.6)
      return d > 0 ? NONE : k < 0 ? (on > .5 ? SPARK : INK) : d > -1.6 || on > .5 ? INK : PALE
    },
  },
  /** It beats twice, then rests. */
  heart: {
    w: 31, h: 28, at(x, y, t) {
      const u = t % 1.6, s = 13 + 1.7 * (Math.max(0, Math.sin(u * 9)) * (u < .7)), d = heart(x, y, 15, 9.4, s)
      return d > 0 ? NONE : segment(x, y, 7.2, 9, 9.4, 6) < 1.1 ? PALE : INK
    },
  },
  /** Rings, then rests. */
  bell: {
    w: 27, h: 29, at(x, y, t) {
      const u = t % 3, swing = u < 1.2 ? Math.round(Math.sin(u * 15) * 3 * (1 - u / 1.2)) : 0, Y = y - 2
      if (disc(x, y, 13 + swing, 25, 3.4) < 0 && y > 23) return SPARK
      if (disc(x, y, 13, 1.6, 2.2) < 0) return INK
      const half = Y < 9 ? Math.sqrt(Math.max(0, 81 - (Y - 9) ** 2)) : Y < 16 ? 9 : 9 + (Y - 15) * .8
      if (Y < 0 || Y > 20 || Math.abs(x - 13) > half + .2) return NONE
      return segment(x, y, 8, 11, 8, 16) < .8 || segment(x, y, 8, 11, 10, 7) < .8 ? PALE : INK
    },
  },
  /** It opens and locks again. */
  lock: {
    w: 25, h: 31, at(x, y, t) {
      const u = t % 3.6, up = Math.round(4 * smooth(.8, 1, u) * smooth(2.8, 2.6, u)), Y = y - 4 + up
      if (box(x, y, 12, 21.5, 25, 19, 4) < 0) return disc(x, y, 12, 19.4, 2.7) < 0 || (Math.abs(x - 12) < 1.5 && y > 19 && y < 26) ? (up ? SPARK : PALE) : INK
      const arch = Y < 8 ? disc(x, Y, 12, 8, 8) : Math.abs(x - 12) - 8
      return arch < 0 && arch > -3.2 && (y < 13 && !(up && x > 12 && Y > 10)) ? INK : NONE
    },
  },
  /** A letter with something new in it. */
  mail: {
    w: 37, h: 27, at(x, y, t) {
      const hop = Math.round(Math.max(0, Math.sin(t * 4)) * 1.4 * (t % 3 < 1.6)), b = disc(x, y, 31, 6 - hop, 5.2)
      if (b < 0) return SPARK
      const d = box(x, y, 16.5, 15.5, 34, 23, 3)
      if (d > 0 || b < 1.4) return NONE
      return d > -1.7 || Math.abs(y - 6 - (15.6 - Math.abs(x - 16.5)) * .72) < 1.15 && y < 19 ? INK : PALE
    },
  },
  /** Someone types, then sends a heart. */
  bubble: {
    w: 35, h: 29, at(x, y, t) {
      const u = t % 4.4, d = Math.min(box(x, y, 17, 11, 35, 23, 6), y > 20 && x > 6 && x < 15 && x - 6 < 29 - y ? -1 : 9)
      if (d > 0) return NONE
      if (u > 2.4) return heart(x, y, 17, 8.4, 7 + (u < 2.7 ? 1 : 0)) < 0 ? SPARK : INK
      return [8.5, 17, 25.5].some((cx, i) => disc(x, y, cx, 11 - Math.round(Math.max(0, Math.sin(u * 7 - i)) * 2), 2.6) < 0) ? PALE : INK
    },
  },
  /** Eight petals, turning. */
  flower: {
    w: 33, h: 33, at(x, y, t) {
      const X = x - 16, Y = y - 16, r = Math.hypot(X, Y), a = Math.atan2(Y, X) + Math.floor(t * 2) * Math.PI / 16, petal = Math.abs(Math.cos(a * 4))
      if (r < 3.4) return SPARK
      if (r < 6.2) return INK
      const edge = 10.6 + 5.8 * Math.sqrt(petal)
      return r > edge ? NONE : r > edge - 2 || petal < .3 ? INK : PALE
    },
  },
  arrow: picture('...#.../....#../.....#./#######/.....#./....#../...#...'),
  check: picture('......./......#/.....##/#...##./##.##../.###.../..#....'),
  cross: picture('#.....#/##...##/.##.##./..###../.##.##./##...##/#.....#'),
  plus: picture('...#.../...#.../...#.../#######/...#.../...#.../...#...'),
  down: picture('......./......./#.....#/##...##/.##.##./..###../...#...'),
  search: picture('.###.../#...#../#...#../#...#../.####../.....#./......#'),
}

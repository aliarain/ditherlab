import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { moonPhase } from '../src/ui/index.js'
import { rows, star, within } from '../src/ui/base.js'
import { sections } from '../catalog.js'
import { ALGORITHMS, MAX_COLORS, SHAPES, blueNoise, defaults, diffuse, parseAttributes, presets, scenes } from '../src/index.js'

test('floyd keeps the average tone and stays in range', () => {
  for (const levels of [1, 3]) {
    const out = diffuse(new Float32Array(64 * 64).fill(.3), 64, 64, levels, 'floyd')
    const mean = out.reduce((a, b) => a + b) / out.length / levels
    assert.ok(Math.abs(mean - .3) < .02, `mean ${mean}`)
    assert.ok(Math.max(...out) <= levels)
  }
})

test('diffusion leaves pure paper and pure ink alone', () => {
  for (const kind of ['floyd', 'atkinson']) {
    assert.ok(diffuse(new Float32Array(100).fill(0), 10, 10, 2, kind).every(v => v === 0))
    assert.ok(diffuse(new Float32Array(100).fill(1), 10, 10, 2, kind).every(v => v === 2))
  }
})

test('blue noise ranks every cell once and spreads early points apart', () => {
  const n = 32, rank = blueNoise(n)
  assert.deepEqual([...rank].sort((a, b) => a - b), Array.from({ length: n * n }, (_, i) => i))
  const first = [...rank.keys()].filter(i => rank[i] < n * n * .1)
  for (const a of first) for (const b of first) if (a < b) {
    const dx = Math.abs(a % n - b % n), dy = Math.abs((a / n | 0) - (b / n | 0))
    assert.ok(Math.hypot(Math.min(dx, n - dx), Math.min(dy, n - dy)) > 1.5)
  }
})

test('attributes take the type of their default', () => {
  assert.deepEqual(
    parseAttributes({ cell: '6', grow: '', invert: 'false', colors: '#fff, rgb(1, 2, 3)', weights: '1,0,0', source: 'globe', class: 'x' }),
    { cell: 6, grow: true, invert: false, colors: ['#fff', 'rgb(1, 2, 3)'], weights: [1, 0, 0], source: 'globe' })
})

test('presets only use options that exist', () => {
  for (const [name, p] of Object.entries(presets)) {
    for (const key of Object.keys(p)) assert.ok(key in defaults, `${name}.${key}`)
    const o = { ...defaults, ...p }
    assert.ok(ALGORITHMS.includes(o.algorithm) && SHAPES.includes(o.shape) && o.source in scenes, name)
    assert.ok(o.colors.length >= 2 && o.colors.length <= MAX_COLORS, name)
  }
})

test('PROMPT.md and index.d.ts name every option, algorithm, shape, scene and preset', () => {
  for (const file of ['PROMPT.md', 'src/index.d.ts']) {
    const text = readFileSync(new URL('../' + file, import.meta.url), 'utf8')
    for (const word of [...Object.keys(defaults), ...ALGORITHMS, ...SHAPES, ...Object.keys(scenes), ...Object.keys(presets)]) {
      assert.match(text, new RegExp(`\\b${word}\\b`), `${file} is missing ${word}`)
    }
  }
})

test('every component is documented, typed and shown in the gallery', () => {
  const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
  const tags = new Set(['controls', 'status', 'charts', 'world', 'play', 'games', 'surface'].flatMap(f => read(`src/ui/${f}.js`).match(/(?<=(register|define)\(')dither-[a-z]+/g)))
  assert.equal(tags.size, 66)
  for (const file of ['README.md', 'PROMPT.md', 'catalog.js', 'src/ui/index.d.ts']) {
    for (const tag of tags) assert.match(read(file), new RegExp(`\\b${tag}\\b`), `${file} is missing ${tag}`)
  }
})

test('gallery settings are attributes the component reads', () => {
  const source = ['base', 'controls', 'status', 'charts', 'world', 'play', 'games', 'surface'].map(f => readFileSync(new URL(`../src/ui/${f}.js`, import.meta.url), 'utf8')).join()
  for (const s of sections) for (const [, html, , settings] of s.items) for (const key of Object.keys(settings)) {
    assert.match(source, new RegExp(`'${key}'`), `${html.slice(0, 30)} ${key}`)
  }
})

test('data rows drop anything that is not a number', () => {
  assert.deepEqual(rows('1,2; 3,x; ,5; -4.5, 6'), [[1, 2], [-4.5, 6]])
  assert.deepEqual(rows(null), [])
})

test('a star contains its centre and tip but not its notch', () => {
  const s = star(0, 0, 10)
  assert.ok(within(0, 0, s) && within(0, -9, s))
  assert.ok(!within(0, 9, s) && !within(20, 0, s))
})

test('moon phase matches known new and full moons', () => {
  assert.ok(Math.abs(moonPhase(Date.UTC(2024, 0, 25, 17, 54)) - .5) < .03)
  const dark = moonPhase(Date.UTC(2024, 3, 8, 18, 21)) // the April 2024 solar eclipse
  assert.ok(Math.min(dark, 1 - dark) < .03)
})

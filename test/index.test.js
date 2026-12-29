import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { addMonths, dayOf } from '../src/ui/calendar.js'
import { moonPhase, qr } from '../src/ui/index.js'
import { rows, star, within } from '../src/ui/base.js'
import { sections } from '../site/lib/catalog.js'
import { ALGORITHMS, MAX_COLORS, SHAPES, blueNoise, defaults, diffuse, parseAttributes, presets, scenes } from '../src/index.js'

const components = readdirSync(new URL('../src/ui/', import.meta.url)).filter(f => f.endsWith('.js'))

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

test('llms.txt and index.d.ts name every option, algorithm, shape, scene and preset', () => {
  for (const file of ['llms.txt', 'src/index.d.ts']) {
    const text = readFileSync(new URL('../' + file, import.meta.url), 'utf8')
    for (const word of [...Object.keys(defaults), ...ALGORITHMS, ...SHAPES, ...Object.keys(scenes), ...Object.keys(presets)]) {
      assert.match(text, new RegExp(`\\b${word}\\b`), `${file} is missing ${word}`)
    }
  }
})

test('every component is documented, typed and shown in the gallery', () => {
  const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
  const tags = new Set(components.flatMap(f => read(`src/ui/${f}`).match(/(?<=(register|define)\(')dither-[a-z]+(?=')/g) ?? []))
  assert.equal(tags.size, 111)
  const index = read('src/ui/index.js')
  for (const tag of tags) assert.match(index, new RegExp(`/${tag.slice(7)}\\.js`), `index.js is missing ${tag}`)
  for (const file of ['README.md', 'llms.txt', 'site/lib/catalog.js', 'src/ui/index.d.ts']) {
    for (const tag of tags) assert.match(read(file), new RegExp(`\\b${tag}\\b`), `${file} is missing ${tag}`)
  }
})

test('gallery settings are attributes the component reads', () => {
  const source = components.map(f => readFileSync(new URL(`../src/ui/${f}`, import.meta.url), 'utf8')).join()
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

test('each component file loads alone and defines its own tag', () => {
  for (const f of components) {
    const text = readFileSync(new URL(`../src/ui/${f}`, import.meta.url), 'utf8'), tag = text.match(/(?:register|define)\('dither-([a-z]+)'/)?.[1]
    if (tag) assert.equal(`${tag}.js`, f)
    assert.doesNotMatch(text, /^import .*'\.\.\/index\.js'/m, `${f} pulls in the whole engine`)
  }
})

test('qr picks the right size and refuses text that does not fit', () => {
  for (const [length, size] of [[14, 21], [15, 25], [26, 25], [106, 41], [107, 45], [180, 53], [181, 57], [213, 57]]) assert.equal(qr('a'.repeat(length)).length, size, `${length} bytes`)
  assert.equal(qr('é'.repeat(8)).length, 25) // counts bytes, not letters
  assert.throws(() => qr('a'.repeat(214)), RangeError)
  assert.ok(qr('ink').flat().every(v => v === 0 || v === 1))
})

test('calendar dates reject days that do not exist, and months keep to their last day', () => {
  const iso = ms => new Date(ms).toISOString().slice(0, 10)
  assert.equal(iso(dayOf('1969-12-31')), '1969-12-31')
  for (const bad of ['2027-02-29', '2027-13-01', '27-1-1', '', null, '2027-01-01T00:00']) assert.ok(Number.isNaN(dayOf(bad)), String(bad))
  assert.equal(iso(addMonths(dayOf('2027-01-31'), 1)), '2027-02-28')
  assert.equal(iso(addMonths(dayOf('2028-02-29'), -12)), '2027-02-28')
  assert.equal(iso(addMonths(dayOf('2027-12-15'), 1)), '2028-01-15')
})

test('every scene has a file, and is listed in the docs and the gallery', async () => {
  const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
  const files = readdirSync(new URL('../src/ui/scenes/', import.meta.url)).map(f => f.replace('.js', '')).filter(f => f !== 'kit').sort()
  const { DitherScene } = await import('../src/ui/scene.js')
  assert.deepEqual([...DitherScene.places].sort(), files)
  assert.equal(files.length, 30)
  const shown = sections.flatMap(s => s.items).find(i => i[1].startsWith('<dither-scene'))[3].kind
  assert.deepEqual(shown, DitherScene.places)
  assert.deepEqual(Object.keys((await import('../site/lib/places.js')).PLACES).sort(), files)
  for (const f of files) {
    const place = (await import(`../src/ui/scenes/${f}.js`)).default
    assert.equal(typeof place.paint + typeof place.live, 'functionfunction', f)
    for (const doc of ['README.md', 'llms.txt']) assert.ok(read(doc).includes('`' + f + '`'), `${doc} is missing ${f}`)
  }
})

test('every shader has a file, four colours and a scene, and is listed in the docs, the gallery and the site', async () => {
  const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
  const files = readdirSync(new URL('../src/ui/shaders/', import.meta.url)).map(f => f.replace('.js', '')).sort()
  const { DitherShader } = await import('../src/ui/shader.js'), { SHADERS } = await import('../site/lib/shaders.js')
  assert.equal(files.length, 24)
  assert.deepEqual([...DitherShader.kinds].sort(), files)
  assert.deepEqual(Object.keys(SHADERS), DitherShader.kinds)
  assert.deepEqual(sections.flatMap(s => s.items).find(i => i[1].startsWith('<dither-shader'))[3].kind, DitherShader.kinds)
  for (const f of files) {
    const art = await DitherShader.load(f)
    assert.ok(art.colors.length === 4 && art.colors.every(c => /^#[0-9a-f]{6}$/.test(c)), f)
    assert.match(art.glsl, /vec3 scene\(vec2 p, float t\)/, f)
    for (const doc of ['README.md', 'llms.txt']) assert.ok(read(doc).includes('`' + f + '`'), `${doc} is missing ${f}`)
  }
  await assert.rejects(DitherShader.load('constructor'), /no shader/)
})

test('the design system page shows the real colours, classes and drawings', async () => {
  const css = readFileSync(new URL('../src/system.css', import.meta.url), 'utf8'), { PALETTES, PARTS, DRAWINGS, ICONS } = await import('../site/lib/system.js'), { ART, picture } = await import('../src/ui/art.js')
  for (const colors of Object.values(PALETTES)) assert.ok(css.includes(['field', 'hot', 'ink', 'cream', 'spark'].map((n, i) => `--dh-${n}: ${colors[i + 1]};`).join(' ')), colors[0])
  for (const [, , html] of PARTS) for (const name of html.match(/dh-[a-z]+/g) ?? []) assert.ok(css.includes('.' + name), name)
  assert.deepEqual([...Object.keys(DRAWINGS), ...ICONS].sort(), Object.keys(ART).sort())
  const p = picture('#o/.*+')
  assert.deepEqual([p.w, p.h, p.at(0, 0), p.at(1, 0), p.at(0, 1), p.at(1, 1), p.at(2, 1), p.at(9, 9)], [3, 2, 1, 2, 0, 3, 4, 0])
})

test('the prompt people copy stays short and points to the full reference', () => {
  const prompt = readFileSync(new URL('../PROMPT.md', import.meta.url), 'utf8')
  assert.ok(prompt.split(/\s+/).length < 150)
  assert.ok(prompt.includes('https://dheet.aliarain.com/llms.txt'))
})

test('every page has a picture to share', async () => {
  const { PLACES } = await import('../site/lib/places.js'), { SHADERS } = await import('../site/lib/shaders.js')
  for (const name of ['home', 'docs', 'components', 'system', 'studio', 'photos', 'scenery', 'shaders', ...Object.keys(PLACES).map(k => 'scenery-' + k), ...Object.keys(SHADERS).map(k => 'shaders-' + k)]) assert.ok(existsSync(new URL(`../site/public/share/${name}.jpg`, import.meta.url)), `run: node scripts/share.mjs ${name}`)
})

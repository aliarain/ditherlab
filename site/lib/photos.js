import { dither, defaults, presets, scenes, ALGORITHMS, SHAPES, MAX_COLORS } from 'dheet'
import 'dheet/ui/select'
import 'dheet/ui/slider'
import 'dheet/ui/check'

const $ = s => document.querySelector(s)
const fail = e => { console.error(e); $('#error').textContent = e.message.replace('dheet: ', '') }
const stage = $('#stage')
let state = { ...defaults, ...presets.bloom, hover: .35, morph: .9, ripple: .6 }
let lab
try { lab = dither(stage, state); lab.ready.catch(fail) } catch (e) { fail(e); throw e }

const groups = {
  Pattern: [
    ['algorithm', ALGORITHMS], ['shape', SHAPES],
    ['cell', 1, 40, .5], ['fill', .2, 1, .01], ['intensity', 0, 1.5, .01], ['grow'], ['glyphs', 'text'],
  ],
  Tone: [
    ['brightness', -.5, .5, .01], ['contrast', .2, 3, .01], ['gamma', .3, 3, .01], ['sharpen', 0, 3, .05], ['invert'], ['original'],
  ],
  Effects: [
    ['edge', 0, 1, .01], ['trail', 0, .99, .01], ['hover', 0, 1, .01], ['ripple', 0, 1, .01], ['morph', 0, 4, .1],
  ],
  Motion: [
    ['speed', 0, 4, .05], ['zoom', .3, 3, .01], ['sparkle', 0, .05, .001], ['paused'],
  ],
}
const names = { algorithm: 'Algorithm', cell: 'Cell size', grow: 'Size by tone', original: 'Source color', edge: 'Line drawing', trail: 'Ink trails', ripple: 'Click ripple', morph: 'Morph time', hover: 'Pointer push', paused: 'Pause' }
const title = k => names[k] ?? k[0].toUpperCase() + k.slice(1)

const form = $('#controls')
const inks = Object.assign(document.createElement('fieldset'), { innerHTML: '<legend>Paper and inks</legend><div class="inks"></div>' })
form.append(inks)
const inputs = {}
const worlds = [...Object.keys(scenes), 'camera']
let dropped
for (const [name, rows] of Object.entries(groups)) {
  const set = document.createElement('fieldset')
  set.innerHTML = `<legend>${name}</legend>`
  if (name === 'Pattern') rows.unshift(['source', worlds])
  for (const [key, a, b, step] of rows) {
    const row = document.createElement('label')
    row.append(title(key))
    const kind = Array.isArray(a) ? 'select' : a === undefined ? 'check' : a === 'text' ? 'text' : 'slider'
    const input = document.createElement(kind === 'text' ? 'input' : 'dither-' + kind)
    const attrs = { select: { options: a }, slider: { min: a, max: b, step }, text: { type: 'text' } }[kind] ?? {}
    if (kind === 'slider' || kind === 'check') attrs.label = title(key)
    for (const [k, v] of Object.entries(attrs)) input.setAttribute(k, v)
    input.oninput = () => {
      if (key === 'source' && input.value === 'your file') return update({ source: dropped })
      const v = kind === 'check' ? input.checked : input.value
      if (v !== '') update({ [key]: v })
    }
    row.append(input)
    if (kind === 'slider') row.append(document.createElement('output'))
    inputs[key] = input
    set.append(row)
  }
  form.append(set)
}

function drawInks() {
  const box = inks.querySelector('.inks')
  box.replaceChildren(...state.colors.map((c, i) => {
    const el = Object.assign(document.createElement('input'), { type: 'color', value: c })
    el.setAttribute('aria-label', i ? `Ink ${i}` : 'Paper')
    el.oninput = () => update({ colors: state.colors.with(i, el.value) })
    return el
  }))
  const step = (text, label, disabled, colors) => {
    const el = Object.assign(document.createElement('button'), { type: 'button', className: 'button', textContent: text, disabled })
    el.setAttribute('aria-label', label)
    el.onclick = () => { update({ colors: colors() }); drawInks() }
    return el
  }
  box.append(
    step('−', 'Remove darkest ink', state.colors.length <= 2, () => state.colors.slice(0, -1)),
    step('+', 'Add ink', state.colors.length >= MAX_COLORS, () => [...state.colors, state.colors.at(-1)]))
}

const luma = hex => [1, 3, 5].reduce((s, i, n) => s + parseInt(hex.slice(i, i + 2), 16) * [.299, .587, .114][n], 0) / 255
function theme() {
  const paper = state.colors[0], ink = state.colors.at(-1), dark = luma(paper) < .5
  document.documentElement.style.setProperty('--paper', paper)
  // Pull the ink towards black or white until UI text is readable on the paper.
  document.documentElement.style.setProperty('--ink', `color-mix(in oklab, ${ink} 45%, ${dark ? 'white' : 'black'})`)
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
}

/** Dark mode swaps the inks around when the paper does not match it. */
function suit() {
  if (luma(state.colors[0]) < .5 === (document.documentElement.dataset.theme === 'dark')) return
  const colors = state.colors.toReversed()
  // A bright ink is still too bright to be dark paper, so it is deepened
  if (luma(colors[0]) < .5 && luma(colors[0]) > .12) colors[0] = '#' + [1, 3, 5].map(i => Math.round(parseInt(colors[0].slice(i, i + 2), 16) * .22).toString(16).padStart(2, '0')).join('')
  update({ colors })
  drawInks()
}
addEventListener('theme', suit)

function sync() {
  const own = typeof state.source !== 'string', sources = [...worlds, ...own ? ['your file'] : []].join()
  if (inputs.source.getAttribute('options') !== sources) inputs.source.setAttribute('options', sources)
  for (const [key, input] of Object.entries(inputs)) {
    if (input.localName === 'dither-check') input.checked = state[key]
    else if (typeof state[key] !== 'object') input.value = state[key]
    if (input.localName === 'dither-slider') input.nextSibling.value = state[key]
  }
  if (own) inputs.source.value = 'your file'
  inputs.glyphs.parentElement.hidden = state.shape !== 'glyph'
  inputs.glyphs.parentElement.style.display = state.shape === 'glyph' ? '' : 'none'
}

function update(next) {
  $('#error').textContent = ''
  state = { ...state, ...next }
  const before = lab.ready
  try { lab.set(state) } catch (e) { return fail(e) }
  if (lab.ready !== before) lab.ready.catch(fail)
  theme()
  sync()
}

// Presets keep your own image; a scene is swapped for the preset's scene.
const nav = $('nav')
function choose(name) {
  const mine = typeof state.source !== 'string'
  update({ ...defaults, ...presets[name], hover: .35, morph: .9, ripple: .6, ...(mine && { source: state.source, fit: state.fit }) })
  drawInks()
  for (const b of nav.children) b.setAttribute('aria-pressed', b.dataset.name === name)
}
for (const name of Object.keys(presets)) {
  const b = document.createElement('button')
  b.dataset.name = name
  b.innerHTML = `<img alt=""><span>${name}</span>`
  b.onclick = () => choose(name)
  nav.append(b)
}
choose('bloom')

suit()

// One spare canvas makes every thumbnail, so the page holds two WebGL contexts, not eight.
{
  const c = document.createElement('canvas')
  c.style.cssText = 'position:fixed;left:0;top:0;width:200px;height:104px;visibility:hidden;pointer-events:none'
  document.body.append(c)
  const thumb = dither(c, { paused: true })
  for (const b of nav.children) {
    const p = { ...defaults, ...presets[b.dataset.name], paused: true }
    p.cell = Math.max(1, p.cell * .4)
    thumb.set(p)
    await thumb.ready
    b.querySelector('img').src = URL.createObjectURL(await thumb.snapshot())
  }
  thumb.destroy()
  c.remove()
}

let url
function open(file) {
  if (!file) return
  const kind = file.type.split('/')[0]
  if (kind !== 'image' && kind !== 'video') return fail(new Error('That file is not an image or a video.'))
  const el = kind === 'image' ? new Image() : Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true })
  if (url) URL.revokeObjectURL(url)
  el.src = url = URL.createObjectURL(file)
  if (kind === 'video') el.play().catch(() => {})
  dropped = el
  update({ source: el })
}
$('#file').onchange = e => open(e.target.files[0])
const main = $('main')
addEventListener('dragover', e => { e.preventDefault(); main.classList.add('drop') })
addEventListener('dragleave', e => { if (!e.relatedTarget) main.classList.remove('drop') })
addEventListener('drop', e => { e.preventDefault(); main.classList.remove('drop'); open(e.dataTransfer.files[0]) })

function code() {
  const own = typeof state.source !== 'string'
  const changed = Object.fromEntries(Object.entries({ ...state, ...(own && { source: '/your-file.jpg' }) })
    .filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(defaults[k]) || k === 'source'))
  return `import { dither } from 'dheet'\n\ndither(document.querySelector('canvas'), ${JSON.stringify(changed, null, 2)})`
}
async function copy(button, text) {
  const label = button.textContent
  try { await navigator.clipboard.writeText(await text()); button.textContent = 'Copied' } catch (e) { return fail(e) }
  setTimeout(() => button.textContent = label, 1200)
}
$('#code').onclick = e => copy(e.currentTarget, code)
$('#prompt').onclick = e => copy(e.currentTarget, async () => {
  const r = await fetch('/PROMPT.md')
  if (!r.ok) throw new Error('PROMPT.md did not load.')
  return `${await r.text()}\n## Starting look\n\nThe user tuned this in the playground. Start from it.\n\n\`\`\`js\n${code()}\n\`\`\`\n`
})
function save(blob, name) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name })
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
$('#png').onclick = async () => { try { save(await lab.snapshot(), 'dheet.png') } catch (e) { fail(e) } }
$('#svg').onclick = () => { try { save(new Blob([lab.svg()], { type: 'image/svg+xml' }), 'dheet.svg') } catch (e) { fail(e) } }
$('#video').onclick = async e => {
  const b = e.currentTarget, label = b.textContent
  b.disabled = true
  b.textContent = 'Recording'
  try { const v = await lab.record(5); save(v, v.type.includes('mp4') ? 'dheet.mp4' : 'dheet.webm') } catch (err) { fail(err) }
  b.disabled = false
  b.textContent = label
}

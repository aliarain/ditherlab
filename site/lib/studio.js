import { DitherScene, DitherShader, toast } from 'dheet/ui'
import { dither, defaults, scenes, ALGORITHMS, SHAPES } from 'dheet'
import { sections } from './catalog.js'
import { row, settings } from './panel.js'

const $ = q => document.querySelector(q)
const make = (tag, props = {}) => Object.assign(document.createElement(tag), props)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const desk = $('#desk'), board = $('#board'), side = $('#side'), frame = $('#frame'), list = $('#list')

/* Everything that can go on the board. How a piece grows: `font` pieces scale their text, `width` pieces find their own height, `box` pieces fill any size. */
const FONT = 'button hold badge menu tooltip radio pages tabs stepper spark countdown text flap copy'.split(' ')
const WIDTH = 'field select date accordion calendar frame scratch heat map marquee'.split(' ')
const SKIP = 'dialog toast reveal photo compare scene shader mirror'.split(' ') // need a page around them, or a photo of their own
const engine = { algorithm: ALGORITHMS, shape: SHAPES.filter(s => s !== 'number' && s !== 'glyph'), cell: [1, 30, .5], contrast: [.2, 3, .05], brightness: [-.5, .5, .01], invert: true }
const lab = attrs => `<dither-lab ${attrs} algorithm="bayer4" shape="square" cell="4" contrast="1" brightness="0" hover=".35" ripple=".6"></dither-lab>`
const parts = new Map()
const groups = [['Worlds', Object.keys(scenes).map(s => ({ key: 'world ' + s, name: s, html: lab(`source="${s}"`), stage: 'width:min(100%,380px);height:380px', spec: { source: Object.keys(scenes), ...engine }, grow: 'box' }))]]
groups.unshift(['Scenery', DitherScene.places.map(s => ({ key: 'scene ' + s, name: s, html: `<dither-scene kind="${s}"></dither-scene>`, stage: 'width:900px;height:420px', spec: { night: ['auto', 'on', 'off'], fade: [0, 1, .05, .45], focus: [0, 1, .05, .55], mono: true }, grow: 'box' }))])
groups.splice(1, 0, ['Shaders', DitherShader.kinds.map(s => ({ key: 'shader ' + s, name: s, html: `<dither-shader kind="${s}"></dither-shader>`, stage: 'width:600px;height:420px', spec: { shape: ['square', 'dot', 'glyph'], cell: [1, 24, 1, 3], speed: [0, 3, .1, 1], levels: [2, 16, 1, 4] }, grow: 'box' }))])
for (const s of sections) groups.push([s.title, s.items.filter(i => !i[7]).map(([, html, , spec, stage, , title]) => {
  const tag = html.match(/dither-([a-z]+)/)[1]
  return { key: title ?? 'dither-' + tag, name: (title ?? tag).replace('dither-', ''), tag, html, stage, spec, grow: FONT.includes(tag) ? 'font' : WIDTH.includes(tag) ? 'width' : 'box' }
}).filter(p => !SKIP.includes(p.tag))])
const picture = { key: 'image', name: 'image', html: lab(''), stage: '', spec: engine, grow: 'box', keep: true }
for (const p of [picture, ...groups.flatMap(g => g[1])]) { p.keep ??= p.stage.includes('min(100%,380px)'); parts.set(p.key, p) }

/* The design: plain data, so undo, saving and export all read the same thing */
const SIZES = { Page: [1200, 750], Square: [1080, 1080], Story: [1080, 1920], Banner: [1500, 500] }
const THEMES = [['#ffffff', '#2a35c9', '#ff6b3d'], ['#101430', '#e8ddff', '#ffb347'], ['#ffe9dc', '#a3222b', '#1d4ed8'], ['#eef3ea', '#1f5134', '#e0552b'], ['#f4d9ff', '#4b1670', '#e23a2e'], ['#160b08', '#ffb27a', '#ff4d2e'], ['#fffbe8', '#7a4a00', '#1c7c74'], ['#2a35c9', '#f3f1ff', '#ffb347'], ['#ff5a36', '#2b0a05', '#fff4e6'], ['#c8f04a', '#17230a', '#c81e5b']]
const it = (key, x, y, size, more) => ({ key, x, y, a: {}, ...size, ...more })
const STARTS = {
  Kyoto: { size: 'Page', theme: THEMES[0], items: [it('scene kyoto', 0, 210, { w: 1200, h: 540 }), it('dither-text', 64, 60, { f: 170 }, { a: { text: 'Slow days' } })] },
  Night: { size: 'Page', theme: THEMES[1], items: [it('dither-sky', 0, 0, { w: 1200, h: 520 }, { a: { hour: 3 } }), it('dither-city', 0, 420, { w: 1200, h: 330 }), it('dither-text', 70, 90, { f: 190 }, { a: { text: 'Good night' } }), it('dither-cat', 90, 338, { w: 290, h: 237 })] },
  Poster: { size: 'Square', theme: THEMES[8], items: [it('world bloom', 90, 90, { w: 900, h: 640 }), it('dither-text', 86, 790, { f: 172 }, { a: { text: 'BLOOM' } }), it('dither-stamp', 770, 770, { w: 230, h: 230 }, { a: { text: 'Open all summer, ' } })] },
  Dashboard: { size: 'Page', theme: THEMES[3], items: [it('dither-text', 60, 46, { f: 64 }, { a: { text: 'This month' } }), it('dither-tabs', 850, 56, { f: 20 }), it('dither-area', 60, 160, { w: 700, h: 280 }), it('dither-donut', 850, 150, { w: 290, h: 290 }), it('dither-bars', 60, 490, { w: 400, h: 200 }), it('dither-funnel', 500, 490, { w: 260, h: 200 }), it('dither-waveform', 820, 520, { w: 320, h: 130 })] },
  Blank: { size: 'Page', theme: THEMES[0], items: [] },
}
let design, chosen = null, trying = false, zoom = 1, past = [], future = []
const nodes = new Map() // item → its box on the board

const COLOR = /^#[0-9a-f]{6}$/i
/** Saved work can be old or damaged. Keep what makes sense. */
function clean(d) {
  if (!d || !SIZES[d.size] || !Array.isArray(d.items) || !d.theme?.every?.(c => COLOR.test(c)) || d.theme.length !== 3) return null
  return { ...d, items: d.items.filter(i => parts.has(i.key) && Number.isFinite(i.x) && Number.isFinite(i.y) && (i.w > 0 || i.f > 0)) }
}
function save() {
  try { localStorage.setItem('dheet-studio', JSON.stringify(design)) } catch { said('This design is too big to remember. Save a picture or the HTML before you leave.') }
}
const said = text => { $('#said').textContent = text; toast(text, { seconds: 3 }) }
/** Call after every finished change. */
function commit() {
  const now = JSON.stringify(design)
  if (now === past.at(-1)) return
  past.push(now)
  if (past.length > 60) past.shift()
  future = []
  save()
  buttons()
}
function buttons() { $('#undo').disabled = past.length < 2; $('#redo').disabled = !future.length }
function travel(from, to) {
  if (to === future ? past.length < 2 : !future.length) return
  to.push(from.pop())
  const at = design.items.indexOf(chosen)
  design = JSON.parse(past.at(-1))
  draw()
  choose(design.items[at] ?? null)
  save()
  buttons()
}
const undo = () => travel(past, future), redo = () => travel(future, past)

/* Putting pieces on the board */
/** The bare component for an item, sized and coloured. Used on the board and for the export. */
function build(item) {
  const part = parts.get(item.key), el = make('div', { innerHTML: part.html }).firstElementChild
  for (const [k, v] of Object.entries(item.a)) v === false ? el.removeAttribute(k) : el.setAttribute(k, v === true ? '' : v)
  if (item.text !== undefined) el.textContent = item.text
  el.removeAttribute('class')
  dress(el, item)
  return el
}
function dress(el, item) {
  const { grow } = parts.get(item.key), [paper, ink, accent] = design.theme.map((c, i) => item.c?.[i] ?? c)
  let css = grow === 'font' ? `font-size:${item.f}px;${item.key === 'dither-text' || item.key === 'dither-countdown' ? 'font-weight:700;' : ''}` : `width:${item.w}px;max-width:none;`
  if (grow === 'box') css += `height:${item.h}px;`
  if (item.key === 'dither-marquee') css += `font-size:${Math.round(item.w / 9)}px;font-weight:700;`
  if (item.c) css += `color:${ink};--dither-paper:${paper};--dither-accent:${accent};`
  el.style.cssText = css
  if (el.localName === 'dither-lab') { const now = `${paper},${ink}`; if (el.getAttribute('colors') !== now) el.setAttribute('colors', now) }
}
function place(item) {
  let box = nodes.get(item)
  if (!box) {
    box = make('div', { className: 'piece', tabIndex: 0 })
    box.setAttribute('role', 'group')
    box.ariaLabel = parts.get(item.key).name
    box.append(build(item))
    box.firstChild.inert = !trying
    nodes.set(item, box)
  } else dress(box.firstChild, item)
  box.style.left = item.x + 'px'
  box.style.top = item.y + 'px'
  return box
}
function draw() {
  nodes.clear()
  paint()
  board.replaceChildren(...design.items.map(place))
  fit()
}
function paint() {
  const [w, h] = SIZES[design.size], [paper, ink, accent] = design.theme
  board.style.width = w + 'px'; board.style.height = h + 'px'
  for (const [k, v] of Object.entries({ paper, ink, accent })) board.style.setProperty('--' + k, v)
  $('#empty').hidden = design.items.length > 0
  $('#empty').style.color = ink
  for (const box of nodes.values()) box.firstChild.wake?.()
}
function fit() {
  const [w, h] = SIZES[design.size], W = desk.clientWidth, H = desk.clientHeight, pad = W < 600 ? 12 : 36
  zoom = Math.min((W - pad * 2) / w, (H - pad * 2) / h)
  board.style.transform = `translate(${(W - w * zoom) / 2}px, ${(H - h * zoom) / 2}px) scale(${zoom})`
  outline()
}
new ResizeObserver(() => design && fit()).observe(desk)
function outline() {
  const box = nodes.get(chosen)
  frame.hidden = !box || trying
  if (frame.hidden) return
  const a = box.getBoundingClientRect(), d = desk.getBoundingClientRect()
  Object.assign(frame.style, { left: `${a.left - d.left - 4}px`, top: `${a.top - d.top - 4}px`, width: `${a.width + 8}px`, height: `${a.height + 8}px` })
}
const boxSizes = new ResizeObserver(outline) // text pieces change size after a setting does

function add(key, x, y, extra) {
  const part = parts.get(key), [W, H] = SIZES[design.size]
  if (part.html.startsWith('<dither-lab') && design.items.filter(i => parts.get(i.key).html.startsWith('<dither-lab')).length >= 8) return said('Eight worlds or images is the most one board can hold.')
  const item = { key, x: 0, y: 0, a: {}, ...extra }
  if (part.grow === 'font') item.f = { text: 120, countdown: 64, badge: 28, spark: 56 }[part.tag] ?? 20
  else if (!item.w) { // try it at its showcase size
    const probe = make('div', { className: 'piece', innerHTML: part.html })
    probe.style.cssText = 'width:560px;visibility:hidden'
    board.append(probe)
    const el = probe.firstElementChild
    el.style.cssText = part.stage.replace(/min\(46vh,360px\)/, '240px')
    if (!part.stage) el.style.width = '320px'
    const k = part.keep ? .75 : 1
    item.w = Math.round(el.offsetWidth * k); item.h = Math.round(el.offsetHeight * k)
    probe.remove()
  }
  design.items.push(item)
  const box = place(item)
  board.append(box)
  item.x = Math.round(clamp((x ?? W / 2) - box.offsetWidth / 2, 40 - box.offsetWidth, W - 40))
  item.y = Math.round(clamp((y ?? H / 2) - box.offsetHeight / 2, 40 - box.offsetHeight, H - 40))
  place(item)
  paint()
  choose(item)
  commit()
  box.focus({ preventScroll: true })
}
function choose(item) {
  if (chosen) boxSizes.disconnect()
  chosen = item
  if (item) boxSizes.observe(nodes.get(item))
  outline()
  inspect()
}
function remove() {
  if (!chosen) return
  const name = parts.get(chosen.key).name
  nodes.get(chosen).remove()
  nodes.delete(chosen)
  design.items.splice(design.items.indexOf(chosen), 1)
  choose(null)
  paint()
  commit()
  $('#said').textContent = `${name} removed`
}
function copy() {
  if (!chosen) return
  const { x, y, ...rest } = structuredClone(chosen), box = nodes.get(chosen), before = design.items.length
  if (rest.f) { // `add` sets a starting size, so put the real one back
    add(chosen.key, x + 24 + box.offsetWidth / 2, y + 24 + box.offsetHeight / 2, rest)
    if (design.items.length > before) { Object.assign(chosen, { f: rest.f, x: x + 24, y: y + 24 }); place(chosen); past.pop(); commit(); inspect() }
  } else add(chosen.key, x + 24 + box.offsetWidth / 2, y + 24 + box.offsetHeight / 2, rest)
}
function layer(by) {
  const all = design.items, i = all.indexOf(chosen), to = clamp(i + by, 0, all.length - 1)
  if (to === i) return
  all.splice(to, 0, all.splice(i, 1)[0])
  const box = nodes.get(chosen)
  by > 0 ? board.children[to].after(box) : board.children[to].before(box)
  commit()
}

/* Dragging */
/** Follow one pointer until it lets go. */
function follow(e, move, done) {
  const stop = new AbortController(), on = { signal: stop.signal }, id = e.pointerId
  addEventListener('pointermove', n => { if (n.pointerId === id) move(n) }, on)
  for (const type of ['pointerup', 'pointercancel']) addEventListener(type, n => { if (n.pointerId === id) { stop.abort(); done(n, type === 'pointercancel') } }, on)
}
let guides = []
/** Pull a moving piece to the edges and centres of the board and the other pieces. */
function snap(item, x, y, free) {
  guides.forEach(g => g.remove()); guides = []
  if (free) return [x, y]
  const me = nodes.get(item), [W, H] = SIZES[design.size], reach = 7 / zoom, out = [x, y]
  const others = design.items.filter(i => i !== item).map(i => nodes.get(i))
  for (const axis of [0, 1]) {
    const size = axis ? me.offsetHeight : me.offsetWidth, full = axis ? H : W
    const marks = [0, full / 2, full, ...others.flatMap(o => { const a = axis ? o.offsetTop : o.offsetLeft, s = axis ? o.offsetHeight : o.offsetWidth; return [a, a + s / 2, a + s] })]
    let best = reach, mark
    for (const m of marks) for (const part of [0, size / 2, size]) {
      const d = Math.abs([x, y][axis] + part - m)
      if (d < best) { best = d; mark = m; out[axis] = m - part }
    }
    if (mark === undefined) continue
    const g = make('div', { className: 'guide' }), b = board.getBoundingClientRect(), d = desk.getBoundingClientRect()
    g.style.cssText = axis ? `left:${b.left - d.left}px;width:${b.width}px;height:1px;top:${b.top - d.top + mark * zoom}px` : `top:${b.top - d.top}px;height:${b.height}px;width:1px;left:${b.left - d.left + mark * zoom}px`
    desk.append(g)
    guides.push(g)
  }
  return out
}
desk.addEventListener('pointerdown', e => {
  if (trying || e.button) return
  if (e.target.closest('#frame button')) return
  const box = e.target.closest('.piece'), item = design.items.find(i => nodes.get(i) === box)
  if (!item) { choose(null); return }
  if (item !== chosen) choose(item)
  const { x, y } = item
  let moved = false
  follow(e, n => {
    const dx = n.clientX - e.clientX, dy = n.clientY - e.clientY
    if (!moved && Math.hypot(dx, dy) < 3) return
    moved = true;
    [item.x, item.y] = snap(item, x + dx / zoom, y + dy / zoom, n.altKey).map(Math.round)
    place(item)
    outline()
  }, () => { snap(item, 0, 0, true); if (moved) commit() })
})
frame.firstElementChild.addEventListener('pointerdown', e => {
  e.preventDefault()
  const item = chosen, box = nodes.get(item), { grow, keep } = parts.get(item.key), { w, h, f } = item, wide = box.offsetWidth, tall = box.offsetHeight
  follow(e, n => {
    const dx = (n.clientX - e.clientX) / zoom, dy = (n.clientY - e.clientY) / zoom
    const k = Math.max((wide + dx) / wide, (tall + dy) / tall)
    if (grow === 'font') item.f = clamp(Math.round(f * k), 8, 600)
    else if (grow === 'width') item.w = Math.round(clamp(w + dx, 60, 3000))
    else if (keep !== n.shiftKey) { const s = Math.max(k, 24 / Math.min(w, h)); item.w = Math.round(w * s); item.h = Math.round(h * s) }
    else { item.w = Math.round(clamp(w + dx, 24, 3000)); item.h = Math.round(clamp(h + dy, 24, 3000)) }
    place(item)
    outline()
  }, commit)
})
/** From the shelf: press and drag onto the board, or just click to add it in the middle. */
function shelfDrag(e, tile, key) {
  if (e.button) return
  let ghost
  follow(e, n => {
    if (!ghost) {
      if (Math.hypot(n.clientX - e.clientX, n.clientY - e.clientY) < 6) return
      ghost = make('div', { id: 'ghost' })
      ghost.append(tile.firstChild.cloneNode(true))
      document.body.append(ghost)
    }
    ghost.style.left = n.clientX - 52 + 'px'
    ghost.style.top = n.clientY - 36 + 'px'
  }, (n, cancelled) => {
    if (!ghost) return
    ghost.remove()
    tile.dragged = true // the click that follows is the end of this drag
    setTimeout(() => { tile.dragged = false })
    const d = desk.getBoundingClientRect(), b = board.getBoundingClientRect()
    if (cancelled || n.clientX < d.left || n.clientX > d.right || n.clientY < d.top || n.clientY > d.bottom) return
    add(key, (n.clientX - b.left) / zoom, (n.clientY - b.top) / zoom)
  })
}

/* Keyboard */
board.addEventListener('focusin', e => {
  if (trying) return
  const item = design.items.find(i => nodes.get(i) === e.target)
  if (item && item !== chosen) choose(item)
})
addEventListener('keydown', e => {
  const typing = e.composedPath()[0].matches?.('input, textarea')
  const cmd = e.metaKey || e.ctrlKey, key = e.key.toLowerCase()
  if (typing || trying && key !== 'escape') return
  const step = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[key]
  const act = cmd && key === 'z' ? e.shiftKey ? redo : undo : cmd && key === 'y' ? redo : cmd && key === 'd' ? copy
    : board.contains(document.activeElement) && (key === 'delete' || key === 'backspace') ? remove
    : step && board.contains(document.activeElement) && chosen ? () => { const n = e.shiftKey ? 10 : 1; chosen.x += step[0] * n; chosen.y += step[1] * n; place(chosen); outline(); commit() }
    : key === 'escape' ? () => trying ? tryIt(false) : choose(null) : null
  if (!act) return
  if (key !== 'escape') e.preventDefault()
  act()
})

/* The right side */
const button = (text, onclick, props) => make('button', { type: 'button', className: 'plain', textContent: text, onclick, ...props })
/** Sliders send many small changes. Undo should take them back in one step. */
let later
const soon = () => { clearTimeout(later); later = setTimeout(commit, 400) }
function inspect() {
  clearTimeout(later)
  if (past.length) commit()
  const box = make('div', { className: 'settings' })
  if (!chosen) {
    const themes = make('div', { className: 'themes' })
    THEMES.forEach((t, i) => {
      const b = make('button', { type: 'button', ariaLabel: `Colours ${i + 1}`, onclick: () => { design.theme = [...t]; recolour(); commit(); inspect() } })
      b.style.background = `linear-gradient(135deg, ${t[0]} 50%, ${t[1]} 50% 82%, ${t[2]} 82%)`
      themes.append(b)
    })
    row(box, 'size', Object.keys(SIZES), design.size, v => { design.size = v; paint(); fit(); commit() });
    ['paper', 'ink', 'accent'].forEach((name, i) => row(box, name, 'color', design.theme[i], v => { design.theme[i] = v; recolour(); soon() }))
    const starts = make('div', { className: 'acts' })
    starts.append(...Object.keys(STARTS).map(n => button(n, () => { design = structuredClone(STARTS[n]); chosen = null; draw(); choose(null); commit() })))
    side.replaceChildren(make('h2', { textContent: 'Board' }), themes, box, make('h2', { textContent: 'Start from' }), starts, make('p', { textContent: 'Click a piece to change it. Hold Alt while dragging to turn off snapping.' }))
    return
  }
  const item = chosen, part = parts.get(item.key), el = () => nodes.get(item).firstChild
  const write = (k, v) => { item.a[k] = v; v === false ? el().removeAttribute(k) : el().setAttribute(k, v === true ? '' : v); outline(); soon() }
  // Plain words between the tags can be edited too
  if (!el().firstElementChild && el().textContent.trim()) row(box, 'text', 'text', el().textContent, v => { item.text = v; el().textContent = v; soon() })
  settings(box, part.spec, k => el().getAttribute(k), write)
  if (part.spec !== engine && !part.spec.cell) {
    row(box, 'cell', [1, 20, .5], el().getAttribute('cell') ?? el().constructor.cell ?? 3, v => write('cell', v))
    if (!/^(scene|shader) /.test(item.key)) row(box, 'dots', 'check', el().getAttribute('shape') === 'dot', v => write('shape', v && 'dot'))
  }
  if (item.key.startsWith('shader ')) { // these bring their own four colours
    const rows = box.appendChild(make('div', { className: 'settings' }))
    DitherShader.load(item.key.slice(7)).then(({ colors }) => {
      const now = item.a.colors?.split(',') ?? [...colors]
      ;['background', 'ink 1', 'ink 2', 'ink 3'].forEach((name, i) => row(rows, name, 'color', now[i], v => { now[i] = v; write('colors', now.join()) }))
    })
  } else ['paper', 'ink', 'accent'].forEach((name, i) => row(box, name, 'color', item.c?.[i] ?? design.theme[i], v => { item.c ??= [...design.theme]; item.c[i] = v; place(item); el().wake?.(); soon() }))
  const acts = make('div', { className: 'acts' })
  acts.append(button('Forward', () => layer(1)), button('Back', () => layer(-1)), button('Duplicate', copy), button('Delete', remove))
  if (item.c) acts.append(button('Use board colours', () => { delete item.c; place(item); el().wake?.(); commit(); inspect() }))
  side.replaceChildren(make('h2', { textContent: part.name[0].toUpperCase() + part.name.slice(1) }), box, acts)
}
function recolour() { for (const i of design.items) place(i); paint() }
function tryIt(on) {
  trying = on
  $('#try').ariaPressed = String(on)
  board.classList.toggle('trying', on)
  for (const box of nodes.values()) { box.firstChild.inert = !on; box.tabIndex = on ? -1 : 0 }
  outline()
}
$('#try').onclick = () => tryIt(!trying)
$('#undo').onclick = undo
$('#redo').onclick = redo

/* Your own images */
async function addImage(file, x, y) {
  if (!file?.type.startsWith('image/')) return said('That file is not an image.')
  let bitmap
  try { bitmap = await createImageBitmap(file) } catch { return said('This image could not be opened.') }
  const k = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height)), c = make('canvas', { width: Math.round(bitmap.width * k), height: Math.round(bitmap.height * k) }), g = c.getContext('2d')
  g.fillStyle = '#fff' // see-through parts would turn black
  g.fillRect(0, 0, c.width, c.height)
  g.drawImage(bitmap, 0, 0, c.width, c.height)
  const s = Math.min(1, 520 / Math.max(c.width, c.height))
  add('image', x, y, { w: Math.round(c.width * s), h: Math.round(c.height * s), a: { source: c.toDataURL('image/jpeg', .85) } })
}
$('#file').onchange = e => { addImage(e.target.files[0]); e.target.value = '' }
addEventListener('dragover', e => { if (e.dataTransfer?.types.includes('Files')) { e.preventDefault(); desk.classList.add('drop') } })
addEventListener('dragleave', e => { if (!e.relatedTarget) desk.classList.remove('drop') })
addEventListener('drop', e => {
  e.preventDefault()
  desk.classList.remove('drop')
  const b = board.getBoundingClientRect()
  if (e.dataTransfer.files[0]) addImage(e.dataTransfer.files[0], (e.clientX - b.left) / zoom, (e.clientY - b.top) / zoom)
})
addEventListener('paste', e => { const f = [...e.clipboardData.files][0]; if (f) addImage(f) })

/* Taking it with you */
function html() {
  const [w, h] = SIZES[design.size], [paper, ink, accent] = design.theme, used = new Set()
  const body = design.items.map(item => {
    const el = build(item)
    used.add(el.localName === 'dither-lab' ? 'dheet' : `dheet/ui/${el.localName.slice(7)}`)
    if (item.key === 'image') el.setAttribute('source', '/your-image.jpg')
    el.style.cssText = `position:absolute;left:${item.x}px;top:${item.y}px;${el.style.cssText}`
    return '  ' + el.outerHTML.replaceAll('=""', '')
  }).join('\n')
  return `<script type="module">\n${[...used].map(u => `import '${u}'`).join('\n')}\n<\/script>\n\n<div style="position:relative;overflow:hidden;width:${w}px;height:${h}px;font-size:20px;background:${paper};color:${ink};--dither-paper:${paper};--dither-accent:${accent}">\n${body}\n</div>`
}
$('#html').onclick = async () => {
  try { await navigator.clipboard.writeText(html()); said('HTML copied') } catch { said('The browser did not allow copying.') }
}
/** Draw the board into one picture: every canvas, box and line of text, in the order the page shows them. */
function photograph(scale) {
  const [W, H] = SIZES[design.size], out = make('canvas', { width: W * scale, height: H * scale }), g = out.getContext('2d')
  const origin = board.getBoundingClientRect()
  const at = r => [(r.left - origin.left) / zoom, (r.top - origin.top) / zoom, r.width / zoom, r.height / zoom]
  g.scale(scale, scale)
  g.fillStyle = design.theme[0]
  g.fillRect(0, 0, W, H)
  g.imageSmoothingEnabled = false
  const write = (text, s, x, y, h) => {
    g.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`
    g.fillStyle = s.color
    if ('letterSpacing' in g) g.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing
    const m = g.measureText(text)
    g.fillText(text, x, y + (h - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent)
  }
  const visit = (node, s) => {
    if (node.nodeType === 3) {
      if (!node.data.trim() || s.visibility === 'hidden') return
      const range = document.createRange()
      let line = '', first
      const flush = () => { if (line.trim()) write(line, s, first[0], first[1], first[3]); line = ''; first = null }
      for (let i = 0; i < node.length; i++) {
        range.setStart(node, i); range.setEnd(node, i + 1)
        const r = range.getClientRects()[0]
        if (!r) continue
        const b = at(r)
        if (first && Math.abs(b[1] - first[1]) > 2) flush()
        first ??= b
        line += node.data[i]
      }
      flush()
      return
    }
    if (node.nodeType !== 1) return
    const style = getComputedStyle(node)
    if (style.display === 'none' || +style.opacity === 0) return
    const [x, y, w, h] = at(node.getBoundingClientRect()), alpha = g.globalAlpha
    g.globalAlpha *= +style.opacity
    if (style.visibility !== 'hidden' && node.localName !== 'slot') {
      if (!/, 0\)$|transparent/.test(style.backgroundColor)) { g.fillStyle = style.backgroundColor; g.fillRect(x, y, w, h) }
      for (const [side, a] of [['Top', [x, y, w, 0]], ['Bottom', [x, y + h, w, 0]], ['Left', [x, y, 0, h]], ['Right', [x + w, y, 0, h]]]) {
        const t = parseFloat(style[`border${side}Width`])
        if (!t || style[`border${side}Style`] === 'none') continue
        g.fillStyle = style[`border${side}Color`]
        g.fillRect(a[0] - (side === 'Right' ? t : 0), a[1] - (side === 'Bottom' ? t : 0), a[2] || t, a[3] || t)
      }
      if (node.localName === 'canvas' && node.width && node.height) {
        node.getRootNode().host?.instance?.snapshot().catch(() => {}) // WebGL forgets its picture, so draw it again now
        g.drawImage(node, x, y, w, h)
      }
      if (node.matches('input, textarea')) {
        const words = node.value || node.placeholder
        if (!node.value) g.globalAlpha *= .65
        if (words) write(words, style, x + parseFloat(style.paddingLeft), y + (node.matches('textarea') ? parseFloat(style.paddingTop) : 0), node.matches('textarea') ? parseFloat(style.lineHeight) || 30 : h)
      }
    }
    if (!node.matches('input, textarea')) {
      const kids = node.localName === 'slot' && node.assignedNodes().length ? node.assignedNodes() : (node.shadowRoot ?? node).childNodes
      for (const kid of kids) visit(kid, kid.nodeType === 3 ? getComputedStyle(kid.parentElement ?? node) : null)
    }
    g.globalAlpha = alpha
  }
  for (const box of board.children) visit(box)
  return out
}
$('#png').onclick = () => {
  photograph(Math.min(2, Math.max(1, Math.round(devicePixelRatio)))).toBlob(blob => {
    if (!blob) return said('The picture could not be made.')
    const a = make('a', { href: URL.createObjectURL(blob), download: 'dheet.png' })
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  })
}

/* The shelf */
const tiles = []
for (const [title, items] of groups) {
  const grid = make('div', { className: 'tiles' })
  for (const p of items) {
    const t = make('button', { type: 'button', className: 'tile' }), art = make('i')
    art.inert = true
    t.append(art, make('span', { textContent: p.name }))
    t.onpointerdown = e => { t.dragged = false; shelfDrag(e, t, p.key) }
    t.onclick = () => { if (!t.dragged) add(p.key) }
    grid.append(t)
    tiles.push({ t, p, art, words: `${p.name} ${title}`.toLowerCase() })
  }
  list.append(make('h2', { textContent: title }), grid)
}
$('#shelf input').oninput = e => {
  const q = e.target.value.trim().toLowerCase()
  for (const { t, words } of tiles) t.hidden = !words.includes(q)
  for (const grid of list.querySelectorAll('.tiles')) grid.hidden = grid.previousSibling.hidden = ![...grid.children].some(t => !t.hidden)
}

design = clean(JSON.parse(localStorage.getItem('dheet-studio') ?? 'null')) ?? structuredClone(STARTS.Kyoto)
draw()
choose(null)
commit()
globalThis.studio = { get design() { return design }, html, photograph } // for tests and tinkering in the console

// Small live previews, made when their tile comes near the screen
const previews = new IntersectionObserver(list => {
  for (const { isIntersecting, target } of list) {
    if (!isIntersecting) continue
    previews.unobserve(target)
    const { p, art } = tiles.find(x => x.t === target)
    if (p.html.startsWith('<dither-lab')) worlds = worlds.then(() => world(p, art)).catch(console.error)
    else preview(p, art)
  }
}, { scrollMargin: '300px' })
/** Text pieces are shrunk, the rest are drawn at the small size so their cells stay crisp. */
function preview(p, art) {
  art.innerHTML = p.html
  const el = art.firstElementChild
  if (p.grow === 'box') { el.style.cssText = `width:${p.keep ? 68 : 100}px;height:68px`; el.setAttribute('cell', 1); el.removeAttribute('labels') }
  else {
    el.style.cssText = p.stage.includes('font-size') ? 'font-size:56px;font-weight:700' : p.grow === 'width' ? 'width:240px' : ''
    const k = Math.min(1, 100 / el.offsetWidth, 68 / el.offsetHeight)
    el.style.cssText += `;position:absolute;left:50%;top:50%;max-width:none;transform:translate(-50%,-50%) scale(${k})`
  }
}
// One spare canvas draws every world in turn, so the shelf uses a single WebGL context
let worlds = Promise.resolve(), thumb
async function world(p, art) {
  if (!thumb) {
    const c = make('canvas')
    c.style.cssText = 'position:fixed;left:0;top:0;width:104px;height:72px;visibility:hidden;pointer-events:none'
    document.body.append(c)
    thumb = dither(c, { ...defaults, paused: true })
  }
  thumb.set({ source: p.name, algorithm: 'bayer4', cell: 1.5, colors: ['#ffffff', '#2a35c9'] })
  await thumb.ready
  art.append(make('img', { alt: '', src: URL.createObjectURL(await thumb.snapshot()) }))
}
for (const { t } of tiles) previews.observe(t)

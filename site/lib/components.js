import { dissolve, toast } from 'dheet/ui'
import { sections } from './catalog.js'
import { row, settings } from './panel.js'

const $ = q => document.querySelector(q)
const key = name => name.replace('()', '').replace(' ', '-')
const make = (tag, props = {}) => Object.assign(document.createElement(tag), props)

// A test photo drawn here, so the page needs no image files
const photo = make('canvas', { width: 800, height: 600 }), x = photo.getContext('2d')
const wall = x.createLinearGradient(0, 0, 800, 430)
wall.addColorStop(0, '#f6e3b0'); wall.addColorStop(1, '#c99b3f')
x.fillStyle = wall; x.fillRect(0, 0, 800, 430)
x.fillStyle = '#8a4513'; x.fillRect(0, 430, 800, 170)
x.fillStyle = 'rgb(0 0 0 / .4)'; x.beginPath(); x.ellipse(450, 500, 230, 34, 0, 0, 7); x.fill()
const ball = x.createRadialGradient(330, 200, 20, 400, 290, 240)
ball.addColorStop(0, '#fff'); ball.addColorStop(.4, '#2a9d8f'); ball.addColorStop(1, '#06302b')
x.fillStyle = ball; x.beginPath(); x.arc(400, 290, 210, 0, 7); x.fill()
const picture = photo.toDataURL('image/jpeg', .9)
const live = html => html.replaceAll('PHOTO', picture)

// In dark mode a light section turns into its own dark version: paper made from the ink, ink made from the paper
const blend = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')
const light = c => [1, 3, 5].reduce((s, i, n) => s + parseInt(c.slice(i, i + 2), 16) * [.299, .587, .114][n], 0) > 128
const look = s => document.documentElement.dataset.theme !== 'dark' || !light(s.paper) ? s
  : { paper: blend(s.ink, '#05060f', .8), ink: blend(s.paper, s.ink, .16), accent: light(s.accent) ? s.accent : blend(s.accent, '#ffffff', .35) }
const wear = (el, s) => { for (const k of ['paper', 'ink', 'accent']) el.style.setProperty('--' + k, look(s)[k]) }

const pieces = []
const nav = $('nav'), main = $('main')
for (const s of sections) {
  const el = make('section', { id: s.title.toLowerCase() })
  wear(el, s)
  el.append(make('h2', { textContent: s.title }), make('div', { className: 'wall' }))
  nav.append(make('a', { href: '#' + el.id, textContent: s.title }))
  for (const [w, html, about, settings, stage, wallHtml, title, code] of s.items) {
    const name = title ?? html.match(/dither-[a-z]+/)[0]
    const f = make('figure', { innerHTML: live(wallHtml ?? html) }), cap = make('figcaption'), open = make('button', { type: 'button', textContent: name })
    f.dataset.w = w
    f.style.setProperty('--w', w)
    const piece = { name, html, about, settings, stage, code, s, f, words: `${name} ${about} ${s.title}`.toLowerCase() }
    open.onclick = () => { location.hash = key(name) }
    pieces.push(piece)
    cap.append(open)
    f.append(cap)
    el.lastChild.append(f)
  }
  main.append(el)
}
$('#total').textContent = new Set(pieces.filter(p => p.name.startsWith('dither-')).map(p => p.name.split(' ')[0])).size
const find = make('input', { type: 'search', placeholder: 'Find a component' })
find.ariaLabel = 'Find a component'
find.oninput = () => {
  const q = find.value.trim().toLowerCase()
  for (const p of pieces) p.f.hidden = !p.words.includes(q)
  for (const s of main.children) s.hidden = !s.querySelector('figure:not([hidden])')
  $('#none').hidden = pieces.some(p => !p.f.hidden)
}
nav.append(find)

// Inspector. The address holds the open component, so a link to one can be shared.
const box = $('dialog'), stage = $('#stage'), panel = $('#settings')
let current, piece
function showCode() {
  if (current.code) { $('#code').textContent = current.code; return }
  const el = piece.cloneNode(true)
  el.removeAttribute('style')
  el.removeAttribute('tabindex') // added by the component itself
  for (const a of [...el.attributes]) if (a.value === picture) el.setAttribute(a.name, '/your-photo.jpg')
  const colors = ['ink', 'paper', 'accent'].filter(k => current[k]), css = { ink: 'color', paper: '--dither-paper', accent: '--dither-accent' }
  if (colors.length) el.setAttribute('style', colors.map(k => `${css[k]}: ${current[k]}`).join('; '))
  const used = new Set([el, ...stage.querySelectorAll('*')].map(e => e.localName).filter(n => n.startsWith('dither-')))
  const imports = [...used].map(n => `import 'dheet/ui/${n.slice(7)}'`).join('\n')
  const rest = [...stage.children].slice(1).map(e => '\n' + e.outerHTML).join('')
  $('#code').textContent = `${imports}\n\n` + (el.outerHTML + rest).replaceAll('=""', '')
}
function show(p) {
  current = { ...p, ink: null, paper: null, accent: null }
  wear(box, p.s)
  stage.innerHTML = live(p.html)
  piece = stage.firstElementChild
  piece.style.cssText += ';' + p.stage
  $('#name').textContent = p.name
  $('#about').textContent = p.about
  panel.replaceChildren()
  const then = change => v => { change(v); showCode() }
  const write = (k, v) => { v === false ? piece.removeAttribute(k) : piece.setAttribute(k, v === true ? '' : v); showCode() }
  settings(panel, p.settings, k => piece.getAttribute(k), write)
  if (!p.code) {
    row(panel, 'cell', [1, 14, .5], piece.constructor.cell ?? 3, v => write('cell', v))
    if (!['dither-compare', 'dither-scene', 'dither-shader'].includes(p.name)) row(panel, 'dots', 'check', false, v => write('shape', v && 'dot'))
    if (p.name !== 'dither-shader') for (const k of ['ink', 'paper', 'accent']) row(panel, k, 'color', look(p.s)[k], then(v => { current[k] = v; box.style.setProperty('--' + k, v); piece.wake?.() }))
  }
  showCode()
}
function route() {
  const name = location.hash.slice(1), p = pieces.find(p => key(p.name) === name)
  if (!p) { if (box.open) box.close(); return }
  show(p)
  if (!box.open) box.showModal()
}
const step = by => { location.hash = key(pieces[(pieces.findIndex(p => p.name === current.name) + by + pieces.length) % pieces.length].name) }
$('#prev').onclick = () => step(-1)
$('#next').onclick = () => step(1)
$('#close').onclick = () => box.close()
box.onclose = () => {
  stage.replaceChildren()
  history.replaceState(null, '', location.pathname + location.search)
  current.f.querySelector('figcaption button').focus()
}
$('#copy').onclick = async e => {
  const b = e.currentTarget
  try { await navigator.clipboard.writeText($('#code').textContent); b.textContent = 'Copied' }
  catch { getSelection().selectAllChildren($('#code')); b.textContent = 'Press Cmd or Ctrl + C' }
  setTimeout(() => b.textContent = 'Copy code', 1600)
}
addEventListener('hashchange', route)
addEventListener('theme', () => {
  sections.forEach((s, i) => wear(main.children[i], s))
  for (const el of document.querySelectorAll('main *')) el.wake?.()
  if (box.open) show(current)
})
route()

document.addEventListener('click', e => {
  if (e.target.closest('.bread')) toast('Your changes are saved')
  if (!e.target.closest('.wipe')) return
  const home = box.open ? box : e.target.closest('section'), dark = home.dataset.dark = home.dataset.dark ? '' : '1'
  dissolve(() => {
    home.style.setProperty('--paper', dark ? '#0d2b28' : '#fffbe8')
    home.style.setProperty('--ink', dark ? '#f7e3b0' : '#7a4a00')
    for (const el of home.querySelectorAll('*')) el.wake?.()
  }, { color: '#1c7c74' })
})
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let n = 1284
  setInterval(() => main.querySelector('.count').setAttribute('text', (n += 37 + n % 91).toLocaleString('en')), 2600)
  setInterval(() => { main.querySelector('dither-voice').level = (Math.max(0, Math.sin(performance.now() / 700)) * Math.random()).toFixed(2) }, 120)
}

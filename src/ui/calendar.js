import { DitherElement, clamp, noise } from './base.js'

const DAY = 864e5
const iso = ms => new Date(ms).toISOString().slice(0, 10)
/** "2027-01-31" as UTC milliseconds, or NaN when there is no such day. */
export const dayOf = text => { const ms = /^\d{4}-\d\d-\d\d$/.test(text ?? '') ? Date.parse(text) : NaN; return !Number.isNaN(ms) && iso(ms) === text ? ms : NaN }
const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) }
/** The same day `n` months away, or the last day of that month when it is shorter. */
export function addMonths(ms, n) {
  const d = new Date(ms), y = d.getUTCFullYear(), m = d.getUTCMonth() + n
  return Date.UTC(y, m, Math.min(d.getUTCDate(), new Date(Date.UTC(y, m + 1, 0)).getUTCDate()))
}

/** A month to pick a day from. Dates are text like 2027-01-31. Fires `change`. */
export class DitherCalendar extends DitherElement {
  static attrs = ['value', 'min', 'max', 'lang']
  static css = `:host { display: inline-block; width: 308px; font-variant-numeric: tabular-nums; } header { position: relative; display: flex; align-items: center; } h3 { flex: 1; margin: 0; font: inherit; font-weight: 600; text-align: center; }
    button { all: unset; box-sizing: border-box; width: 44px; height: 44px; text-align: center; cursor: pointer; } button:disabled { opacity: .35; cursor: default; } button:focus-visible { outline: 2px solid; outline-offset: -4px; }
    table { position: relative; width: 100%; border-collapse: collapse; table-layout: fixed; } th, td { padding: 0; text-align: center; } th { height: 32px; font-size: .8em; font-weight: 400; } td button { display: block; width: 100%; } [aria-selected=true] { color: var(--dither-paper, #fff); }`
  static html = '<canvas></canvas><header><button type="button" aria-label="Previous month">‹</button><h3 aria-live="polite"></h3><button type="button" aria-label="Next month">›</button></header><table role="grid"><thead></thead><tbody></tbody></table>'
  get value() { return Number.isNaN(dayOf(this.getAttribute('value'))) ? '' : this.getAttribute('value') }
  set value(v) { v ? this.setAttribute('value', v) : this.removeAttribute('value') }
  get range() { return [dayOf(this.getAttribute('min')), dayOf(this.getAttribute('max'))].map((v, i) => Number.isNaN(v) ? [-864e13, 864e13][i] : v) }
  mounted() {
    this.changed()
    const [back, next] = this.shadowRoot.querySelectorAll('header button')
    back.addEventListener('click', () => this.go(addMonths(this.day, -1)))
    next.addEventListener('click', () => this.go(addMonths(this.day, 1)))
    const table = this.$('table')
    table.addEventListener('click', e => {
      const b = e.target.closest('button')
      if (!b) return
      this.value = b.dataset.day
      this.dispatchEvent(new Event('change', { bubbles: true }))
    })
    table.addEventListener('keydown', e => {
      const d = this.day, week = (new Date(d).getUTCDay() - this.first + 7) % 7, side = this.matches(':dir(rtl)') ? -1 : 1
      const to = { ArrowLeft: d - DAY * side, ArrowRight: d + DAY * side, ArrowUp: d - 7 * DAY, ArrowDown: d + 7 * DAY, Home: d - week * DAY, End: d + (6 - week) * DAY, PageUp: addMonths(d, e.shiftKey ? -12 : -1), PageDown: addMonths(d, e.shiftKey ? 12 : 1) }[e.key]
      if (to === undefined) return
      e.preventDefault()
      this.go(to, true)
    })
  }
  changed(name) { this.go(this.value && (!name || name === 'value') ? dayOf(this.value) : this.day ?? today()) }
  /** Show the month that holds a day, and make it the day the arrow keys start from. */
  go(ms, focus) {
    const [min, max] = this.range, day = this.day = clamp(ms, min, max), d = new Date(day), start = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)
    const lang = this.closest('[lang]')?.lang || undefined, say = options => new Intl.DateTimeFormat(lang, { timeZone: 'UTC', ...options })
    const place = new Intl.Locale(lang ?? navigator.language)
    this.first = ((place.getWeekInfo?.() ?? place.weekInfo)?.firstDay ?? 1) % 7
    if (this.month !== undefined && this.month !== start) this.v.turn = 1
    this.month = start
    const lead = (new Date(start).getUTCDay() - this.first + 7) % 7, count = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
    this.$('h3').textContent = say({ month: 'long', year: 'numeric' }).format(day)
    this.$('table').ariaLabel = this.getAttribute('label') ?? this.$('h3').textContent
    const tr = cells => { const r = document.createElement('tr'); r.append(...cells); return r }
    const short = say({ weekday: 'narrow' }), long = say({ weekday: 'long' }), full = say({ dateStyle: 'full' }), number = new Intl.NumberFormat(lang, { useGrouping: false })
    this.$('thead').replaceChildren(tr(Array.from({ length: 7 }, (_, i) => { // 4 January 1970 was a Sunday
      const at = (3 + this.first + i) * DAY
      return Object.assign(document.createElement('th'), { scope: 'col', textContent: short.format(at), abbr: long.format(at) })
    })))
    const now = today()
    // Always six rows, so the arrows stay under the pointer
    this.$('tbody').replaceChildren(...Array.from({ length: 6 }, (_, r) => tr(Array.from({ length: 7 }, (_, c) => {
      const cell = document.createElement('td'), n = r * 7 + c - lead, at = start + n * DAY
      if (n < 0 || n >= count) { if (!c) cell.style.height = '44px'; return cell }
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: number.format(n + 1), ariaLabel: full.format(at), disabled: at < min || at > max, tabIndex: at === day ? 0 : -1 })
      b.dataset.day = iso(at)
      if (at === now) b.setAttribute('aria-current', 'date')
      b.setAttribute('aria-selected', iso(at) === this.value)
      cell.append(b)
      return cell
    }))))
    const [back, next] = this.shadowRoot.querySelectorAll('header button')
    back.disabled = start <= min
    next.disabled = addMonths(start, 1) > max
    if (focus) this.$('[tabindex="0"]').focus()
    this.wake()
  }
  scene(w, h) {
    const view = this.canvas.getBoundingClientRect(), unit = w / view.width
    const middle = q => { const r = this.$(q)?.getBoundingClientRect(); return r && [(r.left + r.width / 2 - view.left) * unit, (r.top + r.height / 2 - view.top) * unit] }
    const pick = middle('[aria-selected=true]'), now = middle('[aria-current]')
    if (pick) this.pick = pick
    const [tx, ty] = this.pick ?? [0, 0], cx = this.ease('x', tx, 14), cy = this.ease('y', ty, 14), k = this.ease('k', pick ? 1 : 0, 10), lift = this.ease('lift', this.over ? 1 : 0, 9), turn = this.ease('turn', 0, 5)
    const r = 21 * unit, top = 44 * unit, near = r * 1.6
    return (x, y) => {
      const X = x + .5, Y = y + .5, far = Math.max(Math.abs(X - cx), Math.abs(Y - cy)) - r
      const ink = far < 0 ? k * (far < -2.5 ? 1.05 : .75 - noise(x * .5, y * .5) * .5) : 0
      if (now && Math.abs(X - now[0]) < 6 * unit && Math.abs(Y - now[1] - 15 * unit) < 1.2 * unit + .3) return ink > .5 ? 0 : -1
      const glow = y > top ? lift * .22 * (1 - Math.hypot(X - this.px, Y - this.py) / near) : 0
      const flick = y > top && turn ? turn * .6 * noise(x * .3, y * .3 + turn * 9) : 0
      return clamp(Math.max(ink, glow, flick), 0, 1.05)
    }
  }
}

DitherCalendar.register('dither-calendar')

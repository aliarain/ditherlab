import { DitherElement, DitherControl, clamp, noise, segment, smooth, star, within } from './base.js'

/** Solid under its label, dissolving at the ends. Hover floods it, a press sends a ring outwards. */
export class DitherButton extends DitherElement {
  static formAssociated = true
  static attrs = ['disabled', 'type']
  static css = `:host { display: inline-block; } :host([disabled]) { opacity: .45; }
    button { all: unset; box-sizing: border-box; position: relative; display: block; width: 100%; text-align: center; cursor: pointer; padding: .85em 2.8em; }
    button:disabled { cursor: default; }
    span { position: relative; color: var(--dither-paper, #fff); }`
  static html = '<button type="button"><canvas></canvas><span><slot></slot></span></button>'
  mounted() {
    this.changed()
    this.$('button').addEventListener('click', () => {
      this.ring = 0
      this.wake()
      const type = this.getAttribute('type')
      if (type === 'submit') this.internals.form?.requestSubmit()
      if (type === 'reset') this.internals.form?.reset()
    })
  }
  changed() { this.$('button').disabled = this.hasAttribute('disabled'); this.$('button').ariaLabel = this.getAttribute('label') }
  formDisabledCallback(off) { this.$('button').disabled = off }
  scene(w, h) {
    const flood = this.ease('flood', this.over || this.matches(':focus-visible') ? 1 : 0, 9)
    const label = this.$('span').offsetWidth / this.canvas.clientWidth * w / 2 + 3
    if (this.ring !== undefined) { this.ring += this.dt * 2.6; if (this.ring > 1.3 || this.still) this.ring = undefined; else this.busy = true }
    return (x, y) => {
      const d = Math.abs(x + .5 - w / 2)
      if (d < label) return 1
      const end = (d - label) / (w / 2 - label), grain = noise(x * .4, y * .4 + this.t * .001) * .3
      let v = 1.08 - end * (1.15 - flood * 1.15) - grain * (1 - flood) * end
      if (this.ring !== undefined) v -= smooth(.22, 0, Math.abs(end - this.ring))
      return Math.max(0, v)
    }
  }
}

class Toggle extends DitherControl {
  static attrs = ['checked', 'disabled', 'value']
  get checked() { return this.input.checked }
  set checked(v) { this.input.checked = v; this.store(); this.wake() }
  fill() { this.input.checked = this.hasAttribute('checked') }
  store() { this.internals.setFormValue(this.input.checked ? this.getAttribute('value') ?? 'on' : null) }
}

/** The thumb breaks into grains, crosses the track and settles. */
export class DitherSwitch extends Toggle {
  static cell = 2
  static css = ':host { display: inline-block; width: 64px; height: 32px; } canvas { border-radius: 99px; }'
  static html = '<input type="checkbox" role="switch"><canvas></canvas>'
  scene(w, h) {
    const on = this.ease('on', this.checked ? 1 : 0, 9), r = h / 2, loose = 4 * on * (1 - on)
    const at = r + (w - h) * on
    return (x, y) => {
      const X = x + .5, Y = y + .5
      const track = Math.hypot(X - clamp(X, r, w - r), Y - r)
      if (track > r) return 0
      const thumb = Math.hypot((X - at) / (1 + loose * .9), Y - r) - (noise(x * .9, y * .9) - .5) * loose * r
      if (thumb < r * .68) return 1 - loose * .35
      if (track > r - 1.2) return 1
      return thumb < r * .86 ? 0 : .12 + .5 * on * (X < at ? 1 : 0)
    }
  }
}

/** Ink spreads from the centre and leaves the tick as bare paper. */
export class DitherCheck extends Toggle {
  static cell = 2
  static css = ':host { display: inline-block; width: 32px; height: 32px; }'
  static html = '<input type="checkbox"><canvas></canvas>'
  scene(w, h) {
    const on = this.ease('on', this.checked ? 1 : 0, 8)
    return (x, y) => {
      const X = (x + .5) / w, Y = (y + .5) / h
      if (Math.min(x, y, w - 1 - x, h - 1 - y) < 1) return 1
      const ink = smooth(.15, -.05, Math.hypot(X - .5, Y - .5) + (noise(x * .6, y * .6) - .5) * .25 - on * .95)
      const tick = Math.min(segment(X, Y, .25, .53, .43, .71), segment(X, Y, .43, .71, .77, .31))
      return on > .5 && tick < .07 ? 0 : ink
    }
  }
}

/** The track gets denser towards the value. */
export class DitherSlider extends DitherControl {
  static attrs = ['min', 'max', 'step', 'value', 'disabled']
  static css = ':host { width: 100%; height: 32px; }'
  static range = { min: 0, max: 100, step: 1, value: 50 }
  static html = '<input type="range"><canvas></canvas>'
  get value() { return this.input.valueAsNumber }
  set value(v) { this.input.value = v; this.store(); this.wake() }
  fill() {
    for (const k of ['min', 'max', 'step']) this.input[k] = this.getAttribute(k) ?? this.constructor.range[k]
    this.input.value = this.num('value', this.constructor.range.value)
  }
  store() { this.internals.setFormValue(this.input.value) }
  scene(w, h) {
    const { min, max, valueAsNumber } = this.input
    const at = 2 + (w - 5) * this.ease('at', (valueAsNumber - min) / (max - min || 1), 22)
    const lift = this.ease('lift', this.over ? 1 : 0)
    return (x, y) => {
      if (Math.abs(x - at) < 2) return 1
      const far = Math.abs(y + .5 - h / 2) / (h / 2)
      if (x > at) return far < .16 ? .3 : 0
      const k = x / Math.max(at, 1)
      return far < .3 + .5 * k * (.6 + .4 * lift) ? .15 + .85 * k * k : 0
    }
  }
}

/** Drop a file here. Ink gathers at the edges while something is dragged over it. */
export class DitherDrop extends DitherControl {
  static attrs = ['accept', 'multiple', 'disabled']
  static css = ':host { min-height: 160px; display: grid; place-items: center; text-align: center; } slot { position: relative; pointer-events: none; }'
  static html = '<input type="file"><canvas></canvas><slot>Drop a file, or click to choose</slot>'
  get files() { return this.input.files }
  fill() { this.input.accept = this.getAttribute('accept') ?? ''; this.input.multiple = this.hasAttribute('multiple') }
  store() {
    const data = new FormData()
    for (const f of this.input.files) data.append(this.name ?? 'file', f)
    this.internals.setFormValue(data)
  }
  connected(on) {
    // The native input already accepts drops, so only the look is handled here
    this.addEventListener('dragenter', () => { this.drag = true; this.wake() }, on)
    for (const e of ['dragleave', 'drop']) this.addEventListener(e, () => { this.drag = false; this.wake() }, on)
  }
  scene(w, h) {
    const k = this.ease('k', this.drag ? 1 : this.over ? .35 : 0, 7), deep = 4 + k * Math.min(w, h) * .2
    if (this.drag && !this.still) this.busy = true
    return (x, y) => {
      const edge = Math.min(x, y, w - 1 - x, h - 1 - y)
      return Math.max(0, 1 - (edge + noise(x * .12 + this.t, y * .12 - this.t) * deep * .7) / deep)
    }
  }
}

DitherButton.register('dither-button')
DitherSwitch.register('dither-switch')
DitherCheck.register('dither-check')
DitherSlider.register('dither-slider')
DitherDrop.register('dither-drop')

/** A dial. Drag sideways, or use the arrow keys. */
export class DitherKnob extends DitherSlider {
  static cell = 2
  static css = ':host { width: 112px; aspect-ratio: 1; } input { cursor: ew-resize; }'
  scene(w, h) {
    const { min, max, valueAsNumber } = this.input, k = this.ease('at', (valueAsNumber - min) / (max - min || 1), 18)
    const R = Math.min(w, h) / 2, from = -2.4, turn = from + 4.8 * k, lift = this.ease('lift', this.over ? 1 : 0)
    return (x, y) => {
      const X = (x + .5 - w / 2) / R, Y = (y + .5 - h / 2) / R, r = Math.hypot(X, Y), a = Math.atan2(X, -Y)
      if (r > 1) return 0
      if (r > .82) return Math.abs(a) > 2.45 ? 0 : a < turn ? .4 + .6 * (a - from) / 4.8 : .16
      if (r > .7) return 0
      if (segment(X, Y, Math.sin(turn) * .34, -Math.cos(turn) * .34, Math.sin(turn) * .58, -Math.cos(turn) * .58) < .06) return 0
      return r > .64 ? 1 : clamp(.72 + (X + Y) * .5 - lift * .12, .1, 1)
    }
  }
}

/** Stars. `max` sets how many. */
export class DitherRating extends DitherSlider {
  static cell = 2
  static range = { min: 0, max: 5, step: 1, value: 0 }
  // Shifted half a star, so a click anywhere on a star picks that star
  static css = `:host { display: inline-block; height: 40px; aspect-ratio: var(--stars, 5); width: auto; }
    input { appearance: none; left: calc(-50% / var(--stars, 5)); } input::-webkit-slider-thumb { appearance: none; width: 1px; height: 100%; }`
  fill() { super.fill(); this.style.setProperty('--stars', this.input.max) }
  scene(w, h) {
    const n = +this.input.max, shown = this.over ? Math.ceil(this.px / w * n) : this.value, s = w / n
    const stars = Array.from({ length: n }, (_, i) => {
      const on = this.ease('s' + i, i < shown ? 1 : 0, 9 + i)
      return [on, star((i + .5) * s, h * .53, Math.min(s, h) * .5 * (.82 + .18 * on), (1 - on) * .5), star((i + .5) * s, h * .53, Math.min(s, h) * .5 * (.82 + .18 * on) - 2.4, (1 - on) * .5)]
    })
    return (x, y) => {
      const [on, outer, inner] = stars[clamp(Math.floor(x / s), 0, n - 1)]
      return !within(x + .5, y + .5, outer) ? 0 : within(x + .5, y + .5, inner) ? on * 1.05 : 1
    }
  }
}

/** Pick one of a few. options="Day,Week,Month". The ink slides across. */
export class DitherTabs extends DitherElement {
  static formAssociated = true
  static attrs = ['options', 'value', 'name', 'disabled']
  static css = `:host { display: inline-block; } div { display: flex; } label { position: relative; flex: 1; padding: .6em 1.3em; text-align: center; white-space: nowrap; }
    span { position: relative; pointer-events: none; transition: color .15s; } input:checked + span { color: var(--dither-paper, #fff); }
    input:focus-visible + span { outline: 2px solid; outline-offset: 3px; }`
  static html = '<canvas></canvas><div role="radiogroup"></div>'
  get value() { return this.$('input:checked')?.value ?? '' }
  set value(v) { for (const i of this.shadowRoot.querySelectorAll('input')) i.checked = i.value === String(v); this.store(); this.wake() }
  mounted() {
    this.changed('options')
    this.shadowRoot.addEventListener('change', () => { this.store(); this.wake(); this.dispatchEvent(new Event('change', { bubbles: true })) })
  }
  store() { this.internals.setFormValue(this.value) }
  changed(name) {
    const group = this.$('div'), start = this.getAttribute('value')
    if (name === 'options') group.replaceChildren(...this.list('options').map((text, i) => {
      const label = document.createElement('label'), input = Object.assign(document.createElement('input'), { type: 'radio', name: 'tab', value: text })
      input.checked = start ? text === start : !i
      label.append(input, Object.assign(document.createElement('span'), { textContent: text }))
      return label
    }))
    else if (name === 'value') this.value = start
    group.ariaLabel = this.getAttribute('label')
    for (const i of group.querySelectorAll('input')) i.disabled = this.hasAttribute('disabled')
    this.store()
  }
  formResetCallback() { this.changed('options'); this.wake() }
  formDisabledCallback(off) { for (const i of this.shadowRoot?.querySelectorAll('input') ?? []) i.disabled = off }
  scene(w, h) {
    const on = this.$('input:checked')?.parentElement, unit = w / this.canvas.clientWidth
    const left = this.ease('left', (on?.offsetLeft ?? 0) * unit, 11), wide = this.ease('wide', (on?.offsetWidth ?? 0) * unit, 11)
    const loose = clamp(Math.abs(left - (on?.offsetLeft ?? 0) * unit) / 10)
    return (x, y) => {
      if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) return 1
      const edge = Math.min(x - left, left + wide - x)
      return edge >= 0 ? 1 - loose * .3 : Math.max(0, 1 + edge / 3)
    }
  }
}

/** Hold to confirm, for actions that cannot be undone. Fires `confirm`. `seconds` sets how long. */
export class DitherHold extends DitherElement {
  static attrs = ['seconds', 'disabled']
  static css = DitherButton.css + ' button { touch-action: none; user-select: none; -webkit-user-select: none; }'
  static html = DitherButton.html
  held = 0
  mounted() {
    this.changed()
    const b = this.$('button'), press = () => { if (!b.disabled) { this.down = true; this.wake() } }, lift = () => { this.down = false; this.wake() }
    b.addEventListener('pointerdown', e => { if (!e.button) { b.setPointerCapture(e.pointerId); press() } })
    for (const e of ['pointerup', 'pointercancel', 'blur', 'keyup']) b.addEventListener(e, lift)
    b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { this.keyed = true; if (!e.repeat) press() } })
    // A click with neither pointer nor key comes from assistive technology, which cannot hold
    b.addEventListener('click', e => { if (!e.detail && !this.keyed) this.finish(); this.keyed = false })
  }
  changed() { this.$('button').disabled = this.hasAttribute('disabled'); this.$('button').ariaLabel = this.getAttribute('label') }
  finish() { this.down = false; this.ring = 0; this.held = 0; this.wake(); this.dispatchEvent(new Event('confirm', { bubbles: true })) }
  scene(w, h) {
    this.held = clamp(this.held + (this.down ? this.dt / Math.max(.1, this.num('seconds', 1)) : -this.dt * 3))
    if (this.held >= 1) this.finish()
    if (this.held) this.busy = true
    if (this.ring !== undefined) { this.ring += this.dt * 2.2; if (this.ring > 1.4 || this.still) this.ring = undefined; else this.busy = true }
    const label = this.$('span').offsetWidth / this.canvas.clientWidth * w / 2 + 3
    return (x, y) => {
      const d = Math.abs(x + .5 - w / 2), end = (d - label) / (w / 2 - label)
      if (d < label) return 1
      if (this.ring !== undefined && Math.abs(end - this.ring) < .25) return -1
      if (Math.min(x, y, w - 1 - x, h - 1 - y) < 1) return 1
      return end < this.held * 1.1 + (noise(x * .4, y * .4) - .5) * .2 * (this.held > 0) ? 1 : .14
    }
  }
}

/** A two-way pad. Properties `x` and `y` run from 0 to 1. Drag, or use the arrow keys. */
export class DitherPad extends DitherElement {
  static attrs = ['x', 'y']
  static focusable = true
  static css = ':host { width: 200px; aspect-ratio: 1; touch-action: none; cursor: crosshair; } :host(:focus-visible) { outline: 2px solid; outline-offset: 3px; }'
  get x() { return clamp(this.num('x', .5)) }
  set x(v) { this.setAttribute('x', +clamp(v).toFixed(3)) }
  get y() { return clamp(this.num('y', .5)) }
  set y(v) { this.setAttribute('y', +clamp(v).toFixed(3)) }
  describe() {
    this.internals.ariaValueNow = Math.round(this.x * 100)
    this.internals.ariaValueText = `${Math.round(this.x * 100)}% across, ${Math.round(this.y * 100)}% up`
    return ['slider', 'Position']
  }
  move(x, y) { this.x = x; this.y = y; this.dispatchEvent(new Event('input', { bubbles: true })) }
  connected(on) {
    if (!this.hasAttribute('tabindex')) this.tabIndex = 0
    const drag = e => { const r = this.getBoundingClientRect(); this.move((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height) }
    this.addEventListener('pointerdown', e => { this.setPointerCapture(e.pointerId); drag(e) }, on)
    this.addEventListener('pointermove', e => { if (this.hasPointerCapture(e.pointerId)) drag(e) }, on)
    this.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]
      if (d) { e.preventDefault(); this.move(this.x + d[0] * .05, this.y + d[1] * .05) }
    }, on)
  }
  scene(w, h) {
    const X = this.ease('x', this.x, 22) * (w - 1), Y = (1 - this.ease('y', this.y, 22)) * (h - 1)
    return (x, y) => {
      if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) return 1
      const r = Math.hypot(x - X, y - Y)
      if (r < 4) return -1
      if (r < 6) return 0
      return Math.abs(x - X) < .6 || Math.abs(y - Y) < .6 ? .7 : .9 * Math.exp(-r / (w * .2))
    }
  }
}

DitherKnob.register('dither-knob')
DitherRating.register('dither-rating')
DitherTabs.register('dither-tabs')
DitherHold.register('dither-hold')
DitherPad.register('dither-pad')

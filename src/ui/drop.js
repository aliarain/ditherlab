import { noise, DitherControl } from './base.js'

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

DitherDrop.register('dither-drop')

import { Base, define } from './base.js'

/** Original on the left, dithered on the right. Takes src, alt and any engine option. Uses WebGL. */
export class DitherCompare extends Base {
  #turn
  static observedAttributes = ['src', 'algorithm', 'cell', 'shape', 'colors']
  connectedCallback() {
    const root = this.shadowRoot ?? this.attachShadow({ mode: 'open', delegatesFocus: true })
    root.innerHTML = `<style>:host { display: block; position: relative; aspect-ratio: 4 / 3; overflow: clip; }
      img, canvas, input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; } img { object-fit: cover; }
      canvas { clip-path: inset(0 0 0 var(--at, 50%)); } input { opacity: 0; cursor: ew-resize; }
      i { position: absolute; inset: 0 auto 0 var(--at, 50%); width: 3px; margin-left: -1.5px; background: currentColor; pointer-events: none; }
      input:focus-visible ~ i { outline: 2px solid; outline-offset: 2px; }</style>
      <img crossorigin="anonymous"><canvas aria-hidden="true"></canvas><input type="range" aria-label="Compare original and dithered" value="50" step=".1"><i></i>`
    const img = root.querySelector('img')
    img.alt = this.getAttribute('alt') ?? ''
    root.querySelector('input').oninput = e => this.style.setProperty('--at', e.target.value + '%')
    this.instance = null
    this.attributeChangedCallback()
  }
  attributeChangedCallback() {
    const src = this.getAttribute('src'), root = this.shadowRoot
    if (!root || !src) return
    root.querySelector('img').src = src
    const options = { source: src, algorithm: this.getAttribute('algorithm') ?? 'atkinson', shape: this.getAttribute('shape') ?? 'square', cell: Number(this.getAttribute('cell') ?? 3) }
    const colors = this.getAttribute('colors')
    if (colors) options.colors = colors.split(/,(?![^(]*\))/).map(s => s.trim())
    this.#show(root.querySelector('canvas'), options)
  }
  async #show(canvas, options) {
    const turn = this.#turn = {}
    try {
      const { dither } = await import('../index.js') // the engine loads only when a page uses this
      if (turn !== this.#turn) return
      if (this.instance) this.instance.set(options)
      else this.instance = dither(canvas, options)
      await this.instance.ready
    } catch (error) {
      console.error(error)
      this.dispatchEvent(new CustomEvent('error', { detail: error }))
    }
  }
  disconnectedCallback() { this.#turn = null; this.instance?.destroy(); this.instance = null }
}

define('dither-compare', DitherCompare)

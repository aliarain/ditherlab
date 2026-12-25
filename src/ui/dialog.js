import { DitherElement, noise } from './base.js'

/** A modal dialog over a dithered page. Methods: `show()`, `close()`. Fires `close`. */
export class DitherDialog extends DitherElement {
  static fit = true
  static attrs = ['open']
  static css = `:host { display: contents; } dialog { box-sizing: border-box; border: 0; padding: 36px; width: min(92vw, 480px); max-height: 86dvh; overflow: auto; background: var(--dither-paper, #fff); color: inherit; }
    dialog::backdrop { background: repeating-conic-gradient(currentColor 0 25%, transparent 0 50%) 0 0 / 6px 6px; opacity: .8; } canvas { position: absolute; }
    h2 { margin: 0 44px 12px 0; font-size: 1.5em; line-height: 1.2; } h2:empty { display: none; } button { all: unset; position: absolute; top: 24px; right: 24px; width: 44px; height: 44px; text-align: center; font-size: 1.6em; line-height: 44px; cursor: pointer; }`
  static html = '<dialog aria-labelledby="t"><canvas></canvas><h2 id="t"></h2><button type="button" aria-label="Close">×</button><slot></slot></dialog>'
  mounted() {
    const box = this.$('dialog')
    this.$('button').addEventListener('click', () => this.close())
    // A press that starts and ends on the backdrop closes it. Dragging a text selection out does not.
    let outside
    const beyond = e => { const r = box.getBoundingClientRect(); return e.target === box && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) }
    box.addEventListener('pointerdown', e => { outside = beyond(e) })
    box.addEventListener('click', e => { if (outside && beyond(e)) this.close() })
    box.addEventListener('close', () => { this.removeAttribute('open'); this.dispatchEvent(new Event('close')) })
  }
  connected() { this.changed() }
  changed() {
    const box = this.$('dialog'), open = this.hasAttribute('open')
    this.$('h2').textContent = this.getAttribute('label') ?? ''
    if (open && !box.open && this.isConnected) { this.v.k = 0; box.showModal() }
    if (!open && box.open) box.close()
  }
  show() { this.setAttribute('open', '') }
  close() { this.removeAttribute('open') }
  scene(w, h) {
    this.v.k ??= 0
    const k = this.ease('k', 1, 5)
    return (x, y) => {
      const edge = Math.min(x, y, w - 1 - x, h - 1 - y)
      return edge < 1 ? 1 : Math.max(0, .9 - (edge + noise(x * .12, y * .12) * 5) / (5 + (1 - k) * h * .5))
    }
  }
}

DitherDialog.register('dither-dialog')

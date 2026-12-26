import { DitherButton } from './button.js'

/** Copies `text` when pressed, and says so. Fires `copied`, or `error` when the browser says no. */
export class DitherCopy extends DitherButton {
  static attrs = ['disabled', 'text']
  static css = DitherButton.css + `button { padding-inline: 2.4em; } output { position: absolute; inset: 0; display: grid; place-content: center; color: var(--dither-paper, #fff); }
    button:has(output:not(:empty)) span { visibility: hidden; }`
  static html = '<button type="button"><canvas></canvas><span><slot>Copy</slot></span><output></output></button>'
  mounted() {
    super.mounted()
    this.$('button').addEventListener('click', async () => {
      let ok = true
      try { await navigator.clipboard.writeText(this.getAttribute('text') ?? '') } catch { ok = false }
      this.$('output').textContent = ok ? 'Copied' : 'Not copied'
      this.dispatchEvent(new CustomEvent(ok ? 'copied' : 'error', { bubbles: ok }))
      clearTimeout(this.timer)
      this.timer = setTimeout(() => { this.$('output').textContent = '' }, 1800)
    })
  }
}

DitherCopy.register('dither-copy')

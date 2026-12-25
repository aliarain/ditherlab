import { DitherText } from './text.js'

/** Counts down to a date. Only the digits that change dissolve. Fires `done`. */
export class DitherCountdown extends DitherText {
  static attrs = ['text', 'to']
  describe() { return ['timer', this.getAttribute('text') ?? ''] }
  connected(on) {
    this.count()
    this.beat = setInterval(() => this.count(), 1000)
    on.signal.addEventListener('abort', () => clearInterval(this.beat))
  }
  changed(name) { if (name === 'to') { this.ended = null; this.count() } else super.changed(name) }
  count() {
    const to = this.getAttribute('to'), left = Math.max(0, Math.ceil((new Date(to) - Date.now()) / 1000))
    if (to === null || Number.isNaN(left)) return
    const two = n => String(n).padStart(2, '0'), days = Math.floor(left / 86400)
    const text = `${days ? days + 'd ' : ''}${two(Math.floor(left / 3600) % 24)}:${two(Math.floor(left / 60) % 60)}:${two(left % 60)}`
    if (text !== this.getAttribute('text')) this.setAttribute('text', text)
    if (left || this.ended === to) return
    this.ended = to
    this.dispatchEvent(new Event('done', { bubbles: true }))
  }
}

DitherCountdown.register('dither-countdown')

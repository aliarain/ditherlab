import { clamp, within, star } from './base.js'
import { DitherSlider } from './slider.js'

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

DitherRating.register('dither-rating')

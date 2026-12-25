import { smooth, fbm, DitherElement } from './base.js'

/** A loading placeholder with mist moving through it. */
export class DitherSkeleton extends DitherElement {
  static live = true
  static css = ':host { height: 1em; }'
  describe() { return ['status', 'Loading'] }
  scene() { return (x, y) => .04 + .5 * smooth(.35, .8, fbm(x * .035 - this.t * .5, y * .06 + this.t * .1)) }
}

DitherSkeleton.register('dither-skeleton')

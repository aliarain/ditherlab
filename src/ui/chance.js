import { DitherElement } from './base.js'

/** Base for things you press to get a random result. */
export class Chance extends DitherElement {
  static css = ':host { width: 130px; aspect-ratio: 1; } button { all: unset; position: absolute; inset: 0; cursor: pointer; }'
  static html = '<canvas></canvas><button type="button"></button>'
  mounted() { this.$('button').addEventListener('click', () => this.play()); this.relabel() }
  changed() { this.relabel() }
}

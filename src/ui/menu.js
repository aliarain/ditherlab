import { DitherElement } from './base.js'
import './list.js'

/** A button with a list of actions. items="Rename,Duplicate,Delete". Fires `pick` with the item. */
export class DitherMenu extends DitherElement {
  static attrs = ['items']
  static css = `:host { display: inline-block; } button { all: unset; box-sizing: border-box; padding: 10px 20px; min-height: 44px; background: currentColor; cursor: pointer; }
    button:focus-visible { outline: 2px solid; outline-offset: 3px; } span { color: var(--dither-paper, #fff); } canvas { display: none; }`
  static html = '<canvas></canvas><button type="button" aria-haspopup="menu" aria-expanded="false"><span></span></button><dither-list-box role="menu" popover></dither-list-box>'
  mounted() {
    const box = this.$('dither-list-box')
    this.changed()
    box.attach(this.$('button'), () => ({ items: this.list('items') }))
    box.addEventListener('pick', e => this.dispatchEvent(new CustomEvent('pick', { detail: this.list('items')[e.detail], bubbles: true })))
  }
  changed() { this.$('dither-list-box').ariaLabel = this.$('span').textContent = this.getAttribute('label') ?? 'Menu' }
  scene() { return () => 0 }
}

DitherMenu.register('dither-menu')

import { clamp } from './base.js'

/** Show a popover next to an element: below it, or above when there is no room. */
export function place(anchor, box, centred) {
  if (!box.matches(':popover-open')) box.showPopover()
  const a = anchor.getBoundingClientRect(), { offsetWidth: w, offsetHeight: h } = box
  const below = a.bottom + 8 + h <= innerHeight || a.top < h + 8
  box.style.left = `${clamp(centred ? a.left + a.width / 2 - w / 2 : a.left, 8, Math.max(8, innerWidth - w - 8))}px`
  box.style.top = `${below ? a.bottom + 8 : a.top - h - 8}px`
}

/** Wire a button to a popover: click opens it, a second click closes it, and it follows the button when the page scrolls. */
export function opens(main, box, open) {
  const follow = () => place(main, box)
  let was = false, inside = false
  // Pressing the button while the box is open closes it first, so remember that
  main.addEventListener('pointerdown', () => { was = box.matches(':popover-open') })
  main.addEventListener('click', e => { if (!(e.detail && was)) open() })
  box.addEventListener('beforetoggle', () => { inside = box.matches(':focus-within') })
  box.addEventListener('toggle', e => {
    const on = e.newState === 'open'
    main.setAttribute('aria-expanded', on)
    // Closed with Escape: give focus back, unless it has already gone somewhere else
    if (!on && inside && (box.matches(':focus-within') || document.activeElement === document.body)) main.focus()
    for (const type of ['scroll', 'resize']) window[on ? 'addEventListener' : 'removeEventListener'](type, follow, true)
  })
}

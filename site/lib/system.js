// What the design system page shows. A test keeps the colours equal to the ones in src/system.css.
export const PALETTES = {
  truck: ['Truck art', '#ffc22e', '#ff5c9d', '#1f1128', '#fff7e8', '#6ff2dc'],
  monsoon: ['Monsoon', '#a8def5', '#5b8cff', '#101a38', '#f4f9ff', '#ffe45e'],
  pista: ['Pista', '#c9ec9a', '#2fc184', '#11261f', '#f8fbee', '#ffb199'],
  gulab: ['Gulab', '#ffc1d8', '#ff6247', '#2a0f1c', '#fff5f3', '#d8fb62'],
}
export const ROLES = [
  ['field', 'Field', 'The page itself, and quiet cards.'],
  ['hot', 'Hot', 'The floor of dots, and one loud block.'],
  ['ink', 'Ink', 'Words, drawings and dark bands.'],
  ['cream', 'Cream', 'Reading areas and highlights.'],
  ['spark', 'Spark', 'One small thing people must notice.'],
]
const icon = name => `<dither-dots art="${name}" aria-hidden="true"></dither-dots>`

/** [name, how to use it, markup, wide] */
export const PARTS = [
  ['Button', 'One solid button for the main action. The rest are quiet.', `<div class="dh-row">
  <button class="dh-button">Book a table ${icon('arrow')}</button>
  <button class="dh-button quiet">See the menu</button>
  <button class="dh-button small">Save</button>
  <button class="dh-button icon quiet" aria-label="Add">${icon('plus')}</button>
  <button class="dh-button" disabled>Sold out</button>
</div>`],
  ['Navigation', 'Mark the current page with aria-current.', `<nav class="dh-nav" data-tone="ink" aria-label="Example">
  <a class="dh-name" href="#parts">Dhaba</a>
  <a href="#parts" aria-current="page">Menu</a>
  <a href="#parts">Visit</a>
  <a class="dh-button small" href="#parts">Order ${icon('arrow')}</a>
</nav>`],
  ['Text field', 'The label stays above. The error shows once the answer is wrong.', `<label class="dh-field">Email
  <input type="email" placeholder="ada@example.com" autocomplete="off">
  <small>We send the receipt here.</small>
  <small class="wrong" role="alert">Enter an address like ada@example.com.</small>
</label>`],
  ['Select', 'The native list, so it works with every keyboard and phone.', `<label class="dh-field">Spice
  <select><option>Mild</option><option selected>Medium</option><option>Hot</option></select>
</label>`],
  ['Choices', 'Checkboxes for many, radios for one, a switch for on and off.', `<div>
  <label class="dh-check"><input type="checkbox" checked> Extra naan</label>
  <label class="dh-check"><input type="radio" name="when" checked> Eat here</label>
  <label class="dh-check"><input type="radio" name="when"> Take away</label>
  <label class="dh-check"><input type="checkbox" role="switch" checked> Text me when it is ready</label>
</div>`],
  ['Segment', 'Two to four short options, all in view.', `<fieldset class="dh-segment" aria-label="Period">
  <label><input type="radio" name="period" checked>Day</label>
  <label><input type="radio" name="period">Week</label>
  <label><input type="radio" name="period">Month</label>
</fieldset>`],
  ['Notice', 'Say what happened, then what to do.', `<div class="dh-notice" data-tone="ink">
  ${icon('check')}
  <b>Your order is in</b>
  <p>It takes about 20 minutes. We will text you.</p>
</div>`],
  ['Callout', 'Points at one thing in a drawing. Use one on a page.', `<div class="dh-callout">
  <div><b>Table 4</b>Free until 9:30</div>
</div>`],
  ['Tag', 'A word about state. Give it a tone.', `<div class="dh-row">
  <span class="dh-tag dot" data-tone="ink">Open now</span>
  <span class="dh-tag" data-tone="hot">New</span>
  <span class="dh-tag" data-tone="field">Vegetarian</span>
</div>`],
  ['Number and progress', 'Only for a number that matters on its own.', `<div>
  <dl class="dh-stat"><dt>orders before noon</dt><dd>148</dd></dl>
  <br><progress class="dh-progress" value="62" max="100" aria-label="Kitchen load">62%</progress>
</div>`],
  ['Table', 'Numbers line up on the right.', `<table class="dh-table">
  <thead><tr><th>Dish</th><th class="number">Sold</th><th class="number">Left</th></tr></thead>
  <tbody>
    <tr><th>Nihari</th><td class="number">64</td><td class="number">12</td></tr>
    <tr><th>Haleem</th><td class="number">41</td><td class="number">30</td></tr>
    <tr><th>Kashmiri chai</th><td class="number">112</td><td class="number">8</td></tr>
  </tbody>
</table>`],
  ['Fold', 'Questions people may skip. It works without JavaScript.', `<div>
  <details class="dh-fold" open><summary>Do you deliver? ${icon('down')}</summary><p>Yes, within five kilometres, until 11 at night.</p></details>
  <details class="dh-fold"><summary>Can I change an order? ${icon('down')}</summary><p>Yes, until the kitchen starts on it.</p></details>
</div>`],
]
export const DRAWINGS = { press: 'Press', toggle: 'Switch', heart: 'Heart', bell: 'Bell', lock: 'Lock', mail: 'Mail', bubble: 'Bubble', flower: 'Flower' }
export const ICONS = ['arrow', 'down', 'plus', 'check', 'cross', 'search']
export const SETUP = `import 'dheet/system.css'
import 'dheet/ui/dots'

<main class="dh" data-palette="truck">
  <button class="dh-button">Save</button>
</main>`
export const SKETCH = `....#####....
..##ooooo##..
.#ooooooooo#.
.#ooooooooo#.
#ooo#ooo#ooo#
#ooo#ooo#ooo#
#ooooooooooo#
#o+ooooooo+o#
#oo#ooooo#oo#
.#oo#####oo#.
.#ooo***ooo#.
..##ooooo##..
....#####....`

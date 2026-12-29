<a href="https://dheet.aliarain.com"><img src="site/public/share/home.jpg" width="100%" alt="The word dheet in white 3D dots on blue. Draw your interface in dots."></a>

# dheet

A dither engine and 111 web components. Turn images, video, webcam and shaders into ink. No dependencies, no build step.

**[Website](https://dheet.aliarain.com)** · **[Docs](https://dheet.aliarain.com/docs)** · **[Studio](https://dheet.aliarain.com/studio)** · **[For AI agents](llms.txt)**

<img src="video/dheet.gif" width="100%" alt="Shaders and places drawn in dots, one turning into the next: truck art, an eclipse, kites, Kyoto, Paris, Giza and Mazar-e-Quaid by day and night">

## What you can make

<a href="https://dheet.aliarain.com/components"><img src="site/public/share/components.jpg" width="49%" alt="111 components drawn in dots: a globe, clock, cat, charts and more"></a>
<a href="https://dheet.aliarain.com/studio"><img src="site/public/share/studio.jpg" width="49%" alt="The studio: pieces drawn in dots on a board"></a>
<a href="https://dheet.aliarain.com/scenery/quaid"><img src="site/public/share/scenery-quaid.jpg" width="49%" alt="Mazar-e-Quaid in Karachi at night, drawn in dots"></a>
<a href="https://dheet.aliarain.com/scenery/kyoto"><img src="site/public/share/scenery-kyoto.jpg" width="49%" alt="Kyoto at night, drawn in dots"></a>
<a href="https://dheet.aliarain.com/shaders"><img src="site/public/share/shaders.jpg" width="49%" alt="Five shaders: truck art, marbles, aurora, eclipse and cubes"></a>
<a href="https://dheet.aliarain.com/photos"><img src="site/public/share/photos.jpg" width="49%" alt="One jellyfish dithered in four styles"></a>

## Start

```bash
npm install dheet
```

If npm cannot find it yet, install the same package from GitHub: `npm install github:aliarain/ditherlab`.

```js
import { dither, presets } from 'dheet'

dither(document.querySelector('canvas'), presets.bloom)
dither(document.querySelector('#photo'), { source: '/portrait.jpg', algorithm: 'atkinson', cell: 2 })
```

Or as an element, in plain HTML or any framework:

```html
<script type="module">import 'dheet'</script>
<dither-lab preset="liquidity" alt="Numbered globe" style="height: 480px"></dither-lab>
```

Give the canvas or element a size in CSS. Without a bundler, import from a CDN such as `https://cdn.jsdelivr.net/gh/aliarain/ditherlab/src/index.js`.

## Components

```html
<script type="module">import 'dheet/ui'</script>
<dither-moon></dither-moon>
<dither-bars values="12,19,8" labels="Mon,Tue,Wed"></dither-bars>
<dither-button type="submit">Save changes</dither-button>
```

Import one component at a time and a page stays small. `dither-button` is about 3 KB, minified and gzipped, and each one after it adds about 0.5 to 2 KB:

```js
import 'dheet/ui/button'
import { toast } from 'dheet/ui/toast'
```

`import 'dheet/ui'` loads all of them. Without a bundler, `auto` loads only the tags a page uses:

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/aliarain/ditherlab/src/ui/auto.js"></script>
<dither-moon></dither-moon>
```

Components take their ink from CSS `color`. Set `--dither-accent` for the second colour and `--dither-paper` for text on ink. All accept `cell` (grid size in pixels), `shape="dot"` and `label`.

| Tag | Attributes | What it does |
|---|---|---|
| `dither-field` | `label`, `value`, `type`, `placeholder`, `hint`, `error`, `multiline`, `required`, `pattern`, `name`, `disabled` | Text field or text area. Property: `value` |
| `dither-select` | `label`, `options`, `value`, `placeholder`, `name`, `disabled` | Pick one from a dithered list. Property: `value` |
| `dither-date` | `label`, `value`, `min`, `max`, `placeholder`, `name`, `disabled` | Field that opens a calendar. Dates are text like `2027-01-31`. Property: `value` |
| `dither-calendar` | `value`, `min`, `max` | A month on the page. Property: `value`. Event: `change` |
| `dither-radio` | same as `dither-tabs` | List to pick one from |
| `dither-code` | `length`, `value`, `name`, `label`, `disabled` | Boxes for a one-time code. Paste and phone autofill work. Property: `value`. Event: `done` with the code |
| `dither-copy` | `text`, `disabled` | Button that copies `text`. Events: `copied`, `error` |
| `dither-stepper` | same as `dither-slider` | Number with minus and plus |
| `dither-swipe` | `value`, `disabled` | Slide to confirm. Event: `confirm` |
| `dither-dialog` | `label`, `open` | Modal. Methods: `show()`, `close()`. Event: `close` |
| `dither-menu` | `label`, `items` | Button with a list of actions. Event: `pick` |
| `dither-tooltip` | `text` | Hint for the element inside it |
| `dither-toast` | `seconds` | Usually made with `toast(message, { seconds })`. Event: `done` |
| `dither-badge` | `hot`, `quiet` | Small label |
| `dither-accordion` | `label`, `open` | Title that opens to show its content |
| `dither-pages` | `value`, `max` | Page numbers. Event: `change` |
| `dither-qr` | `text`, up to 213 bytes | QR code that scans |
| `dither-button` | `type`, `disabled` | Button that floods with ink on hover. Works in forms |
| `dither-switch`, `dither-check` | `checked`, `name`, `value`, `label`, `disabled` | Form toggles. Property: `checked` |
| `dither-slider` | `min`, `max`, `step`, `value`, `name`, `label` | Range input. Property: `value` |
| `dither-drop` | `accept`, `multiple`, `name`, `label` | File drop area. Property: `files` |
| `dither-tabs` | `options`, `value`, `name`, `label`, `disabled` | Pick one of a few. Property: `value`. Event: `change` |
| `dither-range` | `min`, `max`, `step`, `from`, `to`, `name`, `label`, `disabled` | Slider with two ends. Property: `value`, a pair. A form gets two values under one name |
| `dither-like` | `checked`, `name`, `value`, `label`, `disabled` | Heart that fills and throws sparks. Property: `checked`. Set its colour with `--like` |
| `dither-knob` | same as `dither-slider` | Dial |
| `dither-rating` | same as `dither-slider`, `max` is the number of stars | Stars |
| `dither-pad` | `x`, `y` from 0 to 1 | Two values at once. Event: `input` |
| `dither-hold` | `seconds`, `disabled` | Hold to confirm. Event: `confirm` |
| `dither-progress`, `dither-ring` | `value`, `max` | Progress. The bar without `value` shows ongoing work |
| `dither-loader` | `kind`: orbit, pulse, scan, swarm | Spinner |
| `dither-sand` | | Hourglass with falling sand |
| `dither-skeleton` | | Loading placeholder. Size it with CSS |
| `dither-battery` | `value`, `max`, `charging` | Charge level |
| `dither-steps` | `value`, `max` | Current step in a process |
| `dither-candle` | `seconds` | Timer that burns down. Event: `done`. Method: `light()` |
| `dither-countdown` | `to`: a date | Counts down. Event: `done` |
| `dither-rocket` | `value`, `max` | Progress as a launch |
| `dither-bars`, `dither-area`, `dither-donut`, `dither-radar` | `values`, `labels`, `max` | Charts with hover values |
| `dither-heat` | `values` | Calendar heatmap, seven values a column |
| `dither-flow` | `links`: `from,to,number` with `;` between | Flow (Sankey) chart |
| `dither-bubbles` | `values`, `labels` | Balls sized by value |
| `dither-skyline` | `values` | A year as a 3D city, one tower a day. Takes the same values as `dither-heat` |
| `dither-gauge` | `value`, `max` | Dial |
| `dither-scatter` | `points`: `x,y; x,y` | Scatter plot |
| `dither-stream` | `series`: `3,4,5; 2,2,6`, `labels` | Stacked areas |
| `dither-candles` | `candles`: `open,high,low,close; ...`, `labels` | Price candles |
| `dither-tree`, `dither-funnel` | `values`, `labels` | Treemap and funnel |
| `dither-waveform` | `values` or `seed`, `progress` 0 to 100 | Audio waveform. Click to seek. Event: `seek` |
| `dither-timeline` | `spans`: `start,end; ...`, `labels`, `now` | Plan with a bar per row |
| `dither-spark` | `values` | Tiny line inside text |
| `dither-spectrum` | `bars` | Audio bars. Property: `levels`, numbers from 0 to 1 |
| `dither-avatar` | `name` | A planet made from a name |
| `dither-moon` | `date` | The moon tonight, or on a date |
| `dither-sky` | `hour` | Sky for the visitor's time of day |
| `dither-weather` | `kind`: sun, cloud, rain, snow, storm, fog | Animated weather |
| `dither-clock` | `time` | Analogue clock |
| `dither-compass` | `heading` in degrees | Compass |
| `dither-thermo` | `value`, `min`, `max` | Thermometer |
| `dither-sonar` | `points`: `degrees,distance; ...` | Sweeping scan |
| `dither-map` | `points`: `lon,lat; lon,lat` | World map with pins |
| `dither-terrain` | | Moving mountain ranges |
| `dither-globe` | `points`: `lon,lat; lon,lat` | Turning globe with pins. Drag to spin |
| `dither-orbit` | `date` | Planet positions today, or on a date. Distances are not to scale |
| `dither-city` | `hour` | Skyline that lights up at night |
| `dither-scene` | `kind`, `src`, `night`: auto, on, off, `fade`, `focus`, `mono` | Living landscape in colour dots that fades into the page at the top. Made for heroes and footers. Kinds: `coast`, `egypt`, `kyoto`, `rome`, `petra`, `maya`, `santorini`, `agra`, `wall`, `castle`, `venice`, `paris`, `istanbul`, `holland`, `fjord`, `alps`, `savanna`, `newyork`, `quaid`, `mars`, `lahore`, `hunza`, `london`, `goldengate`, `sydney`, `rio`, `dubai`, `hongkong`, `cappadocia`, `reef`. Give `src` to use your own picture. Dark pages see it at night. Method: `replay()` |
| `dither-shader` | `kind`, `colors`, `speed`, `levels`: 2 to 16, `shape`: square, dot, glyph | Moving background in full colour, drawn in dots. `colors` is a background and three inks, as hex. Kinds: `marbles`, `bangles`, `prism`, `bubbles`, `chai`, `monsoon`, `silk`, `ebru`, `aurora`, `lanterns`, `eclipse`, `jali`, `kites`, `origami`, `truckart`, `ralli`, `cubes`, `stepwell`, `bricks`, `honey`, `fireflies`, `starlings`, `sparkler`, `puddle` |
| `dither-aquarium` | `fish` | Fish that avoid the pointer |
| `dither-solid` | `kind`: torus, cube, knot, drop | Turning 3D shape. Drag to spin |
| `dither-fire` | `heat` 0 to 100 | Fire |
| `dither-life` | | Game of Life you can draw on |
| `dither-ink` | | Drawing pad with spreading ink. Method: `clear()` |
| `dither-plant` | `value` 0 to 100 | A plant that grows |
| `dither-voice` | `level` 0 to 1 | Voice orb |
| `dither-vinyl` | `playing` | Record player |
| `dither-eye` | `closed` | Eye that follows the pointer |
| `dither-cat` | `asleep` | Cat that wakes and watches the pointer |
| `dither-jelly` | `many` 1 to 5 | Jellyfish. The big one swims to the pointer |
| `dither-breathe` | `pattern`: seconds in, hold, out, hold | Breathing exercise |
| `dither-dragon` | | Long dragon that chases the pointer |
| `dither-mirror` | `contrast`, `invert` | The visitor's camera, live in ink. Starts when they press its button. Needs https. Methods: `start()`, `stop()`, `snapshot()` gives a PNG blob. Events: `start`, `error` |
| `dither-ghost` | | Shy ghost for empty pages |
| `dither-snowglobe` | | Shake it. Method: `shake()` |
| `dither-maze` | `seed` | Maze that solves itself |
| `dither-lava` | | Lava lamp |
| `dither-flock` | `birds` | Flocking birds |
| `dither-fireworks` | `auto` | Fireworks on click. Method: `burst(x, y)` |
| `dither-beat` | `bpm`, `pattern`: four rows of `x` and `.` with `\|` between | Drum machine with sound. Property: `pattern`. Methods: `play()`, `stop()`. Event: `change` |
| `dither-wheel` | `options` | Wheel that picks one. Method: `spin(position)`. Event: `pick` with the choice |
| `dither-blocks` | | Falling blocks. Plays itself until someone takes over. Event: `score` with the rows cleared |
| `dither-piano` | `octaves` 1 to 5, `muted` | Piano with sound. Play with the pointer or keys A to K. Method: `play(note)`, 0 is the lowest C. Event: `note`, a MIDI number |
| `dither-snake` | | Snake. Plays itself until someone takes over. Event: `score` |
| `dither-dice`, `dither-coin` | `value` | Click to roll or flip. Methods: `roll()`, `flip()`. Events: `roll`, `flip` |
| `dither-text` | `text` | Large text. A new value dissolves in |
| `dither-flap` | `text`, `\|` starts a new line | Split-flap board. New text flips into place |
| `dither-marquee` | `text`, `speed` | Travelling text |
| `dither-stamp` | `text` | Round seal with text on the rim |
| `dither-pattern` | `kind`: waves, rings, contour, moire, weave, plasma | Moving background |
| `dither-photo` | `src`, `alt`, `contrast`, `invert` | Dithered photo without WebGL. Images from other sites need CORS |
| `dither-dots` | `art`: press, toggle, heart, bell, lock, mail, bubble, flower, arrow, check, cross, plus, down, search; `map`, `field`, `cell` | Drawing in big round dots and flat colours. `map` is your own, one letter a dot: `#` ink, `o` paper, `*` accent, `+` field, `/` for a new row. `field` adds a floor of dots. Colours: `color`, `--dither-paper`, `--dither-accent`, `--dither-field`, `--dither-ground` |
| `dither-divider` | `flip` | Ragged fade between sections |
| `dither-reveal` | | Uncovers its content on scroll. Method: `replay()` |
| `dither-scratch` | `label` | Scratch to reveal. Event: `reveal` |
| `dither-frame` | | Border that thickens towards the pointer |
| `dither-compare` | `src`, `alt`, `algorithm`, `cell`, `shape`, `colors` | Slide between a photo and its dither |

There is also `dissolve(update)`, a full-screen ink wipe for page and theme changes.

## Design system

One stylesheet gives plain HTML the look of [the design system page](https://dheet.aliarain.com/system): five flat colours and big dots.

```html
<script type="module">import 'dheet/system.css'; import 'dheet/ui/dots'</script>
<main class="dh" data-palette="monsoon">
  <button class="dh-button">Save <dither-dots art="arrow" aria-hidden="true"></dither-dots></button>
</main>
```

- Palettes: `truck` (the default), `monsoon`, `pista`, `gulab`. Or set `--dh-field`, `--dh-hot`, `--dh-ink`, `--dh-cream` and `--dh-spark` yourself.
- `data-tone="field | hot | ink | cream"` on any block recolours everything in it.
- Type: `dh-title`, `dh-head`, `dh-name`, `dh-lead`, `dh-note`. Set `--dh-display` and `--dh-text` to your fonts.
- Parts: `dh-button` (`quiet`, `small`, `icon`), `dh-row`, `dh-nav`, `dh-hero` with `dh-stage`, `dh-callout`, `dh-cards`, `dh-card`, `dh-field`, `dh-check`, `dh-segment`, `dh-tag`, `dh-notice`, `dh-stat`, `dh-progress`, `dh-table`, `dh-fold`. The page has the HTML of each.
- After changing colours from script, call `wake()` on each `dither-dots`.

## Playground

Clone the repository, then:

```bash
npm --prefix site install
npm run dev
```

The site is a Next.js app in `site/`. It imports the library from `src/`, so a change there shows at once. Open http://localhost:4173. It has four pages:

- **Home:** the 30 places from `dither-scene`
- **Shaders:** the 24 backgrounds from `dither-shader`, with colours, code, picture and video
- **Studio:** drag pieces and your own images onto a board, then save a picture or copy the HTML
- **Components:** every tag with its settings and code
- **Photos and video:** the image engine

In Photos and video, drop in an image or video, adjust it, then copy the code, save a PNG, SVG or video, or copy a prompt for your AI tool with your settings in it.

## What is in it

- **Sources:** images, video, webcam, canvas, your own GLSL, and ten animated scenes (`globe`, `bloom`, `membrane`, `flow`, `blackhole`, `ocean`, `tunnel`, `jellyfish`, `galaxy`, `helix`)
- **Algorithms:** Bayer 2, 4 and 8, blue noise, white noise, lines, Floyd-Steinberg, Atkinson, or none
- **Marks:** square, dot, diamond, plus, text characters, numbered tiles, and tone-sized halftone
- **Effects:** morph between sources, ink trails, line drawing, click ripples, pointer push
- **Export:** PNG, SVG and video
- **Colour:** paper plus up to seven inks, or the source's own colours
- **Behaviour:** pauses offscreen, shows a still frame under reduced motion, recovers from a lost WebGL context

## Use it with an AI tool

Paste [PROMPT.md](PROMPT.md) into your chat or project rules. It is a few lines that send the model to [llms.txt](llms.txt), which has every tag, option and recipe.

## How it works

1. **Tone pass.** The source is drawn to a tiny texture with one pixel per cell. Mipmaps average photos cleanly.
2. **Effects pass.** Morphs, trails and line drawing run on that tiny texture, so they cost almost nothing.
3. **Threshold.** Bayer, noise and lines run in the shader. Floyd-Steinberg and Atkinson run on that tiny texture on the CPU, because each cell depends on the one before it.
4. **Mark pass.** Each cell gets an ink and draws its shape. Cells always snap to whole device pixels, which keeps the pattern free of moiré.

To deploy it on Vercel, run `vercel` in the repository folder (not in `site/`) and answer `site` when it asks which directory holds the code.

## Limits

- Needs WebGL2.
- Browsers allow about 16 WebGL canvases on a page. This limits `dither()`, `<dither-lab>` and `<dither-compare>`; the other components use 2D canvas. All `<dither-scene>` elements on a page share one context, and so do all `<dither-shader>` elements, and without WebGL2 they show the plain painting.
- Component form controls need `ElementInternals` (Chrome 90, Firefox 119, Safari 16.4 or later).
- Floyd-Steinberg and Atkinson at cells under 3px on a full-screen moving source can drop frames.
- Remote images and videos need CORS headers.

## Credits

Written from scratch. The controls were inspired by Praveen Kumar's [Dither Shader for Figma](https://www.figma.com/community/file/1673462506064907726/dither-shader) (CC BY 4.0). Map data is [Natural Earth](https://www.naturalearthdata.com), public domain.

MIT licensed.

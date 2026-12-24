# ditherlab

A dither engine and 66 web components. Turn images, video, webcam and shaders into ink. No dependencies, no build step.

```js
import { dither, presets } from 'ditherlab'

dither(document.querySelector('canvas'), presets.bloom)
dither(document.querySelector('#photo'), { source: '/portrait.jpg', algorithm: 'atkinson', cell: 2 })
```

Or as an element, in plain HTML or any framework:

```html
<script type="module">import 'ditherlab'</script>
<dither-lab preset="liquidity" alt="Numbered globe" style="height: 480px"></dither-lab>
```

Give the canvas or element a size in CSS. Without a bundler, import from a CDN such as `https://esm.sh/ditherlab`.

## Components

```html
<script type="module">import 'ditherlab/ui'</script>
<dither-moon></dither-moon>
<dither-bars values="12,19,8" labels="Mon,Tue,Wed"></dither-bars>
<dither-button type="submit">Save changes</dither-button>
```

Components take their ink from CSS `color`. Set `--dither-accent` for the second colour and `--dither-paper` for text on ink. All accept `cell` (grid size in pixels), `shape="dot"` and `label`.

| Tag | Attributes | What it does |
|---|---|---|
| `dither-button` | `type`, `disabled` | Button that floods with ink on hover. Works in forms |
| `dither-switch`, `dither-check` | `checked`, `name`, `value`, `label`, `disabled` | Form toggles. Property: `checked` |
| `dither-slider` | `min`, `max`, `step`, `value`, `name`, `label` | Range input. Property: `value` |
| `dither-drop` | `accept`, `multiple`, `name`, `label` | File drop area. Property: `files` |
| `dither-tabs` | `options`, `value`, `name`, `label`, `disabled` | Pick one of a few. Property: `value`. Event: `change` |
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
| `dither-bars`, `dither-area`, `dither-donut`, `dither-radar` | `values`, `labels`, `max` | Charts with hover values |
| `dither-heat` | `values` | Calendar heatmap, seven values a column |
| `dither-gauge` | `value`, `max` | Dial |
| `dither-scatter` | `points`: `x,y; x,y` | Scatter plot |
| `dither-stream` | `series`: `3,4,5; 2,2,6`, `labels` | Stacked areas |
| `dither-candles` | `candles`: `open,high,low,close; ...`, `labels` | Price candles |
| `dither-tree`, `dither-funnel` | `values`, `labels` | Treemap and funnel |
| `dither-waveform` | `values` or `seed`, `progress` 0 to 100 | Audio waveform. Click to seek. Event: `seek` |
| `dither-avatar` | `name` | A planet made from a name |
| `dither-moon` | `date` | The moon tonight, or on a date |
| `dither-sky` | `hour` | Sky for the visitor's time of day |
| `dither-weather` | `kind`: sun, cloud, rain, snow, storm, fog | Animated weather |
| `dither-clock` | `time` | Analogue clock |
| `dither-map` | `points`: `lon,lat; lon,lat` | World map with pins |
| `dither-terrain` | | Moving mountain ranges |
| `dither-globe` | `points`: `lon,lat; lon,lat` | Turning globe with pins. Drag to spin |
| `dither-orbit` | `date` | Planet positions today, or on a date. Distances are not to scale |
| `dither-city` | `hour` | Skyline that lights up at night |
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
| `dither-lava` | | Lava lamp |
| `dither-flock` | `birds` | Flocking birds |
| `dither-fireworks` | `auto` | Fireworks on click. Method: `burst(x, y)` |
| `dither-snake` | | Snake. Plays itself until someone takes over. Event: `score` |
| `dither-dice`, `dither-coin` | `value` | Click to roll or flip. Methods: `roll()`, `flip()`. Events: `roll`, `flip` |
| `dither-text` | `text` | Large text. A new value dissolves in |
| `dither-marquee` | `text`, `speed` | Travelling text |
| `dither-stamp` | `text` | Round seal with text on the rim |
| `dither-pattern` | `kind`: waves, rings, contour, moire, weave, plasma | Moving background |
| `dither-photo` | `src`, `alt`, `contrast`, `invert` | Dithered photo without WebGL. Images from other sites need CORS |
| `dither-divider` | `flip` | Ragged fade between sections |
| `dither-reveal` | | Uncovers its content on scroll. Method: `replay()` |
| `dither-scratch` | `label` | Scratch to reveal. Event: `reveal` |
| `dither-frame` | | Border that thickens towards the pointer |
| `dither-compare` | `src`, `alt`, `algorithm`, `cell`, `shape`, `colors` | Slide between a photo and its dither |

There is also `dissolve(update)`, a full-screen ink wipe for page and theme changes.

## Playground

Clone the repository, then:

```bash
npm run dev
```

Open http://localhost:4173, or http://localhost:4173/gallery.html for the components. Drop in an image or video, adjust it, then copy the code, save a PNG, SVG or video, or copy a prompt for your AI tool with your settings in it.

## What is in it

- **Sources:** images, video, webcam, canvas, your own GLSL, and ten animated scenes (`globe`, `bloom`, `membrane`, `flow`, `blackhole`, `ocean`, `tunnel`, `jellyfish`, `galaxy`, `helix`)
- **Algorithms:** Bayer 2, 4 and 8, blue noise, white noise, lines, Floyd-Steinberg, Atkinson, or none
- **Marks:** square, dot, diamond, plus, text characters, numbered tiles, and tone-sized halftone
- **Effects:** morph between sources, ink trails, line drawing, click ripples, pointer push
- **Export:** PNG, SVG and video
- **Colour:** paper plus up to seven inks, or the source's own colours
- **Behaviour:** pauses offscreen, shows a still frame under reduced motion, recovers from a lost WebGL context

## Use it with an AI tool

[PROMPT.md](PROMPT.md) is a system prompt that teaches a model the API and how to design with dither. Paste it into your tool's system prompt or project rules. It also lists every option.

## How it works

1. **Tone pass.** The source is drawn to a tiny texture with one pixel per cell. Mipmaps average photos cleanly.
2. **Effects pass.** Morphs, trails and line drawing run on that tiny texture, so they cost almost nothing.
3. **Threshold.** Bayer, noise and lines run in the shader. Floyd-Steinberg and Atkinson run on that tiny texture on the CPU, because each cell depends on the one before it.
4. **Mark pass.** Each cell gets an ink and draws its shape. Cells always snap to whole device pixels, which keeps the pattern free of moiré.

## Limits

- Needs WebGL2.
- Browsers allow about 16 WebGL canvases on a page. This limits `dither()`, `<dither-lab>` and `<dither-compare>`; the other components use 2D canvas.
- Component form controls need `ElementInternals` (Chrome 90, Firefox 119, Safari 16.4 or later).
- Floyd-Steinberg and Atkinson at cells under 3px on a full-screen moving source can drop frames.
- Remote images and videos need CORS headers.

## Credits

Written from scratch. The controls were inspired by Praveen Kumar's [Dither Shader for Figma](https://www.figma.com/community/file/1673462506064907726/dither-shader) (CC BY 4.0). Map data is [Natural Earth](https://www.naturalearthdata.com), public domain.

MIT licensed.

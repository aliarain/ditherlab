// What the gallery shows. Each piece: [columns, markup, what it does, settings, stage style]
// A setting is a list of choices, a [min, max, step] range, true for a switch, or '' for text.
const SQ = 'width:min(100%,380px)', WIDE = 'width:100%;height:min(46vh,360px)', AS = ''
const pct = [0, 100, 1], names = ['Ada', 'Grace', 'Alan', 'Linus', 'Margaret', 'Dennis', 'Katherine', 'Ken']
const days = 'Mon,Tue,Wed,Thu,Fri,Sat,Sun', cities = '74.3,31.5; -0.1,51.5; -122.4,37.8; 139.7,35.7'
const year = Array.from({ length: 52 * 7 }, (_, i) => Math.max(0, Math.round(6 * Math.sin(i / 23) + 5 * Math.abs(Math.sin(i * 12.9)) - (i % 7 > 4 ? 4 : 0)))).join()
const points = Array.from({ length: 60 }, (_, i) => { const a = i % 3, s = Math.sin(i * 91.7) * 9, c = Math.sin(i * 37.3) * 9; return `${(20 + a * 30 + s).toFixed(1)},${([30, 70, 45][a] + c).toFixed(1)}` }).join('; ')
let last = 50
const candles = Array.from({ length: 28 }, (_, i) => { const o = last, c = +(o + Math.sin(i * 7.1) * 5 + Math.sin(i / 4) * 2.4).toFixed(1); last = c; return [o, +(Math.max(o, c) + 1 + Math.abs(Math.sin(i * 3)) * 3).toFixed(1), +(Math.min(o, c) - 1 - Math.abs(Math.sin(i * 5)) * 3).toFixed(1), c].join() }).join('; ')

export const sections = [
  { title: 'Controls', paper: '#ffffff', ink: '#2a35c9', accent: '#ff6b3d', items: [
    [4, '<dither-button>Save changes</dither-button>', 'The ends dissolve. Hover floods it, a press sends a ring outwards. Submits forms.', { disabled: true }, AS],
    [4, '<dither-hold seconds="1">Hold to delete</dither-hold>', 'Fires confirm once it has been held down. For actions that cannot be undone.', { seconds: [.5, 4, .5], disabled: true }, AS],
    [4, '<dither-tabs options="Day,Week,Month" label="Range"></dither-tabs>', 'Pick one of a few. The ink slides across.', { options: '', disabled: true }, AS],
    [3, '<dither-switch label="Notifications" checked></dither-switch>', 'The thumb breaks into grains, crosses and settles.', { checked: true, disabled: true }, 'width:128px;height:64px'],
    [3, '<dither-check label="Accept" checked></dither-check>', 'Ink spreads from the centre and leaves a tick.', { checked: true, disabled: true }, 'width:72px;height:72px'],
    [6, '<dither-rating label="Rating" value="4" max="5"></dither-rating>', 'Stars that turn as they fill.', { value: [0, 5, 1], max: [3, 10, 1] }, 'height:72px'],
    [3, '<dither-knob label="Gain" value="64"></dither-knob>', 'A dial. Drag sideways or use the arrow keys.', { value: pct }, 'width:240px'],
    [3, '<dither-pad label="Position" x="0.7" y="0.6"></dither-pad>', 'Two values at once.', { x: [0, 1, .01], y: [0, 1, .01] }, SQ],
    [6, '<dither-slider label="Volume" value="64"></dither-slider>', 'The track gets denser towards the value.', { value: pct, disabled: true }, 'width:100%;height:56px'],
    [12, '<dither-drop label="Upload a file"></dither-drop>', 'Ink gathers at the edges when a file is over it.', { multiple: true, accept: '' }, WIDE],
  ] },
  { title: 'Waiting', paper: '#ffe9dc', ink: '#a3222b', accent: '#1d4ed8', items: [
    [8, '<dither-progress value="68"></dither-progress>', 'Fills with a crumbling edge. Remove value for ongoing work.', { value: pct }, 'width:100%;height:48px'],
    [4, '<dither-steps value="3" max="5"></dither-steps>', 'Where someone is in a process.', { value: [1, 8, 1], max: [2, 8, 1] }, 'width:100%;height:56px'],
    [3, '<dither-ring value="72"><b>72%</b></dither-ring>', 'Radial progress with your content in the middle.', { value: pct }, SQ],
    [3, '<dither-sand></dither-sand>', 'Every grain falls for real. It turns over when it runs out.', {}, 'width:220px;height:340px'],
    [3, '<dither-candle seconds="60"></dither-candle>', 'A timer that burns down, then fires done.', { seconds: [5, 300, 5] }, 'width:210px;height:360px'],
    [3, '<dither-battery value="58" charging></dither-battery>', 'Liquid charge. Turns to the accent when low.', { value: pct, charging: true }, 'width:320px;height:150px'],
    [4, '<dither-loader kind="swarm"></dither-loader>', 'Four spinners in one tag.', { kind: ['orbit', 'pulse', 'scan', 'swarm'] }, 'width:200px', '<div class="row"><dither-loader kind="orbit"></dither-loader><dither-loader kind="pulse"></dither-loader><dither-loader kind="scan"></dither-loader><dither-loader kind="swarm"></dither-loader></div>'],
    [8, '<dither-skeleton></dither-skeleton>', 'A placeholder with mist moving through it. Size it with CSS.', {}, WIDE, '<div class="stack"><dither-skeleton style="height:64px"></dither-skeleton><dither-skeleton></dither-skeleton><dither-skeleton style="width:60%"></dither-skeleton></div>'],
  ] },
  { title: 'Charts', paper: '#eef3ea', ink: '#1f5134', accent: '#e0552b', items: [
    [6, `<dither-bars values="12,19,8,24,31,17,9" labels="${days}"></dither-bars>`, 'Bars. Hover for values.', { values: '', labels: '' }, WIDE],
    [6, `<dither-area values="4,9,7,14,11,19,24" labels="${days}"></dither-area>`, 'A line with ink settling under it.', { values: '', labels: '' }, WIDE],
    [12, `<dither-candles candles="${candles}"></dither-candles>`, 'Open, high, low and close. Falling candles use the accent.', { candles: '' }, WIDE],
    [6, '<dither-stream series="4,8,6,9,12,8,5; 6,5,9,7,5,9,11; 3,4,3,8,9,6,4; 5,3,4,4,7,5,8" labels="Web,Mail,Search,Ads"></dither-stream>', 'Stacked areas around a centre line.', { series: '', labels: '' }, WIDE],
    [6, `<dither-scatter points="${points}"></dither-scatter>`, 'Points glow, so clusters stand out.', { points: '' }, WIDE],
    [6, '<dither-tree values="42,23,14,9,7,5" labels="Rent,Food,Travel,Books,Music,Other"></dither-tree>', 'Each value gets its share of the area.', { values: '', labels: '' }, WIDE],
    [6, '<dither-funnel values="1200,760,410,180" labels="Visited,Signed up,Tried,Paid"></dither-funnel>', 'Steps that narrow, first to last.', { values: '', labels: '' }, WIDE],
    [4, '<dither-donut values="46,27,18,9" labels="Search,Direct,Social,Mail"></dither-donut>', 'Shares of a whole, dark to light.', { values: '', labels: '' }, SQ],
    [4, '<dither-radar values="8,6,9,4,7,5" labels="Speed,Range,Grip,Cost,Comfort,Noise" max="10"></dither-radar>', 'Several qualities at once.', { values: '', labels: '', max: [1, 20, 1] }, SQ],
    [4, '<dither-gauge value="64" label="Battery 64%"></dither-gauge>', 'One value on a dial.', { value: pct }, SQ],
    [12, '<dither-waveform seed="Night drive" progress="38"></dither-waveform>', 'Click to seek. Give it real values, or a seed for a stand-in.', { seed: '', progress: pct }, 'width:100%;height:160px'],
    [12, `<dither-heat values="${year}"></dither-heat>`, 'A year in days, seven to a column.', { values: '' }, 'width:100%'],
  ] },
  { title: 'World', paper: '#101430', ink: '#e8ddff', accent: '#ffb347', items: [
    [8, `<dither-map points="${cities}"></dither-map>`, 'Flat map with pulsing pins, as lon,lat pairs.', { points: '' }, 'width:100%'],
    [4, `<dither-globe points="${cities}"></dither-globe>`, 'The same pins on a globe. Drag to spin it.', { points: '' }, SQ],
    [12, '<dither-city hour="21"></dither-city>', 'Windows light up after dark. Without hour it follows the visitor\'s clock.', { hour: [0, 24, .25] }, WIDE],
    [4, '<dither-orbit></dither-orbit>', 'The planets where they are today, or on a date you give.', { date: '' }, SQ],
    [4, '<dither-moon></dither-moon>', 'The moon as it looks tonight.', { date: '' }, SQ],
    [4, '<dither-clock></dither-clock>', 'The shaded part is how much of the hour has gone.', { time: '' }, SQ],
    [12, '<dither-sky hour="16.6"></dither-sky>', 'Sun, moon and stars for the hour.', { hour: [0, 24, .1] }, WIDE],
    [12, '<dither-weather kind="storm"></dither-weather>', 'Six kinds of weather.', { kind: ['sun', 'cloud', 'rain', 'snow', 'storm', 'fog'] }, SQ, `<div class="row">${['sun', 'cloud', 'rain', 'snow', 'storm', 'fog'].map(k => `<dither-weather kind="${k}" style="width:150px"></dither-weather>`).join('')}</div>`],
    [12, '<dither-terrain></dither-terrain>', 'Mountain ranges sliding past.', {}, WIDE],
  ] },
  { title: 'Characters', paper: '#f4d9ff', ink: '#4b1670', accent: '#e23a2e', items: [
    [4, '<dither-cat></dither-cat>', 'Naps until your pointer comes near, then watches it.', { asleep: true }, SQ],
    [4, '<dither-eye></dither-eye>', 'Follows the pointer and blinks. Close it over a password field.', { closed: true }, SQ],
    [4, '<dither-plant value="100"></dither-plant>', 'Grows with a value. Good for streaks and goals.', { value: pct }, SQ],
    [4, '<dither-voice level="0.4"></dither-voice>', 'Set level as audio comes in.', { level: [0, 1, .01] }, SQ],
    [4, '<dither-vinyl playing></dither-vinyl>', 'Add playing to drop the needle.', { playing: true }, SQ],
    [4, '<dither-lava></dither-lava>', 'A lava lamp.', {}, 'width:190px;height:400px'],
    [6, '<dither-avatar name="Ada"></dither-avatar>', 'Every name gets its own planet.', { name: '' }, 'width:260px;height:260px', `<div class="row">${names.map(n => `<dither-avatar name="${n}" style="width:72px;height:72px"></dither-avatar>`).join('')}</div>`],
    [6, '<dither-solid kind="knot"></dither-solid>', 'Shapes turning in space. Drag to spin.', { kind: ['torus', 'cube', 'knot', 'drop'] }, SQ, `<div class="row">${['torus', 'cube', 'knot', 'drop'].map(k => `<dither-solid kind="${k}" style="width:124px"></dither-solid>`).join('')}</div>`],
  ] },
  { title: 'Playthings', paper: '#160b08', ink: '#ffb27a', accent: '#ff4d2e', items: [
    [6, '<dither-fireworks auto></dither-fireworks>', 'Click for a burst, or call burst() when something goes right.', { auto: true }, WIDE],
    [6, '<dither-flock birds="90"></dither-flock>', 'Birds that fly together. Your pointer is a hawk.', { birds: [10, 200, 5] }, WIDE],
    [6, '<dither-snake></dither-snake>', 'Plays itself. Click it and press an arrow key to take over.', {}, WIDE],
    [6, '<dither-aquarium fish="7"></dither-aquarium>', 'Fish that keep away from your pointer.', { fish: [0, 30, 1] }, WIDE],
    [6, '<dither-fire heat="70"></dither-fire>', 'Your pointer feeds the flames.', { heat: pct }, WIDE],
    [6, '<dither-life></dither-life>', 'Conway\'s Game of Life. Draw on it.', {}, WIDE],
    [3, '<dither-dice value="5"></dither-dice>', 'Click to roll.', { value: [1, 6, 1] }, SQ],
    [3, '<dither-coin></dither-coin>', 'Click to flip.', { value: ['heads', 'tails'] }, SQ],
    [6, '<dither-ink style="border:1px solid"></dither-ink>', 'Wet paper. Draw, and the ink spreads and dries.', {}, WIDE],
  ] },
  { title: 'Surfaces', paper: '#fffbe8', ink: '#7a4a00', accent: '#1c7c74', items: [
    [12, '<dither-marquee text="Ink on paper, one cell at a time. " speed="60" style="font-size:72px;font-weight:700"></dither-marquee>', 'Text that travels. It stops under your pointer.', { text: '', speed: [0, 300, 5] }, 'width:100%;font-size:96px;font-weight:700'],
    [6, '<dither-text class="count" text="1,284"></dither-text>', 'Large text. A new value dissolves into place.', { text: '' }, 'font-size:clamp(56px,9vw,120px);font-weight:700'],
    [3, '<dither-stamp text="Printed in ink, "></dither-stamp>', 'A round seal with your words on the rim.', { text: '' }, SQ],
    [3, '<dither-photo src="PHOTO" contrast="1.15" alt="A lit sphere on a table"></dither-photo>', 'A dithered photo without WebGL, so a page can hold hundreds.', { contrast: [.5, 3, .05], invert: true }, 'width:100%'],
    [6, '<dither-compare src="PHOTO" alt="A lit sphere on a table"></dither-compare>', 'Slide between a photo and its dither.', { algorithm: ['atkinson', 'floyd', 'bayer2', 'bayer4', 'bayer8', 'blue', 'noise', 'lines'], shape: ['square', 'dot', 'diamond', 'plus'] }, 'width:100%'],
    [6, '<dither-pattern kind="contour"></dither-pattern>', 'Six moving backgrounds.', { kind: ['waves', 'rings', 'contour', 'moire', 'weave', 'plasma'] }, WIDE, `<div class="tiles">${['waves', 'rings', 'contour', 'moire', 'weave', 'plasma'].map(k => `<dither-pattern kind="${k}" style="height:120px"></dither-pattern>`).join('')}</div>`],
    [6, '<dither-frame>The border thickens where you point. The middle stays clear, so text is easy to read.</dither-frame>', 'A border that follows the pointer.', {}, 'width:100%'],
    [6, '<dither-scratch label="Reveal the code"><p style="padding:48px 28px;font-size:20px">Your code is INK-2026</p></dither-scratch>', 'Scratch it off. Fires reveal.', {}, 'width:100%'],
    [6, '<dither-reveal><p class="panel">This panel appears out of paper as you scroll to it.</p></dither-reveal>', 'Covers its content, then breaks up on scroll.', {}, 'width:100%'],
    [6, '<dither-button class="wipe">Dissolve the page</dither-button>', 'dissolve() covers the screen in ink, runs your change, then clears.', {}, AS, null, 'dissolve()', "import { dissolve } from 'ditherlab/ui'\n\nawait dissolve(() => {\n  // change the page here\n})"],
    [12, '<dither-divider></dither-divider>', 'A ragged fade between two sections.', { flip: true }, 'width:100%;height:160px'],
  ] },
]

/** Shared by every component except dither-compare. */
export class DitherElement extends HTMLElement {
  /** Repaint on the next frame. Needed only after changing CSS colours from script. */
  wake(): void
}
export class DitherButton extends DitherElement {}
export class DitherSwitch extends DitherElement { checked: boolean }
export class DitherCheck extends DitherElement { checked: boolean }
export class DitherSlider extends DitherElement { value: number }
export class DitherDrop extends DitherElement { readonly files: FileList }
export class DitherProgress extends DitherElement {}
export class DitherRing extends DitherElement {}
export class DitherLoader extends DitherElement {}
export class DitherSand extends DitherElement {}
export class DitherSkeleton extends DitherElement {}
export class DitherBars extends DitherElement {}
export class DitherArea extends DitherElement {}
export class DitherDonut extends DitherElement {}
export class DitherHeat extends DitherElement {}
export class DitherRadar extends DitherElement {}
export class DitherGauge extends DitherElement {}
export class DitherAvatar extends DitherElement {}
export class DitherMoon extends DitherElement {}
export class DitherSky extends DitherElement {}
export class DitherWeather extends DitherElement {}
export class DitherClock extends DitherElement {}
export class DitherMap extends DitherElement {}
export class DitherTerrain extends DitherElement {}
export class DitherSolid extends DitherElement {}
export class DitherFire extends DitherElement {}
export class DitherLife extends DitherElement {}
export class DitherInk extends DitherElement { clear(): void }
export class DitherPlant extends DitherElement {}
export class DitherVoice extends DitherElement { /** 0..1 */ level: number }
export class DitherVinyl extends DitherElement {}
export class DitherEye extends DitherElement {}
export class DitherText extends DitherElement {}
export class DitherDivider extends DitherElement {}
export class DitherReveal extends DitherElement { replay(): void }
export class DitherScratch extends DitherElement { open(): void }
export class DitherFrame extends DitherElement {}
export class DitherKnob extends DitherElement { value: number }
export class DitherRating extends DitherElement { value: number }
export class DitherTabs extends DitherElement { value: string }
export class DitherHold extends DitherElement {}
export class DitherPad extends DitherElement { /** 0..1 */ x: number; /** 0..1 */ y: number }
export class DitherBattery extends DitherElement {}
export class DitherSteps extends DitherElement {}
export class DitherCandle extends DitherElement { light(): void }
export class DitherScatter extends DitherElement {}
export class DitherStream extends DitherElement {}
export class DitherCandles extends DitherElement {}
export class DitherTree extends DitherElement {}
export class DitherFunnel extends DitherElement {}
export class DitherWaveform extends DitherElement {}
export class DitherGlobe extends DitherElement {}
export class DitherAquarium extends DitherElement {}
export class DitherCity extends DitherElement {}
export class DitherShader extends DitherElement { static kinds: string[]; /** The colours and GLSL behind a kind. */ static load(kind: string): Promise<{ colors: string[]; glsl: string }> }
export class DitherScene extends DitherElement { static places: string[]; /** Play the entrance again. */ replay(): void }
export class DitherOrbit extends DitherElement {}
export class DitherCat extends DitherElement {}
export class DitherSnake extends DitherElement {}
export class DitherDice extends DitherElement { readonly value: number; roll(): void }
export class DitherCoin extends DitherElement { readonly value: 'heads' | 'tails'; flip(): void }
export class DitherFireworks extends DitherElement { /** 0..1 across and down */ burst(x?: number, y?: number): void }
export class DitherLava extends DitherElement {}
export class DitherFlock extends DitherElement {}
export class DitherMarquee extends DitherElement {}
export class DitherStamp extends DitherElement {}
export class DitherPattern extends DitherElement {}
export class DitherPhoto extends DitherElement {}
export class DitherField extends DitherElement { value: string }
export class DitherSelect extends DitherElement { value: string }
/** Dates are text like 2027-01-31, or '' for none. */
export class DitherDate extends DitherElement { value: string }
export class DitherCalendar extends DitherElement { value: string }
export class DitherRadio extends DitherElement { value: string }
export class DitherStepper extends DitherElement { value: number }
export class DitherSwipe extends DitherElement { value: number }
export class DitherDialog extends DitherElement { show(): void; close(): void }
export class DitherMenu extends DitherElement {}
export class DitherTooltip extends DitherElement {}
export class DitherToast extends DitherElement {}
export class DitherBadge extends DitherElement {}
export class DitherAccordion extends DitherElement {}
export class DitherPages extends DitherElement { value: number }
export class DitherQr extends DitherElement {}
export class DitherCountdown extends DitherElement {}
export class DitherRocket extends DitherElement {}
export class DitherTimeline extends DitherElement {}
export class DitherSpark extends DitherElement {}
export class DitherSpectrum extends DitherElement { /** Numbers from 0 to 1. Unset, it idles. */ levels: ArrayLike<number> | undefined }
export class DitherCompass extends DitherElement {}
export class DitherThermo extends DitherElement {}
export class DitherSonar extends DitherElement {}
export class DitherGhost extends DitherElement {}
export class DitherSnowglobe extends DitherElement { shake(): void }
export class DitherMaze extends DitherElement {}
export class DitherSkyline extends DitherElement {}
export class DitherLike extends DitherElement { checked: boolean }
export class DitherFlap extends DitherElement {}
export class DitherCode extends DitherElement { value: string }
export class DitherRange extends DitherElement { /** Both ends, low then high. */ value: [number, number] }
export class DitherCopy extends DitherElement {}
export class DitherFlow extends DitherElement {}
export class DitherBubbles extends DitherElement {}
export class DitherBreathe extends DitherElement {}
export class DitherJelly extends DitherElement {}
export class DitherBlocks extends DitherElement {}
export class DitherWheel extends DitherElement { /** Leave the position out for a random one. */ spin(position?: number): void }
export class DitherBeat extends DitherElement { /** Four rows of x and dot, with | between them. */ pattern: string; play(): void; stop(): void }
export class DitherDots extends DitherElement { /** The names `art` takes. */ static readonly names: string[] }
export class DitherMirror extends DitherElement { /** Asks for the camera. */ start(): Promise<void>; stop(): void; /** The picture right now, as a PNG. */ snapshot(): Promise<Blob | null> }
export class DitherPiano extends DitherElement { /** 0 is the lowest C. */ play(note: number): void }
export class DitherDragon extends DitherElement {}
export class DitherCompare extends HTMLElement {}

/** Fraction of the lunar cycle for a time in milliseconds. 0 = new, .5 = full. */
export function moonPhase(time: number): number
/** Show a message at the bottom of the screen. */
export function toast(message: string, options?: { seconds?: number }): DitherToast
/** A QR code as rows of 0 and 1. Up to 213 bytes of UTF-8. */
export function qr(text: string): number[][]
/** Fill the screen with ink, run `update`, then clear it. */
export function dissolve(update: () => unknown, options?: { color?: string; cell?: number; duration?: number }): Promise<void>

declare global {
  interface HTMLElementTagNameMap {
    'dither-button': DitherButton
    'dither-switch': DitherSwitch
    'dither-check': DitherCheck
    'dither-slider': DitherSlider
    'dither-drop': DitherDrop
    'dither-progress': DitherProgress
    'dither-ring': DitherRing
    'dither-loader': DitherLoader
    'dither-sand': DitherSand
    'dither-skeleton': DitherSkeleton
    'dither-bars': DitherBars
    'dither-area': DitherArea
    'dither-donut': DitherDonut
    'dither-heat': DitherHeat
    'dither-radar': DitherRadar
    'dither-gauge': DitherGauge
    'dither-avatar': DitherAvatar
    'dither-moon': DitherMoon
    'dither-sky': DitherSky
    'dither-weather': DitherWeather
    'dither-clock': DitherClock
    'dither-map': DitherMap
    'dither-terrain': DitherTerrain
    'dither-solid': DitherSolid
    'dither-fire': DitherFire
    'dither-life': DitherLife
    'dither-ink': DitherInk
    'dither-plant': DitherPlant
    'dither-voice': DitherVoice
    'dither-vinyl': DitherVinyl
    'dither-eye': DitherEye
    'dither-text': DitherText
    'dither-divider': DitherDivider
    'dither-reveal': DitherReveal
    'dither-scratch': DitherScratch
    'dither-frame': DitherFrame
    'dither-knob': DitherKnob
    'dither-rating': DitherRating
    'dither-tabs': DitherTabs
    'dither-hold': DitherHold
    'dither-pad': DitherPad
    'dither-battery': DitherBattery
    'dither-steps': DitherSteps
    'dither-candle': DitherCandle
    'dither-scatter': DitherScatter
    'dither-stream': DitherStream
    'dither-candles': DitherCandles
    'dither-tree': DitherTree
    'dither-funnel': DitherFunnel
    'dither-waveform': DitherWaveform
    'dither-globe': DitherGlobe
    'dither-aquarium': DitherAquarium
    'dither-city': DitherCity
    'dither-scene': DitherScene
    'dither-shader': DitherShader
    'dither-orbit': DitherOrbit
    'dither-cat': DitherCat
    'dither-snake': DitherSnake
    'dither-dice': DitherDice
    'dither-coin': DitherCoin
    'dither-fireworks': DitherFireworks
    'dither-lava': DitherLava
    'dither-flock': DitherFlock
    'dither-marquee': DitherMarquee
    'dither-stamp': DitherStamp
    'dither-pattern': DitherPattern
    'dither-photo': DitherPhoto
    'dither-field': DitherField
    'dither-select': DitherSelect
    'dither-date': DitherDate
    'dither-calendar': DitherCalendar
    'dither-radio': DitherRadio
    'dither-stepper': DitherStepper
    'dither-swipe': DitherSwipe
    'dither-dialog': DitherDialog
    'dither-menu': DitherMenu
    'dither-tooltip': DitherTooltip
    'dither-toast': DitherToast
    'dither-badge': DitherBadge
    'dither-accordion': DitherAccordion
    'dither-pages': DitherPages
    'dither-qr': DitherQr
    'dither-countdown': DitherCountdown
    'dither-rocket': DitherRocket
    'dither-timeline': DitherTimeline
    'dither-spark': DitherSpark
    'dither-spectrum': DitherSpectrum
    'dither-compass': DitherCompass
    'dither-thermo': DitherThermo
    'dither-sonar': DitherSonar
    'dither-ghost': DitherGhost
    'dither-snowglobe': DitherSnowglobe
    'dither-maze': DitherMaze
    'dither-skyline': DitherSkyline
    'dither-like': DitherLike
    'dither-flap': DitherFlap
    'dither-mirror': DitherMirror
    'dither-dots': DitherDots
    'dither-code': DitherCode
    'dither-range': DitherRange
    'dither-copy': DitherCopy
    'dither-flow': DitherFlow
    'dither-bubbles': DitherBubbles
    'dither-breathe': DitherBreathe
    'dither-jelly': DitherJelly
    'dither-blocks': DitherBlocks
    'dither-wheel': DitherWheel
    'dither-beat': DitherBeat
    'dither-piano': DitherPiano
    'dither-dragon': DitherDragon
    'dither-compare': DitherCompare
  }
}

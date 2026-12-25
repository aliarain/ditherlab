export type Algorithm = 'bayer2' | 'bayer4' | 'bayer8' | 'blue' | 'noise' | 'lines' | 'floyd' | 'atkinson' | 'none'
export type Shape = 'square' | 'dot' | 'diamond' | 'plus' | 'glyph' | 'number'
export type Scene = 'globe' | 'bloom' | 'membrane' | 'flow' | 'blackhole' | 'ocean' | 'tunnel' | 'jellyfish' | 'galaxy' | 'helix'
export type Preset = 'bloom' | 'membrane' | 'liquidity' | 'atlas' | 'etching' | 'terminal' | 'horizon' | 'tide' | 'medusa' | 'warp' | 'contour'
export type Source = Scene | 'camera' | (string & {}) | { glsl: string } | HTMLImageElement | HTMLVideoElement | HTMLCanvasElement

export interface Options {
  /** Scene name, `{ glsl }`, URL, or an image, video or canvas element. GLSL defines `float scene(vec2 p, float t)` for ink, or `vec3 scene(vec2 p, float t)` for colour. */
  source: Source
  algorithm: Algorithm
  shape: Shape
  /** Cell size in CSS pixels. */
  cell: number
  /** Share of the cell a mark covers, 0..1. */
  fill: number
  /** Scale marks by tone (halftone). */
  grow: boolean
  /** Paper first, then inks from lightest to darkest. 2 to 8 CSS colours. */
  colors: string[]
  /** Colour marks from the source instead of `colors`. Works for images, video and `{ glsl }` with a `vec3 scene`. */
  original: boolean
  /** 0 = hard bands, 1 = full dither. */
  intensity: number
  /** Added to lightness, -1..1. */
  brightness: number
  contrast: number
  /** Above 1 lightens midtones. */
  gamma: number
  sharpen: number
  /** Red, green and blue share of lightness. */
  weights: number[]
  invert: boolean
  fit: 'cover' | 'contain'
  zoom: number
  speed: number
  /** How far the pointer pushes the source, 0..1. */
  hover: number
  /** Shockwave when pressed, 0..1. */
  ripple: number
  /** 0 = tone, 1 = line drawing. */
  edge: number
  /** How much ink stays from the last frame, 0..1. */
  trail: number
  /** Trail movement as [right, down], in cells per frame at 60fps. */
  drift: number[]
  /** Seconds to dissolve into a new source. 0 switches at once. */
  morph: number
  accent: string
  /** Share of inked cells that flash the accent, 0..1. */
  sparkle: number
  /** Characters for the `glyph` shape, light to heavy. */
  glyphs: string
  /** CSS font shorthand. Must contain `1px` as the size. */
  font: string
  paused: boolean
}

export interface Dither {
  /** Resolves when the current source has loaded; rejects if it cannot. Replaced when `source` changes. */
  readonly ready: Promise<void>
  readonly options: Options
  set(options: Partial<Options>): Dither
  /** Current frame as a PNG. */
  snapshot(): Promise<Blob>
  /** Current frame as SVG markup. Throws for the `glyph` and `number` shapes. */
  svg(): string
  /** Record for some seconds (5 by default). Resolves to a video blob. */
  record(seconds?: number, bitsPerSecond?: number): Promise<Blob>
  destroy(): void
}

export const ALGORITHMS: Algorithm[]
export const SHAPES: Shape[]
export const MAX_COLORS: 8
export const defaults: Options
export const presets: Record<Preset, Partial<Options>>
export const scenes: Record<Scene, string>
export function dither(canvas: HTMLCanvasElement, options?: Partial<Options>): Dither
/** Error diffusion on ink values 0..1. Returns integer levels 0..levels. */
export function diffuse(tone: ArrayLike<number>, width: number, height: number, levels?: number, kind?: 'floyd' | 'atkinson', intensity?: number): Uint8Array
/** Tiling n x n blue-noise ranks. */
export function blueNoise(n?: number): Uint16Array
export function parseAttributes(attributes: Record<string, string>): Partial<Options>

import { clamp } from './base.js'

export const share = el => clamp(el.num('value') / (el.num('max', 100) || 1))
export const percent = el => [el.hasAttribute('value') ? 'progressbar' : 'status', el.hasAttribute('value') ? `${Math.round(share(el) * 100)}%` : 'Loading']

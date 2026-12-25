import { clamp, hash, noise } from './base.js'

/** Fill the screen with ink, run `update`, then clear it. For page and theme changes. */
export async function dissolve(update, { color = getComputedStyle(document.body).color, cell = 14, duration = 420 } = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return update()
  const c = document.createElement('canvas'), g = c.getContext('2d')
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483647;pointer-events:none'
  c.width = innerWidth
  c.height = innerHeight
  document.body.append(c)
  const w = Math.ceil(innerWidth / cell), h = Math.ceil(innerHeight / cell)
  const at = (x, y) => (x / w + y / h) * .3 + hash(x, y) * .15 + noise(x * .15, y * .15) * .25
  const run = clearing => new Promise(done => {
    const start = performance.now()
    const frame = now => {
      const k = clamp((now - start) / duration)
      g.clearRect(0, 0, c.width, c.height)
      g.fillStyle = color
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) <= k !== clearing) g.fillRect(x * cell, y * cell, cell, cell)
      if (k < 1) requestAnimationFrame(frame); else done()
    }
    requestAnimationFrame(frame)
  })
  try {
    await run(false)
    await update()
    await run(true)
  } finally { c.remove() }
}

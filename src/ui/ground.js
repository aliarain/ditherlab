import { LAND_W, LAND } from '../land.js'

let ground
export const land = (col, row) => {
  ground ??= Uint8Array.from(atob(LAND), c => c.charCodeAt(0))
  const i = row * LAND_W + (col % LAND_W + LAND_W) % LAND_W
  return ground[i >> 3] & (128 >> (i & 7))
}

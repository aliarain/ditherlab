import { PLACES } from '../lib/places.js'

export default function Tiles({ kinds, wide }) {
  return <div className="places">{kinds.map(k => <a key={k} href={`/scenery/${k}`} className={k === wide ? 'wide' : undefined}><dither-scene kind={k} cell="2.5" /><b>{PLACES[k][0]}</b><span>{PLACES[k][1]}</span></a>)}</div>
}

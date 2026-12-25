'use client'
import { useEffect, useRef, useState } from 'react'
import { FAMILIES, LOOKS, SHADERS } from '../lib/shaders.js'
import Load from './load.jsx'

export default function Gallery() {
  const [family, setFamily] = useState('All'), [look, setLook] = useState('Pixels'), tabs = useRef(null)
  useEffect(() => {
    const el = tabs.current, choose = () => setLook(el.value)
    el.addEventListener('change', choose)
    return () => el.removeEventListener('change', choose)
  }, [])
  return <>
    <div className="sift">
      <div role="group" aria-label="Family">{['All', ...FAMILIES].map(f => <button key={f} type="button" aria-pressed={f === family} onClick={() => setFamily(f)}>{f}</button>)}</div>
      <dither-tabs ref={tabs} label="Drawn in" options={Object.keys(LOOKS).join()} value="Pixels" />
    </div>
    <div className="shaders">{Object.entries(SHADERS).filter(([, s]) => family === 'All' || s[1] === family).map(([k, [name, , about]]) =>
      <a key={k} href={`/shaders/${k}`}><dither-shader kind={k} shape={LOOKS[look]} cell={look === 'Pixels' ? 2 : look === 'Dots' ? 5 : 8} /><b>{name}</b><span>{about}</span></a>)}</div>
    <Load parts="shader tabs" />
  </>
}

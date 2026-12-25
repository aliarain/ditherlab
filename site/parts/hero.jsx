'use client'
import { useEffect, useRef, useState } from 'react'
import { NAMES } from '../lib/places.js'

export default function Hero() {
  const [kind, setKind] = useState('kyoto'), pick = useRef(null)
  useEffect(() => {
    const el = pick.current, choose = () => setKind(Object.keys(NAMES).find(k => NAMES[k] === el.value))
    el.addEventListener('change', choose)
    return () => el.removeEventListener('change', choose)
  }, [])
  return (
    <section id="hero">
      <div className="words">
        <h1><dither-text text="dheet" cell="3" /></h1>
        <div>
          <p>A library that draws in dots. Buttons, charts, photos, and whole places that move.</p>
          <span><a className="go main" href="/studio">Open the studio</a><a className="go" href="/docs">Read the docs</a></span>
        </div>
      </div>
      <dither-scene id="place" kind={kind} />
      <div className="chip"><dither-select ref={pick} label="Place" options={Object.values(NAMES).join()} value="Kyoto" /></div>
    </section>
  )
}

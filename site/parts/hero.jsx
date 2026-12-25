'use client'
import { useEffect, useRef, useState } from 'react'
import { NAMES } from '../lib/places.js'
import { CopyPrompt } from './agent.jsx'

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
          <span>
            <CopyPrompt />
            <a className="go" href="/studio"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="3" width="6" height="14" rx="1.5" /><rect x="12" y="3" width="5" height="5" rx="1.5" /><rect x="12" y="11" width="5" height="6" rx="1.5" /></svg>Open the studio</a>
          </span>
        </div>
      </div>
      <dither-scene id="place" kind={kind} />
      <div className="chip"><dither-select ref={pick} label="Place" options={Object.values(NAMES).join()} value="Kyoto" /></div>
    </section>
  )
}

'use client'
import { useEffect, useRef, useState } from 'react'
import { PLACES } from '../lib/places.js'
import Load from './load.jsx'

const TIMES = { 'Like the page': null, Day: 'off', Night: 'on' }

export default function Place({ kind }) {
  const [name, where, about] = PLACES[kind], [time, setTime] = useState('Like the page'), [said, say] = useState('Copy code'), tabs = useRef(null)
  const night = TIMES[time], code = `<dither-scene kind="${kind}"${night ? ` night="${night}"` : ''} style="width: 100%; height: 480px"></dither-scene>`
  useEffect(() => {
    const el = tabs.current, choose = () => setTime(el.value)
    el.addEventListener('change', choose)
    return () => el.removeEventListener('change', choose)
  }, [])
  const copy = async () => {
    try { await navigator.clipboard.writeText(`import 'dheet/ui/scene'\n\n${code}`); say('Copied') } catch { say('Select the code to copy it') }
    setTimeout(() => say('Copy code'), 1800)
  }
  return <>
    <section id="view">
      <div className="title"><h1>{name}</h1><p className="lead">{where}. {about}</p></div>
      <dither-scene kind={kind} night={night ?? undefined} />
    </section>
    <section id="use">
      <div>
        <h2>Use it on your page</h2>
        <p>Give it a size in CSS. By default it shows day on a light page and night on a dark one.</p>
        <dither-tabs ref={tabs} label="Time of day" options={Object.keys(TIMES).join()} value="Like the page" />
      </div>
      <div><pre tabIndex={0}>{`import 'dheet/ui/scene'\n\n${code}`}</pre><button type="button" className="go" onClick={copy}><span aria-live="polite">{said}</span></button></div>
    </section>
    <Load parts="scene tabs" />
  </>
}

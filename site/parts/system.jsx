'use client'
import { useEffect, useRef, useState } from 'react'
import { DRAWINGS, ICONS, PALETTES, PARTS, ROLES, SETUP, SKETCH } from '../lib/system.js'

const Icon = ({ art }) => <dither-dots art={art} aria-hidden="true" />
function Copy({ text, children, className = 'quiet small' }) {
  const [said, say] = useState('')
  useEffect(() => { if (!said) return; const t = setTimeout(() => say(''), 2000); return () => clearTimeout(t) }, [said])
  return <button className={'dh-button ' + className} onClick={() => navigator.clipboard.writeText(text).then(() => say('Copied'), () => say('Could not copy'))}><span aria-live="polite">{said || children}</span></button>
}

export default function System() {
  const root = useRef(), [palette, pick] = useState('truck'), [map, draw] = useState(SKETCH)
  useEffect(() => { import('dheet/ui/dots') }, [])
  // The drawings read their colours from CSS, so tell them when those change
  useEffect(() => { for (const el of root.current.querySelectorAll('dither-dots')) el.wake?.() }, [palette])
  const colors = PALETTES[palette].slice(1)
  return (
    <main className="dh" data-palette={palette} ref={root}>
      <header className="dh-hero" data-tone="field">
        <h1 className="dh-title">Big dots, flat colour</h1>
        <p className="dh-lead">A design system in one stylesheet. Five colours, plain HTML parts and drawings made of round dots.</p>
        <div className="dh-row middle">
          <a className="dh-button" href="#parts">See the parts <Icon art="arrow" /></a>
          <Copy text={SETUP} className="quiet">Copy the setup</Copy>
        </div>
        <div className="dh-stage">
          <dither-dots art="press" field="" cell="14" label="A hand pressing a button, drawn in dots" />
          <div className="dh-callout"><div><b>One press</b>and every dot feels it</div></div>
        <fieldset className="palettes">
          <legend>Palette</legend>
          {Object.entries(PALETTES).map(([key, [name, field, hot, ink]]) => (
            <label key={key} style={{ background: `linear-gradient(90deg, ${field} 0 34%, ${hot} 0 67%, ${ink} 0)` }} title={name}>
              <input type="radio" name="palette" checked={key === palette} onChange={() => pick(key)} aria-label={name} />
            </label>
          ))}
          <output>{PALETTES[palette][0]}</output>
        </fieldset>
        </div>
      </header>

      <section data-tone="ink">
        <h2 className="dh-head">Five colours do all the work</h2>
        <p className="dh-lead">Every colour has one job. Give a block a tone, and its words, buttons and drawings follow.</p>
        <ul className="roles">
          {ROLES.map(([key, name, job], i) => <li key={key}><i style={{ background: colors[i] }} /><b className="dh-name">{name}</b><code>{colors[i]}</code><p>{job}</p></li>)}
        </ul>
        <div className="dh-cards">
          <article className="dh-card" data-tone="hot"><dither-dots art="toggle" label="A switch" /><div><h3 className="dh-name">A hot card shouts</h3><p>Use one in a row, for the thing you want opened first.</p></div></article>
          <article className="dh-card" data-tone="field"><dither-dots art="flower" label="A flower" /><div><h3 className="dh-name">A field card talks</h3><p>It matches the page, so it can sit anywhere.</p></div></article>
          <article className="dh-card" data-tone="cream"><dither-dots art="mail" label="A letter" /><div><h3 className="dh-name">A cream card listens</h3><p>Long text, forms and tables go here.</p></div></article>
        </div>
      </section>

      <section data-tone="cream" id="parts">
        <h2 className="dh-head">Plain HTML, dressed up</h2>
        <p className="dh-lead">These are real buttons, inputs and tables. Copy one, paste it into any framework, and keyboards and screen readers already know it.</p>
        <div className="parts">
          {PARTS.map(([name, use, html]) => (
            <article key={name}>
              <div className="about"><h3 className="dh-name">{name}</h3><p>{use}</p><Copy text={html}>Copy HTML</Copy></div>
              <div className="show" dangerouslySetInnerHTML={{ __html: html }} />
            </article>
          ))}
        </div>
      </section>

      <section data-tone="hot">
        <h2 className="dh-head">A box of drawings</h2>
        <p className="dh-lead">They move ten times a second, like a cartoon, and hold still for people who asked for less motion.</p>
        <ul className="drawings">{Object.entries(DRAWINGS).map(([art, name]) => <li key={art}><dither-dots art={art} label={name} /><b>{name}</b><code>{art}</code></li>)}</ul>
        <ul className="icons" aria-label="Icons">{ICONS.map(art => <li key={art}><Icon art={art} /><code>{art}</code></li>)}</ul>
      </section>

      <section data-tone="field" className="sketch">
        <div>
          <h2 className="dh-head">Type your own</h2>
          <p className="dh-lead">Each letter is one dot. Change the text and watch.</p>
          <ul className="keys"><li><code>#</code> ink</li><li><code>o</code> cream</li><li><code>+</code> hot</li><li><code>*</code> spark</li><li><code>.</code> empty</li></ul>
          <label className="dh-field">Drawing<textarea rows="14" spellCheck="false" autoCapitalize="off" value={map} onChange={e => draw(e.target.value)} /></label>
          <div className="dh-row"><Copy text={`<dither-dots map="${map.replaceAll('"', '').trimEnd().split('\n').join('/')}"></dither-dots>`} className="">Copy this drawing</Copy><button className="dh-button quiet" onClick={() => draw(SKETCH)}>Start again</button></div>
        </div>
        <dither-dots map={map} label="Your drawing" />
      </section>
    </main>
  )
}

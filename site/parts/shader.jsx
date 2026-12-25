'use client'
import { useEffect, useRef, useState } from 'react'
import { LOOKS, SHADERS } from '../lib/shaders.js'

const INKS = ['Background', 'First ink', 'Second ink', 'Third ink'], CELLS = { square: 3, dot: 6, glyph: 10 }

export default function Shader({ kind }) {
  const [name, , about] = SHADERS[kind], view = useRef(null), knobs = useRef(null)
  const [own, setOwn] = useState(null), [set, change] = useState({ shape: 'square', cell: null, speed: 1 }), [colors, setColors] = useState(null)
  const [copied, setCopied] = useState('Copy code'), [taping, setTaping] = useState(false), [note, say] = useState('')

  useEffect(() => {
    let live = true
    const box = knobs.current
    Promise.all([import('dheet/ui/shader'), import('./../lib/panel.js'), import('dheet/ui/slider'), import('dheet/ui/select')]).then(async ([{ DitherShader }, { row }]) => {
      const art = await DitherShader.load(kind)
      if (!live) return
      setOwn(art.colors); setColors(art.colors)
      const slide = to => {
        box.replaceChildren()
        row(box, 'drawn in', Object.keys(LOOKS), Object.keys(LOOKS).find(k => LOOKS[k] === to.shape), v => { const next = { ...to, shape: LOOKS[v], cell: null }; change(next); slide(next) })
        row(box, 'dot size', [1, 24, 1], to.cell ?? CELLS[to.shape], v => { to = { ...to, cell: +v }; change(to) })
        row(box, 'speed', [0, 3, .1], to.speed, v => { to = { ...to, speed: +v }; change(to) })
      }
      slide({ shape: 'square', cell: null, speed: 1 })
    })
    return () => { live = false; box.replaceChildren() }
  }, [kind])

  const attrs = { kind }
  if (set.shape !== 'square') attrs.shape = set.shape
  if (set.cell !== null && set.cell !== CELLS[set.shape]) attrs.cell = set.cell
  if (set.speed !== 1) attrs.speed = set.speed
  if (colors && colors.join() !== own.join()) attrs.colors = colors.join()
  const code = `import 'dheet/ui/shader'\n\n<dither-shader ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(' ')}\n  style="width: 100%; height: 480px"></dither-shader>`

  const save = (blob, end) => {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `dheet-${kind}.${end}` })
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 9000)
    say(`Saved dheet-${kind}.${end}`)
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied('Copied') } catch { setCopied('Select the code to copy it') }
    setTimeout(() => setCopied('Copy code'), 1800)
  }
  const picture = () => view.current.canvas.toBlob(b => b ? save(b, 'png') : say('The picture could not be saved. Try a smaller window.'))
  const video = () => {
    const canvas = view.current.canvas
    if (!canvas.captureStream || !window.MediaRecorder) return say('This browser cannot record video.')
    const stream = canvas.captureStream(30), parts = [], type = ['video/mp4', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)), tape = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 16e6 })
    tape.ondataavailable = e => parts.push(e.data)
    tape.onstop = () => { stream.getTracks().forEach(t => t.stop()); setTaping(false); save(new Blob(parts, { type }), type.slice(6)) }
    tape.onerror = () => { setTaping(false); say('The recording failed. Try a larger dot size.') }
    tape.start()
    setTaping(true); say('Keep this page open while it records.')
    setTimeout(() => tape.state === 'recording' && tape.stop(), 6000)
  }
  return (
    <section id="stage">
      <h1>{name}</h1>
      <p className="lead">{about} Move your pointer over it.</p>
      <div className="work">
        <dither-shader ref={view} id="view" {...attrs} />
        <div id="tune">
          <div className="settings" ref={knobs} />
          <div id="swatches" role="group" aria-label="Colours">{(colors ?? []).map((c, i) => <input key={i} type="color" value={c} aria-label={INKS[i]} title={INKS[i]} onChange={e => setColors(colors.map((old, j) => j === i ? e.target.value : old))} />)}</div>
          <pre id="code" tabIndex={0}>{code}</pre>
          <div className="take">
            <button type="button" className="go main" onClick={copy}><span aria-live="polite">{copied}</span></button>
            <button type="button" className="go" onClick={picture}>Save picture</button>
            <button type="button" className="go" onClick={video} disabled={taping}>{taping ? 'Recording 6 seconds' : 'Save video'}</button>
          </div>
          <p role="status">{note}</p>
        </div>
      </div>
    </section>
  )
}

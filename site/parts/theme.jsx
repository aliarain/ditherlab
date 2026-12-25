'use client'
import { useEffect, useRef } from 'react'

export default function Theme() {
  const toggle = useRef(null)
  useEffect(() => {
    const el = toggle.current, root = document.documentElement, stop = new AbortController(), on = { signal: stop.signal }
    const apply = dark => {
      root.dataset.theme = dark ? 'dark' : 'light'
      el.checked = dark
      for (const e of document.querySelectorAll('*')) e.wake?.() // components draw with the page's colours, so they repaint
      dispatchEvent(new Event('theme'))
    }
    Promise.all([import('dheet/ui/dissolve'), import('dheet/ui/switch')]).then(([{ dissolve }]) => {
      if (stop.signal.aborted) return
      el.checked = root.dataset.theme === 'dark'
      el.addEventListener('change', () => {
        const dark = el.checked
        try { localStorage.setItem('dheet-theme', dark ? 'dark' : 'light') } catch {}
        dissolve(() => apply(dark), { color: dark ? '#0d1030' : '#f0f1fd' })
      }, on)
    })
    return () => stop.abort()
  }, [])
  return <label className="theme">Dark <dither-switch ref={toggle} id="theme" label="Dark mode" /></label>
}

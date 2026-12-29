'use client'
import { usePathname } from 'next/navigation'
import { ALI, REPO } from '../lib/places.js'
import Agent from './agent.jsx'
import Theme from './theme.jsx'

const PAGES = { '/docs': 'Docs', '/scenery': 'Scenery', '/shaders': 'Shaders', '/components': 'Components', '/system': 'Design system', '/studio': 'Studio', '/photos': 'Photos and video' }

// Not <header> and <nav>: the tool pages style and look up those tags for their own use.
export default function Topbar() {
  const at = usePathname()
  return (
    <div className="topbar" role="banner">
      <a className="brand" href="/" aria-label="dheet, home">dheet</a>
      <div className="pages" role="navigation" aria-label="Pages">
        {Object.entries(PAGES).map(([to, name]) => <a key={to} href={to} aria-current={at === to ? 'page' : at.startsWith(to + '/') ? 'true' : undefined}>{name}</a>)}
        <a href={REPO}>GitHub</a>
      </div>
      <a className="by" href={ALI}><span>Built by </span><b>Ali Arain</b></a>
      <Agent />
      <Theme />
    </div>
  )
}

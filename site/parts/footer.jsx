import { ALI, REPO } from '../lib/places.js'
import Load from './load.jsx'

const LINKS = {
  Explore: { Scenery: '/scenery', Shaders: '/shaders', Components: '/components', 'Design system': '/system', Studio: '/studio', 'Photos and video': '/photos' },
  Learn: { Docs: '/docs', 'For AI agents': '/llms.txt', 'Source code': REPO },
  'Ali Arain': { 'aliarain.com': ALI, GitHub: 'https://github.com/aliarain', 'X (Twitter)': 'https://x.com/realaliarain' },
}
export default function Footer({ kind = 'quaid' }) {
  return (
    <footer className="site">
      <div className="top">
        <div><b>dheet</b><p>Buttons, charts, photos and whole places, drawn in dots.</p><p className="by">Built and maintained by <a href={ALI}>Ali Arain</a></p></div>
        <div className="links">{Object.entries(LINKS).map(([title, links]) => <div key={title}><h3>{title}</h3><ul>{Object.entries(links).map(([name, to]) => <li key={name}><a href={to}>{name}</a></li>)}</ul></div>)}</div>
      </div>
      <dither-scene kind={kind} cell="2.6" />
      <small>© 2026 Ali Arain. MIT licence.</small>
      <Load parts="scene" />
    </footer>
  )
}

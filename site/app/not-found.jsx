import Load from '../parts/load.jsx'
import './site.css'

export const metadata = { title: 'Page not found' }
export default function NotFound() {
  return <main style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100svh - 64px)' }}>
    <section style={{ paddingBottom: 24 }}><h1>Nothing here but dust</h1><p className="lead">This page does not exist. <a href="/">Go home</a> or <a href="/scenery">look at the scenery</a>.</p></section>
    <dither-scene kind="mars" style={{ flex: 1, height: 'auto', minHeight: '46svh' }} />
    <Load parts="scene" />
  </main>
}

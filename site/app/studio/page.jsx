import Run from '../../parts/run.jsx'
import { share } from '../../lib/share.js'
import './studio.css'

export const metadata = { title: 'Studio', description: 'Drag dithered pieces and your own images onto a board, then save it as a picture or as code.', ...share('studio', 'The dheet studio: pieces drawn in dots on a board') }
export default function Page() {
  return <>
    <div className="bar">
      <h1>Studio</h1>
      <button className="plain" id="undo" type="button">Undo</button>
      <button className="plain" id="redo" type="button">Redo</button>
      <button className="plain" id="try" type="button" aria-pressed="false">Try it</button>
      <span className="gap" />
      <label className="plain file">Add image<input id="file" type="file" accept="image/*" /></label>
      <button className="plain" id="html" type="button">Copy HTML</button>
      <button className="plain main" id="png" type="button">Save picture</button>
    </div>
    <div id="shelf"><input type="search" placeholder="Find a piece" aria-label="Find a piece" /><div id="list" /></div>
    <main id="desk"><div id="board" /><p id="empty" hidden>Drag a piece here, or drop an image.</p><div id="frame" hidden><button type="button" tabIndex={-1} aria-label="Resize" /></div></main>
    <div id="side" />
    <p id="said" role="status" />
    <Run page="studio" />
  </>
}

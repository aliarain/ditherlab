import Run from '../../parts/run.jsx'
import Footer from '../../parts/footer.jsx'
import { share } from '../../lib/share.js'
import './components.css'

export const metadata = { title: 'Components', description: 'Dithered web components for plain HTML and any framework.', ...share('components', '111 components drawn in dots: a globe, clock, cat, charts and more') }
export default function Page() {
  return <>
    <header>
      <h1><dither-text text="Components" /></h1>
      <p><span id="total">111</span> components that draw themselves in ink. Click a name to try its settings and copy the code. They work in plain HTML and any framework.</p>
      <p><a href="/studio">Build something in the studio</a>, or <a href="/photos">dither a photo or video</a>.</p>
    </header>
    <nav aria-label="Sections" />
    <main />
    <p id="none" hidden>No component matches that. Try “chart”, “weather” or “button”.</p>
    <dialog aria-labelledby="name">
      <div id="stage" />
      <div id="side">
        <div className="bar"><button id="prev" type="button">Previous</button><button id="next" type="button">Next</button><button id="close" type="button">Close</button></div>
        <div><h3 id="name" /><p id="about" /></div>
        <div id="settings" className="settings" />
        <pre id="code" tabIndex={0} />
        <div className="bar"><button id="copy" className="main" type="button">Copy code</button></div>
      </div>
    </dialog>
    <Footer />
    <Run page="components" />
  </>
}

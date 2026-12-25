import Run from '../../parts/run.jsx'
import { share } from '../../lib/share.js'
import './photos.css'

export const metadata = { title: 'Photos and video', description: 'Dither any image, video or shader in the browser. Open source, no dependencies.', ...share('photos', 'One jellyfish dithered in four styles') }
export default function Page() {
  return <>
    <main>
      <canvas id="stage" role="img" aria-label="Live dither preview" />
      <h1>Photos and video</h1>
      <p id="error" role="alert" />
    </main>
    <nav aria-label="Presets" />
    <aside>
      <label className="button file">Open image or video<input id="file" type="file" accept="image/*,video/*" /></label>
      <form id="controls" style={{ display: 'contents' }} />
      <div className="actions">
        <button className="button main" id="prompt" type="button">Copy AI prompt</button>
        <button className="button" id="code" type="button">Copy code</button>
        <button className="button" id="png" type="button">Save PNG</button>
        <button className="button" id="svg" type="button">Save SVG</button>
        <button className="button" id="video" type="button">Record 5 seconds</button>
      </div>
    </aside>
    <Run page="photos" />
  </>
}

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import Footer from '../../parts/footer.jsx'
import { REPO } from '../../lib/places.js'
import { share } from '../../lib/share.js'
import '../site.css'
import './docs.css'

export const metadata = { title: 'Docs', description: 'Install dheet, set its colours, use it in React, and look up every component.', ...share('docs', 'dheet docs: import one tag and get a moon drawn in dots') }

const inline = text => text.split('`').map((part, i) => i % 2 ? <code key={i}>{part}</code> : part)
/** The table comes from the README, so there is one list to keep right. */
async function reference() {
  const text = await readFile(join(process.cwd(), '../README.md'), 'utf8')
  return text.split('\n').filter(l => l.startsWith('| `dither-')).map(l => l.slice(1, l.lastIndexOf('|')).split('|').map(c => c.trim()))
}
const SECTIONS = { start: 'Start', plain: 'Without a build step', colours: 'Colours and dots', dark: 'Dark mode', react: 'React and Next.js', scenery: 'Scenery', shaders: 'Shaders', images: 'Images and video', ai: 'Use it with AI', components: 'All components' }

export default async function Page() {
  const rows = await reference()
  return <>
    <main id="docs">
      <aside><ul>{Object.entries(SECTIONS).map(([id, name]) => <li key={id}><a href={`#${id}`}>{name}</a></li>)}</ul></aside>
      <article>
        <h1>Docs</h1>
        <p className="lead">dheet is a set of HTML tags. Load a tag, put it on the page, and give it a size and a colour in CSS.</p>

        <h2 id="start">Start</h2>
        <p>Install it from npm:</p>
        <pre>npm install dheet</pre>
        <p>If npm cannot find it yet, install the same package from GitHub: <code>npm install github:aliarain/ditherlab</code></p>
        <p>Load only the parts you use. A button is about 3 KB, minified and gzipped.</p>
        <pre>{`import 'dheet/ui/button'\nimport { toast } from 'dheet/ui/toast'`}</pre>
        <pre>{`<dither-button type="submit">Save changes</dither-button>`}</pre>
        <p><code>{`import 'dheet/ui'`}</code> loads all 111.</p>

        <h2 id="plain">Without a build step</h2>
        <p>Add one script. It looks at the page and loads only the tags it finds.</p>
        <pre>{`<script type="module" src="https://cdn.jsdelivr.net/gh/aliarain/ditherlab/src/ui/auto.js"></script>\n<dither-moon></dither-moon>`}</pre>

        <h2 id="colours">Colours and dots</h2>
        <p>Ink is the CSS <code>color</code>. Two variables do the rest.</p>
        <pre>{`dither-bars {\n  color: #1f5134;            /* ink */\n  --dither-accent: #e0552b;  /* second colour */\n  --dither-paper: #eef3ea;   /* text on ink */\n}`}</pre>
        <p>Every tag takes <code>cell</code>, the size of one dot in pixels. Add <code>{`shape="dot"`}</code> for round dots.</p>

        <h2 id="dark">Dark mode</h2>
        <p>Change the colours in CSS. After the change, call <code>wake()</code> on a component that is standing still, so it draws again. <code>dissolve()</code> hides the change behind a wipe of ink.</p>
        <pre>{`import { dissolve } from 'dheet/ui/dissolve'\n\ndissolve(() => {\n  document.documentElement.dataset.theme = 'dark'\n  for (const el of document.querySelectorAll('*')) el.wake?.()\n})`}</pre>

        <h2 id="react">React and Next.js</h2>
        <p>Load the tag in an effect, so it starts after React has finished with the page. Listen for events with a ref.</p>
        <pre>{`'use client'\nimport { useEffect, useRef } from 'react'\n\nexport default function Seat({ onPick }) {\n  const ref = useRef(null)\n  useEffect(() => {\n    import('dheet/ui/select')\n    const el = ref.current, pick = () => onPick(el.value)\n    el.addEventListener('change', pick)\n    return () => el.removeEventListener('change', pick)\n  }, [onPick])\n  return <dither-select ref={ref} label="Seat" options="Window,Aisle" />\n}`}</pre>

        <h2 id="scenery">Scenery</h2>
        <p>One tag, <a href="/scenery">thirty places</a>. Use your own picture with <code>src</code>.</p>
        <pre>{`<dither-scene kind="quaid" style="width: 100%; height: 480px"></dither-scene>\n<dither-scene src="/my-town.jpg" night="off" fade="0.3"></dither-scene>`}</pre>

        <h2 id="shaders">Shaders</h2>
        <p>One tag, <a href="/shaders">twenty-four backgrounds</a>. <code>colors</code> takes a background and three inks. Add <code>{`shape="dot"`}</code> for dots or <code>{`shape="glyph"`}</code> for letters.</p>
        <pre>{`<dither-shader kind="silk" colors="#0b1f2a,#1c7c74,#8fd3b6,#fff4e0"\n  style="width: 100%; height: 480px"></dither-shader>`}</pre>
        <p>To put text on top, wrap both in a box with <code>display: grid</code> and give both <code>grid-area: 1 / 1</code>. Your own GLSL runs in the engine: write <code>vec3 scene(vec2 p, float t)</code> for colour, or <code>float scene</code> for ink.</p>
        <pre>{`dither(canvas, { original: true, algorithm: 'none', shape: 'dot', grow: true, source: { glsl: \`\nvec3 scene(vec2 p, float t) {\n  return .5 + .5 * cos(t + p.xyx * 3. + vec3(0, 2, 4));\n}\` } })`}</pre>

        <h2 id="images">Images and video</h2>
        <p>The engine turns an image, video, webcam or shader into ink with WebGL2. Find a look in <a href="/photos">Photos and video</a>, then copy its code.</p>
        <pre>{`import { dither } from 'dheet'\n\ndither(document.querySelector('canvas'), {\n  source: '/portrait.jpg', algorithm: 'atkinson', cell: 2,\n})`}</pre>

        <h2 id="ai">Use it with AI</h2>
        <p>Press Copy for AI agent at the top of any page. It copies a <a href="/PROMPT.md">short prompt</a> that sends your agent to <a href="/llms.txt">llms.txt</a>, which has every tag, option and recipe.</p>
        <p>For an agent that works in your project, add the prompt to the file it reads: AGENTS.md for Codex and Cursor, CLAUDE.md for Claude Code.</p>

        <h2 id="components">All components</h2>
        <p>Try each one with its settings on the <a href="/components">components page</a>.</p>
        <div className="table" tabIndex={0} role="region" aria-label="All components"><table>
          <thead><tr><th>Tag</th><th>Attributes</th><th>What it does</th></tr></thead>
          <tbody>{rows.map(([tags, attrs, about]) => <tr key={tags}><td>{tags.match(/dither-[a-z]+/g).map(t => <a key={t} href={t === 'dither-lab' ? '/photos' : `/components#${t}`}><code>{t}</code></a>)}</td><td>{inline(attrs)}</td><td>{inline(about)}</td></tr>)}</tbody>
        </table></div>
        <p>Something wrong or missing? <a href={`${REPO}/issues`}>Open an issue</a>.</p>
      </article>
    </main>
    <Footer />
  </>
}

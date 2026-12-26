import Footer from '../parts/footer.jsx'
import Hero from '../parts/hero.jsx'
import Load from '../parts/load.jsx'
import Tiles from '../parts/tiles.jsx'
import './site.css'
import './shaders/shaders.css'
import './home.css'
import { ALI, REPO, SITE } from '../lib/places.js'

// Tells search engines and AI tools what this is, who made it and where the code lives
const ABOUT = {
  '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: 'dheet', url: SITE, codeRepository: REPO, image: SITE + '/share/home.jpg',
  description: 'A dither engine and 100 web components that draw interfaces in dots. 20 animated landscapes and 24 shaders. No dependencies.',
  programmingLanguage: 'JavaScript', runtimePlatform: 'Web browser', license: 'https://opensource.org/license/mit', isAccessibleForFree: true,
  author: { '@type': 'Person', name: 'Ali Arain', url: ALI },
}

export default function Page() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ABOUT) }} />
    <main>
      <Hero />
      <section>
        <h2>Twenty places, day and night</h2>
        <p>Boats sail, windmills turn, and the dots move away from your pointer. At night the windows light up. Turn off dark mode to see them by day.</p>
        <Tiles kinds={['coast', 'egypt', 'rome', 'santorini', 'paris', 'holland', 'newyork']} />
        <a className="go more" href="/scenery">See all twenty</a>
      </section>
      <section>
        <h2>Backgrounds in full colour</h2>
        <p>Glass, smoke, light, paper, blocks and particles. Each one comes in pixels, dots or letters.</p>
        <div className="shaders">
          <a href="/shaders/truckart"><dither-shader kind="truckart" cell="2" /><b>Truck art</b></a>
          <a href="/shaders/silk"><dither-shader kind="silk" shape="dot" cell="5" /><b>Silk</b></a>
          <a href="/shaders/eclipse"><dither-shader kind="eclipse" shape="glyph" cell="8" /><b>Eclipse</b></a>
        </div>
        <a className="go more" href="/shaders">See all twenty-four</a>
      </section>
      <section id="parts">
        <div>
          <h2>The everyday parts too</h2>
          <pre>{`import 'dheet/ui/scene'\n\n<dither-scene kind="kyoto"></dither-scene>`}</pre>
          <p>Plain HTML tags that work in any framework. No dependencies, and you load only the parts you use.</p>
          <a className="go" href="/components">Browse all 100</a>
        </div>
        <div className="show">
          <dither-area class="wide" values="12,18,14,26,31,28,40,38,52,61,58,74" label="A rising chart" />
          <dither-globe class="sq" /><dither-cat class="sq" /><dither-moon class="sq" />
          <dither-date label="Leaving" /><dither-select label="Seat" options="Window,Aisle,Middle" value="Window" /><dither-button>Book the trip</dither-button>
        </div>
      </section>
      <section id="make">
        <a href="/studio"><h2>Drag pieces onto a board</h2><p>The studio has every component and place. Add your own images, then save a picture or copy the HTML.</p><b>Open the studio</b></a>
        <a href="/photos"><h2>Dither a photo or video</h2><p>Drop in a file and change the pattern, inks and motion. Save it as PNG, SVG or video.</p><b>Open photos and video</b></a>
      </section>
    </main>
    <Footer />
    <Load parts="scene shader text select date button area globe cat moon" />
  </>
}

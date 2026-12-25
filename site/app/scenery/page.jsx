import Footer from '../../parts/footer.jsx'
import Tiles from '../../parts/tiles.jsx'
import { PLACES } from '../../lib/places.js'
import '../site.css'

export const metadata = { title: 'Scenery', description: 'Twenty living landscapes drawn in dots, by day and by night. Use them as a hero or a footer.' }
export default function Page() {
  return <>
    <main><section>
      <h1>Scenery</h1>
      <p className="lead">Twenty places for a hero or a footer. They fade into your page at the top, and turn to night when your page is dark. Open one to get its code.</p>
      <Tiles kinds={Object.keys(PLACES)} wide="mars" />
    </section></main>
    <Footer kind="coast" />
  </>
}

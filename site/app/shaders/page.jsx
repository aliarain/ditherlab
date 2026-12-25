import Footer from '../../parts/footer.jsx'
import Gallery from '../../parts/gallery.jsx'
import { share } from '../../lib/share.js'
import '../site.css'
import './shaders.css'

export const metadata = { title: 'Shaders', description: 'Twenty-four moving backgrounds in full colour, drawn in pixels, dots or letters. Free and open source.', ...share('shaders', 'Five moving backgrounds drawn in dots: truck art, marbles, aurora, eclipse and cubes') }
export default function Page() {
  return <>
    <main><section>
      <h1>Shaders</h1>
      <p className="lead">Twenty-four moving backgrounds in full colour. See them in pixels, dots or letters, then open one to change its colours and take the code, a picture or a video.</p>
      <Gallery />
    </section></main>
    <Footer />
  </>
}

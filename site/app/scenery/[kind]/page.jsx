import Footer from '../../../parts/footer.jsx'
import Place from '../../../parts/place.jsx'
import { PLACES } from '../../../lib/places.js'
import { share } from '../../../lib/share.js'
import '../../site.css'
import './place.css'

export const dynamicParams = false
export const generateStaticParams = () => Object.keys(PLACES).map(kind => ({ kind }))
export async function generateMetadata({ params }) {
  const { kind } = await params, [name, where, about] = PLACES[kind]
  return { title: `${name}, ${where}`, description: about, ...share('scenery-' + kind, `${name} at night, drawn in dots`) }
}
export default async function Page({ params }) {
  const { kind } = await params, all = Object.keys(PLACES), i = all.indexOf(kind), near = by => all[(i + by + all.length) % all.length]
  return <>
    <main>
      <Place key={kind} kind={kind} />
      <nav className="near" aria-label="More places">{[-1, 1].map(by => <a key={by} href={`/scenery/${near(by)}`}><span>{by < 0 ? 'Previous' : 'Next'}</span><b>{PLACES[near(by)][0]}</b></a>)}</nav>
    </main>
    <Footer kind={kind === 'quaid' ? 'coast' : undefined} />
  </>
}

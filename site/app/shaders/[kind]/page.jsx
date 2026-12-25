import Footer from '../../../parts/footer.jsx'
import Shader from '../../../parts/shader.jsx'
import { SHADERS } from '../../../lib/shaders.js'
import { share } from '../../../lib/share.js'
import '../../site.css'
import './shader.css'

export const dynamicParams = false
export const generateStaticParams = () => Object.keys(SHADERS).map(kind => ({ kind }))
export async function generateMetadata({ params }) {
  const { kind } = await params, [name, family, about] = SHADERS[kind]
  return { title: `${name}, a ${family.toLowerCase()} shader`, description: about, ...share('shaders-' + kind, `${name}: ${about}`) }
}
export default async function Page({ params }) {
  const { kind } = await params, all = Object.keys(SHADERS), i = all.indexOf(kind), near = by => all[(i + by + all.length) % all.length]
  return <>
    <main>
      <Shader kind={kind} />
      <nav className="near" aria-label="More shaders">{[-1, 1].map(by => <a key={by} href={`/shaders/${near(by)}`}><span>{by < 0 ? 'Previous' : 'Next'}</span><b>{SHADERS[near(by)][0]}</b></a>)}</nav>
    </main>
    <Footer />
  </>
}

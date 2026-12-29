import localFont from 'next/font/local'
import Footer from '../../parts/footer.jsx'
import System from '../../parts/system.jsx'
import { share } from '../../lib/share.js'
import '../site.css'
import 'dheet/system.css'
import './system.css'

const hedvig = localFont({ src: '../fonts/hedvig-letters-serif-latin.woff2', weight: '400', variable: '--font-hedvig' }) // SIL Open Font License

export const metadata = { title: 'Design system', description: 'Big dots, flat colour. Five colours, plain HTML parts and drawings made of round dots, in one stylesheet.', ...share('system', 'A hand pressing a button, drawn in big round dots on yellow and pink') }
export default function Page() {
  return <><div className={hedvig.variable}><System /></div><Footer /></>
}

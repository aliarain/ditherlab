import localFont from 'next/font/local'
import Topbar from '../parts/topbar.jsx'
import { SITE } from '../lib/places.js'
import { share } from '../lib/share.js'
import './globals.css'

// The latin files from Google Fonts (SIL Open Font License). next/font/google adds 33 KB of rules for Dela Gothic One's Japanese letters to every page.
const dela = localFont({ src: './fonts/dela-gothic-one-latin.woff2', weight: '400', variable: '--font-dela' })
const hanken = localFont({ src: './fonts/hanken-grotesk-latin.woff2', weight: '100 900', variable: '--font-hanken' })

export const metadata = {
  metadataBase: new URL(SITE), alternates: { canonical: './', types: { 'text/plain': '/llms.txt' } }, twitter: { card: 'summary_large_image' }, ...share('home', 'The word dheet in white 3D dots on blue. Draw your interface in dots.'),
  title: { default: 'dheet, a library that draws in dots', template: '%s | dheet' },
  description: '110 web components, 30 living landscapes, 24 shaders and an image engine, all drawn in dots. Open source, no dependencies.',
  authors: [{ name: 'Ali Arain', url: 'https://aliarain.com' }], creator: 'Ali Arain',
}

// Dark unless the visitor chose light. Runs before the first paint, so the page never flashes
const early = `try { var t = localStorage.getItem('dheet-theme') } catch {} document.documentElement.dataset.theme = t || 'dark'`

export default function Layout({ children }) {
  return (
    <html lang="en" data-theme="dark" className={`${dela.variable} ${hanken.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: early }} /></head>
      <body><Topbar />{children}</body>
    </html>
  )
}

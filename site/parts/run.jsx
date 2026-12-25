'use client'
import { useEffect } from 'react'

const pages = { components: () => import('../lib/components.js'), studio: () => import('../lib/studio.js'), photos: () => import('../lib/photos.js') }

/** Starts a page's own script once React is done with the markup. These scripts own the whole page and never clean up,
 *  so pages are linked with plain <a> tags: a full load, not next/link. */
export default function Run({ page }) {
  useEffect(() => { pages[page]() }, [page])
  return null
}

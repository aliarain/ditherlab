/** The picture and its description for when a page is shared. scripts/share.mjs draws them into public/share. */
export const share = (name, alt) => ({ openGraph: { type: 'website', siteName: 'dheet', images: [{ url: `/share/${name}.jpg`, width: 1200, height: 630, alt }] } })

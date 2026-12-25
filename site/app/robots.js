import { SITE } from '../lib/places.js'

export const dynamic = 'force-static'
export default () => ({ rules: { userAgent: '*', allow: '/' }, sitemap: SITE + '/sitemap.xml' })

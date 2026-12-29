import { PLACES, SITE } from '../lib/places.js'
import { SHADERS } from '../lib/shaders.js'

export const dynamic = 'force-static'
export default () => ['', '/docs', '/components', '/system', '/scenery', '/shaders', '/studio', '/photos', ...Object.keys(PLACES).map(k => '/scenery/' + k), ...Object.keys(SHADERS).map(k => '/shaders/' + k)].map(path => ({ url: SITE + path }))

import { join } from 'node:path'

// The pages import the library straight from ../src (see jsconfig.json), so the root is the repository.
const root = join(import.meta.dirname, '..')
// On Vercel the site is plain files: no functions, no ISR and no image service, so there is nothing to bill per visit.
// Locally `next start` needs the normal build.
export default { turbopack: { root }, outputFileTracingRoot: root, output: process.env.VERCEL ? 'export' : undefined }

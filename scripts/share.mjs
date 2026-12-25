// node scripts/share.mjs [name ...]   draws the pictures that show when a page is shared, into site/public/share
import { mkdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { open } from './chrome.mjs'

const out = join(import.meta.dirname, '../site/public/share'), tmp = join(tmpdir(), 'dheet-share-' + process.pid)
await mkdir(tmp, { recursive: true }); await mkdir(out, { recursive: true })
const { run, go, send, close } = await open(tmp, 1200, 630)
try {
  await go('scripts/share.html')
  for (let i = 0; !(await run('!!window.show')); i++) { if (i > 100) throw new Error('The page did not get ready'); await new Promise(r => setTimeout(r, 100)) }
  const all = await run('names'), some = process.argv.slice(2)
  for (const name of some.length ? some : all) {
    await run(`show('${name}')`); await new Promise(r => setTimeout(r, 3000)) // scenes grow in, and shaders load their code
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 })
    await writeFile(join(out, name + '.jpg'), Buffer.from(data, 'base64')); console.log(name)
  }
} finally { await close() }

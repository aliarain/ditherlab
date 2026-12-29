// Opens a page of this repository in a hidden Chrome, for the scripts that draw pictures and films
import { createServer } from 'node:http'
import { readFile, rm } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { extname, join, normalize } from 'node:path'

const root = join(import.meta.dirname, '..')
const kinds = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript' }

/** Gives back `go(path)`, `run(code)`, `send(command)` and `close()`. Its files live in `tmp`, which close() removes. */
export async function open(tmp, width, height) {
  const server = createServer(async (q, r) => {
    const path = normalize(new URL(q.url, 'http://x').pathname)
    try { const file = await readFile(join(root, path)); r.writeHead(200, { 'Content-Type': kinds[extname(path)] ?? 'application/octet-stream' }).end(file) } catch { r.writeHead(404).end() }
  })
  await new Promise(r => server.listen(0, '127.0.0.1', r))
  const chrome = spawn(process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${tmp}/chrome`, '--window-size=1920,1200', '--force-device-scale-factor=1', '--use-angle=metal', '--hide-scrollbars', '--no-first-run', '--enable-automation', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
  const address = await new Promise((ok, no) => { let s = ''; chrome.stderr.on('data', d => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) ok(m[0]) }); chrome.on('exit', () => no(new Error('Chrome did not start\n' + s))) })
  const ws = new WebSocket(address), waits = new Map(); let n = 0, session
  await new Promise(r => ws.onopen = r)
  ws.onmessage = e => {
    const m = JSON.parse(e.data)
    if (m.id) { const [ok, no] = waits.get(m.id); waits.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result) }
    else if (m.method === 'Runtime.exceptionThrown') console.error('page:', m.params.exceptionDetails.exception?.description)
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') console.error('page:', m.params.args.map(a => a.value ?? a.description).join(' '))
  }
  const send = (method, params = {}) => new Promise((ok, no) => { waits.set(++n, [ok, no]); ws.send(JSON.stringify({ id: n, method, params, sessionId: session })) })
  const run = async expression => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value }
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  session = (await send('Target.attachToTarget', { targetId, flatten: true })).sessionId
  await send('Runtime.enable'); await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
  return {
    send, run, go: path => send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/${path}` }),
    async close() {
      chrome.removeAllListeners('exit'); chrome.kill(); server.close(); ws.close()
      await new Promise(r => setTimeout(r, 400)); await rm(tmp, { recursive: true, force: true, maxRetries: 5 }).catch(() => {})
    },
  }
}

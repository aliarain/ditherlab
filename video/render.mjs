// node video/render.mjs [out.mp4]          the whole film, with music
// node video/render.mjs stills 0.5 3 7     single frames at those beats, to look at
import { createServer } from 'node:http'
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import { extname, join, normalize } from 'node:path'
import { track } from './music.mjs'

const root = join(import.meta.dirname, '..'), args = process.argv.slice(2), tmp = join(tmpdir(), 'dheet-video-' + process.pid)
const kinds = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' }
await mkdir(tmp, { recursive: true })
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
await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/video/index.html#render` })
try {
  for (let i = 0; !(await run('window.ready === true')); i++) { if (i > 150) throw new Error('The page did not get ready'); await new Promise(r => setTimeout(r, 100)) }
  const total = await run('total')
  if (args[0] === 'stills') {
    for (const b of args.slice(1)) {
      const at = Math.min(total - 1, Math.round(b * 60 / 92.5 * 60))
      for (let i = Math.max(0, at - 40); i <= at; i++) await run(`frame(${i})`) // a run-up, so moving parts have moved
      await writeFile(join(process.env.OUT ?? '.', `still-${b}.jpg`), Buffer.from(await run('picture()'), 'base64'))
    }
  } else {
    const file = args[0] ?? join(root, 'video/dheet-launch.mp4'), wav = join(tmp, 'music.wav')
    await writeFile(wav, track())
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', '60', '-i', '-', '-i', wav, '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-maxrate', '24M', '-bufsize', '48M', '-af', 'acompressor=threshold=-16dB:ratio=2.2:attack=18:release=160:makeup=1.6,equalizer=f=260:t=q:w=1:g=-2,treble=g=1.5:f=9000,loudnorm=I=-14:TP=-2:LRA=9,aresample=48000,alimiter=limit=0.75:level=false', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', file], { stdio: ['pipe', 'inherit', 'inherit'] })
    const done = new Promise((ok, no) => ff.on('exit', c => c ? no(new Error('ffmpeg failed')) : ok()))
    for (let i = 0; i < total; i++) {
      const jpg = Buffer.from(await run(`frame(${i}).then(picture)`), 'base64')
      if (!ff.stdin.write(jpg)) await new Promise(r => ff.stdin.once('drain', r))
      if (i % 120 === 0) console.log(`${i} of ${total}`)
    }
    ff.stdin.end(); await done
    console.log(file)
  }
} finally {
  chrome.removeAllListeners('exit'); chrome.kill(); server.close(); ws.close()
  await new Promise(r => setTimeout(r, 400)); await rm(tmp, { recursive: true, force: true, maxRetries: 5 }).catch(() => {})
}

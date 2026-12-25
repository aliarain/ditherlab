// node video/render.mjs [out.mp4]          the whole film, with music
// node video/render.mjs sound              puts new music in the film that is already there
// node video/render.mjs stills 0.5 3 7     single frames at those beats, to look at
import { createServer } from 'node:http'
import { copyFile, readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import { extname, join, normalize } from 'node:path'
import { track } from './music.mjs'

const root = join(import.meta.dirname, '..'), args = process.argv.slice(2), tmp = join(tmpdir(), 'dheet-video-' + process.pid)
const film = join(root, 'video/dheet-launch.mp4'), wav = join(tmp, 'music.wav'), sound = ['-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart']
const ffmpeg = (inputs, stdin = 'ignore') => { const p = spawn('ffmpeg', ['-v', 'error', '-y', ...inputs], { stdio: [stdin, 'inherit', 'inherit'] }); return [p, new Promise((ok, no) => p.on('exit', c => c ? no(new Error('ffmpeg failed')) : ok()))] }
const kinds = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' }
await mkdir(tmp, { recursive: true })
if (args[0] === 'sound') {
  await writeFile(wav, track())
  await ffmpeg(['-i', film, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', ...sound, join(tmp, 'film.mp4')])[1]
  await copyFile(join(tmp, 'film.mp4'), film); await rm(tmp, { recursive: true }); console.log(film); process.exit()
}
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
    const file = args[0] ?? film
    await writeFile(wav, track())
    const [ff, done] = ffmpeg(['-f', 'image2pipe', '-c:v', 'mjpeg', '-r', '60', '-i', '-', '-i', wav, '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-maxrate', '24M', '-bufsize', '48M', ...sound, file], 'pipe')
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

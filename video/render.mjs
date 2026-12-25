// node video/render.mjs [out.mp4]          the whole film, with music
// node video/render.mjs sound              puts new music in the film that is already there
// node video/render.mjs stills 0.5 3 7     single frames at those beats, to look at
import { copyFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { open } from '../scripts/chrome.mjs'
import { track } from './music.mjs'

const root = join(import.meta.dirname, '..'), args = process.argv.slice(2), tmp = join(tmpdir(), 'dheet-video-' + process.pid)
const film = join(root, 'video/dheet-launch.mp4'), wav = join(tmp, 'music.wav'), sound = ['-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart']
const ffmpeg = (inputs, stdin = 'ignore') => { const p = spawn('ffmpeg', ['-v', 'error', '-y', ...inputs], { stdio: [stdin, 'inherit', 'inherit'] }); return [p, new Promise((ok, no) => p.on('exit', c => c ? no(new Error('ffmpeg failed')) : ok()))] }
await mkdir(tmp, { recursive: true })
if (args[0] === 'sound') {
  await writeFile(wav, track())
  await ffmpeg(['-i', film, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', ...sound, join(tmp, 'film.mp4')])[1]
  await copyFile(join(tmp, 'film.mp4'), film); await rm(tmp, { recursive: true }); console.log(film); process.exit()
}
const { run, go, close } = await open(tmp, 1920, 1080)
await go('video/index.html#render')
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
} finally { await close() }

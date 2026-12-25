import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const dynamic = 'force-static'
export const GET = async () => new Response(await readFile(join(process.cwd(), '../PROMPT.md'), 'utf8'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })

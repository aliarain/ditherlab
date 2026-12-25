'use client'
import { useEffect, useState } from 'react'

const OPEN = { Claude: 'https://claude.ai/new?q=', ChatGPT: 'https://chatgpt.com/?q=', Cursor: 'https://cursor.com/link/prompt?text=' }

/** Copies the prompt that teaches any AI agent the library, and opens a panel with more ways to use it. Not a <dialog>: the tool pages style that tag for their own use. */
export default function Agent() {
  const [site, setSite] = useState(''), [note, setNote] = useState('')
  useEffect(() => setSite(location.origin), [])
  const ask = `Read ${site}/PROMPT.md, then help me use dheet, a library that draws interfaces in dots. Ask me what I am building first.`
  const command = file => () => `curl -s ${site}/PROMPT.md >> ${file}`
  // The text goes in as a promise: Safari refuses a copy that starts after a wait
  const copy = async (text, next) => {
    try { await navigator.clipboard.write([new ClipboardItem({ 'text/plain': Promise.resolve(text()).then(t => new Blob([t], { type: 'text/plain' })) })]); setNote(`Copied. ${next}`) } catch { setNote('Your browser blocked the copy. Open /PROMPT.md and copy it from there.') }
  }
  const prompt = async () => { const r = await fetch('/PROMPT.md'); if (!r.ok) throw new Error('PROMPT.md did not load'); return r.text() }
  const copyPrompt = () => copy(prompt, 'Now paste it into your AI chat.')
  return <>
    <button className="ai" type="button" aria-label="Copy for AI agent" popoverTarget="agent" onClick={copyPrompt}>Copy for AI<span> agent</span></button>
    <div id="agent" popover="auto" role="dialog" aria-label="Use dheet with AI" onToggle={e => e.newState === 'closed' && setNote('')}>
      <b>Let AI build with dheet</b>
      <p role="status">{note}</p>
      <p>The prompt teaches any AI every dheet tag and how to use it.</p>
      <button className="main" type="button" onClick={copyPrompt}>Copy prompt again</button>
      <p>Or start a new chat with it:</p>
      <div className="open">{Object.entries(OPEN).map(([name, to]) => <a key={name} href={to + encodeURIComponent(ask)} target="_blank" rel="noreferrer" aria-label={`Open in ${name}`}>{name}</a>)}</div>
      <p>Using a coding agent? Copy its command and run it in your project folder. The agent will know dheet from then on.</p>
      <div className="open two">
        <button type="button" onClick={() => copy(command('CLAUDE.md'), 'Run it in your project folder.')}>Claude Code</button>
        <button type="button" onClick={() => copy(command('AGENTS.md'), 'Run it in your project folder.')}>Codex or Cursor</button>
      </div>
    </div>
  </>
}

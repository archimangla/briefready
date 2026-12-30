import { useState, useEffect } from 'react'

const SAMPLE = 'I need a modern 5 page website for my bakery with online ordering. It should work on mobile. I will send the photos. Need it ASAP.'
const load = () => { try { return JSON.parse(localStorage.getItem('draft')) || {} } catch { return {} } }

export default function App() {
  const [d, setD] = useState(load)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const set = (k, v) => setD(old => ({ ...old, [k]: v }))
  useEffect(() => { try { localStorage.setItem('draft', JSON.stringify(d)) } catch {} }, [d])

  async function analyse() {
    setBusy(true); setMsg('')
    try {
      const r = await fetch('/api/brief', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: d.text }) })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      setD({ text: d.text, original: d.text, ...j })
    } catch (e) { setMsg(e.message || 'Something went wrong. Try again.') }
    setBusy(false)
  }
  const copy = async v => {
    try { await navigator.clipboard.writeText(v); setMsg('Copied!') } catch { setMsg('Select the text and copy it manually.') }
  }
  const editor = (key, title) => (
    <section>
      <h2>{title}</h2>
      <textarea rows="14" aria-label={title} value={d[key]} onChange={e => set(key, e.target.value)} />
      <button onClick={() => copy(d[key])}>Copy</button>
    </section>
  )

  return (
    <main>
      <header><h1>BriefReady</h1><p>Turn a vague request into a clear brief. Nothing is assumed.</p></header>
      <section>
        <textarea rows="6" maxLength="5000" aria-label="Project request" placeholder="Paste the client's request here" value={d.text || ''} onChange={e => set('text', e.target.value)} />
        <button onClick={analyse} disabled={busy || !d.text?.trim()}>{busy ? 'Reading…' : 'Create brief'}</button>
        <button onClick={() => set('text', SAMPLE)}>Try a sample</button>
        <button onClick={() => { setD({}); setMsg('') }}>Clear</button>
        <small>Your text is sent to an AI service. Remove private details first.</small>
        <p role="status">{msg}</p>
      </section>
      {d.points && <>
        <section><h2>Original request</h2><blockquote>{d.original}</blockquote>{d.note && <p><b>{d.note}</b></p>}</section>
        <section>
          <h2>Review</h2>
          {['Confirmed', 'Unclear', 'Missing'].map(label => (
            <div key={label}>
              <h3 className={label}>{label}</h3>
              <ul>{d.points.filter(p => p.label === label).map((p, i) => (
                <li key={i}>{p.text}{p.quote && <q>{p.quote}</q>}</li>
              ))}</ul>
            </div>
          ))}
        </section>
        {editor('brief', 'Editable brief and checklist')}
        {editor('questions', 'Questions for the client')}
      </>}
    </main>
  )
}

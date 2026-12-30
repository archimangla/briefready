import { useState, useEffect, useRef } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import { Film, Buddy, Magnet } from './Film.jsx'

const SAMPLE = 'Hi, we need a simple and modern website for our tuition centre soon. It should have 4 pages: Home, Courses, Faculty and Contact. Parents must be able to fill an enquiry form. It has to work well on mobile. We will provide the logo and photos. Our budget is ₹15,000.'
const load = () => { try { return JSON.parse(localStorage.getItem('draft')) || {} } catch { return {} } }
const rise = { initial: { y: '110%' }, animate: { y: 0 } }
const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

export default function App() {
  const [d, setD] = useState(load)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const fresh = useRef(false)
  const set = (k, v) => setD(old => ({ ...old, [k]: v }))
  useEffect(() => { try { localStorage.setItem('draft', JSON.stringify(d)) } catch {} }, [d])
  useEffect(() => { if (fresh.current) { fresh.current = false; go('result') } }, [d.points])

  async function analyse() {
    setBusy(true); setMsg('')
    try {
      const r = await fetch('/api/brief', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: d.text }) })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      fresh.current = true
      setD({ text: d.text, original: d.text, ...j })
    } catch (e) { setMsg(e.message || 'Something went wrong. Try again.') }
    setBusy(false)
  }
  const copy = async v => {
    try { await navigator.clipboard.writeText(v); setMsg('Copied!') } catch { setMsg('Select the text and copy it manually.') }
  }
  const editor = (key, title, tone) => (
    <section className={`card ${tone}`}>
      <h2>{title}</h2>
      <textarea rows="14" aria-label={title} value={d[key]} onChange={e => set(key, e.target.value)} />
      <Magnet onClick={() => copy(d[key])}>Copy</Magnet>
      <span role="status"> {msg}</span>
    </section>
  )

  return (
    <MotionConfig reducedMotion="user">
      <Buddy />
      <header className="hero">
        {['Vague in.', 'Clear out.'].map((line, i) => (
          <span className="mask" key={line}>
            <motion.h1 {...rise} transition={{ delay: i * 0.2, duration: 0.7 }}>{line}</motion.h1>
          </span>
        ))}
        <p>BriefReady turns a messy client message into a brief you can trust.</p>
        <Magnet onClick={() => go('tool')}>Skip to the tool</Magnet>
        <small>or scroll to watch the story</small>
      </header>
      <div className="ribbon" aria-hidden="true"><div>{'no guessing * no made-up facts * ask before you build * '.repeat(6)}</div></div>
      <Film />
      <main>
        <section className="card" id="tool">
          <h2>Your turn. Paste the riddle.</h2>
          <textarea rows="6" maxLength="5000" aria-label="Project request" placeholder="Paste the client's request here" value={d.text || ''} onChange={e => set('text', e.target.value)} />
          <Magnet onClick={analyse} disabled={busy || !d.text?.trim()}>{busy ? 'Sorting…' : 'Create brief'}</Magnet>
          <Magnet className="soft" onClick={() => set('text', SAMPLE)}>Try a sample</Magnet>
          <Magnet className="soft" onClick={() => { setD({}); setMsg('') }}>Clear</Magnet>
          <small>Your text is sent to an AI service. Remove private details first.</small>
          <p role="status">{msg}</p>
        </section>
        {d.points && <div id="result">
          <section className="card butter"><h2>Original request</h2><blockquote>{d.original}</blockquote>{d.note && <p><b>{d.note}</b></p>}</section>
          <div className="columns">
            {['Confirmed', 'Unclear', 'Missing'].map((label, n) => (
              <section key={label} className={`sticky t${n}`}>
                <h3>{label}</h3>
                <ul>{d.points.filter(p => p.label === label).map((p, i) => (
                  <motion.li key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                    {p.text}{p.quote && <q>{p.quote}</q>}
                  </motion.li>
                ))}</ul>
              </section>
            ))}
          </div>
          {editor('brief', 'Editable brief and checklist', 'mint')}
          {editor('questions', 'Questions for the client', 'lilac')}
        </div>}
      </main>
      <footer><h2>Now go build the right thing.</h2><Magnet onClick={() => go('tool')}>Sort another request</Magnet></footer>
    </MotionConfig>
  )
}
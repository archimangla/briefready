import { useRef, useState } from 'react'
import { motion, useScroll, useSpring, useTransform, useMotionValueEvent, useReducedMotion } from 'framer-motion'

// [word, start x, start y, tray]  (x, y are offsets from the centre in vw / vh)
const WORDS = [
  ['“4 pages”', -30, -12, 0], ['“enquiry form”', 24, -18, 0], ['“logo and photos”', -8, 20, 0],
  ['“modern”', 30, 8, 1], ['“soon”', -34, 10, 1], ['“simple”', 6, -22, 1],
  ['deadline?', 32, 24, 2], ['hosting?', -24, 26, 2], ['done means?', -2, 2, 2],
]
const TRAYS = ['Confirmed', 'Unclear', 'Missing']

function Word({ w, i, p }) {
  const [text, x, y, tray] = w
  const range = [0.15 + i * 0.03, 0.5 + i * 0.03]
  const left = useTransform(p, range, [`${x}vw`, `${(tray - 1) * 31}vw`])
  const top = useTransform(p, range, [`${y}vh`, `${2 + (i % 3) * 8}vh`])
  const rotate = useTransform(p, range, [(i % 2 ? 1 : -1) * (8 + i), 0])
  return <motion.span className={`word t${tray}`} style={{ x: left, y: top, rotate }}>{text}</motion.span>
}

function Story({ p }) {
  const a = useTransform(p, [0, 0.2], [1, 0])
  const b = useTransform(p, [0.3, 0.5, 0.95], [0, 1, 1])
  const trays = useTransform(p, [0.25, 0.5], [0, 1])
  return (
    <div className="stage">
      <motion.h2 style={{ opacity: a }}>Clients speak in riddles.</motion.h2>
      <motion.h2 style={{ opacity: b }}>We sort the riddle.</motion.h2>
      {WORDS.map((w, i) => <Word key={w[0]} w={w} i={i} p={p} />)}
      <motion.div className="trays" style={{ opacity: trays }}>
        {TRAYS.map((t, i) => <div key={t} className={`tray t${i}`}>{t}</div>)}
      </motion.div>
    </div>
  )
}

export function Film() {
  const ref = useRef(null)
  const calm = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24 })
  const [frame, setFrame] = useState(0)
  useMotionValueEvent(p, 'change', v => setFrame(Math.round(v * 240)))
  if (calm) return <section className="card">Every request is sorted into Confirmed, Unclear and Missing.</section>
  return (
    <div className="reel" ref={ref}>
      <Story p={p} />
      <span className="timecode">frame {String(frame).padStart(3, '0')} / 240</span>
    </div>
  )
}

// The persistent thread: a doodle line and a blob buddy that follow the whole page
export function Buddy() {
  const { scrollYProgress } = useScroll()
  const p = useSpring(scrollYProgress, { stiffness: 80, damping: 20 })
  const draw = useTransform(p, [0, 1], [0.05, 1])
  const top = useTransform(p, [0, 1], ['10vh', '82vh'])
  const rotate = useTransform(p, [0, 1], [0, 720])
  const fill = useTransform(p, [0, 0.33, 0.66, 1], ['#ff8fab', '#ffd66b', '#8fdcc2', '#c3a6ff'])
  if (useReducedMotion()) return null
  return (
    <div className="thread" aria-hidden="true">
      <svg viewBox="0 0 60 600" preserveAspectRatio="none">
        <motion.path d="M30 0 C70 80 -10 130 30 210 S70 340 30 400 S-10 520 30 600" style={{ pathLength: draw }} />
      </svg>
      <motion.div className="buddy" style={{ top, rotate, backgroundColor: fill }}><i /><i /></motion.div>
    </div>
  )
}

export function Magnet({ children, ...props }) {
  const [at, setAt] = useState({ x: 0, y: 0 })
  const move = e => {
    const r = e.currentTarget.getBoundingClientRect()
    setAt({ x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35 })
  }
  return (
    <motion.button animate={at} whileTap={{ scale: 0.93 }} onPointerMove={move} onPointerLeave={() => setAt({ x: 0, y: 0 })} {...props}>
      {children}
    </motion.button>
  )
}
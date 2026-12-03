import { useEffect, useRef, useState } from 'react'
import useRevealOrder from '../utils/useRevealOrder.js'
import { SegmentPhoto, RevealFooter } from './RevealParts.jsx'
import { DEFAULT_SPIN_SPEED, SPIN_SPEED_TIMING } from '../utils/spinSpeeds.js'
import styles from './LotteryMachine.module.css'

// Drum physics runs in drum units: centre (0, 0), radius 1, y pointing down
const GRAVITY = 2.6
const IDLE_JET = 3.1
const MIX_JET = 10
const RESTITUTION = 0.85
const MAX_SPEED = 3.2

const BULB_COUNT = 16

function ballRadius(count) {
  // Balls fill roughly a third of the drum, capped so a few balls stay small
  return Math.min(0.15, Math.sqrt(0.32 / Math.max(count, 1)))
}

function spawnBall(r) {
  const angle = Math.random() * Math.PI * 2
  const dist = Math.random() * (1 - r) * 0.8
  return {
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist,
    vx: (Math.random() - 0.5) * 1.5,
    vy: (Math.random() - 0.5) * 1.5,
  }
}

function step(balls, r, jet, dt) {
  for (const b of balls) {
    b.vy += GRAVITY * dt
    // Air jet blows up from the lower part of the drum
    if (b.y > 0.15) {
      b.vy -= jet * dt * (0.5 + Math.random())
      b.vx += (Math.random() - 0.5) * jet * 0.9 * dt
    }
    b.vx *= 1 - 0.25 * dt
    b.vy *= 1 - 0.25 * dt
    const speed = Math.hypot(b.vx, b.vy)
    if (speed > MAX_SPEED) {
      b.vx *= MAX_SPEED / speed
      b.vy *= MAX_SPEED / speed
    }
    b.x += b.vx * dt
    b.y += b.vy * dt
  }

  // Ball against ball: equal masses, push apart and swap the normal velocity
  const minDist = r * 2
  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i]
      const b = balls[j]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const dist = Math.hypot(dx, dy)
      if (dist === 0 || dist >= minDist) continue
      const nx = dx / dist
      const ny = dy / dist
      const overlap = (minDist - dist) / 2
      a.x -= nx * overlap
      a.y -= ny * overlap
      b.x += nx * overlap
      b.y += ny * overlap
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
      if (rel < 0) {
        const impulse = (-(1 + RESTITUTION) * rel) / 2
        a.vx -= impulse * nx
        a.vy -= impulse * ny
        b.vx += impulse * nx
        b.vy += impulse * ny
      }
    }
  }

  // Ball against the glass
  const limit = 1 - r
  for (const b of balls) {
    const dist = Math.hypot(b.x, b.y)
    if (dist <= limit) continue
    const nx = b.x / dist
    const ny = b.y / dist
    b.x = nx * limit
    b.y = ny * limit
    const vn = b.vx * nx + b.vy * ny
    if (vn > 0) {
      b.vx -= (1 + RESTITUTION) * vn * nx
      b.vy -= (1 + RESTITUTION) * vn * ny
    }
  }
}

export default function LotteryMachine({ segments, spinSpeed = DEFAULT_SPIN_SPEED }) {
  const timing = (SPIN_SPEED_TIMING[spinSpeed] ?? SPIN_SPEED_TIMING[DEFAULT_SPIN_SPEED]).draw
  const { ordered, revealed, revealedCount, reveal, reshuffle } = useRevealOrder(segments)
  const [phase, setPhase] = useState('idle')
  const [droppingId, setDroppingId] = useState(null)
  const [freshId, setFreshId] = useState(null)

  const byId = Object.fromEntries(ordered.map(s => [s.id, s]))
  const inDrum = ordered.filter(s => !revealed.has(s.id) && s.id !== droppingId)
  const drawn = [...revealed].map(id => byId[id]).filter(Boolean)
  const r = ballRadius(ordered.length)

  const simRef = useRef(new Map())
  const elsRef = useRef(new Map())
  const jetRef = useRef(IDLE_JET)
  const timersRef = useRef([])
  const inDrumKey = inDrum.map(s => s.id).join('|')

  // Keep the simulated balls in step with the balls that are in the drum
  const sim = simRef.current
  const inDrumIds = new Set(inDrum.map(s => s.id))
  for (const id of [...sim.keys()]) {
    if (!inDrumIds.has(id)) sim.delete(id)
  }
  for (const id of inDrumIds) {
    if (!sim.has(id)) sim.set(id, spawnBall(r))
  }

  jetRef.current = phase === 'mixing' ? MIX_JET : IDLE_JET

  useEffect(() => {
    let frame
    let last = performance.now()
    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      const balls = [...simRef.current.values()]
      step(balls, r, jetRef.current, dt / 2)
      step(balls, r, jetRef.current, dt / 2)
      for (const [id, b] of simRef.current) {
        const el = elsRef.current.get(id)
        if (!el) continue
        const scale = 100 / (2 * r)
        el.style.transform = `translate(${b.x * scale - 50}%, ${b.y * scale - 50}%)`
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [r, inDrumKey])

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
  }

  useEffect(() => clearTimers, [])

  const draw = () => {
    if (phase !== 'idle' || inDrum.length === 0) return
    const picked = inDrum[Math.floor(Math.random() * inDrum.length)]
    setPhase('mixing')
    timersRef.current.push(setTimeout(() => {
      setPhase('dropping')
      setDroppingId(picked.id)
      timersRef.current.push(setTimeout(() => {
        reveal(picked.id)
        setFreshId(picked.id)
        setDroppingId(null)
        setPhase('idle')
      }, timing.dropMs))
    }, timing.mixMs))
  }

  const reset = () => {
    clearTimers()
    setPhase('idle')
    setDroppingId(null)
    setFreshId(null)
    simRef.current.clear()
    reshuffle()
  }

  const dropping = droppingId ? byId[droppingId] : null
  const canDraw = phase === 'idle' && inDrum.length > 0

  return (
    <div className={styles.scene} style={{ '--land-ms': `${timing.landMs}ms` }}>
      <div className={styles.spotlights} aria-hidden="true">
        <span className={`${styles.beam} ${styles.beamLeft}`} />
        <span className={`${styles.beam} ${styles.beamRight}`} />
      </div>

      <div className={styles.machine}>
        <div className={`${styles.drum} ${phase === 'mixing' ? styles.drumMixing : ''}`}>
          <div className={styles.glass}>
            {inDrum.map(segment => (
              <span
                key={segment.id}
                ref={el => {
                  if (el) elsRef.current.set(segment.id, el)
                  else elsRef.current.delete(segment.id)
                }}
                className={styles.drumBall}
                style={{ width: `${r * 100}%`, '--accent': segment.color }}
                aria-hidden="true"
              />
            ))}
            <span className={styles.glassShine} aria-hidden="true" />
          </div>
        </div>

        <div className={styles.neck} aria-hidden="true">
          {dropping && (
            <span
              className={styles.chuteBall}
              style={{ '--accent': dropping.color, animationDuration: `${timing.dropMs}ms` }}
            />
          )}
        </div>

        <div className={styles.pedestal}>
          <div className={styles.bulbs} aria-hidden="true">
            {Array.from({ length: BULB_COUNT }, (_, i) => (
              <span key={i} className={styles.bulb} style={{ animationDelay: `${(i % 4) * 0.2}s` }} />
            ))}
          </div>
          <span className={styles.sign}>Lucky Draw</span>
          <button
            type="button"
            className={styles.drawButton}
            onClick={draw}
            disabled={!canDraw}
          >
            {phase === 'idle' ? (inDrum.length === 0 && ordered.length > 0 ? 'All drawn' : 'Draw') : 'Drawing…'}
          </button>
        </div>
      </div>

      <div className={styles.tray} aria-live="polite">
        {drawn.length === 0 ? (
          <span className={styles.trayEmpty}>Drawn balls land here</span>
        ) : (
          drawn.map((segment, i) => (
            <div
              key={segment.id}
              className={`${styles.trayItem} ${segment.id === freshId ? styles.fresh : ''}`}
              style={{ '--accent': segment.color }}
            >
              <span className={styles.trayNumber}>#{i + 1}</span>
              <span className={styles.flipper}>
                <span className={`${styles.face} ${styles.front}`} />
                <span className={`${styles.face} ${styles.back}`}>
                  <SegmentPhoto segment={segment} />
                </span>
              </span>
              <span className={styles.trayName}>{segment.label}</span>
            </div>
          ))
        )}
      </div>

      <RevealFooter
        total={ordered.length}
        revealedCount={revealedCount}
        noun="balls drawn"
        shuffleLabel="Refill the drum"
        onShuffle={reset}
      />
    </div>
  )
}

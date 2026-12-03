import { useEffect, useRef, useState } from 'react'
import useRevealOrder from '../utils/useRevealOrder.js'
import { SegmentPhoto, RevealFooter } from './RevealParts.jsx'
import { DEFAULT_SPIN_SPEED, SPIN_SPEED_TIMING } from '../utils/spinSpeeds.js'
import { tiersFor } from '../utils/cakeTiers.js'
import styles from './Cake.module.css'

const CANDLES = [0, 1, 2]
const SLICE_MAX_WIDTH = 110
const CAKE_MAX_WIDTH = 460

export default function Cake({ segments, spinSpeed = DEFAULT_SPIN_SPEED }) {
  // Same three beats as the lottery draw: suspense, slice sliding out, plate landing
  const timing = (SPIN_SPEED_TIMING[spinSpeed] ?? SPIN_SPEED_TIMING[DEFAULT_SPIN_SPEED]).draw
  const { ordered, revealed, revealedCount, reveal, reshuffle } = useRevealOrder(segments)
  const [phase, setPhase] = useState('idle')
  const [cuttingId, setCuttingId] = useState(null)
  const [freshId, setFreshId] = useState(null)
  const timersRef = useRef([])

  const byId = Object.fromEntries(ordered.map(s => [s.id, s]))
  const inCake = ordered.filter(s => !revealed.has(s.id))
  const served = [...revealed].map(id => byId[id]).filter(Boolean)

  const sizes = tiersFor(ordered.length)
  const widest = sizes[sizes.length - 1] ?? 1
  let start = 0
  const tiers = sizes.map(size => ordered.slice(start, (start += size)))

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
  }

  useEffect(() => clearTimers, [])

  const cut = () => {
    if (phase !== 'idle' || inCake.length === 0) return
    const picked = inCake[Math.floor(Math.random() * inCake.length)]
    setPhase('choosing')
    timersRef.current.push(setTimeout(() => {
      setPhase('cutting')
      setCuttingId(picked.id)
      timersRef.current.push(setTimeout(() => {
        reveal(picked.id)
        setFreshId(picked.id)
        setCuttingId(null)
        setPhase('idle')
      }, timing.dropMs))
    }, timing.mixMs))
  }

  const reset = () => {
    clearTimers()
    setPhase('idle')
    setCuttingId(null)
    setFreshId(null)
    reshuffle()
  }

  const canCut = phase === 'idle' && inCake.length > 0

  return (
    <div
      className={styles.scene}
      style={{ '--cut-ms': `${timing.dropMs}ms`, '--land-ms': `${timing.landMs}ms` }}
    >
      <div
        className={`${styles.cake} ${phase === 'choosing' ? styles.wobble : ''}`}
        style={{ maxWidth: Math.min(CAKE_MAX_WIDTH, widest * SLICE_MAX_WIDTH) }}
      >
        <div className={styles.candles} aria-hidden="true">
          {CANDLES.map(i => (
            <span key={i} className={styles.candle} style={{ '--flame-delay': `${-i * 0.37}s` }} />
          ))}
        </div>

        {tiers.map((tier, i) => (
          <div key={i} className={styles.tier} style={{ width: `${(tier.length / widest) * 90}%` }}>
            {tier.map(segment => {
              const isOpen = revealed.has(segment.id) || segment.id === cuttingId
              return (
                <span key={segment.id} className={`${styles.slice} ${isOpen ? styles.open : ''}`}>
                  {/* Photo only mounts once cut, so the DOM does not give away who is where */}
                  <span className={styles.photo}>{isOpen && <SegmentPhoto segment={segment} />}</span>
                  <span className={styles.front} />
                </span>
              )
            })}
          </div>
        ))}

        <div className={styles.stand} aria-hidden="true" />
      </div>

      <button type="button" className={styles.drawButton} onClick={cut} disabled={!canCut}>
        {phase === 'idle' ? (inCake.length === 0 && ordered.length > 0 ? 'All served' : 'Cut a slice') : 'Cutting…'}
      </button>

      <div className={styles.tray} aria-live="polite">
        {served.length === 0 ? (
          <span className={styles.trayEmpty}>Served slices land here</span>
        ) : (
          served.map((segment, i) => (
            <div
              key={segment.id}
              className={`${styles.trayItem} ${segment.id === freshId ? styles.fresh : ''}`}
            >
              <span className={styles.trayNumber}>#{i + 1}</span>
              <span className={styles.plate}>
                <SegmentPhoto segment={segment} />
              </span>
              <span className={styles.trayName}>{segment.label}</span>
            </div>
          ))
        )}
      </div>

      <RevealFooter
        total={ordered.length}
        revealedCount={revealedCount}
        noun="slices served"
        shuffleLabel="Bake a new cake"
        onShuffle={reset}
      />
    </div>
  )
}

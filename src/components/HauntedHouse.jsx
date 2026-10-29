import useRevealOrder from '../utils/useRevealOrder.js'
import { SegmentPhoto, RevealFooter } from './RevealParts.jsx'
import styles from './HauntedHouse.module.css'

const BATS = Array.from({ length: 5 }, (_, i) => ({
  id: i,
  top: 4 + Math.random() * 26,
  size: 16 + Math.random() * 14,
  duration: 10 + Math.random() * 8,
  delay: -Math.random() * 18,
}))

const GHOSTS = [
  { id: 0, left: '2%', top: '30%', size: 54, duration: 7, delay: 0 },
  { id: 1, left: '84%', top: '42%', size: 44, duration: 8.5, delay: -3 },
  { id: 2, left: '74%', top: '6%', size: 34, duration: 6.5, delay: -1.5 },
  { id: 3, left: '10%', top: '70%', size: 38, duration: 9, delay: -5 },
]

const TOMBSTONES = [
  { id: 0, left: '6%', height: 34, tilt: -6 },
  { id: 1, left: '15%', height: 26, tilt: 4 },
  { id: 2, left: '82%', height: 30, tilt: 7 },
  { id: 3, left: '91%', height: 22, tilt: -3 },
]

function columnsFor(count) {
  if (count <= 3) return Math.max(count, 1)
  if (count <= 6) return 3
  if (count <= 12) return 4
  if (count <= 20) return 5
  return Math.ceil(Math.sqrt(count * 1.25))
}

function Ghost({ size }) {
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 50 60" aria-hidden="true">
      <path
        d="M25 2 C11 2 4 13 4 27 L4 56 L11 50 L18 57 L25 50 L32 57 L39 50 L46 56 L46 27 C46 13 39 2 25 2 Z"
        fill="rgba(245,242,255,0.88)"
      />
      <ellipse cx="18" cy="24" rx="3.6" ry="5" fill="#1b1424" />
      <ellipse cx="32" cy="24" rx="3.6" ry="5" fill="#1b1424" />
      <ellipse cx="25" cy="36" rx="4" ry="5.5" fill="#1b1424" />
    </svg>
  )
}

export default function HauntedHouse({ segments }) {
  const { ordered, revealed, revealedCount, reveal, reshuffle } = useRevealOrder(segments)
  const cols = columnsFor(ordered.length)

  return (
    <div className={styles.scene}>
      <div className={styles.moon} aria-hidden="true" />

      <div className={styles.sky} aria-hidden="true">
        {BATS.map(b => (
          <span
            key={b.id}
            className={styles.bat}
            style={{
              top: `${b.top}%`,
              fontSize: b.size,
              animationDuration: `${b.duration}s`,
              animationDelay: `${b.delay}s`,
            }}
          >
            🦇
          </span>
        ))}
        {GHOSTS.map(g => (
          <span
            key={g.id}
            className={styles.ghost}
            style={{
              left: g.left,
              top: g.top,
              animationDuration: `${g.duration}s`,
              animationDelay: `${g.delay}s`,
            }}
          >
            <Ghost size={g.size} />
          </span>
        ))}
      </div>

      <div className={styles.house}>
        <svg className={styles.roof} viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true">
          <rect x="72" y="2" width="8" height="20" fill="#24182e" />
          <rect x="70.5" y="1" width="11" height="3" fill="#2f2140" />
          <polygon points="50,3 -2,34 102,34" fill="#1c1226" />
          <polygon points="50,3 -2,34 3,34 50,7.5 97,34 102,34" fill="#3a2550" />
          <path d="M14 30 L22 25 M30 22 L37 18 M63 18 L70 22 M78 25 L86 30" stroke="#2a1b38" strokeWidth="0.8" />
        </svg>

        <div className={styles.attic} aria-hidden="true">
          <span className={styles.eyes}>
            <span />
            <span />
          </span>
        </div>

        <div className={styles.facade}>
          <div className={styles.windows} style={{ '--cols': cols }}>
            {ordered.map((segment, i) => {
              const isOpen = revealed.has(segment.id)
              return (
                <button
                  key={segment.id}
                  type="button"
                  className={`${styles.window} ${isOpen ? styles.open : ''}`}
                  style={{ '--flicker-delay': `${-((i * 1.7) % 5)}s` }}
                  onClick={() => reveal(segment.id)}
                  aria-label={isOpen ? segment.label : 'Closed window'}
                  disabled={isOpen}
                >
                  <span className={styles.frame}>
                    <span className={styles.pane}>
                      <span className={styles.photo}>
                        <SegmentPhoto segment={segment} />
                      </span>
                    </span>
                    <span className={`${styles.shutter} ${styles.shutterLeft}`} />
                    <span className={`${styles.shutter} ${styles.shutterRight}`} />
                    {isOpen && <span className={styles.boo} aria-hidden="true">👻</span>}
                  </span>
                  <span className={styles.sill}>
                    <span className={styles.name}>{segment.label}</span>
                  </span>
                </button>
              )
            })}
          </div>

          <div className={styles.porch} aria-hidden="true">
            <span className={styles.pumpkin}>🎃</span>
            <span className={styles.door}>
              <span className={styles.knob} />
            </span>
            <span className={styles.pumpkin}>🎃</span>
          </div>
        </div>
      </div>

      <div className={styles.ground} aria-hidden="true">
        {TOMBSTONES.map(t => (
          <span
            key={t.id}
            className={styles.tombstone}
            style={{ left: t.left, height: t.height, transform: `rotate(${t.tilt}deg)` }}
          >
            RIP
          </span>
        ))}
        <span className={styles.fog} />
      </div>

      <RevealFooter
        total={ordered.length}
        revealedCount={revealedCount}
        noun="windows opened"
        shuffleLabel="Shuffle the spirits"
        onShuffle={reshuffle}
      />
    </div>
  )
}

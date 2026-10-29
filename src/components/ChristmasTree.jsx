import useRevealOrder from '../utils/useRevealOrder.js'
import { SegmentPhoto, RevealFooter } from './RevealParts.jsx'
import styles from './ChristmasTree.module.css'

// Tree geometry in % of the tree box (width : height = 4 : 5)
const APEX_Y = 12
const BASE_Y = 86
const BASE_HALF_WIDTH = 46
const BALL_TOP_Y = 27
const BALL_BOTTOM_Y = 80

const SNOWFLAKES = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  left: Math.random() * 100,
  size: 2 + Math.random() * 4,
  duration: 8 + Math.random() * 10,
  delay: -Math.random() * 18,
  drift: (Math.random() - 0.5) * 60,
}))

function rowSizes(count) {
  const rows = []
  let size = 1
  let left = count
  while (left > 0) {
    rows.push(Math.min(size, left))
    left -= size
    size += 1
  }
  return rows
}

function halfWidthAt(y) {
  return ((y - APEX_Y) / (BASE_Y - APEX_Y)) * BASE_HALF_WIDTH
}

function layoutBalls(count) {
  const rows = rowSizes(count)
  const rowCount = rows.length
  const ballSize = Math.min(15, (BASE_HALF_WIDTH * 2 * 0.72) / (rowCount + 0.5))
  const positions = []

  rows.forEach((n, r) => {
    const y = rowCount === 1
      ? (BALL_TOP_Y + BALL_BOTTOM_Y) / 2
      : BALL_TOP_Y + (r / (rowCount - 1)) * (BALL_BOTTOM_Y - BALL_TOP_Y)
    const usable = halfWidthAt(y) * 2 * 0.8
    const spacing = n > 1 ? Math.min(usable / (n - 1), ballSize * 1.35) : 0
    for (let j = 0; j < n; j++) {
      positions.push({ x: 50 + (j - (n - 1) / 2) * spacing, y })
    }
  })

  return { positions, ballSize }
}

export default function ChristmasTree({ segments }) {
  const { ordered, revealed, revealedCount, reveal, reshuffle } = useRevealOrder(segments)
  const { positions, ballSize } = layoutBalls(ordered.length)

  return (
    <div className={styles.scene}>
      <div className={styles.snow} aria-hidden="true">
        {SNOWFLAKES.map(f => (
          <span
            key={f.id}
            className={styles.flake}
            style={{
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              '--drift': `${f.drift}px`,
            }}
          />
        ))}
      </div>

      <div className={styles.tree}>
        <svg className={styles.treeSvg} viewBox="0 0 100 125" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="treeGreen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2f8f4e" />
              <stop offset="100%" stopColor="#0f4d2a" />
            </linearGradient>
          </defs>
          <rect x="44" y="106" width="12" height="13" rx="1.5" fill="#6b3f1d" />
          <polygon points="50,15 22,52 78,52" fill="url(#treeGreen)" />
          <polygon points="50,32 12,78 88,78" fill="url(#treeGreen)" />
          <polygon points="50,55 4,108 96,108" fill="url(#treeGreen)" />
          <path d="M30 46 Q50 56 70 44" className={styles.garland} />
          <path d="M20 72 Q50 84 80 70" className={styles.garland} />
          <path d="M12 100 Q50 114 88 98" className={styles.garland} />
        </svg>

        <div className={styles.star} aria-hidden="true">★</div>

        {ordered.map((segment, i) => {
          const isRevealed = revealed.has(segment.id)
          const { x, y } = positions[i]
          return (
            <button
              key={segment.id}
              type="button"
              className={`${styles.ball} ${isRevealed ? styles.revealed : ''}`}
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: `${ballSize}%`,
                '--sway-delay': `${-(i * 0.37) % 3}s`,
                '--accent': segment.color,
              }}
              onClick={() => reveal(segment.id)}
              aria-label={isRevealed ? segment.label : 'Hidden ornament'}
              disabled={isRevealed}
            >
              <span className={styles.hook} />
              <span className={styles.flipper}>
                <span className={`${styles.face} ${styles.front}`}>
                  <span className={styles.shine} />
                </span>
                <span className={`${styles.face} ${styles.back}`}>
                  <SegmentPhoto segment={segment} />
                </span>
              </span>
              <span className={styles.name}>{segment.label}</span>
            </button>
          )
        })}
      </div>

      <RevealFooter
        total={ordered.length}
        revealedCount={revealedCount}
        noun="ornaments opened"
        shuffleLabel="Shuffle & rehang"
        onShuffle={reshuffle}
      />
    </div>
  )
}

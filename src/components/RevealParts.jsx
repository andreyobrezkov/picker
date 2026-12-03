import styles from './RevealParts.module.css'

function initials(label) {
  return label
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('')
}

// Photo, else emoji, else initials on the segment colour
export function SegmentPhoto({ segment }) {
  if (segment.icon) {
    return <img className={styles.photo} src={segment.icon} alt={segment.label} draggable={false} />
  }
  return (
    <span className={styles.photoFallback} style={{ background: segment.color }}>
      <span className={styles.fallbackText}>{segment.emoji ?? initials(segment.label)}</span>
    </span>
  )
}

export function RevealFooter({ total, revealedCount, noun, shuffleLabel, onShuffle }) {
  return (
    <div className={styles.footer}>
      <span className={styles.counter}>
        {total === 0 ? 'No enabled segments yet' : `${revealedCount} of ${total} ${noun}`}
      </span>
      <button type="button" className={styles.shuffle} onClick={onShuffle} disabled={total === 0}>
        {shuffleLabel}
      </button>
    </div>
  )
}

import { useMemo, useRef, useState } from 'react'

function shuffle(items) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

// Keep known ids in place, drop removed ones, put new ones at random spots
function syncOrder(prevOrder, ids) {
  const idSet = new Set(ids)
  const order = prevOrder.filter(id => idSet.has(id))
  const known = new Set(order)
  for (const id of shuffle(ids.filter(id => !known.has(id)))) {
    order.splice(Math.floor(Math.random() * (order.length + 1)), 0, id)
  }
  return order
}

// Segments in a hidden random order, plus which ones have been revealed
export default function useRevealOrder(segments) {
  const [revealed, setRevealed] = useState(() => new Set())
  const [shuffleCount, setShuffleCount] = useState(0)
  const orderRef = useRef([])

  const ids = segments.map(s => s.id)
  const idsKey = ids.join('|')

  const order = useMemo(() => {
    orderRef.current = shuffleCount === 0 && orderRef.current.length === 0
      ? shuffle(ids)
      : syncOrder(orderRef.current, ids)
    return orderRef.current
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey, shuffleCount])

  const byId = Object.fromEntries(segments.map(s => [s.id, s]))
  const ordered = order.map(id => byId[id]).filter(Boolean)
  const revealedCount = ordered.filter(s => revealed.has(s.id)).length

  const reveal = (id) => {
    setRevealed(prev => (prev.has(id) ? prev : new Set(prev).add(id)))
  }

  const reshuffle = () => {
    setRevealed(new Set())
    orderRef.current = shuffle(ids)
    setShuffleCount(c => c + 1)
  }

  return { ordered, revealed, revealedCount, reveal, reshuffle }
}

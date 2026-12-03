export const DEFAULT_SPIN_SPEED = 'normal'

export const SPIN_SPEED_OPTIONS = [
  {
    id: 'slow',
    name: 'Slow',
    description: 'Longer, more dramatic spins with extra revolutions.',
  },
  {
    id: 'normal',
    name: 'Normal',
    description: 'Balanced timing for everyday picks.',
  },
  {
    id: 'fast',
    name: 'Fast',
    description: 'Quicker results with shorter animations.',
  },
]

export const SPIN_SPEED_TIMING = {
  slow: {
    duration: [5200, 6800],
    extraTurns: [7, 10],
    // Lottery draw: drum mixing, chute drop, tray roll-in (flip follows)
    draw: { mixMs: 1600, dropMs: 900, landMs: 600 },
  },
  normal: {
    duration: [4000, 5500],
    extraTurns: [5, 8],
    draw: { mixMs: 850, dropMs: 550, landMs: 450 },
  },
  fast: {
    duration: [1200, 2200],
    extraTurns: [2, 4],
    draw: { mixMs: 350, dropMs: 350, landMs: 300 },
  },
}

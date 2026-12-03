// Slices per tier, top to bottom: tiers grow towards the base and add up to count
export function tiersFor(count) {
  const tiers = Math.ceil(Math.sqrt(count / 1.5))
  const totalWeight = (tiers * (tiers + 3)) / 2 // weights 2, 3, … tiers + 1
  const sizes = []
  let weight = 0
  let used = 0
  for (let i = 0; i < tiers; i++) {
    weight += i + 2
    const end = Math.round((count * weight) / totalWeight)
    sizes.push(end - used)
    used = end
  }
  return sizes.sort((a, b) => a - b)
}

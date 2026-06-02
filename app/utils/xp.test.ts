import { describe, expect, it } from 'vitest'
import { computeXp, getLevelInfo } from './xp'

describe('xp utils', () => {
  it('computeXp applies game, win, and best score bonuses', () => {
    expect(computeXp(10, 3, 18)).toBe(10 * 10 + 3 * 25 + 20)
    expect(computeXp(2, 0, 9)).toBe(2 * 10 + 50)
    expect(computeXp(2, 0, null)).toBe(20)
  })

  it('getLevelInfo returns sensible level progression', () => {
    const low = getLevelInfo(0)
    expect(low.level).toBe(1)
    expect(low.progressToNext).toBeGreaterThanOrEqual(0)
    expect(low.progressToNext).toBeLessThanOrEqual(1)

    const high = getLevelInfo(999999)
    expect(high.level).toBe(10)
    expect(high.xpForNext).toBeNull()
    expect(high.progressToNext).toBe(1)
  })
})

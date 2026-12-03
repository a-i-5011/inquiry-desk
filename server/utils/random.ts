/**
 * 種を固定できる乱数（mulberry32）。ダミーデータを毎回同じにするために使う。
 */
export interface SeededRandom {
  /** 0 以上 1 未満 */
  next: () => number
  /** min 以上 max 以下の整数 */
  int: (min: number, max: number) => number
  /** 配列から1つ選ぶ */
  pick: <T>(items: readonly T[]) => T
  /** 重み付きで1つ選ぶ */
  weighted: <T>(entries: readonly (readonly [T, number])[]) => T
  /** probability の確率で true */
  chance: (probability: number) => boolean
}

export function createSeededRandom(seed: number): SeededRandom {
  let state = seed >>> 0

  const next = () => {
    state = (state + 0x6D2B79F5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1))

  const pick = <T>(items: readonly T[]): T => {
    const item = items[int(0, items.length - 1)]
    if (item === undefined) throw new Error('pick: empty array')
    return item
  }

  const weighted = <T>(entries: readonly (readonly [T, number])[]): T => {
    const total = entries.reduce((sum, [, weight]) => sum + weight, 0)
    let r = next() * total
    for (const [value, weight] of entries) {
      r -= weight
      if (r < 0) return value
    }
    return pick(entries)[0]
  }

  const chance = (probability: number) => next() < probability

  return { next, int, pick, weighted, chance }
}

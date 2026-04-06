/**
 * AQS (Account Quality Score) — lookup table по (ER%, followers).
 *
 * ER — в процентах (0.755 = 0.755%).
 *
 * Строка = диапазон ER, столбец = диапазон followers.
 *
 * Особый случай: для 50M+ followers, ER 0-0.5% разбит пропорционально
 * (0.1 шаг = 20 AQS), т.к. при таком размере аудитории даже 0.3% ER = миллионы лайков.
 */

// [erMin, erMax)
const ER_RANGES: [number, number][] = [
  [0, 0.5],
  [0.5, 1],
  [1, 1.5],
  [1.5, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 7],
  [7, 10],
  [10, Infinity],
]

// [followersMin, followersMax)
const FOLLOWER_RANGES: [number, number][] = [
  [0, 1_000],
  [1_000, 5_000],
  [5_000, 10_000],
  [10_000, 100_000],
  [100_000, 500_000],
  [500_000, 1_000_000],
  [1_000_000, 5_000_000],
  [5_000_000, 10_000_000],
  [10_000_000, 50_000_000],
  [50_000_000, Infinity],
]

// AQS_TABLE[erIndex][followersIndex]
// Cols: 0-1K  1K-5K  5K-10K  10K-100K  100K-500K  500K-1M  1M-5M  5M-10M  10M-50M  50M+
const AQS_TABLE: number[][] = [
  [0,     0,     0,      0,        0,         0,       0,     0,      0,       0],     // ER 0-0.5 (50M+ handled separately)
  [0,     0,     2,      13,       14,        13,      6,     57,     59,      100],   // ER 0.5-1
  [0,     0,     19,     36,       37,        38,      33,    100,    100,     100],   // ER 1-1.5
  [1,     1,     36,     60,       60,        63,      59,    100,    100,     100],   // ER 1.5-2
  [12,    12,    59,     91,       91,        97,      98,    100,    100,     100],   // ER 2-3
  [28,    29,    94,     100,      100,       100,     100,   100,    100,     100],   // ER 3-4
  [44,    45,    100,    100,      100,       100,     100,   100,    100,     100],   // ER 4-5
  [66,    67,    100,    100,      100,       100,     100,   100,    100,     100],   // ER 5-7
  [100,   100,   100,    100,      100,       100,     100,   100,    100,     100],   // ER 7-10
  [100,   100,   100,    100,      100,       100,     100,   100,    100,     100],   // ER 10+
]

/**
 * Вычисляет AQS по ER и количеству подписчиков.
 * @param er — engagement rate в процентах (0.755 = 0.755%)
 * @param followers — количество подписчиков
 * @returns AQS от 0 до 100
 */
export function calculateAqs(er: number, followers: number): number {
  if (!Number.isFinite(er) || !Number.isFinite(followers) || er < 0 || followers < 0) {
    return 0
  }

  // Особый случай: 50M+ followers и ER < 0.5% — пропорциональная шкала
  if (followers >= 50_000_000 && er < 0.5) {
    if (er < 0.1) return 0
    // 0.1-0.2 → 20, 0.2-0.3 → 40, 0.3-0.4 → 60, 0.4-0.5 → 80
    return Math.min(Math.floor(er * 10) * 20, 80)
  }

  let erIdx = ER_RANGES.length - 1
  for (let i = 0; i < ER_RANGES.length; i++) {
    if (er >= ER_RANGES[i][0] && er < ER_RANGES[i][1]) {
      erIdx = i
      break
    }
  }

  let fIdx = FOLLOWER_RANGES.length - 1
  for (let i = 0; i < FOLLOWER_RANGES.length; i++) {
    if (followers >= FOLLOWER_RANGES[i][0] && followers < FOLLOWER_RANGES[i][1]) {
      fIdx = i
      break
    }
  }

  return AQS_TABLE[erIdx][fIdx]
}

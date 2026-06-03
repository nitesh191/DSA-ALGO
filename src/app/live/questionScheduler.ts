import type { CodingQuestion } from './questions'
import { BASE_QUESTIONS } from './questions'
import { RESERVE_QUESTIONS } from './reserveQuestions'

/**
 * Question Scheduler — Auto-Expanding Problem Pool
 *
 * Every 24 hours, one new DSA problem is automatically "unlocked" from
 * the reserve pool and added to the visible question list.
 *
 * How it works:
 * 1. A large reserve pool (50 problems) is pre-defined in reserveQuestions.ts
 * 2. A deterministic seeded PRNG shuffles the reserve pool (same order for all users)
 * 3. Based on the number of days since LAUNCH_DATE, we slice the shuffled pool
 * 4. The visible questions = BASE_QUESTIONS + unlocked reserve problems
 *
 * No backend, no cron job, no manual intervention needed.
 */

// ─── Configuration ───────────────────────────────────────

/** The date from which problems start unlocking (1 problem per day) */
export const LAUNCH_DATE = new Date('2026-06-03T00:00:00')

/** How many problems to unlock per day */
export const PROBLEMS_PER_DAY = 1

// ─── Seeded PRNG (Mulberry32) ────────────────────────────

/**
 * Mulberry32 — a simple, fast 32-bit seeded PRNG.
 * Given the same seed, it always produces the same sequence of numbers.
 * This ensures all users see the same problems unlocked on the same day.
 */
function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Fisher-Yates shuffle using the seeded PRNG.
 * Produces a deterministic shuffle — same seed = same result every time.
 */
function seededShuffle<T>(array: T[], seed: number): T[] {
  const shuffled = [...array]
  const rng = mulberry32(seed)
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

// ─── Core Logic ──────────────────────────────────────────

/** Seed derived from launch date for deterministic shuffling */
const SHUFFLE_SEED = LAUNCH_DATE.getFullYear() * 10000 + (LAUNCH_DATE.getMonth() + 1) * 100 + LAUNCH_DATE.getDate()

/** Pre-compute the shuffled reserve pool (same order for all users, all sessions) */
const SHUFFLED_RESERVE = seededShuffle(RESERVE_QUESTIONS, SHUFFLE_SEED)

/**
 * Calculate how many days have passed since the launch date.
 * Returns 0 on launch day, 1 on the next day, etc.
 */
export function getDaysSinceLaunch(): number {
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfLaunch = new Date(LAUNCH_DATE.getFullYear(), LAUNCH_DATE.getMonth(), LAUNCH_DATE.getDate())
  const diffMs = startOfToday.getTime() - startOfLaunch.getTime()
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  return Math.max(0, days)
}

/**
 * Get the number of reserve problems unlocked so far.
 * On launch day: 0 unlocked (only base questions).
 * Day 1: 1 unlocked, Day 2: 2 unlocked, etc.
 */
export function getUnlockedCount(): number {
  const days = getDaysSinceLaunch()
  const totalUnlockable = days * PROBLEMS_PER_DAY
  return Math.min(totalUnlockable, SHUFFLED_RESERVE.length)
}

/**
 * Get all currently visible questions (base + unlocked reserve).
 * This is the main function consumers should use instead of CODING_QUESTIONS.
 * Results are cached per day to avoid redundant array spreads.
 */
let _cachedQuestions: CodingQuestion[] | null = null
let _cachedDay = -1

export function getUnlockedQuestions(): CodingQuestion[] {
  const day = getDaysSinceLaunch()
  if (_cachedQuestions && _cachedDay === day) return _cachedQuestions

  const count = getUnlockedCount()
  const unlocked = SHUFFLED_RESERVE.slice(0, count)
  _cachedQuestions = [...BASE_QUESTIONS, ...unlocked]
  _cachedDay = day
  return _cachedQuestions
}

/**
 * Get the most recently unlocked problem (the "new" problem for today).
 * Returns null if no reserve problems have been unlocked yet.
 */
export function getLatestUnlockedProblem(): CodingQuestion | null {
  const count = getUnlockedCount()
  if (count === 0) return null
  return SHUFFLED_RESERVE[count - 1]
}

/**
 * Check if a problem was unlocked today (for "NEW" badge display).
 */
export function isNewToday(questionId: number): boolean {
  const latest = getLatestUnlockedProblem()
  if (!latest) return false
  return latest.id === questionId && getDaysSinceLaunch() > 0
}

/**
 * Get milliseconds until the next problem unlocks (midnight local time).
 */
export function getMsUntilNextUnlock(): number {
  const now = new Date()
  const midnight = new Date(now)
  midnight.setHours(24, 0, 0, 0)
  return midnight.getTime() - now.getTime()
}

/**
 * Format a countdown string for the next unlock.
 */
export function getNextUnlockCountdown(): string {
  const ms = getMsUntilNextUnlock()
  const h = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

/**
 * Check if the entire reserve pool has been exhausted.
 */
export function isPoolExhausted(): boolean {
  return getUnlockedCount() >= SHUFFLED_RESERVE.length
}

/**
 * Get the total number of problems remaining in the reserve pool.
 */
export function getRemainingReserveCount(): number {
  return SHUFFLED_RESERVE.length - getUnlockedCount()
}

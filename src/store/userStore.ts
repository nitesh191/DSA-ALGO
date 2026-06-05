import { create } from 'zustand'
import { getUnlockedQuestions } from '@/app/live/questionScheduler'
import type { Difficulty } from '@/app/live/questions'

// ─── Types ───────────────────────────────────────────────

export interface SolvedEntry {
  questionId: number
  difficulty: Difficulty
  language: string
  solvedAt: string // ISO date string
  title: string
}

export interface Submission {
  questionId: number
  title: string
  difficulty: Difficulty
  language: string
  passed: boolean
  timestamp: string // ISO date string
}

export type RatingTier = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert' | 'Master'

const RATING_POINTS: Record<Difficulty, number> = {
  Easy: 50,
  Medium: 100,
  Hard: 200,
}

const TIER_THRESHOLDS: { tier: RatingTier; min: number }[] = [
  { tier: 'Master', min: 2000 },
  { tier: 'Expert', min: 1200 },
  { tier: 'Advanced', min: 600 },
  { tier: 'Intermediate', min: 200 },
  { tier: 'Beginner', min: 0 },
]

// ─── Helpers ─────────────────────────────────────────────

function todayStr(): string {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getTier(rating: number): RatingTier {
  for (const t of TIER_THRESHOLDS) {
    if (rating >= t.min) return t.tier
  }
  return 'Beginner'
}

function getNextTierThreshold(rating: number): number {
  for (let i = TIER_THRESHOLDS.length - 1; i >= 0; i--) {
    if (TIER_THRESHOLDS[i].min > rating) return TIER_THRESHOLDS[i].min
  }
  return TIER_THRESHOLDS[0].min
}

// ─── Store Interface ─────────────────────────────────────

interface UserState {
  // Profile
  displayName: string
  joinedAt: string

  // Solved problems
  solvedMap: Record<number, SolvedEntry> // questionId -> entry

  // Rating
  rating: number

  // Streak
  currentStreak: number
  maxStreak: number
  lastSolveDate: string // YYYY-MM-DD

  // Heatmap data: date -> submission count
  heatmap: Record<string, number>

  // Submission history
  submissions: Submission[]

  // ─── Computed getters (used as functions) ──────────────
  getSolvedIds: () => Set<number>
  getSolvedCount: () => number
  getEasySolved: () => number
  getMediumSolved: () => number
  getHardSolved: () => number
  getTier: () => RatingTier
  getNextTierThreshold: () => number
  getTopicStats: () => { topic: string; solved: number; total: number }[]

  // ─── Actions ───────────────────────────────────────────
  recordSolve: (questionId: number, difficulty: Difficulty, language: string, title: string) => void
  recordSubmission: (questionId: number, title: string, difficulty: Difficulty, language: string, passed: boolean) => void
  updateDisplayName: (name: string) => void
}

// ─── localStorage persistence helpers ────────────────────

const STORAGE_KEY = 'algoflow-user-profile'

function loadState(): Partial<UserState> {
  if (typeof window === 'undefined') return {}
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      return parsed
    }
  } catch {
    // ignore
  }
  return {}
}

function saveState(state: UserState) {
  if (typeof window === 'undefined') return
  try {
    const toSave = {
      displayName: state.displayName,
      joinedAt: state.joinedAt,
      solvedMap: state.solvedMap,
      rating: state.rating,
      currentStreak: state.currentStreak,
      maxStreak: state.maxStreak,
      lastSolveDate: state.lastSolveDate,
      heatmap: state.heatmap,
      submissions: state.submissions,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave))
  } catch {
    // ignore quota errors
  }
}

// ─── Store ───────────────────────────────────────────────

const saved = loadState()

export const useUserStore = create<UserState>((set, get) => ({
  // Defaults merged with saved
  displayName: (saved.displayName as string) || 'Coder',
  joinedAt: (saved.joinedAt as string) || new Date().toISOString(),
  solvedMap: (saved.solvedMap as Record<number, SolvedEntry>) || {},
  rating: (saved.rating as number) || 0,
  currentStreak: (saved.currentStreak as number) || 0,
  maxStreak: (saved.maxStreak as number) || 0,
  lastSolveDate: (saved.lastSolveDate as string) || '',
  heatmap: (saved.heatmap as Record<string, number>) || {},
  submissions: (saved.submissions as Submission[]) || [],

  // ─── Computed ──────────────────────────────────────────

  getSolvedIds: () => new Set(Object.keys(get().solvedMap).map(Number)),

  getSolvedCount: () => Object.keys(get().solvedMap).length,

  getEasySolved: () => Object.values(get().solvedMap).filter(s => s.difficulty === 'Easy').length,

  getMediumSolved: () => Object.values(get().solvedMap).filter(s => s.difficulty === 'Medium').length,

  getHardSolved: () => Object.values(get().solvedMap).filter(s => s.difficulty === 'Hard').length,

  getTier: () => getTier(get().rating),

  getNextTierThreshold: () => getNextTierThreshold(get().rating),

  getTopicStats: () => {
    const solvedIds = get().getSolvedIds()
    const topicMap = new Map<string, { solved: number; total: number }>()

    for (const q of getUnlockedQuestions()) {
      for (const topic of q.topics) {
        if (!topicMap.has(topic)) topicMap.set(topic, { solved: 0, total: 0 })
        const entry = topicMap.get(topic)!
        entry.total++
        if (solvedIds.has(q.id)) entry.solved++
      }
    }

    return Array.from(topicMap.entries())
      .map(([topic, stats]) => ({ topic, ...stats }))
      .sort((a, b) => b.total - a.total)
  },

  // ─── Actions ───────────────────────────────────────────

  recordSolve: (questionId, difficulty, language, title) => {
    set(state => {
      // Skip if already solved
      if (state.solvedMap[questionId]) return state

      const today = todayStr()
      const newSolvedMap = {
        ...state.solvedMap,
        [questionId]: {
          questionId,
          difficulty,
          language,
          solvedAt: new Date().toISOString(),
          title,
        },
      }

      // Rating
      const newRating = state.rating + RATING_POINTS[difficulty]

      // Streak
      let newStreak = state.currentStreak
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const yYear = yesterday.getFullYear()
      const yMonth = String(yesterday.getMonth() + 1).padStart(2, '0')
      const yDay = String(yesterday.getDate()).padStart(2, '0')
      const yesterdayStr = `${yYear}-${yMonth}-${yDay}`

      if (state.lastSolveDate === today) {
        // Already solved today, streak stays
      } else if (state.lastSolveDate === yesterdayStr) {
        // Consecutive day
        newStreak = state.currentStreak + 1
      } else {
        // Streak broken or first solve
        newStreak = 1
      }

      const newMaxStreak = Math.max(state.maxStreak, newStreak)

      // Note: heatmap and submissions are handled by recordSubmission
      // to avoid double-counting when both are called together
      const newState = {
        solvedMap: newSolvedMap,
        rating: newRating,
        currentStreak: newStreak,
        maxStreak: newMaxStreak,
        lastSolveDate: today,
      }

      // Persist
      setTimeout(() => saveState(get()), 0)

      return newState
    })
  },

  recordSubmission: (questionId, title, difficulty, language, passed) => {
    set(state => {
      const today = todayStr()
      const newHeatmap = { ...state.heatmap }
      newHeatmap[today] = (newHeatmap[today] || 0) + 1

      const newSubmission: Submission = {
        questionId,
        title,
        difficulty,
        language,
        passed,
        timestamp: new Date().toISOString(),
      }

      const newState = {
        heatmap: newHeatmap,
        submissions: [newSubmission, ...state.submissions].slice(0, 100),
      }

      setTimeout(() => saveState(get()), 0)
      return newState
    })
  },

  updateDisplayName: (name) => {
    set({ displayName: name })
    setTimeout(() => saveState(get()), 0)
  },
}))

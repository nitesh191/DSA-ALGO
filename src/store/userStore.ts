import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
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
  // Auth
  clerkUserId: string | null
  isLoading: boolean
  isSynced: boolean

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
  setClerkUserId: (userId: string | null) => void
  loadFromSupabase: (userId: string) => Promise<void>
  recordSolve: (questionId: number, difficulty: Difficulty, language: string, title: string) => void
  recordSubmission: (questionId: number, title: string, difficulty: Difficulty, language: string, passed: boolean) => void
  updateDisplayName: (name: string) => void
}

// ─── localStorage persistence helpers (fallback) ────────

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

// ─── Supabase sync helpers ───────────────────────────────

async function upsertProfile(userId: string, data: {
  display_name: string
  rating: number
  current_streak: number
  max_streak: number
  last_solve_date: string
}) {
  await supabase
    .from('profiles')
    .upsert({
      clerk_user_id: userId,
      ...data,
    }, { onConflict: 'clerk_user_id' })
}

async function insertSolvedProblem(userId: string, entry: SolvedEntry) {
  await supabase
    .from('solved_problems')
    .upsert({
      clerk_user_id: userId,
      question_id: entry.questionId,
      difficulty: entry.difficulty,
      language: entry.language,
      title: entry.title,
      solved_at: entry.solvedAt,
    }, { onConflict: 'clerk_user_id,question_id' })
}

async function insertSubmission(userId: string, sub: Submission) {
  await supabase
    .from('submissions')
    .insert({
      clerk_user_id: userId,
      question_id: sub.questionId,
      title: sub.title,
      difficulty: sub.difficulty,
      language: sub.language,
      passed: sub.passed,
      submitted_at: sub.timestamp,
    })
}

async function upsertHeatmap(userId: string, date: string, count: number) {
  await supabase
    .from('heatmap_data')
    .upsert({
      clerk_user_id: userId,
      date,
      count,
    }, { onConflict: 'clerk_user_id,date' })
}

// ─── Store ───────────────────────────────────────────────

const saved = loadState()

export const useUserStore = create<UserState>((set, get) => ({
  // Auth
  clerkUserId: null,
  isLoading: false,
  isSynced: false,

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

  // ─── Auth Actions ──────────────────────────────────────

  setClerkUserId: (userId) => {
    set({ clerkUserId: userId })
    if (userId) {
      get().loadFromSupabase(userId)
    } else {
      // User signed out — reset to localStorage state
      const local = loadState()
      set({
        isSynced: false,
        displayName: (local.displayName as string) || 'Coder',
        joinedAt: (local.joinedAt as string) || new Date().toISOString(),
        solvedMap: (local.solvedMap as Record<number, SolvedEntry>) || {},
        rating: (local.rating as number) || 0,
        currentStreak: (local.currentStreak as number) || 0,
        maxStreak: (local.maxStreak as number) || 0,
        lastSolveDate: (local.lastSolveDate as string) || '',
        heatmap: (local.heatmap as Record<string, number>) || {},
        submissions: (local.submissions as Submission[]) || [],
      })
    }
  },

  loadFromSupabase: async (userId) => {
    set({ isLoading: true })

    try {
      // 1. Load or create profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('clerk_user_id', userId)
        .single()

      if (profile) {
        // Existing user — load from DB
        // 2. Load solved problems
        const { data: solvedRows } = await supabase
          .from('solved_problems')
          .select('*')
          .eq('clerk_user_id', userId)

        const solvedMap: Record<number, SolvedEntry> = {}
        if (solvedRows) {
          for (const row of solvedRows) {
            solvedMap[row.question_id] = {
              questionId: row.question_id,
              difficulty: row.difficulty as Difficulty,
              language: row.language,
              solvedAt: row.solved_at,
              title: row.title,
            }
          }
        }

        // 3. Load submissions (last 100)
        const { data: subRows } = await supabase
          .from('submissions')
          .select('*')
          .eq('clerk_user_id', userId)
          .order('submitted_at', { ascending: false })
          .limit(100)

        const submissions: Submission[] = (subRows || []).map(row => ({
          questionId: row.question_id,
          title: row.title,
          difficulty: row.difficulty as Difficulty,
          language: row.language,
          passed: row.passed,
          timestamp: row.submitted_at,
        }))

        // 4. Load heatmap
        const { data: heatmapRows } = await supabase
          .from('heatmap_data')
          .select('*')
          .eq('clerk_user_id', userId)

        const heatmap: Record<string, number> = {}
        if (heatmapRows) {
          for (const row of heatmapRows) {
            heatmap[row.date] = row.count
          }
        }

        set({
          displayName: profile.display_name || 'Coder',
          joinedAt: profile.joined_at,
          rating: profile.rating || 0,
          currentStreak: profile.current_streak || 0,
          maxStreak: profile.max_streak || 0,
          lastSolveDate: profile.last_solve_date || '',
          solvedMap,
          submissions,
          heatmap,
          isLoading: false,
          isSynced: true,
        })
      } else {
        // New user — create profile in Supabase
        const state = get()
        await supabase
          .from('profiles')
          .insert({
            clerk_user_id: userId,
            display_name: state.displayName,
            rating: state.rating,
            current_streak: state.currentStreak,
            max_streak: state.maxStreak,
            last_solve_date: state.lastSolveDate,
          })

        // If user had localStorage data, sync it up
        if (Object.keys(state.solvedMap).length > 0) {
          const solvedEntries = Object.values(state.solvedMap).map(entry => ({
            clerk_user_id: userId,
            question_id: entry.questionId,
            difficulty: entry.difficulty,
            language: entry.language,
            title: entry.title,
            solved_at: entry.solvedAt,
          }))
          await supabase.from('solved_problems').upsert(solvedEntries, { onConflict: 'clerk_user_id,question_id' })
        }

        if (state.submissions.length > 0) {
          const subEntries = state.submissions.map(sub => ({
            clerk_user_id: userId,
            question_id: sub.questionId,
            title: sub.title,
            difficulty: sub.difficulty,
            language: sub.language,
            passed: sub.passed,
            submitted_at: sub.timestamp,
          }))
          await supabase.from('submissions').insert(subEntries)
        }

        if (Object.keys(state.heatmap).length > 0) {
          const heatmapEntries = Object.entries(state.heatmap).map(([date, count]) => ({
            clerk_user_id: userId,
            date,
            count,
          }))
          await supabase.from('heatmap_data').upsert(heatmapEntries, { onConflict: 'clerk_user_id,date' })
        }

        set({ isLoading: false, isSynced: true })
      }
    } catch (error) {
      console.error('Failed to load from Supabase:', error)
      set({ isLoading: false })
    }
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

      // Persist to localStorage (fallback)
      setTimeout(() => saveState(get()), 0)

      // Sync to Supabase if authenticated
      const userId = state.clerkUserId
      if (userId) {
        const entry = newSolvedMap[questionId]
        insertSolvedProblem(userId, entry)
        upsertProfile(userId, {
          display_name: state.displayName,
          rating: newRating,
          current_streak: newStreak,
          max_streak: newMaxStreak,
          last_solve_date: today,
        })
      }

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

      // Persist to localStorage (fallback)
      setTimeout(() => saveState(get()), 0)

      // Sync to Supabase if authenticated
      const userId = state.clerkUserId
      if (userId) {
        insertSubmission(userId, newSubmission)
        upsertHeatmap(userId, today, newHeatmap[today])
      }

      return newState
    })
  },

  updateDisplayName: (name) => {
    set({ displayName: name })
    setTimeout(() => saveState(get()), 0)

    // Sync to Supabase if authenticated
    const userId = get().clerkUserId
    if (userId) {
      upsertProfile(userId, {
        display_name: name,
        rating: get().rating,
        current_streak: get().currentStreak,
        max_streak: get().maxStreak,
        last_solve_date: get().lastSolveDate,
      })
    }
  },
}))

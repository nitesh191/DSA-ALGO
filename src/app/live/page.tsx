'use client'
import { useState, useEffect, useCallback, useMemo } from 'react'
import { ALL_TOPICS, getDailyChallengeIndex } from './questions'
import { getUnlockedQuestions, isNewToday, getLatestUnlockedProblem, isPoolExhausted, getRemainingReserveCount } from './questionScheduler'
import type { CodingQuestion, Language, Difficulty, Topic } from './questions'
import { runTests } from './testRunner'
import type { RunResult } from './testRunner'
import CodeEditor from './CodeEditor'
import { useUserStore } from '@/store/userStore'

const DIFF_CFG: Record<Difficulty, { color: string; bg: string }> = {
  Easy: { color: '#4ade80', bg: 'rgba(74,222,128,0.1)' },
  Medium: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  Hard: { color: '#f87171', bg: 'rgba(248,113,113,0.1)' },
}

const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
]

type View = 'list' | 'solve'

export default function LivePage() {
  const [view, setView] = useState<View>('list')
  const [activeProblem, setActiveProblem] = useState<CodingQuestion | null>(null)
  const [language, setLanguage] = useState<Language>('javascript')
  const [code, setCode] = useState('')
  const [topicFilter, setTopicFilter] = useState<Topic>('All')
  const [diffFilter, setDiffFilter] = useState<Difficulty | 'All'>('All')
  const [searchQuery, setSearchQuery] = useState('')

  // User store integration
  const solvedMap = useUserStore(s => s.solvedMap)
  const userRating = useUserStore(s => s.rating)
  const userStreak = useUserStore(s => s.currentStreak)
  const recordSolve = useUserStore(s => s.recordSolve)
  const recordSubmission = useUserStore(s => s.recordSubmission)
  const getSolvedIds = useUserStore(s => s.getSolvedIds)
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])
  const solvedIds = useMemo(() => mounted ? getSolvedIds() : new Set<number>(), [mounted, getSolvedIds, solvedMap])

  // Test results
  const [runResult, setRunResult] = useState<RunResult | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [activeTab, setActiveTab] = useState<'description' | 'hints'>('description')
  const [resultTab, setResultTab] = useState<'testcases' | 'result'>('testcases')
  const [expandedHints, setExpandedHints] = useState<Set<number>>(new Set())
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [submitResult, setSubmitResult] = useState<RunResult | null>(null)

  // Dynamic question list from scheduler (auto-expands daily)
  const [refreshKey, setRefreshKey] = useState(0)
  const allQuestions = useMemo(() => getUnlockedQuestions(), [refreshKey])
  const latestNewProblem = useMemo(() => getLatestUnlockedProblem(), [refreshKey])

  // Midnight auto-refresh: when midnight crosses, refresh the question list
  useEffect(() => {
    const now = new Date()
    const midnight = new Date(now)
    midnight.setHours(24, 0, 0, 0)
    const msUntilMidnight = midnight.getTime() - now.getTime()
    const timer = setTimeout(() => {
      setRefreshKey(k => k + 1) // triggers re-computation of allQuestions
    }, msUntilMidnight + 500) // +500ms buffer to ensure we're past midnight
    return () => clearTimeout(timer)
  }, [refreshKey])

  // Daily challenge
  const dailyIndex = useMemo(() => getDailyChallengeIndex(allQuestions), [allQuestions])
  const dailyChallenge = allQuestions[dailyIndex]

  // Countdown to midnight
  const [countdown, setCountdown] = useState('')
  useEffect(() => {
    const tick = () => {
      const now = new Date()
      const midnight = new Date(now)
      midnight.setHours(24, 0, 0, 0)
      const diff = midnight.getTime() - now.getTime()
      const h = Math.floor(diff / 3600000)
      const m = Math.floor((diff % 3600000) / 60000)
      const s = Math.floor((diff % 60000) / 1000)
      setCountdown(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`)
    }
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [])

  // Filter questions
  const filtered = useMemo(() => {
    return allQuestions.filter(q => {
      if (topicFilter !== 'All' && !q.topics.includes(topicFilter)) return false
      if (diffFilter !== 'All' && q.difficulty !== diffFilter) return false
      if (searchQuery && !q.title.toLowerCase().includes(searchQuery.toLowerCase())) return false
      return true
    })
  }, [topicFilter, diffFilter, searchQuery, allQuestions])

  // Open a problem
  const openProblem = useCallback((q: CodingQuestion) => {
    setActiveProblem(q)
    setCode(q.starterCode[language])
    setView('solve')
    setRunResult(null)
    setResultTab('testcases')
    setExpandedHints(new Set())
    setShowSubmitModal(false)
    setSubmitResult(null)
  }, [language])

  // Switch language
  const switchLanguage = useCallback((lang: Language) => {
    setLanguage(lang)
    if (activeProblem) {
      setCode(activeProblem.starterCode[lang])
      setRunResult(null)
    }
  }, [activeProblem])

  // Run tests (visible only)
  const handleRun = useCallback(() => {
    if (!activeProblem || isRunning) return
    setIsRunning(true)
    setResultTab('result')
    // Small delay to show loading state
    setTimeout(() => {
      const result = runTests(code, language, activeProblem.testCases, activeProblem.jsValidator, false)
      setRunResult(result)
      setIsRunning(false)
    }, 300 + Math.random() * 500)
  }, [activeProblem, code, language, isRunning])

  // Submit (all test cases)
  const handleSubmit = useCallback(() => {
    if (!activeProblem || isRunning) return
    setIsRunning(true)
    setTimeout(() => {
      const result = runTests(code, language, activeProblem.testCases, activeProblem.jsValidator, true)
      setSubmitResult(result)
      setShowSubmitModal(true)
      setIsRunning(false)
      // Record to user store
      if (result.allPassed) {
        recordSolve(activeProblem.id, activeProblem.difficulty, language, activeProblem.title)
      }
      recordSubmission(activeProblem.id, activeProblem.title, activeProblem.difficulty, language, result.allPassed)
    }, 500 + Math.random() * 800)
  }, [activeProblem, code, language, isRunning, recordSolve, recordSubmission])

  // Back to list
  const backToList = useCallback(() => {
    setView('list')
    setActiveProblem(null)
    setRunResult(null)
    setShowSubmitModal(false)
    setSubmitResult(null)
  }, [])

  // Toggle hint
  const toggleHint = useCallback((index: number) => {
    setExpandedHints(prev => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }, [])

  // ─── RENDER ────────────────────────────────────────────

  if (view === 'solve' && activeProblem) {
    return renderSolveView(activeProblem)
  }

  return renderListView()

  // ─── LIST VIEW ─────────────────────────────────────────
  function renderListView() {
    return (
      <div style={{ minHeight: '100vh', paddingTop: '90px', paddingBottom: '80px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>

          {/* Hero */}
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '6px 16px', borderRadius: '9999px',
              background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.15)',
              marginBottom: '20px',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#f87171' }}>bolt</span>
              <span style={{ fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '11px', fontWeight: 600, color: '#f87171', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                Live Coding Arena
              </span>
            </div>
            <h1 style={{
              fontFamily: 'Sora,sans-serif', fontSize: '44px', fontWeight: 600,
              color: '#e2e2e8', margin: '0 0 16px', letterSpacing: '-0.03em', lineHeight: 1.15,
            }}>
              Code. <span style={{ color: '#d7c4a6' }}>Test</span>. Conquer.
            </h1>
            <p style={{
              fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '17px', color: '#cfc5b9',
              lineHeight: 1.65, margin: '0 auto 28px', maxWidth: '560px',
            }}>
              Solve real DSA problems with a built-in code editor. Write solutions, run test cases, and track your progress.
            </p>

            {/* Stats */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '28px', flexWrap: 'wrap' }}>
              {[
                { icon: 'check_circle', label: 'Solved', value: solvedIds.size, color: '#4ade80' },
                { icon: 'stars', label: 'Rating', value: mounted ? userRating : 0, color: '#f3dfc0' },
                { icon: 'local_fire_department', label: 'Streak', value: mounted ? userStreak : 0, color: '#f87171' },
                { icon: 'percent', label: 'Progress', value: `${Math.round((solvedIds.size / allQuestions.length) * 100)}%`, color: '#82aaff' },
              ].map(s => (
                <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '20px', color: s.color }}>{s.icon}</span>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontFamily: 'Sora,sans-serif', fontSize: '20px', fontWeight: 600, color: '#e2e2e8', lineHeight: 1 }}>{s.value}</div>
                    <div style={{ fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '10px', color: '#7a756e' }}>{s.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Daily Challenge Banner */}
          <div
            onClick={() => openProblem(dailyChallenge)}
            style={{
              background: 'linear-gradient(135deg, rgba(243,223,192,0.06) 0%, rgba(215,196,166,0.03) 100%)',
              border: '1px solid rgba(243,223,192,0.12)',
              borderRadius: '16px',
              padding: '24px 28px',
              marginBottom: '32px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '20px',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'rgba(243,223,192,0.25)'
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'rgba(243,223,192,0.12)'
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = 'none'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '14px',
                background: 'linear-gradient(135deg, rgba(243,223,192,0.15), rgba(215,196,166,0.08))',
                border: '1px solid rgba(243,223,192,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: '24px', color: '#f3dfc0' }}>today</span>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{ fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '11px', fontWeight: 600, color: '#f3dfc0', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    Daily Challenge
                  </span>
                  <span style={{
                    fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '11px', fontWeight: 600,
                    color: DIFF_CFG[dailyChallenge.difficulty].color,
                    padding: '2px 8px', borderRadius: '6px',
                    background: DIFF_CFG[dailyChallenge.difficulty].bg,
                  }}>
                    {dailyChallenge.difficulty}
                  </span>
                  {solvedIds.has(dailyChallenge.id) && (
                    <span className="material-symbols-outlined" style={{ fontSize: '14px', color: '#4ade80' }}>check_circle</span>
                  )}
                </div>
                <div style={{ fontFamily: 'Sora,sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8' }}>
                  {dailyChallenge.title}
                </div>
                <div style={{ fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '12px', color: '#7a756e', marginTop: '2px' }}>
                  {dailyChallenge.topics.join(' · ')}
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '10px', color: '#7a756e', marginBottom: '4px' }}>
                Resets in
              </div>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: '18px', fontWeight: 700, color: '#f3dfc0', letterSpacing: '0.05em' }}>
                {countdown}
              </div>
            </div>
          </div>

          {/* Filters */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Search */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '8px 14px', borderRadius: '10px',
              background: 'rgba(22,24,28,0.5)', border: '1px solid rgba(243,223,192,0.06)',
              flex: '1 1 200px', maxWidth: '320px',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#7a756e' }}>search</span>
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search problems..."
                style={{
                  background: 'transparent', border: 'none', outline: 'none',
                  color: '#e2e2e8', fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '13px',
                  width: '100%',
                }}
              />
            </div>

            {/* Difficulty Filter */}
            <div style={{ display: 'flex', gap: '4px' }}>
              {(['All', 'Easy', 'Medium', 'Hard'] as const).map(d => (
                <button key={d} onClick={() => setDiffFilter(d)} style={{
                  fontFamily: 'Sora,sans-serif', fontSize: '12px', fontWeight: 500,
                  padding: '7px 14px', borderRadius: '9999px', border: 'none', cursor: 'pointer',
                  transition: 'all 0.2s',
                  color: diffFilter === d
                    ? d === 'All' ? '#f3dfc0' : DIFF_CFG[d as Difficulty]?.color || '#f3dfc0'
                    : '#7a756e',
                  background: diffFilter === d ? 'rgba(243,223,192,0.08)' : 'transparent',
                }}>{d}</button>
              ))}
            </div>
          </div>

          {/* Topic Chips */}
          <div style={{ display: 'flex', gap: '4px', marginBottom: '28px', flexWrap: 'wrap' }}>
            {ALL_TOPICS.map(t => (
              <button key={t} onClick={() => setTopicFilter(t)} style={{
                fontFamily: 'Sora,sans-serif', fontSize: '11px', fontWeight: 500,
                padding: '6px 14px', borderRadius: '9999px', border: 'none', cursor: 'pointer',
                transition: 'all 0.2s',
                color: topicFilter === t ? '#f3dfc0' : '#7a756e',
                background: topicFilter === t ? 'rgba(243,223,192,0.08)' : 'transparent',
              }}>{t}</button>
            ))}
          </div>

          {/* New Problem Unlock Banner */}
          {latestNewProblem && !isPoolExhausted() && (
            <div style={{
              background: 'linear-gradient(135deg, rgba(130,170,255,0.06) 0%, rgba(74,222,128,0.04) 100%)',
              border: '1px solid rgba(130,170,255,0.12)',
              borderRadius: '12px',
              padding: '14px 20px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px', color: '#82aaff' }}>auto_awesome</span>
                <span style={{ fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '12px', color: '#cfc5b9' }}>
                  <strong style={{ color: '#82aaff' }}>New problem added today!</strong> — {getRemainingReserveCount()} more problems queued for future days
                </span>
              </div>
              <div style={{ fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '11px', color: '#7a756e' }}>
                Next unlock: <span style={{ fontFamily: "'Space Mono', monospace", color: '#82aaff' }}>{countdown}</span>
              </div>
            </div>
          )}

          {/* Problem Table */}
          <div style={{
            background: 'rgba(22,24,28,0.5)',
            border: '1px solid rgba(243,223,192,0.06)',
            borderRadius: '16px',
            overflow: 'hidden',
          }}>
            {/* Table Header */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '50px 1fr 100px 150px 100px',
              padding: '12px 20px',
              borderBottom: '1px solid rgba(243,223,192,0.06)',
              background: 'rgba(22,24,28,0.8)',
            }}>
              {['#', 'Title', 'Difficulty', 'Topics', 'Acceptance'].map(h => (
                <span key={h} style={{
                  fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '11px', fontWeight: 600,
                  color: '#7a756e', letterSpacing: '0.08em', textTransform: 'uppercase',
                }}>{h}</span>
              ))}
            </div>

            {/* Table Rows */}
            {filtered.map((q, i) => {
              const isSolved = solvedIds.has(q.id)
              const dc = DIFF_CFG[q.difficulty]
              return (
                <div
                  key={q.id}
                  onClick={() => openProblem(q)}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '50px 1fr 100px 150px 100px',
                    padding: '14px 20px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    borderBottom: i < filtered.length - 1 ? '1px solid rgba(243,223,192,0.03)' : 'none',
                    background: isSolved ? 'rgba(74,222,128,0.03)' : 'transparent',
                    alignItems: 'center',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = isSolved ? 'rgba(74,222,128,0.06)' : 'rgba(243,223,192,0.03)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = isSolved ? 'rgba(74,222,128,0.03)' : 'transparent'
                  }}
                >
                  <span style={{ fontFamily: 'Sora,sans-serif', fontSize: '13px', color: '#7a756e' }}>
                    {isSolved
                      ? <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#4ade80' }}>check_circle</span>
                      : q.id
                    }
                  </span>
                  <span style={{ fontFamily: 'Sora,sans-serif', fontSize: '14px', fontWeight: 500, color: '#e2e2e8', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {q.title}
                    {isNewToday(q.id) && (
                      <span style={{
                        fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '9px', fontWeight: 700,
                        color: '#111317', padding: '2px 6px', borderRadius: '4px',
                        background: 'linear-gradient(135deg, #82aaff, #60a5fa)',
                        letterSpacing: '0.05em', textTransform: 'uppercase',
                        animation: 'newBadgePulse 2s ease-in-out infinite',
                      }}>NEW</span>
                    )}
                  </span>
                  <span style={{
                    fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '11px', fontWeight: 600,
                    color: dc.color, padding: '3px 10px', borderRadius: '8px', background: dc.bg,
                    display: 'inline-block', width: 'fit-content',
                  }}>
                    {q.difficulty}
                  </span>
                  <span style={{ fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '11px', color: '#7a756e' }}>
                    {q.topics.slice(0, 2).join(', ')}
                  </span>
                  <span style={{ fontFamily: 'Sora,sans-serif', fontSize: '12px', color: '#988f85' }}>
                    {q.acceptance}%
                  </span>
                </div>
              )
            })}

            {filtered.length === 0 && (
              <div style={{ padding: '48px', textAlign: 'center', color: '#7a756e', fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '15px' }}>
                No problems match your filters.
              </div>
            )}
            {/* NEW badge animation */}
          <style>{`
            @keyframes newBadgePulse {
              0%, 100% { opacity: 1; box-shadow: 0 0 6px rgba(130,170,255,0.3); }
              50% { opacity: 0.85; box-shadow: 0 0 12px rgba(130,170,255,0.5); }
            }
          `}</style>
        </div>
        </div>
      </div>
    )
  }

  // ─── SOLVE VIEW ────────────────────────────────────────
  function renderSolveView(problem: CodingQuestion) {
    const dc = DIFF_CFG[problem.difficulty]
    const visibleTestCases = problem.testCases.filter(tc => !tc.isHidden)

    return (
      <div style={{ minHeight: '100vh', paddingTop: '64px', display: 'flex', flexDirection: 'column' }}>
        {/* Top Bar */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '8px 20px',
          borderBottom: '1px solid rgba(243,223,192,0.06)',
          background: 'rgba(17,19,23,0.95)',
          backdropFilter: 'blur(12px)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button onClick={backToList} style={{
              display: 'flex', alignItems: 'center', gap: '4px',
              background: 'none', border: 'none', cursor: 'pointer', color: '#988f85',
              fontFamily: 'Sora,sans-serif', fontSize: '13px',
              padding: '6px 12px', borderRadius: '8px', transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = '#f3dfc0'; e.currentTarget.style.background = 'rgba(243,223,192,0.05)' }}
            onMouseLeave={e => { e.currentTarget.style.color = '#988f85'; e.currentTarget.style.background = 'none' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>arrow_back</span>
              Problems
            </button>
            <div style={{ width: '1px', height: '20px', background: 'rgba(243,223,192,0.1)' }} />
            <span style={{ fontFamily: 'Sora,sans-serif', fontSize: '14px', fontWeight: 600, color: '#e2e2e8' }}>
              {problem.id}. {problem.title}
            </span>
            <span style={{
              fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '11px', fontWeight: 600,
              color: dc.color, padding: '2px 8px', borderRadius: '6px', background: dc.bg,
            }}>
              {problem.difficulty}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* Language Selector */}
            <select
              value={language}
              onChange={e => switchLanguage(e.target.value as Language)}
              style={{
                padding: '6px 12px', borderRadius: '8px',
                border: '1px solid rgba(243,223,192,0.1)',
                background: 'rgba(22,24,28,0.8)', color: '#e2e2e8',
                fontFamily: "'Space Mono', monospace", fontSize: '12px',
                cursor: 'pointer', outline: 'none',
              }}
            >
              {LANGUAGES.map(l => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>

            {/* Run Button */}
            <button onClick={handleRun} disabled={isRunning} style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '7px 16px', borderRadius: '8px',
              border: '1px solid rgba(74,222,128,0.2)',
              background: 'rgba(74,222,128,0.08)', color: '#4ade80',
              fontFamily: 'Sora,sans-serif', fontSize: '12px', fontWeight: 600,
              cursor: isRunning ? 'wait' : 'pointer', transition: 'all 0.2s',
              opacity: isRunning ? 0.7 : 1,
            }}
            onMouseEnter={e => { if (!isRunning) { e.currentTarget.style.background = 'rgba(74,222,128,0.15)'; e.currentTarget.style.borderColor = 'rgba(74,222,128,0.3)' } }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(74,222,128,0.08)'; e.currentTarget.style.borderColor = 'rgba(74,222,128,0.2)' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>play_arrow</span>
              {isRunning ? 'Running...' : 'Run'}
            </button>

            {/* Submit Button */}
            <button onClick={handleSubmit} disabled={isRunning} style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '7px 18px', borderRadius: '8px',
              border: 'none',
              background: isRunning ? 'rgba(243,223,192,0.1)' : 'linear-gradient(135deg, #f3dfc0, #d7c4a6)',
              color: isRunning ? '#7a756e' : '#111317',
              fontFamily: 'Sora,sans-serif', fontSize: '12px', fontWeight: 600,
              cursor: isRunning ? 'wait' : 'pointer', transition: 'all 0.3s',
              boxShadow: isRunning ? 'none' : '0 4px 14px rgba(243,223,192,0.25)',
            }}
            onMouseEnter={e => { if (!isRunning) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(243,223,192,0.35)' } }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(243,223,192,0.25)' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>cloud_upload</span>
              Submit
            </button>
          </div>
        </div>

        {/* Split Pane */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

          {/* LEFT: Problem Description */}
          <div style={{
            width: '45%', minWidth: '380px', maxWidth: '600px',
            borderRight: '1px solid rgba(243,223,192,0.06)',
            display: 'flex', flexDirection: 'column',
            overflow: 'hidden',
          }}>
            {/* Tabs */}
            <div style={{
              display: 'flex', gap: '0', borderBottom: '1px solid rgba(243,223,192,0.06)',
              background: 'rgba(22,24,28,0.4)',
            }}>
              {([
                { key: 'description', label: 'Description', icon: 'description' },
                { key: 'hints', label: 'Hints', icon: 'lightbulb' },
              ] as const).map(tab => (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  padding: '10px 18px', border: 'none', cursor: 'pointer',
                  fontFamily: 'Sora,sans-serif', fontSize: '12px', fontWeight: 500,
                  color: activeTab === tab.key ? '#f3dfc0' : '#7a756e',
                  background: 'transparent',
                  borderBottom: activeTab === tab.key ? '2px solid #f3dfc0' : '2px solid transparent',
                  transition: 'all 0.2s',
                }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Content */}
            <div style={{ flex: 1, overflow: 'auto', padding: '24px' }}>
              {activeTab === 'description' ? (
                <>
                  {/* Title & Tags */}
                  <h2 style={{
                    fontFamily: 'Sora,sans-serif', fontSize: '22px', fontWeight: 600,
                    color: '#e2e2e8', margin: '0 0 12px',
                  }}>
                    {problem.id}. {problem.title}
                  </h2>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '20px' }}>
                    <span style={{
                      fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '11px', fontWeight: 600,
                      color: dc.color, padding: '3px 10px', borderRadius: '8px', background: dc.bg,
                    }}>{problem.difficulty}</span>
                    {problem.topics.map(t => (
                      <span key={t} style={{
                        fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '11px',
                        color: '#988f85', padding: '3px 10px', borderRadius: '8px',
                        background: 'rgba(243,223,192,0.04)', border: '1px solid rgba(243,223,192,0.06)',
                      }}>{t}</span>
                    ))}
                  </div>

                  {/* Description */}
                  <div style={{
                    fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '14px',
                    color: '#cfc5b9', lineHeight: 1.75, marginBottom: '24px',
                    whiteSpace: 'pre-wrap',
                  }}>
                    {renderDescription(problem.description)}
                  </div>

                  {/* Examples */}
                  {problem.examples.map((ex, i) => (
                    <div key={i} style={{
                      background: 'rgba(12,14,18,0.6)',
                      border: '1px solid rgba(243,223,192,0.06)',
                      borderRadius: '12px',
                      padding: '16px',
                      marginBottom: '12px',
                    }}>
                      <div style={{
                        fontFamily: 'Sora,sans-serif', fontSize: '12px', fontWeight: 600,
                        color: '#d7c4a6', marginBottom: '10px',
                      }}>
                        Example {i + 1}
                      </div>
                      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: '12px', lineHeight: 1.8 }}>
                        <div><span style={{ color: '#7a756e' }}>Input: </span><span style={{ color: '#e2e2e8' }}>{ex.input}</span></div>
                        <div><span style={{ color: '#7a756e' }}>Output: </span><span style={{ color: '#4ade80' }}>{ex.output}</span></div>
                        {ex.explanation && (
                          <div style={{ marginTop: '6px', color: '#988f85', fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '12px' }}>
                            <span style={{ color: '#7a756e' }}>Explanation: </span>{ex.explanation}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {/* Constraints */}
                  <div style={{ marginTop: '20px' }}>
                    <div style={{
                      fontFamily: 'Sora,sans-serif', fontSize: '13px', fontWeight: 600,
                      color: '#e2e2e8', marginBottom: '10px',
                    }}>Constraints</div>
                    <ul style={{
                      listStyle: 'none', padding: 0, margin: 0,
                      display: 'flex', flexDirection: 'column', gap: '6px',
                    }}>
                      {problem.constraints.map((c, i) => (
                        <li key={i} style={{
                          fontFamily: "'Space Mono', monospace", fontSize: '12px', color: '#988f85',
                          display: 'flex', alignItems: 'center', gap: '8px',
                        }}>
                          <span style={{ color: '#d7c4a6', fontSize: '6px' }}>●</span>
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : (
                /* Hints Tab */
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <h3 style={{ fontFamily: 'Sora,sans-serif', fontSize: '16px', fontWeight: 600, color: '#e2e2e8', margin: '0 0 12px' }}>
                    Hints ({problem.hints.length})
                  </h3>
                  {problem.hints.map((hint, i) => (
                    <div key={i} style={{
                      background: 'rgba(12,14,18,0.5)',
                      border: '1px solid rgba(243,223,192,0.06)',
                      borderRadius: '10px',
                      overflow: 'hidden',
                    }}>
                      <button onClick={() => toggleHint(i)} style={{
                        width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '12px 16px', border: 'none', cursor: 'pointer',
                        background: 'transparent', color: '#d7c4a6',
                        fontFamily: 'Sora,sans-serif', fontSize: '13px', fontWeight: 500,
                        textAlign: 'left',
                      }}>
                        <span>Hint {i + 1}</span>
                        <span className="material-symbols-outlined" style={{
                          fontSize: '16px', transition: 'transform 0.2s',
                          transform: expandedHints.has(i) ? 'rotate(180deg)' : 'rotate(0deg)',
                        }}>expand_more</span>
                      </button>
                      {expandedHints.has(i) && (
                        <div style={{
                          padding: '0 16px 14px',
                          fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '13px',
                          color: '#cfc5b9', lineHeight: 1.6,
                        }}>
                          {hint}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Code Editor + Results */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Code Editor */}
            <div style={{ flex: 1, padding: '12px', overflow: 'auto', minHeight: '40%' }}>
              <CodeEditor
                code={code}
                language={language}
                onChange={setCode}
                onRun={handleRun}
                onSubmit={handleSubmit}
              />
            </div>

            {/* Results Panel */}
            <div style={{
              height: '280px', minHeight: '200px',
              borderTop: '1px solid rgba(243,223,192,0.06)',
              display: 'flex', flexDirection: 'column',
              background: 'rgba(12,14,18,0.4)',
            }}>
              {/* Result Tabs */}
              <div style={{
                display: 'flex', gap: '0',
                borderBottom: '1px solid rgba(243,223,192,0.06)',
              }}>
                {([
                  { key: 'testcases', label: 'Test Cases', icon: 'checklist' },
                  { key: 'result', label: 'Result', icon: 'terminal' },
                ] as const).map(tab => (
                  <button key={tab.key} onClick={() => setResultTab(tab.key)} style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    padding: '8px 16px', border: 'none', cursor: 'pointer',
                    fontFamily: 'Sora,sans-serif', fontSize: '11px', fontWeight: 500,
                    color: resultTab === tab.key ? '#f3dfc0' : '#7a756e',
                    background: 'transparent',
                    borderBottom: resultTab === tab.key ? '2px solid #f3dfc0' : '2px solid transparent',
                    transition: 'all 0.2s',
                  }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>{tab.icon}</span>
                    {tab.label}
                    {tab.key === 'result' && runResult && (
                      <span style={{
                        fontSize: '10px', padding: '1px 6px', borderRadius: '4px',
                        background: runResult.allPassed ? 'rgba(74,222,128,0.15)' : 'rgba(248,113,113,0.15)',
                        color: runResult.allPassed ? '#4ade80' : '#f87171',
                      }}>
                        {runResult.totalPassed}/{runResult.results.length}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div style={{ flex: 1, overflow: 'auto', padding: '14px 16px' }}>
                {resultTab === 'testcases' ? (
                  /* Test Cases List */
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {visibleTestCases.map((tc, i) => (
                      <div key={tc.id} style={{
                        background: 'rgba(22,24,28,0.6)',
                        border: '1px solid rgba(243,223,192,0.06)',
                        borderRadius: '10px',
                        padding: '12px 14px',
                      }}>
                        <div style={{
                          fontFamily: 'Sora,sans-serif', fontSize: '11px', fontWeight: 600,
                          color: '#d7c4a6', marginBottom: '8px',
                        }}>Case {i + 1}</div>
                        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: '12px', lineHeight: 1.7 }}>
                          <div><span style={{ color: '#7a756e' }}>Input: </span><span style={{ color: '#e2e2e8' }}>{tc.input}</span></div>
                          <div><span style={{ color: '#7a756e' }}>Expected: </span><span style={{ color: '#4ade80' }}>{tc.expected}</span></div>
                        </div>
                      </div>
                    ))}
                    <div style={{
                      fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '11px', color: '#4c463d',
                      padding: '8px 0', textAlign: 'center',
                    }}>
                      + {problem.testCases.filter(tc => tc.isHidden).length} hidden test cases on submit
                    </div>
                  </div>
                ) : (
                  /* Results */
                  <div>
                    {isRunning ? (
                      <div style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        padding: '32px', gap: '10px',
                      }}>
                        <div style={{
                          width: '20px', height: '20px', borderRadius: '50%',
                          border: '2px solid rgba(243,223,192,0.1)',
                          borderTopColor: '#f3dfc0',
                          animation: 'spin 0.8s linear infinite',
                        }} />
                        <span style={{ fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '13px', color: '#988f85' }}>
                          Running test cases...
                        </span>
                        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                      </div>
                    ) : runResult ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {/* Summary */}
                        <div style={{
                          display: 'flex', alignItems: 'center', gap: '16px',
                          padding: '10px 14px', borderRadius: '10px',
                          background: runResult.allPassed ? 'rgba(74,222,128,0.06)' : 'rgba(248,113,113,0.06)',
                          border: `1px solid ${runResult.allPassed ? 'rgba(74,222,128,0.15)' : 'rgba(248,113,113,0.15)'}`,
                          marginBottom: '4px',
                        }}>
                          <span className="material-symbols-outlined" style={{
                            fontSize: '20px',
                            color: runResult.allPassed ? '#4ade80' : '#f87171',
                          }}>
                            {runResult.allPassed ? 'check_circle' : 'error'}
                          </span>
                          <div>
                            <div style={{
                              fontFamily: 'Sora,sans-serif', fontSize: '14px', fontWeight: 600,
                              color: runResult.allPassed ? '#4ade80' : '#f87171',
                            }}>
                              {runResult.allPassed ? 'All Test Cases Passed!' : `${runResult.totalFailed} Test Case${runResult.totalFailed > 1 ? 's' : ''} Failed`}
                            </div>
                            <div style={{ fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '11px', color: '#7a756e' }}>
                              {runResult.totalPassed}/{runResult.results.length} passed · {runResult.totalRuntime}ms
                            </div>
                          </div>
                        </div>

                        {/* Individual Results */}
                        {runResult.results.map((r, i) => (
                          <div key={r.testCaseId} style={{
                            display: 'flex', alignItems: 'flex-start', gap: '10px',
                            padding: '10px 14px', borderRadius: '8px',
                            background: 'rgba(22,24,28,0.6)',
                            border: `1px solid ${r.passed ? 'rgba(74,222,128,0.1)' : 'rgba(248,113,113,0.1)'}`,
                          }}>
                            <span className="material-symbols-outlined" style={{
                              fontSize: '16px', marginTop: '2px',
                              color: r.passed ? '#4ade80' : '#f87171',
                            }}>
                              {r.passed ? 'check_circle' : 'cancel'}
                            </span>
                            <div style={{ flex: 1, fontFamily: "'Space Mono', monospace", fontSize: '11px', lineHeight: 1.7 }}>
                              <div style={{ fontFamily: 'Sora,sans-serif', fontSize: '11px', fontWeight: 600, color: r.passed ? '#4ade80' : '#f87171', marginBottom: '4px' }}>
                                Case {i + 1} — {r.passed ? 'Passed' : 'Failed'} ({r.runtime}ms)
                              </div>
                              {r.error ? (
                                <div style={{ color: '#f87171' }}>Error: {r.error}</div>
                              ) : (
                                <>
                                  <div><span style={{ color: '#7a756e' }}>Input: </span><span style={{ color: '#e2e2e8' }}>{r.input}</span></div>
                                  <div><span style={{ color: '#7a756e' }}>Expected: </span><span style={{ color: '#4ade80' }}>{r.expected}</span></div>
                                  {!r.passed && (
                                    <div><span style={{ color: '#7a756e' }}>Actual: </span><span style={{ color: '#f87171' }}>{r.actual || '(empty)'}</span></div>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                        padding: '40px', color: '#4c463d',
                      }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '32px', marginBottom: '10px', color: '#333539' }}>terminal</span>
                        <span style={{ fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '13px', color: '#7a756e' }}>
                          Click &quot;Run&quot; to test your solution
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Submit Modal */}
        {showSubmitModal && submitResult && (
          <div style={{
            position: 'fixed', inset: 0, zIndex: 100,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
          }} onClick={() => setShowSubmitModal(false)}>
            <div onClick={e => e.stopPropagation()} style={{
              background: '#1a1c20',
              border: '1px solid rgba(243,223,192,0.12)',
              borderRadius: '20px',
              padding: '32px',
              maxWidth: '500px',
              width: '90%',
              maxHeight: '80vh',
              overflow: 'auto',
              boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
              animation: 'modalIn 0.3s ease-out',
            }}>
              <style>{`@keyframes modalIn { from { opacity: 0; transform: scale(0.95) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }`}</style>

              {/* Header */}
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <div style={{
                  width: '56px', height: '56px', borderRadius: '16px',
                  background: submitResult.allPassed
                    ? 'linear-gradient(135deg, rgba(74,222,128,0.2), rgba(74,222,128,0.05))'
                    : 'linear-gradient(135deg, rgba(248,113,113,0.2), rgba(248,113,113,0.05))',
                  border: `1px solid ${submitResult.allPassed ? 'rgba(74,222,128,0.2)' : 'rgba(248,113,113,0.2)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 16px',
                }}>
                  <span className="material-symbols-outlined" style={{
                    fontSize: '28px',
                    color: submitResult.allPassed ? '#4ade80' : '#f87171',
                  }}>
                    {submitResult.allPassed ? 'emoji_events' : 'error_outline'}
                  </span>
                </div>
                <h3 style={{
                  fontFamily: 'Sora,sans-serif', fontSize: '22px', fontWeight: 600,
                  color: submitResult.allPassed ? '#4ade80' : '#f87171', margin: '0 0 8px',
                }}>
                  {submitResult.allPassed ? 'Accepted! 🎉' : 'Wrong Answer'}
                </h3>
                <p style={{ fontFamily: 'Hanken Grotesk,sans-serif', fontSize: '14px', color: '#988f85', margin: 0 }}>
                  {submitResult.totalPassed}/{submitResult.results.length} test cases passed · {submitResult.totalRuntime}ms
                </p>
              </div>

              {/* Results */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '24px' }}>
                {submitResult.results.map((r, i) => (
                  <div key={r.testCaseId} style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '10px 14px', borderRadius: '8px',
                    background: r.passed ? 'rgba(74,222,128,0.05)' : 'rgba(248,113,113,0.05)',
                    border: `1px solid ${r.passed ? 'rgba(74,222,128,0.1)' : 'rgba(248,113,113,0.1)'}`,
                  }}>
                    <span className="material-symbols-outlined" style={{
                      fontSize: '16px', color: r.passed ? '#4ade80' : '#f87171',
                    }}>
                      {r.passed ? 'check_circle' : 'cancel'}
                    </span>
                    <span style={{
                      fontFamily: 'Sora,sans-serif', fontSize: '12px', fontWeight: 500,
                      color: '#e2e2e8', flex: 1,
                    }}>
                      Test Case {i + 1}
                      {r.testCaseId > 3 && <span style={{ color: '#7a756e', marginLeft: '6px' }}>(hidden)</span>}
                    </span>
                    <span style={{
                      fontFamily: "'Space Mono', monospace", fontSize: '11px',
                      color: r.passed ? '#4ade80' : '#f87171',
                    }}>
                      {r.passed ? 'Passed' : r.error ? 'Error' : 'Failed'}
                    </span>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                <button onClick={() => setShowSubmitModal(false)} style={{
                  padding: '10px 24px', borderRadius: '9999px',
                  border: '1px solid rgba(243,223,192,0.1)', background: 'transparent',
                  color: '#988f85', fontFamily: 'Sora,sans-serif', fontSize: '13px',
                  fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s',
                }}>
                  {submitResult.allPassed ? 'Review' : 'Try Again'}
                </button>
                <button onClick={() => {
                  setShowSubmitModal(false)
                  // Go to next unsolved problem
                  const nextUnsolved = allQuestions.find(q => !solvedIds.has(q.id) && q.id !== problem.id)
                  if (nextUnsolved) openProblem(nextUnsolved)
                  else backToList()
                }} style={{
                  padding: '10px 24px', borderRadius: '9999px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #f3dfc0, #d7c4a6)',
                  color: '#111317', fontFamily: 'Sora,sans-serif', fontSize: '13px',
                  fontWeight: 600, cursor: 'pointer', transition: 'all 0.3s',
                  boxShadow: '0 4px 14px rgba(243,223,192,0.25)',
                }}>
                  Next Problem →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }
}

/** Simple inline code rendering for description backtick syntax */
function renderDescription(text: string) {
  const parts = text.split(/(`[^`]+`)/)
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} style={{
          background: 'rgba(243,223,192,0.06)',
          padding: '2px 6px',
          borderRadius: '4px',
          fontFamily: "'Space Mono', monospace",
          fontSize: '13px',
          color: '#f3dfc0',
        }}>
          {part.slice(1, -1)}
        </code>
      )
    }
    // Handle **bold** syntax
    const boldParts = part.split(/(\*\*[^*]+\*\*)/)
    return boldParts.map((bp, j) => {
      if (bp.startsWith('**') && bp.endsWith('**')) {
        return <strong key={`${i}-${j}`} style={{ color: '#e2e2e8', fontWeight: 600 }}>{bp.slice(2, -2)}</strong>
      }
      return <span key={`${i}-${j}`}>{bp}</span>
    })
  })
}

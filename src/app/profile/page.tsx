'use client'
import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useUserStore } from '@/store/userStore'
import { getUnlockedQuestions } from '@/app/live/questionScheduler'
import type { Difficulty } from '@/app/live/questions'

const DIFF_CFG: Record<Difficulty, { color: string; bg: string }> = {
  Easy: { color: '#4ade80', bg: 'rgba(74,222,128,0.1)' },
  Medium: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  Hard: { color: '#f87171', bg: 'rgba(248,113,113,0.1)' },
}

const TIER_COLORS: Record<string, string> = {
  Beginner: '#7a756e',
  Intermediate: '#4ade80',
  Advanced: '#82aaff',
  Expert: '#f59e0b',
  Master: '#f87171',
}

const LANG_LABELS: Record<string, string> = {
  javascript: 'JS',
  python: 'PY',
  java: 'Java',
  cpp: 'C++',
}

export default function ProfilePage() {
  const [mounted, setMounted] = useState(false)
  const [isEditingName, setIsEditingName] = useState(false)
  const [nameInput, setNameInput] = useState('')

  const displayName = useUserStore(s => s.displayName)
  const joinedAt = useUserStore(s => s.joinedAt)
  const rating = useUserStore(s => s.rating)
  const currentStreak = useUserStore(s => s.currentStreak)
  const maxStreak = useUserStore(s => s.maxStreak)
  const heatmap = useUserStore(s => s.heatmap)
  const submissions = useUserStore(s => s.submissions)
  const solvedMap = useUserStore(s => s.solvedMap)
  const updateDisplayName = useUserStore(s => s.updateDisplayName)

  const getSolvedCount = useUserStore(s => s.getSolvedCount)
  const getEasySolved = useUserStore(s => s.getEasySolved)
  const getMediumSolved = useUserStore(s => s.getMediumSolved)
  const getHardSolved = useUserStore(s => s.getHardSolved)
  const getTier = useUserStore(s => s.getTier)
  const getNextTierThreshold = useUserStore(s => s.getNextTierThreshold)
  const getTopicStats = useUserStore(s => s.getTopicStats)

  useEffect(() => { setMounted(true) }, [])

  const solvedCount = useMemo(() => mounted ? getSolvedCount() : 0, [mounted, getSolvedCount, solvedMap])
  const easySolved = useMemo(() => mounted ? getEasySolved() : 0, [mounted, getEasySolved, solvedMap])
  const mediumSolved = useMemo(() => mounted ? getMediumSolved() : 0, [mounted, getMediumSolved, solvedMap])
  const hardSolved = useMemo(() => mounted ? getHardSolved() : 0, [mounted, getHardSolved, solvedMap])
  const tier = useMemo(() => mounted ? getTier() : 'Beginner', [mounted, getTier, rating])
  const nextThreshold = useMemo(() => mounted ? getNextTierThreshold() : 200, [mounted, getNextTierThreshold, rating])
  const topicStats = useMemo(() => mounted ? getTopicStats() : [], [mounted, getTopicStats, solvedMap])

  const allQuestions = useMemo(() => getUnlockedQuestions(), [])
  const totalEasy = allQuestions.filter(q => q.difficulty === 'Easy').length
  const totalMedium = allQuestions.filter(q => q.difficulty === 'Medium').length
  const totalHard = allQuestions.filter(q => q.difficulty === 'Hard').length
  const totalQuestions = allQuestions.length

  // Heatmap: generate 365 days
  const heatmapDays = useMemo(() => {
    const toLocalDateStr = (d: Date) => {
      const year = d.getFullYear()
      const month = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    }

    const days: { date: string; count: number; dayOfWeek: number; weekIndex: number }[] = []
    const today = new Date()
    // Find the Sunday that starts the last complete week + current partial week
    // We want 52 weeks + current partial
    const totalDays = 364
    const startDate = new Date(today)
    startDate.setDate(today.getDate() - totalDays)
    // Adjust to start from Sunday
    const startDow = startDate.getDay()
    startDate.setDate(startDate.getDate() - startDow)

    const current = new Date(startDate)
    let weekIdx = 0
    while (current <= today) {
      const dateStr = toLocalDateStr(current)
      const count = (mounted && heatmap[dateStr]) || 0
      days.push({
        date: dateStr,
        count,
        dayOfWeek: current.getDay(),
        weekIndex: weekIdx,
      })
      current.setDate(current.getDate() + 1)
      if (current.getDay() === 0) weekIdx++
    }
    return days
  }, [mounted, heatmap])

  const totalWeeks = useMemo(() => {
    if (heatmapDays.length === 0) return 0
    return heatmapDays[heatmapDays.length - 1].weekIndex + 1
  }, [heatmapDays])

  // Month labels for heatmap
  const monthLabels = useMemo(() => {
    const labels: { label: string; weekIndex: number }[] = []
    let lastMonth = -1
    for (const day of heatmapDays) {
      const d = new Date(day.date + 'T00:00:00')
      const month = d.getMonth()
      if (month !== lastMonth) {
        labels.push({
          label: d.toLocaleDateString('en', { month: 'short' }),
          weekIndex: day.weekIndex,
        })
        lastMonth = month
      }
    }
    return labels
  }, [heatmapDays])

  const totalSubmissions = mounted ? submissions.length : 0
  const yearSubmissions = useMemo(() => {
    if (!mounted) return 0
    return Object.values(heatmap).reduce((sum, c) => sum + c, 0)
  }, [mounted, heatmap])

  // Donut chart SVG
  const donutData = useMemo(() => {
    const total = solvedCount || 1
    const easyPct = easySolved / total
    const medPct = mediumSolved / total
    const radius = 45
    const circumference = 2 * Math.PI * radius

    const easyLen = easyPct * circumference
    const medLen = medPct * circumference
    const hardLen = (1 - easyPct - medPct) * circumference

    return { radius, circumference, easyLen, medLen, hardLen, easyOffset: 0, medOffset: -easyLen, hardOffset: -(easyLen + medLen) }
  }, [solvedCount, easySolved, mediumSolved])

  // Rating history from submissions (approximate)
  const ratingHistory = useMemo(() => {
    if (!mounted || submissions.length === 0) return []
    const points: { x: number; y: number; rating: number }[] = []
    let cumRating = 0
    const solved = submissions.filter(s => s.passed).reverse()
    for (let i = 0; i < solved.length; i++) {
      const pts = solved[i].difficulty === 'Easy' ? 50 : solved[i].difficulty === 'Medium' ? 100 : 200
      cumRating += pts
      points.push({ x: i, y: cumRating, rating: cumRating })
    }
    return points
  }, [mounted, submissions])

  const handleSaveName = () => {
    if (nameInput.trim()) {
      updateDisplayName(nameInput.trim())
    }
    setIsEditingName(false)
  }

  if (!mounted) {
    return <div style={{ minHeight: '100vh', paddingTop: '90px' }} />
  }

  const tierColor = TIER_COLORS[tier] || '#7a756e'
  const avatarInitial = displayName.charAt(0).toUpperCase()
  const memberSince = new Date(joinedAt).toLocaleDateString('en', { month: 'long', year: 'numeric' })
  const tierProgress = nextThreshold > 0 ? Math.min((rating / nextThreshold) * 100, 100) : 100

  return (
    <div style={{ minHeight: '100vh', paddingTop: '90px', paddingBottom: '80px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 24px' }}>

        {/* ─── Profile Header ─────────────────────────────── */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '24px',
          marginBottom: '36px', flexWrap: 'wrap',
        }}>
          {/* Avatar */}
          <div style={{
            width: '80px', height: '80px', borderRadius: '20px',
            background: 'linear-gradient(135deg, rgba(243,223,192,0.15), rgba(215,196,166,0.08))',
            border: '2px solid rgba(243,223,192,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <span style={{
              fontFamily: 'Sora, sans-serif', fontSize: '32px', fontWeight: 600, color: '#f3dfc0',
            }}>{avatarInitial}</span>
          </div>

          <div style={{ flex: 1 }}>
            {/* Name */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              {isEditingName ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    value={nameInput}
                    onChange={e => setNameInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleSaveName(); if (e.key === 'Escape') setIsEditingName(false) }}
                    autoFocus
                    style={{
                      fontFamily: 'Sora, sans-serif', fontSize: '26px', fontWeight: 600,
                      color: '#e2e2e8', background: 'rgba(22,24,28,0.6)',
                      border: '1px solid rgba(243,223,192,0.15)', borderRadius: '8px',
                      padding: '4px 12px', outline: 'none', width: '200px',
                    }}
                  />
                  <button onClick={handleSaveName} style={{
                    background: 'none', border: 'none', cursor: 'pointer', color: '#4ade80', display: 'flex',
                  }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>check</span>
                  </button>
                </div>
              ) : (
                <>
                  <h1 style={{
                    fontFamily: 'Sora, sans-serif', fontSize: '26px', fontWeight: 600,
                    color: '#e2e2e8', margin: 0,
                  }}>{displayName}</h1>
                  <button onClick={() => { setNameInput(displayName); setIsEditingName(true) }} style={{
                    background: 'none', border: 'none', cursor: 'pointer', color: '#7a756e',
                    display: 'flex', padding: '4px', borderRadius: '6px', transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#d7c4a6'; e.currentTarget.style.background = 'rgba(243,223,192,0.05)' }}
                  onMouseLeave={e => { e.currentTarget.style.color = '#7a756e'; e.currentTarget.style.background = 'none' }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>edit</span>
                  </button>
                </>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              {/* Tier Badge */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                padding: '4px 12px', borderRadius: '8px',
                background: `${tierColor}15`, border: `1px solid ${tierColor}30`,
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: '14px', color: tierColor }}>military_tech</span>
                <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '12px', fontWeight: 600, color: tierColor }}>{tier}</span>
              </div>

              <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#7a756e' }}>
                Member since {memberSince}
              </span>
            </div>
          </div>

          {/* Profile to Live link */}
          <Link href="/live" style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '9px 20px', borderRadius: '9999px',
            background: 'linear-gradient(135deg, rgba(243,223,192,0.12), rgba(215,196,166,0.06))',
            border: '1px solid rgba(243,223,192,0.15)',
            color: '#f3dfc0', fontFamily: 'Sora, sans-serif', fontSize: '13px', fontWeight: 500,
            textDecoration: 'none', transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'linear-gradient(135deg, #d7c4a6, #f3dfc0)'; e.currentTarget.style.color = '#111317' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'linear-gradient(135deg, rgba(243,223,192,0.12), rgba(215,196,166,0.06))'; e.currentTarget.style.color = '#f3dfc0' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>code</span>
            Solve Problems
          </Link>
        </div>

        {/* ─── Stats Cards ────────────────────────────────── */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px',
          marginBottom: '28px',
        }}>
          {[
            { icon: 'check_circle', label: 'Solved', value: `${solvedCount}/${totalQuestions}`, color: '#4ade80', sub: `${Math.round((solvedCount / totalQuestions) * 100)}% complete` },
            { icon: 'stars', label: 'Rating', value: rating.toLocaleString(), color: '#f3dfc0', sub: `${tier} tier` },
            { icon: 'local_fire_department', label: 'Streak', value: `${currentStreak}d`, color: '#f87171', sub: `Max: ${maxStreak}d` },
            { icon: 'assignment', label: 'Submissions', value: totalSubmissions, color: '#82aaff', sub: `${yearSubmissions} this year` },
          ].map(card => (
            <div key={card.label} style={{
              background: 'rgba(22,24,28,0.5)',
              border: '1px solid rgba(243,223,192,0.06)',
              borderRadius: '16px', padding: '20px',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'rgba(243,223,192,0.15)'
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.2)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'rgba(243,223,192,0.06)'
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = 'none'
            }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px', color: card.color }}>{card.icon}</span>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', fontWeight: 600, color: '#7a756e', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{card.label}</span>
              </div>
              <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '28px', fontWeight: 600, color: '#e2e2e8', lineHeight: 1, marginBottom: '4px' }}>{card.value}</div>
              <div style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', color: '#7a756e' }}>{card.sub}</div>
            </div>
          ))}
        </div>

        {/* ─── Main Content Grid ──────────────────────────── */}
        <div style={{ display: 'flex', gap: '20px', marginBottom: '28px', alignItems: 'flex-start' }}>

          {/* Left: Donut + Rating */}
          <div style={{ width: '320px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* Donut Chart */}
            <div style={{
              background: 'rgba(22,24,28,0.5)',
              border: '1px solid rgba(243,223,192,0.06)',
              borderRadius: '16px', padding: '24px',
            }}>
              <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '14px', fontWeight: 600, color: '#e2e2e8', margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#d7c4a6' }}>donut_large</span>
                Solved Problems
              </h3>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <svg width="140" height="140" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                  {/* Background circle */}
                  <circle cx="50" cy="50" r={donutData.radius} fill="none" stroke="rgba(243,223,192,0.06)" strokeWidth="8" />
                  {/* Easy arc */}
                  {easySolved > 0 && (
                    <circle cx="50" cy="50" r={donutData.radius} fill="none"
                      stroke="#4ade80" strokeWidth="8"
                      strokeDasharray={`${donutData.easyLen} ${donutData.circumference - donutData.easyLen}`}
                      strokeDashoffset={donutData.easyOffset}
                      strokeLinecap="round"
                      style={{ transition: 'all 0.5s ease' }}
                    />
                  )}
                  {/* Medium arc */}
                  {mediumSolved > 0 && (
                    <circle cx="50" cy="50" r={donutData.radius} fill="none"
                      stroke="#f59e0b" strokeWidth="8"
                      strokeDasharray={`${donutData.medLen} ${donutData.circumference - donutData.medLen}`}
                      strokeDashoffset={donutData.medOffset}
                      strokeLinecap="round"
                      style={{ transition: 'all 0.5s ease' }}
                    />
                  )}
                  {/* Hard arc */}
                  {hardSolved > 0 && (
                    <circle cx="50" cy="50" r={donutData.radius} fill="none"
                      stroke="#f87171" strokeWidth="8"
                      strokeDasharray={`${donutData.hardLen} ${donutData.circumference - donutData.hardLen}`}
                      strokeDashoffset={donutData.hardOffset}
                      strokeLinecap="round"
                      style={{ transition: 'all 0.5s ease' }}
                    />
                  )}
                </svg>
                {/* Center text */}
                <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '28px', fontWeight: 600, color: '#e2e2e8', lineHeight: 1 }}>{solvedCount}</span>
                  <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '10px', color: '#7a756e' }}>Solved</span>
                </div>
              </div>

              {/* Legend */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[
                  { label: 'Easy', solved: easySolved, total: totalEasy, color: '#4ade80' },
                  { label: 'Medium', solved: mediumSolved, total: totalMedium, color: '#f59e0b' },
                  { label: 'Hard', solved: hardSolved, total: totalHard, color: '#f87171' },
                ].map(d => (
                  <div key={d.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: d.color }} />
                      <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#cfc5b9' }}>{d.label}</span>
                    </div>
                    <span style={{ fontFamily: "'Space Mono', monospace", fontSize: '12px', color: '#e2e2e8' }}>
                      {d.solved}<span style={{ color: '#7a756e' }}>/{d.total}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Rating Progress */}
            <div style={{
              background: 'rgba(22,24,28,0.5)',
              border: '1px solid rgba(243,223,192,0.06)',
              borderRadius: '16px', padding: '24px',
            }}>
              <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '14px', fontWeight: 600, color: '#e2e2e8', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px', color: tierColor }}>military_tech</span>
                Rating Progress
              </h3>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '12px' }}>
                <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '32px', fontWeight: 600, color: tierColor }}>{rating}</span>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#7a756e' }}>/ {nextThreshold}</span>
              </div>

              <div style={{ width: '100%', height: '8px', borderRadius: '4px', background: 'rgba(243,223,192,0.06)', marginBottom: '8px' }}>
                <div style={{
                  width: `${tierProgress}%`, height: '100%', borderRadius: '4px',
                  background: `linear-gradient(90deg, ${tierColor}88, ${tierColor})`,
                  transition: 'width 0.5s ease',
                }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', color: tierColor }}>{tier}</span>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', color: '#7a756e' }}>
                  {rating < nextThreshold ? `${nextThreshold - rating} pts to next tier` : 'Max tier reached!'}
                </span>
              </div>

              {/* Mini rating chart */}
              {ratingHistory.length > 1 && (
                <div style={{ marginTop: '16px' }}>
                  <svg width="100%" height="60" viewBox={`0 0 ${Math.max(ratingHistory.length * 12, 100)} 60`} preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="ratingGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={tierColor} stopOpacity="0.3" />
                        <stop offset="100%" stopColor={tierColor} stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    {/* Area fill */}
                    <path
                      d={`M0,60 ${ratingHistory.map((p, i) => `L${i * 12},${60 - (p.y / (rating || 1)) * 50}`).join(' ')} L${(ratingHistory.length - 1) * 12},60 Z`}
                      fill="url(#ratingGrad)"
                    />
                    {/* Line */}
                    <path
                      d={`M${ratingHistory.map((p, i) => `${i * 12},${60 - (p.y / (rating || 1)) * 50}`).join(' L')}`}
                      fill="none" stroke={tierColor} strokeWidth="2" strokeLinecap="round"
                    />
                  </svg>
                </div>
              )}
            </div>
          </div>

          {/* Right: Heatmap + Topics */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* Activity Heatmap */}
            <div style={{
              background: 'rgba(22,24,28,0.5)',
              border: '1px solid rgba(243,223,192,0.06)',
              borderRadius: '16px', padding: '24px',
              overflow: 'hidden',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '14px', fontWeight: 600, color: '#e2e2e8', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#4ade80' }}>calendar_month</span>
                  Activity
                </h3>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', color: '#7a756e' }}>
                  {yearSubmissions} submissions in the past year
                </span>
              </div>

              {/* Month labels */}
              <div style={{ marginLeft: '28px', marginBottom: '4px', display: 'flex', position: 'relative', height: '14px' }}>
                {monthLabels.map((m, i) => (
                  <span key={i} style={{
                    position: 'absolute',
                    left: `${(m.weekIndex / totalWeeks) * 100}%`,
                    fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '9px', color: '#7a756e',
                    whiteSpace: 'nowrap',
                  }}>{m.label}</span>
                ))}
              </div>

              {/* Heatmap grid */}
              <div style={{ display: 'flex', gap: '0' }}>
                {/* Day labels */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', marginRight: '4px', width: '24px', flexShrink: 0 }}>
                  {['', 'Mon', '', 'Wed', '', 'Fri', ''].map((d, i) => (
                    <div key={i} style={{
                      height: `calc((100% - 6px) / 7)`, display: 'flex', alignItems: 'center',
                      fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '8px', color: '#4c463d',
                    }}>{d}</div>
                  ))}
                </div>

                {/* Grid */}
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{
                    display: 'grid',
                    gridTemplateRows: 'repeat(7, 1fr)',
                    gridAutoFlow: 'column',
                    gridAutoColumns: `calc((100% - ${(totalWeeks - 1) * 2}px) / ${totalWeeks})`,
                    gap: '2px',
                    aspectRatio: `${totalWeeks} / 7`,
                  }}>
                    {heatmapDays.map((day, i) => {
                      let bg = 'rgba(255,255,255,0.04)'
                      if (day.count === 1) bg = '#0e4429'
                      else if (day.count === 2) bg = '#006d32'
                      else if (day.count === 3) bg = '#26a641'
                      else if (day.count >= 4) bg = '#39d353'

                      return (
                        <div
                          key={i}
                          title={`${day.date}: ${day.count} submission${day.count !== 1 ? 's' : ''}`}
                          className={day.count > 0 ? 'heatmap-cell-active' : undefined}
                          style={{
                            borderRadius: '2px',
                            background: bg,
                            minHeight: 0,
                          }}
                        />
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Legend */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px', marginTop: '10px' }}>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '9px', color: '#4c463d', marginRight: '4px' }}>Less</span>
                {[
                  'rgba(255,255,255,0.04)',
                  '#0e4429',
                  '#006d32',
                  '#26a641',
                  '#39d353',
                ].map((c, i) => (
                  <div key={i} style={{ width: '11px', height: '11px', borderRadius: '2px', background: c }} />
                ))}
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '9px', color: '#4c463d', marginLeft: '4px' }}>More</span>
              </div>
            </div>

            {/* Topic Progress */}
            <div style={{
              background: 'rgba(22,24,28,0.5)',
              border: '1px solid rgba(243,223,192,0.06)',
              borderRadius: '16px', padding: '24px',
            }}>
              <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '14px', fontWeight: 600, color: '#e2e2e8', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#82aaff' }}>topic</span>
                Topic Progress
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {topicStats.map(ts => {
                  const pct = ts.total > 0 ? (ts.solved / ts.total) * 100 : 0
                  return (
                    <div key={ts.topic}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#cfc5b9' }}>{ts.topic}</span>
                        <span style={{ fontFamily: "'Space Mono', monospace", fontSize: '11px', color: '#988f85' }}>
                          {ts.solved}/{ts.total}
                        </span>
                      </div>
                      <div style={{ width: '100%', height: '6px', borderRadius: '3px', background: 'rgba(243,223,192,0.06)' }}>
                        <div style={{
                          width: `${pct}%`, height: '100%', borderRadius: '3px',
                          background: pct === 100 ? '#4ade80' : pct > 50 ? '#f59e0b' : '#82aaff',
                          transition: 'width 0.5s ease',
                        }} />
                      </div>
                    </div>
                  )
                })}
                {topicStats.length === 0 && (
                  <div style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', color: '#7a756e', textAlign: 'center', padding: '16px' }}>
                    Solve problems to see topic progress
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ─── Recent Submissions ─────────────────────────── */}
        <div style={{
          background: 'rgba(22,24,28,0.5)',
          border: '1px solid rgba(243,223,192,0.06)',
          borderRadius: '16px',
          overflow: 'hidden',
        }}>
          <div style={{ padding: '20px 24px 0' }}>
            <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '14px', fontWeight: 600, color: '#e2e2e8', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#d7c4a6' }}>history</span>
              Recent Submissions
            </h3>
          </div>

          {submissions.length > 0 ? (
            <>
              {/* Table Header */}
              <div style={{
                display: 'grid', gridTemplateColumns: '1fr 90px 60px 80px 140px',
                padding: '10px 24px',
                borderBottom: '1px solid rgba(243,223,192,0.06)',
                background: 'rgba(22,24,28,0.4)',
              }}>
                {['Problem', 'Difficulty', 'Lang', 'Status', 'Date'].map(h => (
                  <span key={h} style={{
                    fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '10px', fontWeight: 600,
                    color: '#7a756e', letterSpacing: '0.08em', textTransform: 'uppercase',
                  }}>{h}</span>
                ))}
              </div>

              {/* Rows */}
              {submissions.slice(0, 20).map((sub, i) => {
                const dc = DIFF_CFG[sub.difficulty]
                return (
                  <Link
                    key={i}
                    href="/live"
                    style={{
                      display: 'grid', gridTemplateColumns: '1fr 90px 60px 80px 140px',
                      padding: '12px 24px',
                      textDecoration: 'none',
                      borderBottom: i < Math.min(submissions.length, 20) - 1 ? '1px solid rgba(243,223,192,0.03)' : 'none',
                      transition: 'background 0.2s',
                      alignItems: 'center',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(243,223,192,0.03)' }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
                  >
                    <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '13px', fontWeight: 500, color: '#e2e2e8' }}>
                      {sub.title}
                    </span>
                    <span style={{
                      fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', fontWeight: 600,
                      color: dc.color, padding: '2px 8px', borderRadius: '6px', background: dc.bg,
                      width: 'fit-content',
                    }}>{sub.difficulty}</span>
                    <span style={{ fontFamily: "'Space Mono', monospace", fontSize: '11px', color: '#988f85' }}>
                      {LANG_LABELS[sub.language] || sub.language}
                    </span>
                    <span style={{
                      fontFamily: 'Sora, sans-serif', fontSize: '11px', fontWeight: 600,
                      color: sub.passed ? '#4ade80' : '#f87171',
                    }}>
                      {sub.passed ? 'Accepted' : 'Failed'}
                    </span>
                    <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', color: '#7a756e' }}>
                      {new Date(sub.timestamp).toLocaleDateString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </Link>
                )
              })}
            </>
          ) : (
            <div style={{ padding: '40px', textAlign: 'center' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '36px', color: '#333539', marginBottom: '12px', display: 'block' }}>code_off</span>
              <div style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '14px', color: '#7a756e', marginBottom: '16px' }}>
                No submissions yet. Start solving problems!
              </div>
              <Link href="/live" style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                padding: '9px 20px', borderRadius: '9999px',
                background: 'linear-gradient(135deg, #f3dfc0, #d7c4a6)',
                color: '#111317', fontFamily: 'Sora, sans-serif', fontSize: '13px', fontWeight: 600,
                textDecoration: 'none', transition: 'all 0.3s',
                boxShadow: '0 4px 14px rgba(243,223,192,0.25)',
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>bolt</span>
                Start Coding
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

'use client'
import { useState, useCallback, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

/* ═══════════════════════════════════════════════════════════
   TYPES & CONSTANTS
   ═══════════════════════════════════════════════════════════ */

interface GraphNode {
  id: string
  label: string
  x: number
  y: number
}

interface GraphEdge {
  from: string
  to: string
}

interface Preset {
  label: string
  icon: string
  desc: string
  nodes: GraphNode[]
  edges: GraphEdge[]
}

type Scenario = 'web' | 'social' | 'citation' | 'linkfarm'
type Speed = 'slow' | 'medium' | 'fast' | 'instant'

const SPEED_CFG: Record<Speed, number> = {
  slow: 1200,
  medium: 600,
  fast: 200,
  instant: 0,
}

/* ═══════════════════════════════════════════════════════════
   PAGERANK ALGORITHM
   ═══════════════════════════════════════════════════════════ */

function computePageRank(
  nodes: GraphNode[],
  edges: GraphEdge[],
  damping: number,
  maxIter: number,
): { iterations: Map<string, number>[]; convergedAt: number } {
  const N = nodes.length
  const ids = nodes.map((n) => n.id)
  const outLinks = new Map<string, string[]>()
  const inLinks = new Map<string, string[]>()

  ids.forEach((id) => {
    outLinks.set(id, [])
    inLinks.set(id, [])
  })
  edges.forEach((e) => {
    outLinks.get(e.from)?.push(e.to)
    inLinks.get(e.to)?.push(e.from)
  })

  let ranks = new Map<string, number>()
  ids.forEach((id) => ranks.set(id, 1 / N))
  const iterations: Map<string, number>[] = [new Map(ranks)]
  let convergedAt = maxIter

  for (let iter = 0; iter < maxIter; iter++) {
    // Dangling node contribution
    let danglingSum = 0
    ids.forEach((id) => {
      if ((outLinks.get(id)?.length || 0) === 0) danglingSum += ranks.get(id) || 0
    })

    const newRanks = new Map<string, number>()
    ids.forEach((id) => {
      let sum = danglingSum / N
      const incoming = inLinks.get(id) || []
      incoming.forEach((src) => {
        const srcOut = outLinks.get(src)?.length || 1
        if (srcOut > 0) sum += (ranks.get(src) || 0) / srcOut
      })
      newRanks.set(id, (1 - damping) / N + damping * sum)
    })

    let maxDiff = 0
    ids.forEach((id) => {
      maxDiff = Math.max(maxDiff, Math.abs((newRanks.get(id) || 0) - (ranks.get(id) || 0)))
    })

    ranks = newRanks
    iterations.push(new Map(ranks))
    if (maxDiff < 0.0001) {
      convergedAt = iter + 1
      break
    }
  }
  return { iterations, convergedAt }
}

/* ═══════════════════════════════════════════════════════════
   GRAPH PRESETS
   ═══════════════════════════════════════════════════════════ */

const PRESETS: Record<Scenario, Preset> = {
  web: {
    label: 'Web Graph',
    icon: 'language',
    desc: 'How Google ranks web pages',
    nodes: [
      { id: 'google', label: 'Google', x: 450, y: 70 },
      { id: 'youtube', label: 'YouTube', x: 180, y: 170 },
      { id: 'wikipedia', label: 'Wikipedia', x: 720, y: 170 },
      { id: 'reddit', label: 'Reddit', x: 120, y: 340 },
      { id: 'github', label: 'GitHub', x: 500, y: 340 },
      { id: 'twitter', label: 'Twitter', x: 320, y: 250 },
      { id: 'amazon', label: 'Amazon', x: 720, y: 370 },
      { id: 'stackoverflow', label: 'Stack\nOverflow', x: 350, y: 430 },
    ],
    edges: [
      { from: 'youtube', to: 'google' },
      { from: 'wikipedia', to: 'google' },
      { from: 'wikipedia', to: 'youtube' },
      { from: 'reddit', to: 'wikipedia' },
      { from: 'reddit', to: 'youtube' },
      { from: 'github', to: 'google' },
      { from: 'github', to: 'stackoverflow' },
      { from: 'twitter', to: 'youtube' },
      { from: 'twitter', to: 'reddit' },
      { from: 'amazon', to: 'google' },
      { from: 'stackoverflow', to: 'github' },
      { from: 'stackoverflow', to: 'google' },
      { from: 'google', to: 'youtube' },
      { from: 'google', to: 'wikipedia' },
    ],
  },
  social: {
    label: 'Social Network',
    icon: 'group',
    desc: 'Influence scoring among users',
    nodes: [
      { id: 'influencer', label: 'Influencer', x: 450, y: 65 },
      { id: 'bloggerA', label: 'Blogger A', x: 200, y: 180 },
      { id: 'bloggerB', label: 'Blogger B', x: 700, y: 180 },
      { id: 'userA', label: 'User A', x: 100, y: 320 },
      { id: 'userB', label: 'User B', x: 300, y: 320 },
      { id: 'userC', label: 'User C', x: 500, y: 310 },
      { id: 'userD', label: 'User D', x: 700, y: 320 },
      { id: 'new1', label: 'New 1', x: 180, y: 440 },
      { id: 'new2', label: 'New 2', x: 450, y: 440 },
      { id: 'new3', label: 'New 3', x: 700, y: 440 },
    ],
    edges: [
      { from: 'bloggerA', to: 'influencer' },
      { from: 'bloggerB', to: 'influencer' },
      { from: 'userA', to: 'bloggerA' },
      { from: 'userA', to: 'influencer' },
      { from: 'userB', to: 'bloggerA' },
      { from: 'userB', to: 'bloggerB' },
      { from: 'userC', to: 'influencer' },
      { from: 'userC', to: 'bloggerB' },
      { from: 'userD', to: 'bloggerB' },
      { from: 'new1', to: 'userA' },
      { from: 'new1', to: 'bloggerA' },
      { from: 'new2', to: 'userB' },
      { from: 'new2', to: 'influencer' },
      { from: 'new3', to: 'userD' },
      { from: 'influencer', to: 'bloggerA' },
    ],
  },
  citation: {
    label: 'Citation Network',
    icon: 'menu_book',
    desc: 'Academic paper ranking by citations',
    nodes: [
      { id: 'seminal', label: 'Seminal\nPaper', x: 450, y: 65 },
      { id: 'follow1', label: 'Follow-up\n#1', x: 200, y: 190 },
      { id: 'follow2', label: 'Follow-up\n#2', x: 700, y: 190 },
      { id: 'review', label: 'Review\nPaper', x: 450, y: 210 },
      { id: 'study1', label: 'Study A', x: 120, y: 340 },
      { id: 'study2', label: 'Study B', x: 340, y: 350 },
      { id: 'study3', label: 'Study C', x: 560, y: 350 },
      { id: 'study4', label: 'Study D', x: 770, y: 340 },
      { id: 'recent', label: 'Recent\nWork', x: 450, y: 445 },
    ],
    edges: [
      { from: 'follow1', to: 'seminal' },
      { from: 'follow2', to: 'seminal' },
      { from: 'review', to: 'seminal' },
      { from: 'review', to: 'follow1' },
      { from: 'review', to: 'follow2' },
      { from: 'study1', to: 'follow1' },
      { from: 'study1', to: 'seminal' },
      { from: 'study2', to: 'follow1' },
      { from: 'study2', to: 'review' },
      { from: 'study3', to: 'follow2' },
      { from: 'study3', to: 'review' },
      { from: 'study4', to: 'follow2' },
      { from: 'recent', to: 'study2' },
      { from: 'recent', to: 'study3' },
      { from: 'recent', to: 'review' },
    ],
  },
  linkfarm: {
    label: 'Link Farm',
    icon: 'bug_report',
    desc: 'Spam detection & manipulation',
    nodes: [
      { id: 'target', label: 'Target\nPage', x: 450, y: 70 },
      { id: 'legit1', label: 'Legit 1', x: 200, y: 170 },
      { id: 'legit2', label: 'Legit 2', x: 700, y: 170 },
      { id: 'legit3', label: 'Legit 3', x: 450, y: 220 },
      { id: 'spam1', label: 'Spam 1', x: 100, y: 370 },
      { id: 'spam2', label: 'Spam 2', x: 270, y: 420 },
      { id: 'spam3', label: 'Spam 3', x: 440, y: 380 },
      { id: 'spam4', label: 'Spam 4', x: 610, y: 420 },
      { id: 'spam5', label: 'Spam 5', x: 780, y: 370 },
    ],
    edges: [
      { from: 'legit1', to: 'target' },
      { from: 'legit2', to: 'target' },
      { from: 'legit3', to: 'target' },
      { from: 'legit3', to: 'legit1' },
      { from: 'spam1', to: 'target' },
      { from: 'spam2', to: 'target' },
      { from: 'spam3', to: 'target' },
      { from: 'spam4', to: 'target' },
      { from: 'spam5', to: 'target' },
      { from: 'spam1', to: 'spam2' },
      { from: 'spam2', to: 'spam3' },
      { from: 'spam3', to: 'spam4' },
      { from: 'spam4', to: 'spam5' },
      { from: 'spam5', to: 'spam1' },
      { from: 'target', to: 'legit1' },
    ],
  },
}

/* ═══════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════ */

function getRankRadius(rank: number, maxRank: number): number {
  const ratio = maxRank > 0 ? rank / maxRank : 0.5
  return 18 + ratio * 24
}

function getRankAlpha(rank: number, maxRank: number): number {
  const ratio = maxRank > 0 ? rank / maxRank : 0.5
  return 0.15 + ratio * 0.55
}

function getEdgeCoords(
  from: GraphNode,
  to: GraphNode,
  fromR: number,
  toR: number,
): { x1: number; y1: number; x2: number; y2: number } | null {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const dist = Math.sqrt(dx * dx + dy * dy)
  if (dist === 0) return null
  const ux = dx / dist
  const uy = dy / dist
  return {
    x1: from.x + ux * (fromR + 3),
    y1: from.y + uy * (fromR + 3),
    x2: to.x - ux * (toR + 10),
    y2: to.y - uy * (toR + 10),
  }
}

/* ═══════════════════════════════════════════════════════════
   USE CASE DATA
   ═══════════════════════════════════════════════════════════ */

const USE_CASES = [
  {
    icon: 'search',
    title: 'Google Search',
    description:
      'PageRank was the original algorithm behind Google Search. It assigns importance scores to over 30 billion web pages by analyzing the link structure of the entire internet, determining which results appear first.',
    color: '#C8A2FF',
    stats: 'Ranks 30B+ web pages',
  },
  {
    icon: 'school',
    title: 'Academic Citations',
    description:
      'Citation networks use PageRank to measure research impact. A paper cited by highly-cited papers receives more weight than one cited by obscure works, similar to how h-index and impact factor work.',
    color: '#6EC6FF',
    stats: 'Used by Google Scholar & Semantic Scholar',
  },
  {
    icon: 'share',
    title: 'Social Influence',
    description:
      "Twitter's WTF (Who-to-Follow) system uses personalized PageRank to recommend accounts. By modeling the follower graph, it identifies influential users and suggests connections based on graph proximity.",
    color: '#4ade80',
    stats: 'Drives recommendations for 500M+ users',
  },
  {
    icon: 'security',
    title: 'Fraud Detection',
    description:
      'Financial networks apply PageRank variants to detect money laundering and fraud rings. Suspicious transaction patterns form clusters in the graph that PageRank can identify through abnormal rank distributions.',
    color: '#fbbf24',
    stats: 'Detects $2T+ in annual fraud attempts',
  },
]

/* ═══════════════════════════════════════════════════════════
   MAIN PAGE COMPONENT
   ═══════════════════════════════════════════════════════════ */

export default function PageRankPage() {
  const [scenario, setScenario] = useState<Scenario>('web')
  const [speed, setSpeed] = useState<Speed>('medium')
  const [damping, setDamping] = useState(0.85)
  const [isRunning, setIsRunning] = useState(false)
  const [isComplete, setIsComplete] = useState(false)

  const [currentRanks, setCurrentRanks] = useState<Map<string, number>>(new Map())
  const [currentIteration, setCurrentIteration] = useState(0)
  const [totalIterations, setTotalIterations] = useState(0)

  // Random surfer
  const [surferEnabled, setSurferEnabled] = useState(false)
  const [surferNode, setSurferNode] = useState<string | null>(null)
  const [visitCounts, setVisitCounts] = useState<Map<string, number>>(new Map())
  const surferTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const animTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const iterationsRef = useRef<Map<string, number>[]>([])
  const animIdxRef = useRef(0)

  const preset = PRESETS[scenario]

  useEffect(() => {
    return () => {
      if (animTimerRef.current) clearInterval(animTimerRef.current)
      if (surferTimerRef.current) clearInterval(surferTimerRef.current)
    }
  }, [])

  // Initialize equal ranks
  useEffect(() => {
    const N = preset.nodes.length
    const m = new Map<string, number>()
    preset.nodes.forEach((n) => m.set(n.id, 1 / N))
    setCurrentRanks(m)
    setCurrentIteration(0)
    setTotalIterations(0)
    setIsComplete(false)
    setSurferNode(null)
    setVisitCounts(new Map())
  }, [preset])

  const loadScenario = useCallback(
    (s: Scenario) => {
      if (isRunning) return
      if (animTimerRef.current) clearInterval(animTimerRef.current)
      if (surferTimerRef.current) clearInterval(surferTimerRef.current)
      setScenario(s)
      setIsRunning(false)
      setIsComplete(false)
      setCurrentIteration(0)
      setTotalIterations(0)
      setSurferNode(null)
      setVisitCounts(new Map())
    },
    [isRunning],
  )

  const resetVisualization = useCallback(() => {
    if (animTimerRef.current) clearInterval(animTimerRef.current)
    if (surferTimerRef.current) clearInterval(surferTimerRef.current)
    animTimerRef.current = null
    surferTimerRef.current = null
    setIsRunning(false)
    setIsComplete(false)
    setCurrentIteration(0)
    setTotalIterations(0)
    setSurferNode(null)
    setVisitCounts(new Map())
    const N = preset.nodes.length
    const m = new Map<string, number>()
    preset.nodes.forEach((n) => m.set(n.id, 1 / N))
    setCurrentRanks(m)
  }, [preset])

  const runAlgorithm = useCallback(() => {
    if (isRunning) return
    resetVisualization()

    const result = computePageRank(preset.nodes, preset.edges, damping, 100)
    iterationsRef.current = result.iterations
    setTotalIterations(result.convergedAt)
    setIsRunning(true)

    if (speed === 'instant') {
      const last = result.iterations[result.iterations.length - 1]
      setCurrentRanks(last)
      setCurrentIteration(result.convergedAt)
      setIsRunning(false)
      setIsComplete(true)
      return
    }

    animIdxRef.current = 0
    animTimerRef.current = setInterval(() => {
      const idx = animIdxRef.current + 1
      if (idx >= result.iterations.length) {
        if (animTimerRef.current) clearInterval(animTimerRef.current)
        setIsRunning(false)
        setIsComplete(true)
        return
      }
      setCurrentRanks(result.iterations[idx])
      setCurrentIteration(idx)
      animIdxRef.current = idx
    }, SPEED_CFG[speed])
  }, [isRunning, preset, damping, speed, resetVisualization])

  // Random surfer
  const toggleSurfer = useCallback(() => {
    if (surferEnabled) {
      if (surferTimerRef.current) clearInterval(surferTimerRef.current)
      surferTimerRef.current = null
      setSurferEnabled(false)
      setSurferNode(null)
      setVisitCounts(new Map())
      return
    }

    setSurferEnabled(true)
    const startNode = preset.nodes[0].id
    setSurferNode(startNode)
    setVisitCounts(new Map([[startNode, 1]]))

    const outLinks = new Map<string, string[]>()
    preset.nodes.forEach((n) => outLinks.set(n.id, []))
    preset.edges.forEach((e) => outLinks.get(e.from)?.push(e.to))

    let current = startNode
    surferTimerRef.current = setInterval(() => {
      const links = outLinks.get(current) || []
      let next: string
      if (links.length > 0 && Math.random() < damping) {
        next = links[Math.floor(Math.random() * links.length)]
      } else {
        next = preset.nodes[Math.floor(Math.random() * preset.nodes.length)].id
      }
      current = next
      setSurferNode(next)
      setVisitCounts((prev) => {
        const m = new Map(prev)
        m.set(next, (m.get(next) || 0) + 1)
        return m
      })
    }, 700)
  }, [surferEnabled, preset, damping])

  // Derived values
  const maxRank = Math.max(...Array.from(currentRanks.values()), 0.001)
  const sortedNodes = [...preset.nodes].sort(
    (a, b) => (currentRanks.get(b.id) || 0) - (currentRanks.get(a.id) || 0),
  )
  const totalVisits = Array.from(visitCounts.values()).reduce((s, v) => s + v, 0)
  const surferPos = surferNode
    ? preset.nodes.find((n) => n.id === surferNode)
    : null

  return (
    <div style={{ paddingTop: '80px', minHeight: '100vh' }}>
      {/* ── Navigation ── */}
      <div style={{ padding: '16px 48px 0' }}>
        <Link
          href="/real-world"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontFamily: 'Sora, sans-serif',
            fontSize: '13px',
            color: '#988f85',
            textDecoration: 'none',
            transition: 'color 0.2s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#f3dfc0')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#988f85')}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
            arrow_back
          </span>
          Back to Real World
        </Link>
      </div>

      {/* ── Header ── */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ padding: '24px 48px 0', maxWidth: '1300px', margin: '0 auto' }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '8px' }}>
          <span
            className="material-symbols-outlined"
            style={{ fontSize: '36px', color: '#C8A2FF', marginTop: '2px' }}
          >
            hub
          </span>
          <div>
            <h1
              style={{
                fontFamily: 'Sora, sans-serif',
                fontSize: '32px',
                fontWeight: 600,
                color: '#e2e2e8',
                margin: 0,
                letterSpacing: '-0.02em',
              }}
            >
              PageRank Algorithm
            </h1>
            <p
              style={{
                fontFamily: 'Hanken Grotesk, sans-serif',
                fontSize: '15px',
                color: '#988f85',
                margin: '6px 0 0',
                lineHeight: 1.6,
              }}
            >
              The cornerstone of Google Search &mdash; watch how link structure determines page
              importance. Toggle the random surfer to see the probabilistic model in action.
            </p>
          </div>
        </div>
      </motion.section>

      {/* ── Stats Bar ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        style={{ maxWidth: '1300px', margin: '20px auto 0', padding: '0 48px' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0',
            background: 'rgba(12, 14, 18, 0.9)',
            borderRadius: '12px 12px 0 0',
            border: '1px solid rgba(200, 162, 255, 0.12)',
            borderBottom: 'none',
            overflow: 'hidden',
            flexWrap: 'wrap' as const,
          }}
        >
          {[
            { label: 'ALGORITHM', value: 'PAGERANK', color: '#C8A2FF' },
            { label: 'ITERATION', value: `${currentIteration}`, color: '#4ade80' },
            { label: 'DAMPING', value: `${damping}`, color: '#fbbf24' },
            { label: 'NODES', value: `${preset.nodes.length}`, color: '#6EC6FF' },
            { label: 'EDGES', value: `${preset.edges.length}`, color: '#6EC6FF' },
          ].map((s, i) => (
            <div
              key={s.label}
              style={{
                padding: '12px 20px',
                borderRight:
                  i < 4 ? '1px solid rgba(200, 162, 255, 0.1)' : 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span
                style={{
                  fontFamily: 'Sora, sans-serif',
                  fontSize: '10px',
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase' as const,
                  color: '#6a7f94',
                }}
              >
                {s.label}
              </span>
              <span
                style={{
                  fontFamily: 'Space Mono, monospace',
                  fontSize: s.label === 'ALGORITHM' ? '14px' : '18px',
                  fontWeight: 700,
                  color: s.color,
                }}
              >
                {s.value}
              </span>
            </div>
          ))}
          {/* Status */}
          <div style={{ marginLeft: 'auto', padding: '12px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: isRunning ? '#fbbf24' : isComplete ? '#4ade80' : '#6a7f94',
                  boxShadow: isRunning
                    ? '0 0 8px rgba(251,191,36,0.5)'
                    : isComplete
                      ? '0 0 8px rgba(74,222,128,0.5)'
                      : 'none',
                }}
              />
              <span
                style={{
                  fontFamily: 'Sora, sans-serif',
                  fontSize: '11px',
                  fontWeight: 500,
                  color: isRunning ? '#fbbf24' : isComplete ? '#4ade80' : '#6a7f94',
                  textTransform: 'uppercase' as const,
                  letterSpacing: '0.1em',
                }}
              >
                {isRunning ? 'COMPUTING' : isComplete ? 'CONVERGED' : 'READY'}
              </span>
            </div>
          </div>
        </div>

        {/* ── Main Visualization Area ── */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 260px',
            border: '1px solid rgba(200, 162, 255, 0.12)',
            borderTop: 'none',
            borderRadius: '0 0 12px 12px',
            overflow: 'hidden',
            background: '#0a0c10',
          }}
        >
          {/* SVG Graph */}
          <div style={{ position: 'relative', padding: '8px' }}>
            {/* Subtle grid bg */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage:
                  'radial-gradient(circle at 50% 40%, rgba(200,162,255,0.03) 0%, transparent 60%)',
                pointerEvents: 'none',
              }}
            />
            <svg viewBox="0 0 900 500" style={{ width: '100%', height: 'auto', display: 'block' }}>
              <defs>
                <marker
                  id="arrowPR"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="rgba(200,162,255,0.4)" />
                </marker>
                <filter id="glowPR">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Edges */}
              {preset.edges.map((e, i) => {
                const fromNode = preset.nodes.find((n) => n.id === e.from)
                const toNode = preset.nodes.find((n) => n.id === e.to)
                if (!fromNode || !toNode) return null
                const fromR = getRankRadius(currentRanks.get(e.from) || 0, maxRank)
                const toR = getRankRadius(currentRanks.get(e.to) || 0, maxRank)
                const coords = getEdgeCoords(fromNode, toNode, fromR, toR)
                if (!coords) return null
                const isSpam =
                  scenario === 'linkfarm' &&
                  e.from.startsWith('spam') &&
                  e.to.startsWith('spam')
                return (
                  <motion.line
                    key={`${e.from}-${e.to}-${i}`}
                    x1={coords.x1}
                    y1={coords.y1}
                    x2={coords.x2}
                    y2={coords.y2}
                    stroke={
                      isSpam ? 'rgba(248,113,113,0.25)' : 'rgba(200,162,255,0.2)'
                    }
                    strokeWidth="1.5"
                    markerEnd="url(#arrowPR)"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.6, delay: i * 0.05 }}
                  />
                )
              })}

              {/* Nodes */}
              {preset.nodes.map((node) => {
                const rank = currentRanks.get(node.id) || 0
                const r = getRankRadius(rank, maxRank)
                const alpha = getRankAlpha(rank, maxRank)
                const isSpam =
                  scenario === 'linkfarm' && node.id.startsWith('spam')
                const fillColor = isSpam
                  ? `rgba(248,113,113,${alpha})`
                  : `rgba(200,162,255,${alpha})`
                const strokeColor = isSpam
                  ? `rgba(248,113,113,${0.4 + alpha})`
                  : `rgba(200,162,255,${0.4 + alpha})`
                return (
                  <g key={node.id}>
                    {/* Outer glow */}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={r + 8}
                      fill="none"
                      stroke={
                        isSpam
                          ? `rgba(248,113,113,${alpha * 0.3})`
                          : `rgba(200,162,255,${alpha * 0.3})`
                      }
                      strokeWidth="1"
                    />
                    {/* Main circle */}
                    <motion.circle
                      cx={node.x}
                      cy={node.y}
                      r={r}
                      fill={fillColor}
                      stroke={strokeColor}
                      strokeWidth="1.5"
                      animate={{ r }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      filter={alpha > 0.4 ? 'url(#glowPR)' : undefined}
                    />
                    {/* Label */}
                    {node.label.split('\n').map((line, li) => (
                      <text
                        key={li}
                        x={node.x}
                        y={node.y + (li - (node.label.split('\n').length - 1) / 2) * 12}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#e2e2e8"
                        fontSize="10"
                        fontFamily="Sora, sans-serif"
                        fontWeight="600"
                      >
                        {line}
                      </text>
                    ))}
                    {/* Rank value below node */}
                    {(isComplete || currentIteration > 0) && (
                      <text
                        x={node.x}
                        y={node.y + r + 14}
                        textAnchor="middle"
                        fill={isSpam ? '#f87171' : '#C8A2FF'}
                        fontSize="10"
                        fontFamily="Space Mono, monospace"
                        fontWeight="700"
                        opacity={0.8}
                      >
                        {(rank * 100).toFixed(1)}%
                      </text>
                    )}
                    {/* Visit count badge (surfer) */}
                    {surferEnabled && (visitCounts.get(node.id) || 0) > 0 && (
                      <>
                        <circle
                          cx={node.x + r * 0.7}
                          cy={node.y - r * 0.7}
                          r={10}
                          fill="#fbbf24"
                          opacity={0.9}
                        />
                        <text
                          x={node.x + r * 0.7}
                          y={node.y - r * 0.7}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#0a0c10"
                          fontSize="8"
                          fontFamily="Space Mono, monospace"
                          fontWeight="700"
                        >
                          {visitCounts.get(node.id)}
                        </text>
                      </>
                    )}
                  </g>
                )
              })}

              {/* Random Surfer dot */}
              {surferEnabled && surferPos && (
                <motion.circle
                  cx={surferPos.x}
                  cy={surferPos.y}
                  r={7}
                  fill="#fbbf24"
                  stroke="#fff"
                  strokeWidth="2"
                  filter="url(#glowPR)"
                  animate={{ cx: surferPos.x, cy: surferPos.y }}
                  transition={{ duration: 0.4, ease: 'easeInOut' }}
                />
              )}
            </svg>
          </div>

          {/* Ranking Sidebar */}
          <div
            style={{
              borderLeft: '1px solid rgba(200, 162, 255, 0.1)',
              padding: '20px 16px',
              display: 'flex',
              flexDirection: 'column' as const,
              gap: '4px',
              background: 'rgba(12, 14, 18, 0.5)',
            }}
          >
            <div
              style={{
                fontFamily: 'Sora, sans-serif',
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase' as const,
                color: '#C8A2FF',
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                leaderboard
              </span>
              Rankings
            </div>
            {sortedNodes.map((node, i) => {
              const rank = currentRanks.get(node.id) || 0
              const barWidth = maxRank > 0 ? (rank / maxRank) * 100 : 0
              const isSpam =
                scenario === 'linkfarm' && node.id.startsWith('spam')
              return (
                <div
                  key={node.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '6px 8px',
                    borderRadius: '6px',
                    background:
                      i === 0 && isComplete
                        ? 'rgba(200, 162, 255, 0.08)'
                        : 'transparent',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'Space Mono, monospace',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: i === 0 ? '#C8A2FF' : '#6a7f94',
                      width: '18px',
                      textAlign: 'right' as const,
                    }}
                  >
                    {i + 1}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontFamily: 'Sora, sans-serif',
                        fontSize: '11px',
                        fontWeight: 500,
                        color: isSpam ? '#f87171' : '#cfc5b9',
                        marginBottom: '3px',
                        whiteSpace: 'nowrap' as const,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {node.label.replace('\n', ' ')}
                    </div>
                    <div
                      style={{
                        height: '4px',
                        borderRadius: '2px',
                        background: 'rgba(200, 162, 255, 0.1)',
                        overflow: 'hidden',
                      }}
                    >
                      <motion.div
                        style={{
                          height: '100%',
                          borderRadius: '2px',
                          background: isSpam
                            ? 'rgba(248, 113, 113, 0.6)'
                            : 'rgba(200, 162, 255, 0.6)',
                        }}
                        animate={{ width: `${barWidth}%` }}
                        transition={{ duration: 0.4 }}
                      />
                    </div>
                  </div>
                  <span
                    style={{
                      fontFamily: 'Space Mono, monospace',
                      fontSize: '10px',
                      fontWeight: 700,
                      color: isSpam ? '#f87171' : '#C8A2FF',
                      width: '40px',
                      textAlign: 'right' as const,
                    }}
                  >
                    {(rank * 100).toFixed(1)}%
                  </span>
                </div>
              )
            })}

            {/* Surfer stats */}
            {surferEnabled && totalVisits > 10 && (
              <div
                style={{
                  marginTop: 'auto',
                  padding: '12px',
                  borderRadius: '8px',
                  background: 'rgba(251, 191, 36, 0.06)',
                  border: '1px solid rgba(251, 191, 36, 0.12)',
                }}
              >
                <div
                  style={{
                    fontFamily: 'Sora, sans-serif',
                    fontSize: '10px',
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase' as const,
                    color: '#fbbf24',
                    marginBottom: '4px',
                  }}
                >
                  Random Surfer
                </div>
                <div
                  style={{
                    fontFamily: 'Space Mono, monospace',
                    fontSize: '11px',
                    color: '#988f85',
                  }}
                >
                  {totalVisits} steps taken
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* ── Controls ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        style={{ maxWidth: '1300px', margin: '20px auto 0', padding: '0 48px' }}
      >
        <div
          style={{
            display: 'flex',
            gap: '16px',
            flexWrap: 'wrap' as const,
            alignItems: 'flex-start',
          }}
        >
          {/* Scenario */}
          <div>
            <div
              style={{
                fontFamily: 'Sora, sans-serif',
                fontSize: '10px',
                letterSpacing: '0.15em',
                textTransform: 'uppercase' as const,
                color: '#6a7f94',
                marginBottom: '6px',
              }}
            >
              Scenario
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' as const }}>
              {(Object.entries(PRESETS) as [Scenario, Preset][]).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => loadScenario(key)}
                  title={val.desc}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontFamily: 'Sora, sans-serif',
                    fontSize: '11px',
                    fontWeight: 500,
                    padding: '7px 14px',
                    borderRadius: '8px',
                    border:
                      scenario === key
                        ? '1px solid rgba(200, 162, 255, 0.3)'
                        : '1px solid rgba(243,223,192,0.08)',
                    background:
                      scenario === key
                        ? 'rgba(200, 162, 255, 0.1)'
                        : 'rgba(26, 28, 32, 0.6)',
                    color: scenario === key ? '#C8A2FF' : '#988f85',
                    cursor: isRunning ? 'default' : 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>
                    {val.icon}
                  </span>
                  {val.label}
                </button>
              ))}
            </div>
          </div>

          {/* Damping Factor */}
          <div>
            <div
              style={{
                fontFamily: 'Sora, sans-serif',
                fontSize: '10px',
                letterSpacing: '0.15em',
                textTransform: 'uppercase' as const,
                color: '#6a7f94',
                marginBottom: '6px',
              }}
            >
              Damping: {damping.toFixed(2)}
            </div>
            <input
              type="range"
              min="0.1"
              max="0.99"
              step="0.01"
              value={damping}
              onChange={(e) => {
                if (!isRunning) setDamping(parseFloat(e.target.value))
              }}
              style={{
                width: '120px',
                accentColor: '#C8A2FF',
                cursor: isRunning ? 'default' : 'pointer',
              }}
            />
          </div>

          {/* Speed */}
          <div>
            <div
              style={{
                fontFamily: 'Sora, sans-serif',
                fontSize: '10px',
                letterSpacing: '0.15em',
                textTransform: 'uppercase' as const,
                color: '#6a7f94',
                marginBottom: '6px',
              }}
            >
              Speed
            </div>
            <div
              style={{
                display: 'flex',
                borderRadius: '10px',
                overflow: 'hidden',
                border: '1px solid rgba(243,223,192,0.1)',
              }}
            >
              {(['slow', 'medium', 'fast', 'instant'] as Speed[]).map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    if (!isRunning) setSpeed(s)
                  }}
                  style={{
                    fontFamily: 'Sora, sans-serif',
                    fontSize: '11px',
                    fontWeight: 500,
                    padding: '7px 14px',
                    border: 'none',
                    cursor: isRunning ? 'default' : 'pointer',
                    background:
                      speed === s
                        ? 'rgba(243,223,192,0.12)'
                        : 'rgba(26, 28, 32, 0.8)',
                    color: speed === s ? '#f3dfc0' : '#988f85',
                    transition: 'all 0.2s ease',
                    textTransform: 'capitalize' as const,
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          <div
            style={{
              marginLeft: 'auto',
              display: 'flex',
              gap: '10px',
              alignSelf: 'flex-end',
              flexWrap: 'wrap' as const,
            }}
          >
            {/* Random Surfer toggle */}
            <button
              onClick={toggleSurfer}
              style={{
                fontFamily: 'Sora, sans-serif',
                fontSize: '12px',
                fontWeight: 500,
                padding: '10px 18px',
                borderRadius: '10px',
                border: surferEnabled
                  ? '1px solid rgba(251, 191, 36, 0.3)'
                  : '1px solid rgba(243,223,192,0.15)',
                background: surferEnabled
                  ? 'rgba(251, 191, 36, 0.1)'
                  : 'rgba(26, 28, 32, 0.8)',
                color: surferEnabled ? '#fbbf24' : '#cfc5b9',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                {surferEnabled ? 'pause' : 'directions_walk'}
              </span>
              {surferEnabled ? 'Stop Surfer' : 'Random Surfer'}
            </button>
            <button
              onClick={resetVisualization}
              disabled={isRunning}
              style={{
                fontFamily: 'Sora, sans-serif',
                fontSize: '13px',
                fontWeight: 500,
                padding: '10px 22px',
                borderRadius: '10px',
                border: '1px solid rgba(243,223,192,0.15)',
                background: 'rgba(26, 28, 32, 0.8)',
                color: '#cfc5b9',
                cursor: isRunning ? 'default' : 'pointer',
                opacity: isRunning ? 0.5 : 1,
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                restart_alt
              </span>
              Reset
            </button>
            <button
              onClick={runAlgorithm}
              disabled={isRunning}
              style={{
                fontFamily: 'Sora, sans-serif',
                fontSize: '13px',
                fontWeight: 600,
                padding: '10px 28px',
                borderRadius: '10px',
                border: 'none',
                background: isRunning
                  ? 'rgba(200, 162, 255, 0.2)'
                  : 'linear-gradient(135deg, #C8A2FF, #9b6dff)',
                color: isRunning ? '#C8A2FF' : '#0a0c10',
                cursor: isRunning ? 'default' : 'pointer',
                transition: 'all 0.25s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: isRunning
                  ? 'none'
                  : '0 4px 20px rgba(200, 162, 255, 0.3)',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                {isRunning ? 'hourglass_top' : 'play_arrow'}
              </span>
              {isRunning ? 'Computing...' : 'Run PageRank'}
            </button>
          </div>
        </div>
      </motion.div>

      {/* ═══ HOW IT WORKS ═══ */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        style={{ maxWidth: '1300px', margin: '60px auto 0', padding: '0 48px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '24px', color: '#d7c4a6' }}>
            school
          </span>
          <h2
            style={{
              fontFamily: 'Sora, sans-serif',
              fontSize: '24px',
              fontWeight: 600,
              color: '#e2e2e8',
              margin: 0,
            }}
          >
            How PageRank Works
          </h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))',
            gap: '24px',
          }}
        >
          {/* The Formula */}
          <div
            style={{
              background: 'rgba(26, 28, 32, 0.6)',
              border: '1px solid rgba(200, 162, 255, 0.12)',
              borderRadius: '16px',
              padding: '28px',
              backdropFilter: 'blur(12px)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'rgba(200, 162, 255, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#C8A2FF' }}>
                  functions
                </span>
              </div>
              <div>
                <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  The PageRank Formula
                </h3>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#6a7f94' }}>
                  Larry Page &amp; Sergey Brin, 1998
                </span>
              </div>
            </div>

            {/* Formula */}
            <div
              style={{
                fontFamily: 'Space Mono, monospace',
                fontSize: '15px',
                color: '#e2e2e8',
                padding: '16px 20px',
                borderRadius: '10px',
                background: 'rgba(200, 162, 255, 0.06)',
                border: '1px solid rgba(200, 162, 255, 0.1)',
                marginBottom: '16px',
                textAlign: 'center' as const,
              }}
            >
              PR(A) = (1-d)/N + d &times; &Sigma; PR(T<sub>i</sub>)/C(T<sub>i</sub>)
            </div>

            <ul
              style={{
                fontFamily: 'Hanken Grotesk, sans-serif',
                fontSize: '13px',
                color: '#7a756e',
                lineHeight: 1.8,
                paddingLeft: '18px',
                margin: 0,
              }}
            >
              <li><strong style={{ color: '#cfc5b9' }}>PR(A)</strong> = PageRank of page A</li>
              <li><strong style={{ color: '#cfc5b9' }}>d</strong> = damping factor (usually 0.85)</li>
              <li><strong style={{ color: '#cfc5b9' }}>N</strong> = total number of pages</li>
              <li><strong style={{ color: '#cfc5b9' }}>T<sub>i</sub></strong> = pages that link to A</li>
              <li><strong style={{ color: '#cfc5b9' }}>C(T<sub>i</sub>)</strong> = outbound links from T<sub>i</sub></li>
            </ul>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '8px',
                marginTop: '16px',
              }}
            >
              {[
                { label: 'Time', value: 'O(N + E) per iter' },
                { label: 'Space', value: 'O(N)' },
                { label: 'Convergence', value: '~20-50 iters' },
                { label: 'Invented', value: '1998, Stanford' },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    background: 'rgba(200, 162, 255, 0.05)',
                    border: '1px solid rgba(200, 162, 255, 0.08)',
                  }}
                >
                  <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: '#6a7f94', marginBottom: '2px' }}>
                    {item.label}
                  </div>
                  <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '12px', fontWeight: 700, color: '#C8A2FF' }}>
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* The Random Surfer Model */}
          <div
            style={{
              background: 'rgba(26, 28, 32, 0.6)',
              border: '1px solid rgba(251, 191, 36, 0.12)',
              borderRadius: '16px',
              padding: '28px',
              backdropFilter: 'blur(12px)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'rgba(251, 191, 36, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#fbbf24' }}>
                  directions_walk
                </span>
              </div>
              <div>
                <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  The Random Surfer Model
                </h3>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#6a7f94' }}>
                  Probabilistic Interpretation
                </span>
              </div>
            </div>

            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '14px', lineHeight: 1.7, color: '#988f85', margin: '0 0 16px' }}>
              Imagine a person randomly clicking links on the web. At each page, they either follow
              a random link (with probability <strong style={{ color: '#fbbf24' }}>d = 0.85</strong>)
              or get bored and jump to a completely random page (probability{' '}
              <strong style={{ color: '#fbbf24' }}>1-d = 0.15</strong>).
            </p>

            <div style={{ margin: '16px 0' }}>
              <h4 style={{ fontFamily: 'Sora, sans-serif', fontSize: '12px', fontWeight: 600, color: '#fbbf24', letterSpacing: '0.08em', textTransform: 'uppercase' as const, marginBottom: '10px' }}>
                How It Connects to PageRank
              </h4>
              <ol
                style={{
                  fontFamily: 'Hanken Grotesk, sans-serif',
                  fontSize: '13px',
                  color: '#7a756e',
                  lineHeight: 1.8,
                  paddingLeft: '18px',
                  margin: 0,
                }}
              >
                <li>The surfer starts at a random page</li>
                <li>At each step: follow a link (85%) or teleport (15%)</li>
                <li>After millions of steps, count visits per page</li>
                <li>Visit frequency converges to PageRank values</li>
                <li>Pages linked by important pages get more visits</li>
              </ol>
            </div>

            <div
              style={{
                padding: '14px 16px',
                borderRadius: '10px',
                background: 'rgba(251, 191, 36, 0.06)',
                border: '1px solid rgba(251, 191, 36, 0.1)',
                marginTop: '12px',
              }}
            >
              <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: '#fbbf24', marginBottom: '6px' }}>
                Try It Yourself
              </div>
              <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#988f85', lineHeight: 1.6, margin: 0 }}>
                Click &quot;Random Surfer&quot; above to watch a simulated user browse the graph.
                The yellow badges show visit counts — they gradually match the PageRank percentages!
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ═══ USE CASES ═══ */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        style={{ maxWidth: '1300px', margin: '60px auto 0', padding: '0 48px 80px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '24px', color: '#d7c4a6' }}>
            deployed_code
          </span>
          <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '24px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
            Real-World Applications
          </h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '20px',
          }}
        >
          {USE_CASES.map((uc, i) => (
            <motion.div
              key={uc.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.6 + i * 0.08 }}
              style={{
                background: 'rgba(26, 28, 32, 0.6)',
                border: '1px solid rgba(243,223,192,0.08)',
                borderRadius: '14px',
                padding: '24px',
                backdropFilter: 'blur(12px)',
                transition: 'all 0.3s ease',
                cursor: 'default',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = `${uc.color}40`
                e.currentTarget.style.boxShadow = `0 8px 32px ${uc.color}15`
                e.currentTarget.style.transform = 'translateY(-4px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(243,223,192,0.08)'
                e.currentTarget.style.boxShadow = 'none'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  background: `${uc.color}15`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '14px',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '22px', color: uc.color }}>
                  {uc.icon}
                </span>
              </div>
              <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '16px', fontWeight: 600, color: '#e2e2e8', margin: '0 0 8px' }}>
                {uc.title}
              </h3>
              <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', lineHeight: 1.65, color: '#7a756e', margin: '0 0 14px' }}>
                {uc.description}
              </p>
              <div
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  background: `${uc.color}08`,
                  border: `1px solid ${uc.color}15`,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '14px', color: uc.color }}>
                  insights
                </span>
                <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '11px', color: uc.color, fontWeight: 700 }}>
                  {uc.stats}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>
    </div>
  )
}

'use client'
import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

/* ═══════════════════════════════════════════════════════════
   K-MEANS CLUSTERING IMPLEMENTATION
   ═══════════════════════════════════════════════════════════ */

interface Point {
  x: number
  y: number
  cluster: number
}

interface Centroid {
  x: number
  y: number
}

interface KMeansState {
  points: Point[]
  centroids: Centroid[]
  iteration: number
  converged: boolean
  wcss: number
}

function distance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2)
}

function assignClusters(points: Point[], centroids: Centroid[]): Point[] {
  return points.map((p) => {
    let minDist = Infinity
    let cluster = 0
    centroids.forEach((c, i) => {
      const d = distance(p, c)
      if (d < minDist) {
        minDist = d
        cluster = i
      }
    })
    return { ...p, cluster }
  })
}

function updateCentroids(points: Point[], k: number): Centroid[] {
  const sums = Array.from({ length: k }, () => ({ x: 0, y: 0, count: 0 }))
  points.forEach((p) => {
    sums[p.cluster].x += p.x
    sums[p.cluster].y += p.y
    sums[p.cluster].count++
  })
  return sums.map((s) => ({
    x: s.count > 0 ? s.x / s.count : Math.random() * 500,
    y: s.count > 0 ? s.y / s.count : Math.random() * 400,
  }))
}

function computeWCSS(points: Point[], centroids: Centroid[]): number {
  return points.reduce((sum, p) => sum + distance(p, centroids[p.cluster]) ** 2, 0)
}

function centroidsEqual(a: Centroid[], b: Centroid[], eps = 0.5): boolean {
  return a.every((c, i) => Math.abs(c.x - b[i].x) < eps && Math.abs(c.y - b[i].y) < eps)
}

/* ═══════════════════════════════════════════════════════════
   DATA GENERATORS
   ═══════════════════════════════════════════════════════════ */

type Dataset = 'blobs' | 'rings' | 'moons' | 'random'

function generateBlobs(n: number): Point[] {
  const centers = [
    { x: 130, y: 120 }, { x: 370, y: 100 }, { x: 250, y: 300 },
    { x: 100, y: 320 }, { x: 420, y: 280 },
  ]
  const points: Point[] = []
  for (let i = 0; i < n; i++) {
    const c = centers[i % centers.length]
    points.push({
      x: c.x + (Math.random() - 0.5) * 100,
      y: c.y + (Math.random() - 0.5) * 100,
      cluster: -1,
    })
  }
  return points
}

function generateRings(n: number): Point[] {
  const points: Point[] = []
  const cx = 260, cy = 210
  for (let i = 0; i < n; i++) {
    const ring = i % 3
    const r = 50 + ring * 70 + (Math.random() - 0.5) * 30
    const angle = Math.random() * Math.PI * 2
    points.push({
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
      cluster: -1,
    })
  }
  return points
}

function generateMoons(n: number): Point[] {
  const points: Point[] = []
  for (let i = 0; i < n; i++) {
    if (i % 2 === 0) {
      const angle = Math.random() * Math.PI
      points.push({
        x: 200 + Math.cos(angle) * 120 + (Math.random() - 0.5) * 30,
        y: 200 - Math.sin(angle) * 120 + (Math.random() - 0.5) * 30,
        cluster: -1,
      })
    } else {
      const angle = Math.random() * Math.PI
      points.push({
        x: 300 - Math.cos(angle) * 120 + (Math.random() - 0.5) * 30,
        y: 250 + Math.sin(angle) * 120 + (Math.random() - 0.5) * 30,
        cluster: -1,
      })
    }
  }
  return points
}

function generateRandom(n: number): Point[] {
  return Array.from({ length: n }, () => ({
    x: 40 + Math.random() * 440,
    y: 30 + Math.random() * 360,
    cluster: -1,
  }))
}

const DATASETS: Record<Dataset, { label: string; icon: string; generate: (n: number) => Point[] }> = {
  blobs: { label: 'Gaussian Blobs', icon: 'bubble_chart', generate: generateBlobs },
  rings: { label: 'Concentric Rings', icon: 'radio_button_unchecked', generate: generateRings },
  moons: { label: 'Crescent Moons', icon: 'dark_mode', generate: generateMoons },
  random: { label: 'Uniform Random', icon: 'shuffle', generate: generateRandom },
}

/* ═══════════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════════ */

const AC = '#a78bfa'
const CLUSTER_COLORS = ['#f472b6', '#22d3ee', '#4ade80', '#fbbf24', '#fb923c', '#a78bfa', '#f87171']
const SVG_W = 520
const SVG_H = 420

const USE_CASES = [
  { icon: 'groups', title: 'Customer Segmentation', description: 'Companies like Amazon, Netflix, and Spotify use K-Means to segment users into groups with similar behavior. These segments drive personalized recommendations, targeted marketing campaigns, and pricing strategies.', color: '#a78bfa', stats: 'Used by 85% of marketers' },
  { icon: 'image', title: 'Image Compression', description: 'K-Means can reduce the number of colors in an image by clustering similar pixel colors. Replacing each pixel with its cluster centroid achieves compression while maintaining visual quality — this is how GIF files work.', color: '#22d3ee', stats: 'Reduces palette to K colors' },
  { icon: 'security', title: 'Anomaly Detection', description: 'Cybersecurity systems cluster normal network traffic patterns. Any traffic that falls far from any cluster centroid is flagged as potentially anomalous — detecting intrusions, DDoS attacks, and zero-day exploits.', color: '#f472b6', stats: '$10.5T cybercrime cost by 2025' },
  { icon: 'article', title: 'Document Clustering', description: 'Search engines and news aggregators cluster documents by topic similarity using TF-IDF vectors and K-Means. Google News groups related articles, and email providers auto-categorize messages.', color: '#4ade80', stats: 'Google News: 50K+ sources' },
]

/* ═══════════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════════ */

export default function KMeansPage() {
  const [dataset, setDataset] = useState<Dataset>('blobs')
  const [k, setK] = useState(3)
  const [numPoints, setNumPoints] = useState(80)
  const [state, setState] = useState<KMeansState>(() => ({
    points: generateBlobs(80),
    centroids: [],
    iteration: 0,
    converged: false,
    wcss: 0,
  }))
  const [isRunning, setIsRunning] = useState(false)
  const [isAutoRunning, setIsAutoRunning] = useState(false)
  const [wcssHistory, setWcssHistory] = useState<number[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const loadDataset = useCallback(
    (ds: Dataset) => {
      if (isRunning || isAutoRunning) return
      setDataset(ds)
      const pts = DATASETS[ds].generate(numPoints)
      setState({ points: pts, centroids: [], iteration: 0, converged: false, wcss: 0 })
      setWcssHistory([])
    },
    [isRunning, isAutoRunning, numPoints],
  )

  const regenerate = useCallback(() => {
    if (isRunning || isAutoRunning) return
    const pts = DATASETS[dataset].generate(numPoints)
    setState({ points: pts, centroids: [], iteration: 0, converged: false, wcss: 0 })
    setWcssHistory([])
  }, [dataset, numPoints, isRunning, isAutoRunning])

  const initializeCentroids = useCallback(() => {
    if (isRunning || isAutoRunning) return
    // K-Means++ style initialization
    const pts = state.points
    const centroids: Centroid[] = []
    const idx0 = Math.floor(Math.random() * pts.length)
    centroids.push({ x: pts[idx0].x, y: pts[idx0].y })

    for (let i = 1; i < k; i++) {
      const dists = pts.map((p) => {
        const minD = Math.min(...centroids.map((c) => distance(p, c)))
        return minD * minD
      })
      const total = dists.reduce((a, b) => a + b, 0)
      let r = Math.random() * total
      let chosen = 0
      for (let j = 0; j < dists.length; j++) {
        r -= dists[j]
        if (r <= 0) { chosen = j; break }
      }
      centroids.push({ x: pts[chosen].x, y: pts[chosen].y })
    }

    const assigned = assignClusters(pts, centroids)
    const wcss = computeWCSS(assigned, centroids)
    setState({ points: assigned, centroids, iteration: 0, converged: false, wcss })
    setWcssHistory([wcss])
  }, [state.points, k, isRunning, isAutoRunning])

  const stepOnce = useCallback(() => {
    if (state.centroids.length === 0 || state.converged) return

    const newCentroids = updateCentroids(state.points, k)
    const newPoints = assignClusters(state.points, newCentroids)
    const wcss = computeWCSS(newPoints, newCentroids)
    const converged = centroidsEqual(state.centroids, newCentroids)

    setState({
      points: newPoints,
      centroids: newCentroids,
      iteration: state.iteration + 1,
      converged,
      wcss,
    })
    setWcssHistory((prev) => [...prev, wcss])
    return converged
  }, [state, k])

  const autoRun = useCallback(() => {
    if (isAutoRunning || state.centroids.length === 0) return
    setIsAutoRunning(true)

    let currentState = state
    let iter = state.iteration
    const history = [...wcssHistory]

    timerRef.current = setInterval(() => {
      const newCentroids = updateCentroids(currentState.points, k)
      const newPoints = assignClusters(currentState.points, newCentroids)
      const wcss = computeWCSS(newPoints, newCentroids)
      const converged = centroidsEqual(currentState.centroids, newCentroids)
      iter++
      history.push(wcss)

      currentState = {
        points: newPoints,
        centroids: newCentroids,
        iteration: iter,
        converged,
        wcss,
      }

      setState(currentState)
      setWcssHistory([...history])

      if (converged || iter > 50) {
        if (timerRef.current) clearInterval(timerRef.current)
        setIsAutoRunning(false)
      }
    }, 500)
  }, [isAutoRunning, state, k, wcssHistory])

  // Cluster size counts
  const clusterCounts = useMemo(() => {
    const counts = new Array(k).fill(0)
    state.points.forEach((p) => {
      if (p.cluster >= 0 && p.cluster < k) counts[p.cluster]++
    })
    return counts
  }, [state.points, k])

  // WCSS chart max
  const wcssMax = useMemo(() => Math.max(...wcssHistory, 1), [wcssHistory])

  return (
    <div style={{ paddingTop: '80px', minHeight: '100vh' }}>
      {/* ── Back ── */}
      <div style={{ padding: '16px 48px 0' }}>
        <Link href="/real-world"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: 'Sora, sans-serif', fontSize: '13px', color: '#988f85', textDecoration: 'none', transition: 'color 0.2s' }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#f3dfc0')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#988f85')}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>arrow_back</span>
          Back to Real World
        </Link>
      </div>

      {/* ── Header ── */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }} style={{ padding: '24px 48px 0', maxWidth: '1300px', margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '8px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '36px', color: AC, marginTop: '2px' }}>scatter_plot</span>
          <div>
            <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: '32px', fontWeight: 600, color: '#e2e2e8', margin: 0, letterSpacing: '-0.02em' }}>
              K-Means Clustering
            </h1>
            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '15px', color: '#988f85', margin: '6px 0 0', lineHeight: 1.6 }}>
              Interactive unsupervised learning &mdash; generate datasets, initialize centroids with K-Means++,
              and watch clusters form as the algorithm converges step by step.
            </p>
          </div>
        </div>
      </motion.section>

      {/* ═══ VISUALIZATION ═══ */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
        style={{ maxWidth: '1300px', margin: '28px auto 0', padding: '0 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px' }}>
          {/* Scatter Plot */}
          <div style={{
            background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}20`,
            borderRadius: '16px', padding: '28px', position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
              background: `linear-gradient(90deg, transparent, ${AC}, transparent)`, opacity: 0.4 }} />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap' as const, gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>scatter_plot</span>
                <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  Cluster Visualization
                </h2>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' as const }}>
                {(Object.keys(DATASETS) as Dataset[]).map((ds) => (
                  <button key={ds} onClick={() => loadDataset(ds)}
                    style={{
                      fontFamily: 'Sora, sans-serif', fontSize: '11px', fontWeight: 500, padding: '5px 12px',
                      borderRadius: '6px', border: dataset === ds ? `1px solid ${AC}40` : '1px solid rgba(243,223,192,0.08)',
                      background: dataset === ds ? `${AC}15` : 'rgba(26,28,32,0.6)',
                      color: dataset === ds ? AC : '#988f85', cursor: 'pointer', transition: 'all 0.2s',
                      display: 'flex', alignItems: 'center', gap: '4px',
                    }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>{DATASETS[ds].icon}</span>
                    {DATASETS[ds].label}
                  </button>
                ))}
              </div>
            </div>

            {/* SVG Canvas */}
            <div style={{ borderRadius: '12px', background: 'rgba(0,0,0,0.3)', border: `1px solid ${AC}10`, position: 'relative' }}>
              <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} style={{ width: '100%', height: '420px', display: 'block' }}>
                {/* Grid */}
                {Array.from({ length: 9 }, (_, i) => (
                  <line key={`h-${i}`} x1={0} y1={i * (SVG_H / 8)} x2={SVG_W} y2={i * (SVG_H / 8)}
                    stroke={`${AC}08`} strokeWidth="0.5" />
                ))}
                {Array.from({ length: 11 }, (_, i) => (
                  <line key={`v-${i}`} x1={i * (SVG_W / 10)} y1={0} x2={i * (SVG_W / 10)} y2={SVG_H}
                    stroke={`${AC}08`} strokeWidth="0.5" />
                ))}

                {/* Voronoi-like cluster regions (connections from points to centroids) */}
                {state.centroids.length > 0 && state.points.map((p, i) => (
                  p.cluster >= 0 && (
                    <motion.line key={`conn-${i}`}
                      x1={p.x} y1={p.y}
                      x2={state.centroids[p.cluster]?.x} y2={state.centroids[p.cluster]?.y}
                      stroke={CLUSTER_COLORS[p.cluster % CLUSTER_COLORS.length]}
                      strokeWidth="0.5" opacity={0.12}
                      initial={{ opacity: 0 }} animate={{ opacity: 0.12 }}
                    />
                  )
                ))}

                {/* Data points */}
                {state.points.map((p, i) => {
                  const color = p.cluster >= 0
                    ? CLUSTER_COLORS[p.cluster % CLUSTER_COLORS.length]
                    : 'rgba(255,255,255,0.3)'
                  return (
                    <motion.circle key={`p-${i}`}
                      cx={p.x} cy={p.y} r={4}
                      fill={color}
                      stroke={p.cluster >= 0 ? `${color}` : 'rgba(255,255,255,0.1)'}
                      strokeWidth={0.5}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 0.8 }}
                      transition={{ duration: 0.2, delay: Math.min(i * 0.005, 0.5) }}
                      style={{ transformOrigin: `${p.x}px ${p.y}px` }}
                    />
                  )
                })}

                {/* Centroids */}
                {state.centroids.map((c, i) => (
                  <motion.g key={`c-${i}`}
                    animate={{ x: 0, y: 0 }}
                    transition={{ type: 'spring', stiffness: 100, damping: 15 }}>
                    {/* Glow ring */}
                    <motion.circle cx={c.x} cy={c.y} r={18}
                      fill="none"
                      stroke={CLUSTER_COLORS[i % CLUSTER_COLORS.length]}
                      strokeWidth="1.5" opacity={0.3}
                      animate={{ r: [16, 22, 16] }}
                      transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                    />
                    {/* Centroid marker */}
                    <circle cx={c.x} cy={c.y} r={8}
                      fill={CLUSTER_COLORS[i % CLUSTER_COLORS.length]}
                      stroke="#0a0c10" strokeWidth="2"
                    />
                    <text x={c.x} y={c.y + 3.5} textAnchor="middle"
                      fill="#0a0c10" fontSize="8" fontFamily="Space Mono, monospace" fontWeight="700">
                      {i + 1}
                    </text>
                  </motion.g>
                ))}
              </svg>
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', gap: '8px', marginTop: '16px', flexWrap: 'wrap' as const }}>
              <button onClick={regenerate} disabled={isRunning || isAutoRunning}
                style={{
                  fontFamily: 'Sora, sans-serif', fontSize: '12px', fontWeight: 600, padding: '10px 18px',
                  borderRadius: '10px', border: `1px solid ${AC}25`, background: `${AC}08`,
                  color: AC, cursor: isRunning || isAutoRunning ? 'default' : 'pointer',
                  display: 'flex', alignItems: 'center', gap: '6px', opacity: isRunning || isAutoRunning ? 0.4 : 1,
                }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>refresh</span>
                New Data
              </button>
              <button onClick={initializeCentroids} disabled={isRunning || isAutoRunning || state.centroids.length > 0}
                style={{
                  fontFamily: 'Sora, sans-serif', fontSize: '12px', fontWeight: 600, padding: '10px 18px',
                  borderRadius: '10px', border: 'none',
                  background: state.centroids.length > 0 || isRunning ? `${AC}20` : `linear-gradient(135deg, ${AC}, #8b5cf6)`,
                  color: state.centroids.length > 0 || isRunning ? `${AC}60` : '#0a0c10',
                  cursor: state.centroids.length > 0 || isRunning ? 'default' : 'pointer',
                  display: 'flex', alignItems: 'center', gap: '6px',
                  boxShadow: state.centroids.length === 0 && !isRunning ? `0 4px 20px ${AC}40` : 'none',
                }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>my_location</span>
                Initialize K-Means++
              </button>
              <button onClick={stepOnce}
                disabled={state.centroids.length === 0 || state.converged || isAutoRunning}
                style={{
                  fontFamily: 'Sora, sans-serif', fontSize: '12px', fontWeight: 600, padding: '10px 18px',
                  borderRadius: '10px', border: `1px solid ${AC}25`, background: `${AC}08`,
                  color: AC,
                  cursor: state.centroids.length === 0 || state.converged || isAutoRunning ? 'default' : 'pointer',
                  display: 'flex', alignItems: 'center', gap: '6px',
                  opacity: state.centroids.length === 0 || state.converged || isAutoRunning ? 0.4 : 1,
                }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>skip_next</span>
                Step
              </button>
              <button onClick={autoRun}
                disabled={state.centroids.length === 0 || state.converged || isAutoRunning}
                style={{
                  fontFamily: 'Sora, sans-serif', fontSize: '12px', fontWeight: 600, padding: '10px 18px',
                  borderRadius: '10px', border: 'none',
                  background: state.centroids.length === 0 || state.converged || isAutoRunning
                    ? `${AC}20` : `linear-gradient(135deg, #4ade80, #22c55e)`,
                  color: state.centroids.length === 0 || state.converged || isAutoRunning
                    ? `${AC}60` : '#0a0c10',
                  cursor: state.centroids.length === 0 || state.converged || isAutoRunning ? 'default' : 'pointer',
                  display: 'flex', alignItems: 'center', gap: '6px',
                  boxShadow: state.centroids.length > 0 && !state.converged && !isAutoRunning
                    ? '0 4px 20px rgba(74,222,128,0.4)' : 'none',
                }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                  {isAutoRunning ? 'hourglass_top' : 'play_arrow'}
                </span>
                {isAutoRunning ? 'Running...' : 'Auto Run'}
              </button>
            </div>
          </div>

          {/* Controls & Stats Panel */}
          <div style={{ display: 'flex', flexDirection: 'column' as const, gap: '16px' }}>
            {/* Parameters */}
            <div style={{
              background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}15`,
              borderRadius: '16px', padding: '24px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>tune</span>
                <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '16px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  Parameters
                </h2>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', color: '#6a7f94', textTransform: 'uppercase' as const, letterSpacing: '0.1em' }}>K (Clusters)</span>
                  <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '14px', fontWeight: 700, color: AC }}>{k}</span>
                </div>
                <input type="range" min={2} max={7} value={k}
                  onChange={(e) => {
                    if (isRunning || isAutoRunning) return
                    setK(parseInt(e.target.value))
                    setState((prev) => ({ ...prev, centroids: [], iteration: 0, converged: false, wcss: 0 }))
                    setWcssHistory([])
                  }}
                  style={{ width: '100%', accentColor: AC }} />
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '9px', color: '#4c463d' }}>2</span>
                  <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '9px', color: '#4c463d' }}>7</span>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', color: '#6a7f94', textTransform: 'uppercase' as const, letterSpacing: '0.1em' }}>Points</span>
                  <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '14px', fontWeight: 700, color: AC }}>{numPoints}</span>
                </div>
                <input type="range" min={30} max={200} step={10} value={numPoints}
                  onChange={(e) => {
                    if (isRunning || isAutoRunning) return
                    const n = parseInt(e.target.value)
                    setNumPoints(n)
                    const pts = DATASETS[dataset].generate(n)
                    setState({ points: pts, centroids: [], iteration: 0, converged: false, wcss: 0 })
                    setWcssHistory([])
                  }}
                  style={{ width: '100%', accentColor: AC }} />
              </div>
            </div>

            {/* Stats */}
            <div style={{
              background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}15`,
              borderRadius: '16px', padding: '24px', flex: 1,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>analytics</span>
                <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '16px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  Statistics
                </h2>
              </div>

              {[
                { label: 'Iteration', value: state.iteration.toString(), color: AC },
                { label: 'WCSS', value: state.wcss > 0 ? Math.round(state.wcss).toLocaleString() : '—', color: '#fbbf24' },
                { label: 'Status', value: state.centroids.length === 0 ? 'Not started' : state.converged ? 'Converged ✓' : 'Running', color: state.converged ? '#4ade80' : '#6EC6FF' },
              ].map((stat) => (
                <div key={stat.label} style={{ marginBottom: '14px' }}>
                  <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '9px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: '#6a7f94', marginBottom: '2px' }}>
                    {stat.label}
                  </div>
                  <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '18px', fontWeight: 700, color: stat.color }}>
                    {stat.value}
                  </div>
                </div>
              ))}

              {/* Cluster sizes */}
              {state.centroids.length > 0 && (
                <div style={{ marginTop: '8px' }}>
                  <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '9px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: '#6a7f94', marginBottom: '8px' }}>
                    Cluster Sizes
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' as const, gap: '4px' }}>
                    {clusterCounts.map((count, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: CLUSTER_COLORS[i % CLUSTER_COLORS.length], flexShrink: 0 }} />
                        <div style={{ flex: 1, height: '8px', borderRadius: '4px', background: 'rgba(255,255,255,0.03)', overflow: 'hidden' }}>
                          <motion.div animate={{ width: `${(count / numPoints) * 100}%` }}
                            style={{ height: '100%', borderRadius: '4px', background: CLUSTER_COLORS[i % CLUSTER_COLORS.length], opacity: 0.6 }} />
                        </div>
                        <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '11px', fontWeight: 700, color: CLUSTER_COLORS[i % CLUSTER_COLORS.length], width: '30px' }}>
                          {count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* WCSS convergence chart */}
              {wcssHistory.length > 1 && (
                <div style={{ marginTop: '16px' }}>
                  <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '9px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: '#6a7f94', marginBottom: '8px' }}>
                    WCSS Convergence
                  </div>
                  <svg viewBox={`0 0 260 80`} style={{ width: '100%', height: '80px' }}>
                    <line x1={0} y1={75} x2={260} y2={75} stroke={`${AC}15`} strokeWidth="0.5" />
                    {wcssHistory.map((val, i) => {
                      const x = (i / Math.max(wcssHistory.length - 1, 1)) * 250 + 5
                      const y = 75 - (val / wcssMax) * 65
                      return (
                        <g key={i}>
                          {i > 0 && (
                            <line
                              x1={(( i - 1) / Math.max(wcssHistory.length - 1, 1)) * 250 + 5}
                              y1={75 - (wcssHistory[i - 1] / wcssMax) * 65}
                              x2={x} y2={y}
                              stroke={AC} strokeWidth="1.5" opacity={0.6}
                            />
                          )}
                          <circle cx={x} cy={y} r={3} fill={AC} opacity={0.8} />
                        </g>
                      )
                    })}
                  </svg>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ═══ HOW IT WORKS ═══ */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }} style={{ maxWidth: '1300px', margin: '48px auto 0', padding: '0 48px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '24px', color: '#d7c4a6' }}>school</span>
          <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '24px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
            How K-Means Works
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '24px' }}>
          <div style={{ background: 'rgba(26,28,32,0.6)', border: `1px solid ${AC}18`, borderRadius: '16px', padding: '28px', backdropFilter: 'blur(12px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${AC}15`,
                display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>psychology</span>
              </div>
              <div>
                <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  Lloyd&apos;s Algorithm
                </h3>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#6a7f94' }}>
                  Stuart Lloyd &mdash; 1957 / Published 1982
                </span>
              </div>
            </div>

            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '14px', lineHeight: 1.7, color: '#988f85', margin: '0 0 16px' }}>
              K-Means partitions n data points into k clusters by alternating between two steps:
              assigning each point to its nearest centroid, then recomputing centroids as the mean
              of assigned points. It guarantees convergence but may find local optima.
            </p>

            <div style={{ margin: '16px 0' }}>
              <h4 style={{ fontFamily: 'Sora, sans-serif', fontSize: '12px', fontWeight: 600, color: AC,
                letterSpacing: '0.08em', textTransform: 'uppercase' as const, marginBottom: '10px' }}>
                Algorithm Steps
              </h4>
              <ol style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', color: '#7a756e', lineHeight: 1.8, paddingLeft: '18px', margin: 0 }}>
                <li><strong style={{ color: AC }}>Initialize</strong>: Choose k initial centroids (K-Means++ for smart initialization)</li>
                <li><strong style={{ color: AC }}>Assign</strong>: Each point → nearest centroid (Euclidean distance)</li>
                <li><strong style={{ color: AC }}>Update</strong>: Move each centroid to the mean of its assigned points</li>
                <li><strong style={{ color: AC }}>Check</strong>: If centroids didn&apos;t move → converged, else repeat step 2</li>
              </ol>
            </div>

            <div style={{
              padding: '14px', borderRadius: '10px', background: `${AC}06`, border: `1px solid ${AC}12`, marginTop: '16px',
            }}>
              <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: AC, marginBottom: '6px' }}>
                Objective Function
              </div>
              <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '13px', color: '#e2e2e8', lineHeight: 1.8 }}>
                WCSS = Σ Σ ||x - μ<sub>i</sub>||²
              </div>
              <div style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', color: '#6a7f94', marginTop: '4px' }}>
                Minimize within-cluster sum of squares
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '16px' }}>
              {[
                { label: 'Time', value: 'O(n·k·i)' },
                { label: 'Space', value: 'O(n + k)' },
                { label: 'Type', value: 'Unsupervised' },
                { label: 'Convergence', value: 'Guaranteed' },
              ].map((item) => (
                <div key={item.label} style={{ padding: '8px 12px', borderRadius: '8px', background: `${AC}06`, border: `1px solid ${AC}10` }}>
                  <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: '#6a7f94', marginBottom: '2px' }}>
                    {item.label}
                  </div>
                  <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '12px', fontWeight: 700, color: AC }}>
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* K-Means++ & Elbow Method */}
          <div style={{ background: 'rgba(26,28,32,0.6)', border: '1px solid rgba(74,222,128,0.12)', borderRadius: '16px', padding: '28px', backdropFilter: 'blur(12px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(74,222,128,0.1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#4ade80' }}>tips_and_updates</span>
              </div>
              <div>
                <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  Key Techniques
                </h3>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#6a7f94' }}>
                  Making K-Means practical
                </span>
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ fontFamily: 'Sora, sans-serif', fontSize: '13px', fontWeight: 600, color: '#4ade80', marginBottom: '6px' }}>
                K-Means++ Initialization
              </h4>
              <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', lineHeight: 1.7, color: '#7a756e', margin: 0 }}>
                Instead of random centroids, K-Means++ picks the first centroid randomly, then selects
                each subsequent centroid with probability proportional to its squared distance from the
                nearest existing centroid. This spreads initial centroids apart, leading to
                <strong style={{ color: '#4ade80' }}> O(log k) competitive</strong> results vs optimal.
              </p>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ fontFamily: 'Sora, sans-serif', fontSize: '13px', fontWeight: 600, color: '#fbbf24', marginBottom: '6px' }}>
                The Elbow Method
              </h4>
              <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', lineHeight: 1.7, color: '#7a756e', margin: 0 }}>
                To choose the best k, plot WCSS for different values of k. The &ldquo;elbow&rdquo; point —
                where adding more clusters gives diminishing returns — is typically the optimal k.
                The <strong style={{ color: '#fbbf24' }}>Silhouette Score</strong> offers another approach.
              </p>
            </div>

            <div>
              <h4 style={{ fontFamily: 'Sora, sans-serif', fontSize: '13px', fontWeight: 600, color: '#22d3ee', marginBottom: '6px' }}>
                Limitations
              </h4>
              <ul style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', color: '#7a756e', lineHeight: 1.8, paddingLeft: '18px', margin: 0 }}>
                <li>Assumes <strong style={{ color: '#22d3ee' }}>spherical clusters</strong> of similar size</li>
                <li>Sensitive to <strong style={{ color: '#22d3ee' }}>outliers</strong> (centroid pulled away)</li>
                <li>Must <strong style={{ color: '#22d3ee' }}>specify k</strong> in advance</li>
                <li>May converge to local optima — run multiple times</li>
                <li>Struggles with non-convex cluster shapes (try DBSCAN instead)</li>
              </ul>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ═══ USE CASES ═══ */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }} style={{ maxWidth: '1300px', margin: '60px auto 0', padding: '0 48px 80px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '24px', color: '#d7c4a6' }}>deployed_code</span>
          <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '24px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
            Real-World Applications
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {USE_CASES.map((uc, i) => (
            <motion.div key={uc.title}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.6 + i * 0.08 }}
              style={{
                background: 'rgba(26,28,32,0.6)', border: '1px solid rgba(243,223,192,0.08)',
                borderRadius: '14px', padding: '24px', backdropFilter: 'blur(12px)',
                transition: 'all 0.3s ease', cursor: 'default',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = `${uc.color}40`; e.currentTarget.style.boxShadow = `0 8px 32px ${uc.color}15`; e.currentTarget.style.transform = 'translateY(-4px)' }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(243,223,192,0.08)'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: `${uc.color}15`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '22px', color: uc.color }}>{uc.icon}</span>
              </div>
              <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '16px', fontWeight: 600, color: '#e2e2e8', margin: '0 0 8px' }}>{uc.title}</h3>
              <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', lineHeight: 1.65, color: '#7a756e', margin: '0 0 14px' }}>{uc.description}</p>
              <div style={{ padding: '6px 12px', borderRadius: '6px', background: `${uc.color}08`, border: `1px solid ${uc.color}15`, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '14px', color: uc.color }}>insights</span>
                <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '11px', color: uc.color, fontWeight: 700 }}>{uc.stats}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>
    </div>
  )
}

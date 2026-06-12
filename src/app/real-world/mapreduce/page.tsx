'use client'
import { useState, useCallback, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

/* ═══════════════════════════════════════════════════════════
   MAPREDUCE IMPLEMENTATION
   ═══════════════════════════════════════════════════════════ */

interface KVPair {
  key: string
  value: number
}

interface MapReduceResult {
  inputChunks: string[]
  mapOutput: KVPair[][]
  shuffled: Map<string, number[]>
  reduceOutput: KVPair[]
}

type Scenario = 'wordcount' | 'charfreq' | 'domaincount'

function wordCountMapper(text: string): KVPair[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 0)
    .map((word) => ({ key: word, value: 1 }))
}

function charFreqMapper(text: string): KVPair[] {
  return text
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .split('')
    .map((ch) => ({ key: ch, value: 1 }))
}

function domainCountMapper(text: string): KVPair[] {
  const urlRegex = /(?:https?:\/\/)?(?:www\.)?([a-zA-Z0-9-]+\.[a-zA-Z]{2,})/g
  const pairs: KVPair[] = []
  let match
  while ((match = urlRegex.exec(text)) !== null) {
    pairs.push({ key: match[1].toLowerCase(), value: 1 })
  }
  return pairs
}

function runMapReduce(chunks: string[], scenario: Scenario): MapReduceResult {
  const mapper =
    scenario === 'wordcount'
      ? wordCountMapper
      : scenario === 'charfreq'
        ? charFreqMapper
        : domainCountMapper

  // MAP phase
  const mapOutput = chunks.map((chunk) => mapper(chunk))

  // SHUFFLE phase
  const shuffled = new Map<string, number[]>()
  for (const pairs of mapOutput) {
    for (const { key, value } of pairs) {
      if (!shuffled.has(key)) shuffled.set(key, [])
      shuffled.get(key)!.push(value)
    }
  }

  // REDUCE phase
  const reduceOutput: KVPair[] = []
  shuffled.forEach((values, key) => {
    reduceOutput.push({ key, value: values.reduce((a, b) => a + b, 0) })
  })
  reduceOutput.sort((a, b) => b.value - a.value)

  return { inputChunks: chunks, mapOutput, shuffled, reduceOutput }
}

/* ═══════════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════════ */

const AC = '#fbbf24'

const SCENARIOS: Record<Scenario, {
  label: string
  icon: string
  desc: string
  chunks: string[]
}> = {
  wordcount: {
    label: 'Word Count',
    icon: 'text_fields',
    desc: 'Count occurrences of each word across documents',
    chunks: [
      'the quick brown fox jumps over the lazy dog',
      'the dog barked at the fox in the park',
      'a quick brown dog ran over the hill',
    ],
  },
  charfreq: {
    label: 'Character Frequency',
    icon: 'abc',
    desc: 'Count character frequencies across text chunks',
    chunks: [
      'hello world',
      'functional programming',
      'distributed systems',
    ],
  },
  domaincount: {
    label: 'Domain Counter',
    icon: 'language',
    desc: 'Count domain occurrences from URL lists',
    chunks: [
      'https://google.com https://github.com https://google.com',
      'https://stackoverflow.com https://github.com https://google.com',
      'https://github.com https://wikipedia.org https://stackoverflow.com',
    ],
  },
}

type Phase = 'idle' | 'split' | 'map' | 'shuffle' | 'reduce' | 'complete'

const PHASES: { id: Phase; label: string; icon: string; description: string }[] = [
  { id: 'split', label: 'Split', icon: 'content_cut', description: 'Input data is divided into chunks for parallel processing' },
  { id: 'map', label: 'Map', icon: 'transform', description: 'Each chunk is processed by a mapper to emit key-value pairs' },
  { id: 'shuffle', label: 'Shuffle & Sort', icon: 'swap_vert', description: 'Key-value pairs are grouped by key across all mappers' },
  { id: 'reduce', label: 'Reduce', icon: 'compress', description: 'Values for each key are aggregated into final results' },
  { id: 'complete', label: 'Output', icon: 'check_circle', description: 'Final aggregated results are ready' },
]

const USE_CASES = [
  { icon: 'search', title: 'Google Search Index', description: 'Google originally built MapReduce to process and index the entire web. Crawled pages are split across thousands of machines, mapped to extract keywords and links, then reduced to build the inverted index that powers Google Search.', color: '#fbbf24', stats: 'Indexes 100B+ web pages' },
  { icon: 'cloud', title: 'Apache Hadoop & Spark', description: 'Hadoop is the open-source implementation of MapReduce that revolutionized big data. Apache Spark evolved this model with in-memory processing and lazy evaluation, achieving 100× speedups for iterative algorithms.', color: '#4ade80', stats: '80% of Fortune 500 companies' },
  { icon: 'analytics', title: 'Data Analytics', description: 'Facebook, Netflix, and Uber use MapReduce-style systems for analyzing petabytes of user data. Computing daily active users, recommendation models, and surge pricing all rely on distributed Map-Reduce pipelines.', color: '#6EC6FF', stats: '100+ PB processed daily at Meta' },
  { icon: 'model_training', title: 'Machine Learning', description: 'Distributed ML training uses MapReduce principles: data is split across GPUs (map), gradients are computed locally, then aggregated (reduce) to update model weights. This powers training of models like GPT and BERT.', color: '#C8A2FF', stats: 'Powers all large-scale ML' },
]

/* ═══════════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════════ */

export default function MapReducePage() {
  const [scenario, setScenario] = useState<Scenario>('wordcount')
  const [chunks, setChunks] = useState(SCENARIOS.wordcount.chunks)
  const [result, setResult] = useState<MapReduceResult | null>(null)
  const [currentPhase, setCurrentPhase] = useState<Phase>('idle')
  const [isRunning, setIsRunning] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const loadScenario = useCallback(
    (s: Scenario) => {
      if (isRunning) return
      setScenario(s)
      setChunks(SCENARIOS[s].chunks)
      setResult(null)
      setCurrentPhase('idle')
    },
    [isRunning],
  )

  const runPipeline = useCallback(() => {
    if (isRunning) return
    const r = runMapReduce(chunks, scenario)
    setResult(r)
    setIsRunning(true)
    setCurrentPhase('idle')

    const phases: Phase[] = ['split', 'map', 'shuffle', 'reduce', 'complete']
    let idx = 0
    timerRef.current = setInterval(() => {
      setCurrentPhase(phases[idx])
      idx++
      if (idx >= phases.length) {
        if (timerRef.current) clearInterval(timerRef.current)
        setIsRunning(false)
      }
    }, 1000)
  }, [isRunning, chunks, scenario])

  const phaseIndex = PHASES.findIndex((p) => p.id === currentPhase)
  const nodeColors = ['#fbbf24', '#4ade80', '#22d3ee']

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
          <span className="material-symbols-outlined" style={{ fontSize: '36px', color: AC, marginTop: '2px' }}>cloud_sync</span>
          <div>
            <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: '32px', fontWeight: 600, color: '#e2e2e8', margin: 0, letterSpacing: '-0.02em' }}>
              MapReduce
            </h1>
            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '15px', color: '#988f85', margin: '6px 0 0', lineHeight: 1.6 }}>
              Interactive distributed computing &mdash; watch data flow through Map, Shuffle, and Reduce phases
              as worker nodes process data chunks in parallel.
            </p>
          </div>
        </div>
      </motion.section>

      {/* ═══ PIPELINE PHASES ═══ */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
        style={{ maxWidth: '1300px', margin: '28px auto 0', padding: '0 48px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0',
          background: 'rgba(12, 14, 18, 0.9)', borderRadius: '12px',
          border: `1px solid ${AC}15`, overflow: 'hidden',
        }}>
          {PHASES.map((phase, i) => {
            const isActive = phaseIndex >= i
            const isCurrent = currentPhase === phase.id
            return (
              <div key={phase.id} style={{
                flex: 1, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '8px',
                borderRight: i < PHASES.length - 1 ? `1px solid ${AC}10` : 'none',
                background: isCurrent ? `${AC}10` : 'transparent',
                transition: 'background 0.3s',
              }}>
                <motion.div
                  animate={{ scale: isCurrent ? [1, 1.2, 1] : 1 }}
                  transition={{ duration: 0.4 }}
                  style={{
                    width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
                    background: isActive ? `${AC}20` : 'rgba(255,255,255,0.03)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                  <span className="material-symbols-outlined"
                    style={{ fontSize: '16px', color: isActive ? AC : '#4c463d' }}>
                    {isActive ? phase.icon : 'radio_button_unchecked'}
                  </span>
                </motion.div>
                <div>
                  <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', fontWeight: 600,
                    letterSpacing: '0.1em', textTransform: 'uppercase' as const,
                    color: isActive ? AC : '#4c463d' }}>
                    {phase.label}
                  </div>
                  <div style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '10px', color: isActive ? '#988f85' : '#333539' }}>
                    {phase.description.slice(0, 40)}...
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </motion.div>

      {/* ═══ INPUT & CONTROLS ═══ */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }} style={{ maxWidth: '1300px', margin: '24px auto 0', padding: '0 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '24px' }}>
          {/* Input Documents */}
          <div style={{
            background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}15`,
            borderRadius: '16px', padding: '28px', position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
              background: `linear-gradient(90deg, transparent, ${AC}, transparent)`, opacity: 0.4 }} />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap' as const, gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>description</span>
                <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  Input Documents
                </h2>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                {(Object.keys(SCENARIOS) as Scenario[]).map((s) => (
                  <button key={s} onClick={() => loadScenario(s)}
                    style={{
                      fontFamily: 'Sora, sans-serif', fontSize: '11px', fontWeight: 500, padding: '5px 12px',
                      borderRadius: '6px', border: scenario === s ? `1px solid ${AC}40` : '1px solid rgba(243,223,192,0.08)',
                      background: scenario === s ? `${AC}15` : 'rgba(26,28,32,0.6)',
                      color: scenario === s ? AC : '#988f85', cursor: 'pointer', transition: 'all 0.2s',
                      display: 'flex', alignItems: 'center', gap: '4px',
                    }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>{SCENARIOS[s].icon}</span>
                    {SCENARIOS[s].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Data Chunks */}
            <div style={{ display: 'flex', flexDirection: 'column' as const, gap: '10px', marginBottom: '20px' }}>
              {chunks.map((chunk, i) => (
                <motion.div key={i}
                  animate={{
                    borderColor: currentPhase === 'split' || (phaseIndex >= 0 && currentPhase !== 'idle') ? `${nodeColors[i % nodeColors.length]}40` : `${AC}12`,
                    boxShadow: currentPhase === 'split' ? `0 0 12px ${nodeColors[i % nodeColors.length]}20` : 'none',
                  }}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '14px',
                    borderRadius: '10px', background: `${nodeColors[i % nodeColors.length]}05`,
                    border: `1px solid ${AC}12`, transition: 'all 0.3s',
                  }}>
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0,
                    background: `${nodeColors[i % nodeColors.length]}15`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <span className="material-symbols-outlined"
                      style={{ fontSize: '16px', color: nodeColors[i % nodeColors.length] }}>
                      storage
                    </span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', fontWeight: 600,
                      letterSpacing: '0.1em', textTransform: 'uppercase' as const,
                      color: nodeColors[i % nodeColors.length], marginBottom: '4px' }}>
                      Node {i + 1}
                    </div>
                    <textarea
                      value={chunk}
                      onChange={(e) => {
                        if (isRunning) return
                        setChunks((prev) => {
                          const next = [...prev]
                          next[i] = e.target.value
                          return next
                        })
                        setResult(null)
                        setCurrentPhase('idle')
                      }}
                      rows={2}
                      style={{
                        width: '100%', fontFamily: 'Space Mono, monospace', fontSize: '12px',
                        background: 'transparent', border: 'none', color: '#cfc5b9',
                        resize: 'none', outline: 'none', lineHeight: 1.5,
                      }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>

            <button onClick={runPipeline} disabled={isRunning}
              style={{
                fontFamily: 'Sora, sans-serif', fontSize: '13px', fontWeight: 600, padding: '10px 24px',
                borderRadius: '10px', border: 'none',
                background: isRunning ? `${AC}30` : `linear-gradient(135deg, ${AC}, #f59e0b)`,
                color: isRunning ? AC : '#0a0c10',
                cursor: isRunning ? 'default' : 'pointer',
                transition: 'all 0.25s', display: 'flex', alignItems: 'center', gap: '6px',
                boxShadow: isRunning ? 'none' : `0 4px 20px ${AC}40`,
              }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                {isRunning ? 'hourglass_top' : 'play_arrow'}
              </span>
              {isRunning ? 'Processing...' : 'Run MapReduce'}
            </button>
          </div>

          {/* Pipeline Visualization */}
          <div style={{
            background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}15`,
            borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column' as const,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>account_tree</span>
              <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '16px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                Pipeline Flow
              </h2>
            </div>

            <svg viewBox="0 0 320 400" style={{ width: '100%', flex: 1 }}>
              {/* Input docs */}
              {chunks.map((_, i) => {
                const x = 40 + i * 90
                const isActive = phaseIndex >= 0
                return (
                  <motion.g key={`input-${i}`}
                    animate={{ opacity: isActive ? 1 : 0.3 }}
                    transition={{ duration: 0.3 }}>
                    <rect x={x} y={10} width={60} height={30} rx={6}
                      fill={`${nodeColors[i % nodeColors.length]}15`}
                      stroke={`${nodeColors[i % nodeColors.length]}40`} strokeWidth={1.5} />
                    <text x={x + 30} y={29} textAnchor="middle"
                      fill={nodeColors[i % nodeColors.length]} fontSize="9" fontFamily="Space Mono, monospace" fontWeight="700">
                      DOC {i + 1}
                    </text>
                  </motion.g>
                )
              })}

              {/* Arrows: input → map */}
              {chunks.map((_, i) => (
                <motion.line key={`a1-${i}`}
                  x1={70 + i * 90} y1={40} x2={70 + i * 90} y2={70}
                  stroke={`${AC}25`} strokeWidth={1.5}
                  animate={{ opacity: phaseIndex >= 1 ? 1 : 0.15 }}
                />
              ))}

              {/* Map boxes */}
              {chunks.map((_, i) => {
                const x = 40 + i * 90
                const isActive = phaseIndex >= 1
                return (
                  <motion.g key={`map-${i}`}
                    animate={{ opacity: isActive ? 1 : 0.2, scale: isActive && currentPhase === 'map' ? 1.05 : 1 }}
                    style={{ transformOrigin: `${x + 30}px 85px` }}>
                    <rect x={x} y={70} width={60} height={30} rx={6}
                      fill={isActive ? `${AC}20` : `${AC}08`}
                      stroke={isActive ? AC : `${AC}20`} strokeWidth={isActive ? 2 : 1} />
                    <text x={x + 30} y={89} textAnchor="middle"
                      fill={isActive ? AC : `${AC}40`} fontSize="9" fontFamily="Space Mono, monospace" fontWeight="700">
                      MAP
                    </text>
                  </motion.g>
                )
              })}

              {/* Arrows: map → shuffle */}
              {chunks.map((_, i) => (
                <motion.line key={`a2-${i}`}
                  x1={70 + i * 90} y1={100} x2={160} y2={150}
                  stroke={`${AC}25`} strokeWidth={1.5}
                  animate={{ opacity: phaseIndex >= 2 ? 1 : 0.15 }}
                />
              ))}

              {/* Shuffle box */}
              <motion.g animate={{ opacity: phaseIndex >= 2 ? 1 : 0.2, scale: currentPhase === 'shuffle' ? 1.05 : 1 }}
                style={{ transformOrigin: '160px 175px' }}>
                <rect x={100} y={150} width={120} height={40} rx={8}
                  fill={phaseIndex >= 2 ? 'rgba(110,198,255,0.15)' : 'rgba(110,198,255,0.05)'}
                  stroke={phaseIndex >= 2 ? '#6EC6FF' : 'rgba(110,198,255,0.15)'} strokeWidth={phaseIndex >= 2 ? 2 : 1} />
                <text x={160} y={174} textAnchor="middle"
                  fill={phaseIndex >= 2 ? '#6EC6FF' : 'rgba(110,198,255,0.3)'} fontSize="10" fontFamily="Space Mono, monospace" fontWeight="700">
                  SHUFFLE &amp; SORT
                </text>
              </motion.g>

              {/* Arrow: shuffle → reduce */}
              <motion.line x1={160} y1={190} x2={160} y2={230}
                stroke={`${AC}25`} strokeWidth={1.5}
                animate={{ opacity: phaseIndex >= 3 ? 1 : 0.15 }}
              />

              {/* Reduce box */}
              <motion.g animate={{ opacity: phaseIndex >= 3 ? 1 : 0.2, scale: currentPhase === 'reduce' ? 1.05 : 1 }}
                style={{ transformOrigin: '160px 255px' }}>
                <rect x={110} y={230} width={100} height={50} rx={10}
                  fill={phaseIndex >= 3 ? `${AC}20` : `${AC}08`}
                  stroke={phaseIndex >= 3 ? AC : `${AC}20`} strokeWidth={phaseIndex >= 3 ? 2 : 1} />
                <text x={160} y={252} textAnchor="middle"
                  fill={phaseIndex >= 3 ? AC : `${AC}40`} fontSize="10" fontFamily="Space Mono, monospace" fontWeight="700">
                  REDUCE
                </text>
                <text x={160} y={270} textAnchor="middle"
                  fill={phaseIndex >= 3 ? `${AC}60` : `${AC}20`} fontSize="18" fontFamily="Sora, sans-serif" fontWeight="700">
                  Σ
                </text>
              </motion.g>

              {/* Arrow: reduce → output */}
              <motion.line x1={160} y1={280} x2={160} y2={310}
                stroke={`${AC}25`} strokeWidth={1.5}
                animate={{ opacity: phaseIndex >= 4 ? 1 : 0.15 }}
              />

              {/* Output */}
              <motion.g animate={{ opacity: phaseIndex >= 4 ? 1 : 0.2 }}>
                <rect x={110} y={310} width={100} height={35} rx={8}
                  fill={phaseIndex >= 4 ? 'rgba(74,222,128,0.15)' : 'rgba(74,222,128,0.05)'}
                  stroke={phaseIndex >= 4 ? '#4ade80' : 'rgba(74,222,128,0.15)'} strokeWidth={phaseIndex >= 4 ? 2 : 1} />
                <text x={160} y={332} textAnchor="middle"
                  fill={phaseIndex >= 4 ? '#4ade80' : 'rgba(74,222,128,0.3)'} fontSize="10" fontFamily="Space Mono, monospace" fontWeight="700">
                  OUTPUT
                </text>
              </motion.g>

              {/* Animated particle when running */}
              {isRunning && (
                <motion.circle r={4} fill={AC}
                  animate={{
                    cx: [70, 70, 160, 160, 160],
                    cy: [25, 85, 170, 255, 327],
                  }}
                  transition={{ duration: 4, ease: 'easeInOut' }}
                  opacity={0.8}
                />
              )}
            </svg>
          </div>
        </div>
      </motion.div>

      {/* ═══ MAP OUTPUT ═══ */}
      {result && phaseIndex >= 1 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          style={{ maxWidth: '1300px', margin: '24px auto 0', padding: '0 48px' }}>
          <div style={{
            background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}15`,
            borderRadius: '16px', padding: '28px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>transform</span>
              <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                Map Output &mdash; Key-Value Pairs
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${chunks.length}, 1fr)`, gap: '16px' }}>
              {result.mapOutput.map((pairs, i) => (
                <div key={i} style={{
                  padding: '14px', borderRadius: '10px', background: `${nodeColors[i % nodeColors.length]}05`,
                  border: `1px solid ${nodeColors[i % nodeColors.length]}15`,
                }}>
                  <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', fontWeight: 600,
                    letterSpacing: '0.1em', textTransform: 'uppercase' as const,
                    color: nodeColors[i % nodeColors.length], marginBottom: '10px' }}>
                    Mapper {i + 1} ({pairs.length} pairs)
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: '4px', maxHeight: '120px', overflow: 'auto' }}>
                    {pairs.slice(0, 20).map((p, j) => (
                      <motion.span key={j}
                        initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: j * 0.02 }}
                        style={{
                          fontFamily: 'Space Mono, monospace', fontSize: '10px',
                          padding: '2px 6px', borderRadius: '4px',
                          background: `${nodeColors[i % nodeColors.length]}10`,
                          color: nodeColors[i % nodeColors.length],
                        }}>
                        ({p.key}, {p.value})
                      </motion.span>
                    ))}
                    {pairs.length > 20 && (
                      <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '10px', color: '#6a7f94' }}>
                        +{pairs.length - 20} more
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* ═══ REDUCE OUTPUT ═══ */}
      {result && phaseIndex >= 4 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          style={{ maxWidth: '1300px', margin: '24px auto 0', padding: '0 48px' }}>
          <div style={{
            background: 'rgba(12, 14, 18, 0.9)', border: '1px solid rgba(74,222,128,0.15)',
            borderRadius: '16px', padding: '28px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#4ade80' }}>check_circle</span>
              <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                Final Results
              </h2>
              <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '11px', color: '#6a7f94', marginLeft: 'auto' }}>
                {result.reduceOutput.length} unique keys
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: '8px' }}>
              {result.reduceOutput.slice(0, 30).map((pair, i) => {
                const maxVal = result.reduceOutput[0]?.value || 1
                const intensity = 0.15 + (pair.value / maxVal) * 0.6
                return (
                  <motion.div key={pair.key}
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    style={{
                      padding: '8px 14px', borderRadius: '8px',
                      background: `rgba(74,222,128,${intensity * 0.15})`,
                      border: `1px solid rgba(74,222,128,${intensity * 0.4})`,
                      display: 'flex', alignItems: 'center', gap: '8px',
                    }}>
                    <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '13px', fontWeight: 700, color: '#4ade80' }}>
                      &quot;{pair.key}&quot;
                    </span>
                    <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '16px', fontWeight: 700, color: '#e2e2e8' }}>
                      {pair.value}
                    </span>
                  </motion.div>
                )
              })}
            </div>

            {/* Stats */}
            <div style={{ marginTop: '20px', display: 'flex', gap: '12px' }}>
              {[
                { label: 'Total Pairs Mapped', value: result.mapOutput.reduce((sum, arr) => sum + arr.length, 0).toString(), color: AC },
                { label: 'Unique Keys', value: result.reduceOutput.length.toString(), color: '#6EC6FF' },
                { label: 'Workers Used', value: chunks.length.toString(), color: '#4ade80' },
              ].map((stat) => (
                <div key={stat.label} style={{
                  padding: '10px 16px', borderRadius: '8px', background: `${stat.color}06`,
                  border: `1px solid ${stat.color}12`,
                }}>
                  <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '9px', letterSpacing: '0.12em',
                    textTransform: 'uppercase' as const, color: '#6a7f94', marginBottom: '2px' }}>
                    {stat.label}
                  </div>
                  <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '18px', fontWeight: 700, color: stat.color }}>
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* ═══ HOW IT WORKS ═══ */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }} style={{ maxWidth: '1300px', margin: '48px auto 0', padding: '0 48px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '24px', color: '#d7c4a6' }}>school</span>
          <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '24px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
            How MapReduce Works
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '24px' }}>
          <div style={{ background: 'rgba(26,28,32,0.6)', border: `1px solid ${AC}18`, borderRadius: '16px', padding: '28px', backdropFilter: 'blur(12px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${AC}15`,
                display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>architecture</span>
              </div>
              <div>
                <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  The Programming Model
                </h3>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#6a7f94' }}>
                  Jeffrey Dean &amp; Sanjay Ghemawat &mdash; 2004
                </span>
              </div>
            </div>

            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '14px', lineHeight: 1.7, color: '#988f85', margin: '0 0 16px' }}>
              MapReduce is a programming model for processing massive datasets in parallel across clusters
              of commodity hardware. The programmer only needs to define two functions: Map and Reduce.
              The framework handles distribution, fault tolerance, and load balancing.
            </p>

            <div style={{ margin: '16px 0' }}>
              <h4 style={{ fontFamily: 'Sora, sans-serif', fontSize: '12px', fontWeight: 600, color: AC,
                letterSpacing: '0.08em', textTransform: 'uppercase' as const, marginBottom: '10px' }}>
                Core Phases
              </h4>
              <ol style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', color: '#7a756e', lineHeight: 1.8, paddingLeft: '18px', margin: 0 }}>
                <li><strong style={{ color: AC }}>Split</strong>: Input data is divided into fixed-size chunks</li>
                <li><strong style={{ color: AC }}>Map</strong>: Each chunk is processed to emit (key, value) pairs</li>
                <li><strong style={{ color: '#6EC6FF' }}>Shuffle</strong>: Pairs are grouped by key across all nodes</li>
                <li><strong style={{ color: '#4ade80' }}>Reduce</strong>: Values for each key are aggregated</li>
              </ol>
            </div>

            <div style={{
              padding: '14px', borderRadius: '10px', background: `${AC}06`, border: `1px solid ${AC}12`, marginTop: '16px',
            }}>
              <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '12px', color: AC, lineHeight: 1.8 }}>
                map(key, value) → [(k2, v2)]<br />
                reduce(k2, [v2]) → [(k3, v3)]
              </div>
            </div>
          </div>

          <div style={{ background: 'rgba(26,28,32,0.6)', border: '1px solid rgba(74,222,128,0.12)', borderRadius: '16px', padding: '28px', backdropFilter: 'blur(12px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(74,222,128,0.1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#4ade80' }}>shield</span>
              </div>
              <div>
                <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  Fault Tolerance
                </h3>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#6a7f94' }}>
                  Designed for commodity hardware
                </span>
              </div>
            </div>

            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '14px', lineHeight: 1.7, color: '#988f85', margin: '0 0 16px' }}>
              MapReduce was designed to run on thousands of cheap machines where failures are expected.
              It automatically handles node failures, data replication, and work redistribution.
            </p>

            <ul style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', color: '#7a756e', lineHeight: 1.8, paddingLeft: '18px', margin: 0 }}>
              <li>Worker heartbeats monitor node health</li>
              <li>Failed tasks are automatically reassigned</li>
              <li>Input data is replicated across nodes (HDFS)</li>
              <li>Map outputs are written to local disk for resilience</li>
              <li>Stragglers are mitigated with speculative execution</li>
            </ul>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '16px' }}>
              {[
                { label: 'Scale', value: '10,000+ nodes' },
                { label: 'Data', value: 'Petabyte+' },
                { label: 'Throughput', value: 'TB/s' },
                { label: 'Latency', value: 'Minutes-Hours' },
              ].map((item) => (
                <div key={item.label} style={{ padding: '8px 12px', borderRadius: '8px', background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.1)' }}>
                  <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: '#6a7f94', marginBottom: '2px' }}>
                    {item.label}
                  </div>
                  <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '12px', fontWeight: 700, color: '#4ade80' }}>
                    {item.value}
                  </div>
                </div>
              ))}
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

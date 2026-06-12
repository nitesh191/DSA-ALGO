'use client'
import { useState, useCallback, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

/* ═══════════════════════════════════════════════════════════
   BLOOM FILTER IMPLEMENTATION
   ═══════════════════════════════════════════════════════════ */

function hashFn(str: string, seed: number, size: number): number {
  let hash = seed
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) & 0x7fffffff
  }
  return hash % size
}

interface BloomFilter {
  bits: boolean[]
  size: number
  hashCount: number
  seeds: number[]
  insertedItems: string[]
}

function createBloomFilter(size: number, hashCount: number): BloomFilter {
  const seeds = Array.from({ length: hashCount }, (_, i) => 7 + i * 31)
  return {
    bits: new Array(size).fill(false),
    size,
    hashCount,
    seeds,
    insertedItems: [],
  }
}

function insertItem(bf: BloomFilter, item: string): { newBf: BloomFilter; positions: number[] } {
  const positions: number[] = []
  const newBits = [...bf.bits]
  for (const seed of bf.seeds) {
    const pos = hashFn(item, seed, bf.size)
    positions.push(pos)
    newBits[pos] = true
  }
  return {
    newBf: { ...bf, bits: newBits, insertedItems: [...bf.insertedItems, item] },
    positions,
  }
}

function queryItem(bf: BloomFilter, item: string): { positions: number[]; mightExist: boolean } {
  const positions: number[] = []
  let allSet = true
  for (const seed of bf.seeds) {
    const pos = hashFn(item, seed, bf.size)
    positions.push(pos)
    if (!bf.bits[pos]) allSet = false
  }
  return { positions, mightExist: allSet }
}

function falsePositiveRate(size: number, hashCount: number, itemCount: number): number {
  if (itemCount === 0) return 0
  return Math.pow(1 - Math.exp((-hashCount * itemCount) / size), hashCount)
}

/* ═══════════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════════ */

const AC = '#f472b6'

const EXAMPLE_ITEMS = [
  'google.com', 'github.com', 'malware.evil', 'phishing.bad',
  'stackoverflow.com', 'facebook.com', 'virus.net', 'trojan.xyz',
]

const TEST_ITEMS = [
  { item: 'google.com', expected: 'inserted' },
  { item: 'malware.evil', expected: 'inserted' },
  { item: 'wikipedia.org', expected: 'not inserted' },
  { item: 'amazon.com', expected: 'not inserted' },
  { item: 'phishing.bad', expected: 'inserted' },
  { item: 'clean-site.org', expected: 'not inserted' },
]

const USE_CASES = [
  { icon: 'security', title: 'Chrome Safe Browsing', description: 'Google Chrome uses Bloom filters to quickly check if a URL might be malicious before making a network request to the full database. This allows checking millions of URLs locally with minimal memory, protecting 4+ billion devices.', color: '#f472b6', stats: '4B+ devices protected' },
  { icon: 'database', title: 'Database Optimization', description: 'Apache Cassandra, HBase, and LevelDB use Bloom filters to avoid expensive disk reads. Before reading an SSTable, the filter checks if the requested key might exist, saving 90%+ of unnecessary I/O operations.', color: '#22d3ee', stats: '90% fewer disk reads' },
  { icon: 'mail', title: 'Spam Filtering', description: 'Email servers use Bloom filters to maintain a set of known spam sender addresses and patterns. Checking incoming emails against millions of known spam signatures in constant time with minimal memory usage.', color: '#4ade80', stats: '45% of all email is spam' },
  { icon: 'dns', title: 'CDN & Caching', description: 'Akamai and Cloudflare use Bloom filters to decide what content to cache. Before caching an item, the filter checks if it has been requested before — only items requested twice or more are cached, preventing cache pollution.', color: '#fbbf24', stats: '30% of web traffic via CDNs' },
]

/* ═══════════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════════ */

export default function BloomFilterPage() {
  const [filterSize, setFilterSize] = useState(32)
  const [hashCount, setHashCount] = useState(3)
  const [bf, setBf] = useState(() => createBloomFilter(32, 3))

  const [insertInput, setInsertInput] = useState('')
  const [queryInput, setQueryInput] = useState('')
  const [lastInsertPositions, setLastInsertPositions] = useState<number[]>([])
  const [lastQueryPositions, setLastQueryPositions] = useState<number[]>([])
  const [lastQueryResult, setLastQueryResult] = useState<boolean | null>(null)
  const [isActualMember, setIsActualMember] = useState<boolean | null>(null)

  const [isInserting, setIsInserting] = useState(false)
  const [isQuerying, setIsQuerying] = useState(false)
  const [autoInsertIdx, setAutoInsertIdx] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  // Reset filter when size or hash count changes
  const resetFilter = useCallback(() => {
    setBf(createBloomFilter(filterSize, hashCount))
    setLastInsertPositions([])
    setLastQueryPositions([])
    setLastQueryResult(null)
    setIsActualMember(null)
    setAutoInsertIdx(0)
  }, [filterSize, hashCount])

  const handleInsert = useCallback(
    (item: string) => {
      if (!item.trim() || isInserting) return
      setIsInserting(true)
      setLastQueryPositions([])
      setLastQueryResult(null)
      setIsActualMember(null)
      const { newBf, positions } = insertItem(bf, item.trim())
      setLastInsertPositions(positions)
      setBf(newBf)
      setInsertInput('')
      setTimeout(() => setIsInserting(false), 400)
    },
    [bf, isInserting],
  )

  const handleQuery = useCallback(
    (item: string) => {
      if (!item.trim() || isQuerying) return
      setIsQuerying(true)
      setLastInsertPositions([])
      const { positions, mightExist } = queryItem(bf, item.trim())
      setLastQueryPositions(positions)
      setLastQueryResult(mightExist)
      setIsActualMember(bf.insertedItems.includes(item.trim()))
      setQueryInput('')
      setTimeout(() => setIsQuerying(false), 400)
    },
    [bf, isQuerying],
  )

  const autoInsertDemo = useCallback(() => {
    if (isInserting) return
    setAutoInsertIdx(0)
    const freshBf = createBloomFilter(filterSize, hashCount)
    setBf(freshBf)
    setLastInsertPositions([])
    setLastQueryPositions([])
    setLastQueryResult(null)
    setIsActualMember(null)

    let idx = 0
    let currentBf = freshBf
    timerRef.current = setInterval(() => {
      if (idx >= EXAMPLE_ITEMS.length) {
        if (timerRef.current) clearInterval(timerRef.current)
        return
      }
      const { newBf, positions } = insertItem(currentBf, EXAMPLE_ITEMS[idx])
      currentBf = newBf
      setBf(newBf)
      setLastInsertPositions(positions)
      setAutoInsertIdx(idx + 1)
      idx++
    }, 600)
  }, [isInserting, filterSize, hashCount])

  // Computed stats
  const fillCount = bf.bits.filter(Boolean).length
  const fillRatio = (fillCount / bf.size * 100).toFixed(1)
  const fpRate = (falsePositiveRate(bf.size, bf.hashCount, bf.insertedItems.length) * 100).toFixed(2)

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
          <span className="material-symbols-outlined" style={{ fontSize: '36px', color: AC, marginTop: '2px' }}>filter_alt</span>
          <div>
            <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: '32px', fontWeight: 600, color: '#e2e2e8', margin: 0, letterSpacing: '-0.02em' }}>
              Bloom Filters
            </h1>
            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '15px', color: '#988f85', margin: '6px 0 0', lineHeight: 1.6 }}>
              Interactive probabilistic data structure &mdash; insert items, query membership,
              and observe false positives in action. Tune the filter parameters to see the trade-offs.
            </p>
          </div>
        </div>
      </motion.section>

      {/* ═══ BIT ARRAY VISUALIZATION ═══ */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
        style={{ maxWidth: '1300px', margin: '28px auto 0', padding: '0 48px' }}>
        <div style={{
          background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}20`,
          borderRadius: '16px', padding: '28px', position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
            background: `linear-gradient(90deg, transparent, ${AC}, transparent)`, opacity: 0.4 }} />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap' as const, gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>memory</span>
              <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                Bit Array
              </h2>
              <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '11px', color: '#6a7f94' }}>
                m = {bf.size} bits · k = {bf.hashCount} hashes
              </span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={autoInsertDemo}
                style={{
                  fontFamily: 'Sora, sans-serif', fontSize: '11px', fontWeight: 600, padding: '6px 14px',
                  borderRadius: '6px', border: `1px solid ${AC}30`, background: `${AC}10`,
                  color: AC, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px',
                }}>
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>auto_fix_high</span>
                Auto Demo
              </button>
              <button onClick={resetFilter}
                style={{
                  fontFamily: 'Sora, sans-serif', fontSize: '11px', fontWeight: 600, padding: '6px 14px',
                  borderRadius: '6px', border: '1px solid rgba(243,223,192,0.08)', background: 'rgba(26,28,32,0.6)',
                  color: '#988f85', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px',
                }}>
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>restart_alt</span>
                Reset
              </button>
            </div>
          </div>

          {/* Bit array grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${Math.min(bf.size, 32)}, 1fr)`,
            gap: '4px', marginBottom: '20px',
          }}>
            {bf.bits.map((bit, i) => {
              const isInsertHighlight = lastInsertPositions.includes(i)
              const isQueryHighlight = lastQueryPositions.includes(i)
              return (
                <motion.div key={i}
                  animate={{
                    scale: isInsertHighlight || isQueryHighlight ? [1, 1.3, 1] : 1,
                    boxShadow: isInsertHighlight
                      ? `0 0 12px ${AC}60`
                      : isQueryHighlight
                        ? lastQueryResult
                          ? '0 0 12px rgba(74,222,128,0.6)'
                          : '0 0 12px rgba(248,113,113,0.6)'
                        : 'none',
                  }}
                  transition={{ duration: 0.3 }}
                  style={{
                    aspectRatio: '1',
                    borderRadius: '4px',
                    background: bit
                      ? isInsertHighlight
                        ? `${AC}80`
                        : isQueryHighlight
                          ? lastQueryResult ? 'rgba(74,222,128,0.6)' : 'rgba(248,113,113,0.6)'
                          : `${AC}40`
                      : isQueryHighlight
                        ? 'rgba(248,113,113,0.3)'
                        : 'rgba(244,114,182,0.06)',
                    border: `1px solid ${
                      bit
                        ? isInsertHighlight ? AC : isQueryHighlight ? (lastQueryResult ? '#4ade80' : '#f87171') : `${AC}40`
                        : isQueryHighlight ? 'rgba(248,113,113,0.4)' : `${AC}12`
                    }`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'background 0.3s, border-color 0.3s',
                  }}>
                  <span style={{
                    fontFamily: 'Space Mono, monospace', fontSize: '9px', fontWeight: 700,
                    color: bit ? '#fff' : `${AC}30`,
                  }}>
                    {bit ? '1' : '0'}
                  </span>
                </motion.div>
              )
            })}
          </div>

          {/* Index labels */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '9px', color: '#6a7f94' }}>0</span>
            <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '9px', color: '#6a7f94' }}>{bf.size - 1}</span>
          </div>

          {/* Last operation info */}
          {lastQueryResult !== null && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              style={{
                padding: '12px 16px', borderRadius: '10px',
                background: lastQueryResult
                  ? isActualMember
                    ? 'rgba(74,222,128,0.08)'
                    : 'rgba(251,191,36,0.08)'
                  : 'rgba(248,113,113,0.08)',
                border: `1px solid ${
                  lastQueryResult
                    ? isActualMember ? 'rgba(74,222,128,0.2)' : 'rgba(251,191,36,0.2)'
                    : 'rgba(248,113,113,0.2)'
                }`,
                display: 'flex', alignItems: 'center', gap: '10px',
              }}>
              <span className="material-symbols-outlined" style={{
                fontSize: '20px',
                color: lastQueryResult
                  ? isActualMember ? '#4ade80' : '#fbbf24'
                  : '#f87171',
              }}>
                {lastQueryResult
                  ? isActualMember ? 'check_circle' : 'warning'
                  : 'cancel'}
              </span>
              <div>
                <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '13px', fontWeight: 600,
                  color: lastQueryResult
                    ? isActualMember ? '#4ade80' : '#fbbf24'
                    : '#f87171',
                }}>
                  {lastQueryResult
                    ? isActualMember
                      ? 'TRUE POSITIVE — Item is in the filter'
                      : 'FALSE POSITIVE — Item is NOT actually in the filter!'
                    : 'DEFINITELY NOT in the filter'}
                </span>
                <div style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', color: '#6a7f94', marginTop: '2px' }}>
                  Hash positions: [{lastQueryPositions.join(', ')}]
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* ═══ CONTROLS ═══ */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }} style={{ maxWidth: '1300px', margin: '24px auto 0', padding: '0 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 320px', gap: '24px' }}>
          {/* Insert */}
          <div style={{
            background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}15`,
            borderRadius: '16px', padding: '24px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>add_circle</span>
              <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '16px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                Insert Item
              </h2>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
              <input type="text" value={insertInput}
                onChange={(e) => setInsertInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleInsert(insertInput)}
                placeholder="Type an item..."
                style={{
                  fontFamily: 'Space Mono, monospace', fontSize: '13px', fontWeight: 700,
                  padding: '10px 14px', borderRadius: '8px', border: `1px solid ${AC}25`,
                  background: `${AC}06`, color: '#e2e2e8', flex: 1,
                  outline: 'none', transition: 'border-color 0.2s',
                }}
                onFocus={(e) => (e.target.style.borderColor = `${AC}50`)}
                onBlur={(e) => (e.target.style.borderColor = `${AC}25`)}
              />
              <button onClick={() => handleInsert(insertInput)} disabled={!insertInput.trim()}
                style={{
                  fontFamily: 'Sora, sans-serif', fontSize: '12px', fontWeight: 600, padding: '10px 16px',
                  borderRadius: '8px', border: 'none',
                  background: insertInput.trim() ? `linear-gradient(135deg, ${AC}, #ec4899)` : `${AC}20`,
                  color: insertInput.trim() ? '#0a0c10' : `${AC}60`,
                  cursor: insertInput.trim() ? 'pointer' : 'default',
                }}>
                Insert
              </button>
            </div>

            {/* Quick insert buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: '4px' }}>
              {EXAMPLE_ITEMS.slice(0, 4).map((item) => (
                <button key={item} onClick={() => handleInsert(item)}
                  disabled={bf.insertedItems.includes(item)}
                  style={{
                    fontFamily: 'Space Mono, monospace', fontSize: '10px', padding: '4px 8px',
                    borderRadius: '4px',
                    border: `1px solid ${bf.insertedItems.includes(item) ? 'rgba(74,222,128,0.2)' : `${AC}20`}`,
                    background: bf.insertedItems.includes(item) ? 'rgba(74,222,128,0.06)' : `${AC}06`,
                    color: bf.insertedItems.includes(item) ? '#4ade80' : AC,
                    cursor: bf.insertedItems.includes(item) ? 'default' : 'pointer',
                    opacity: bf.insertedItems.includes(item) ? 0.6 : 1,
                  }}>
                  {item} {bf.insertedItems.includes(item) ? '✓' : ''}
                </button>
              ))}
            </div>
          </div>

          {/* Query */}
          <div style={{
            background: 'rgba(12, 14, 18, 0.9)', border: '1px solid rgba(110,198,255,0.15)',
            borderRadius: '16px', padding: '24px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#6EC6FF' }}>search</span>
              <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '16px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                Query Item
              </h2>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
              <input type="text" value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleQuery(queryInput)}
                placeholder="Check membership..."
                style={{
                  fontFamily: 'Space Mono, monospace', fontSize: '13px', fontWeight: 700,
                  padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(110,198,255,0.25)',
                  background: 'rgba(110,198,255,0.06)', color: '#e2e2e8', flex: 1,
                  outline: 'none', transition: 'border-color 0.2s',
                }}
                onFocus={(e) => (e.target.style.borderColor = 'rgba(110,198,255,0.5)')}
                onBlur={(e) => (e.target.style.borderColor = 'rgba(110,198,255,0.25)')}
              />
              <button onClick={() => handleQuery(queryInput)} disabled={!queryInput.trim()}
                style={{
                  fontFamily: 'Sora, sans-serif', fontSize: '12px', fontWeight: 600, padding: '10px 16px',
                  borderRadius: '8px', border: 'none',
                  background: queryInput.trim() ? 'linear-gradient(135deg, #6EC6FF, #38bdf8)' : 'rgba(110,198,255,0.2)',
                  color: queryInput.trim() ? '#0a0c10' : 'rgba(110,198,255,0.6)',
                  cursor: queryInput.trim() ? 'pointer' : 'default',
                }}>
                Query
              </button>
            </div>

            {/* Test items */}
            <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: '4px' }}>
              {TEST_ITEMS.slice(0, 4).map((t) => (
                <button key={t.item} onClick={() => handleQuery(t.item)}
                  style={{
                    fontFamily: 'Space Mono, monospace', fontSize: '10px', padding: '4px 8px',
                    borderRadius: '4px', border: '1px solid rgba(110,198,255,0.15)',
                    background: 'rgba(110,198,255,0.05)', color: '#6EC6FF', cursor: 'pointer',
                  }}>
                  {t.item}
                </button>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div style={{
            background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}15`,
            borderRadius: '16px', padding: '24px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>analytics</span>
              <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '16px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                Filter Stats
              </h2>
            </div>

            {[
              { label: 'Items Inserted', value: bf.insertedItems.length.toString(), color: AC },
              { label: 'Bits Set', value: `${fillCount} / ${bf.size}`, color: '#6EC6FF' },
              { label: 'Fill Ratio', value: `${fillRatio}%`, color: '#fbbf24' },
              { label: 'Est. FP Rate', value: `${fpRate}%`, color: parseFloat(fpRate) > 5 ? '#f87171' : '#4ade80' },
            ].map((stat) => (
              <div key={stat.label} style={{ marginBottom: '14px' }}>
                <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '9px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: '#6a7f94', marginBottom: '4px' }}>
                  {stat.label}
                </div>
                <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '20px', fontWeight: 700, color: stat.color }}>
                  {stat.value}
                </div>
              </div>
            ))}

            {/* Fill bar */}
            <div style={{ height: '8px', borderRadius: '4px', background: 'rgba(255,255,255,0.03)', overflow: 'hidden', marginTop: '8px' }}>
              <motion.div
                animate={{ width: `${fillRatio}%` }}
                transition={{ duration: 0.5 }}
                style={{
                  height: '100%', borderRadius: '4px',
                  background: parseFloat(fillRatio) > 70 ? 'linear-gradient(90deg, #fbbf24, #f87171)' : `linear-gradient(90deg, ${AC}60, ${AC})`,
                }}
              />
            </div>

            {/* Config */}
            <div style={{ marginTop: '16px' }}>
              <div style={{ marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', color: '#6a7f94', textTransform: 'uppercase' as const, letterSpacing: '0.1em' }}>Array Size (m)</span>
                  <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '12px', fontWeight: 700, color: AC }}>{filterSize}</span>
                </div>
                <input type="range" min={16} max={64} step={8} value={filterSize}
                  onChange={(e) => { setFilterSize(parseInt(e.target.value)); }}
                  onMouseUp={resetFilter}
                  style={{ width: '100%', accentColor: AC }} />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', color: '#6a7f94', textTransform: 'uppercase' as const, letterSpacing: '0.1em' }}>Hash Functions (k)</span>
                  <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '12px', fontWeight: 700, color: AC }}>{hashCount}</span>
                </div>
                <input type="range" min={1} max={7} value={hashCount}
                  onChange={(e) => { setHashCount(parseInt(e.target.value)); }}
                  onMouseUp={resetFilter}
                  style={{ width: '100%', accentColor: AC }} />
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ═══ INSERTED ITEMS LIST ═══ */}
      {bf.insertedItems.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          style={{ maxWidth: '1300px', margin: '24px auto 0', padding: '0 48px' }}>
          <div style={{
            background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}12`,
            borderRadius: '16px', padding: '24px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px', color: '#4ade80' }}>list</span>
              <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '14px', fontWeight: 600, color: '#e2e2e8' }}>
                Inserted Items ({bf.insertedItems.length})
              </span>
              <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', color: '#6a7f94', marginLeft: 'auto' }}>
                This list is for verification only — a real Bloom filter doesn&apos;t store items!
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: '6px' }}>
              {bf.insertedItems.map((item, i) => (
                <motion.span key={`${item}-${i}`}
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.03 }}
                  style={{
                    fontFamily: 'Space Mono, monospace', fontSize: '12px', fontWeight: 700,
                    padding: '6px 12px', borderRadius: '6px',
                    background: `${AC}08`, border: `1px solid ${AC}15`, color: AC,
                  }}>
                  {item}
                </motion.span>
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
            How Bloom Filters Work
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '24px' }}>
          <div style={{ background: 'rgba(26,28,32,0.6)', border: `1px solid ${AC}18`, borderRadius: '16px', padding: '28px', backdropFilter: 'blur(12px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${AC}15`,
                display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>data_array</span>
              </div>
              <div>
                <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  The Data Structure
                </h3>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#6a7f94' }}>
                  Burton Howard Bloom &mdash; 1970
                </span>
              </div>
            </div>

            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '14px', lineHeight: 1.7, color: '#988f85', margin: '0 0 16px' }}>
              A Bloom filter is a space-efficient probabilistic data structure that tests set membership.
              It uses a bit array and multiple hash functions. It can have false positives but never
              false negatives — if it says &ldquo;no&rdquo;, the item is definitely not in the set.
            </p>

            <div style={{ margin: '16px 0' }}>
              <h4 style={{ fontFamily: 'Sora, sans-serif', fontSize: '12px', fontWeight: 600, color: AC,
                letterSpacing: '0.08em', textTransform: 'uppercase' as const, marginBottom: '10px' }}>
                Operations
              </h4>
              <ol style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', color: '#7a756e', lineHeight: 1.8, paddingLeft: '18px', margin: 0 }}>
                <li><strong style={{ color: AC }}>Insert</strong>: Hash the item with k hash functions, set those k bits to 1</li>
                <li><strong style={{ color: '#6EC6FF' }}>Query</strong>: Hash the item, check if ALL k bits are set to 1</li>
                <li>If any bit is 0 → <strong style={{ color: '#4ade80' }}>definitely not in set</strong></li>
                <li>If all bits are 1 → <strong style={{ color: '#fbbf24' }}>possibly in set</strong> (could be false positive)</li>
              </ol>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '16px' }}>
              {[
                { label: 'Insert', value: 'O(k)' },
                { label: 'Query', value: 'O(k)' },
                { label: 'Space', value: 'm bits' },
                { label: 'Delete', value: 'Not supported' },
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

          {/* False Positive Math */}
          <div style={{ background: 'rgba(26,28,32,0.6)', border: '1px solid rgba(251,191,36,0.12)', borderRadius: '16px', padding: '28px', backdropFilter: 'blur(12px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(251,191,36,0.1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#fbbf24' }}>calculate</span>
              </div>
              <div>
                <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  False Positive Probability
                </h3>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#6a7f94' }}>
                  The math behind the trade-off
                </span>
              </div>
            </div>

            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '14px', lineHeight: 1.7, color: '#988f85', margin: '0 0 16px' }}>
              The false positive rate depends on three parameters: bit array size (m),
              number of hash functions (k), and number of inserted items (n).
            </p>

            <div style={{
              padding: '16px', borderRadius: '10px', background: 'rgba(251,191,36,0.06)',
              border: '1px solid rgba(251,191,36,0.15)', margin: '16px 0',
            }}>
              <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '14px', color: '#fbbf24', lineHeight: 1.8, textAlign: 'center' as const }}>
                p ≈ (1 - e<sup>-kn/m</sup>)<sup>k</sup>
              </div>
              <div style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', color: '#6a7f94', textAlign: 'center' as const, marginTop: '6px' }}>
                p = false positive rate, m = bits, k = hashes, n = items
              </div>
            </div>

            <ul style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', color: '#7a756e', lineHeight: 1.8, paddingLeft: '18px', margin: '16px 0 0' }}>
              <li>More <strong style={{ color: '#fbbf24' }}>bits (m)</strong> → lower false positive rate</li>
              <li>More <strong style={{ color: '#fbbf24' }}>items (n)</strong> → higher false positive rate</li>
              <li>Optimal <strong style={{ color: '#fbbf24' }}>k = (m/n) × ln(2)</strong></li>
              <li>For 1% FP rate: m ≈ 10 bits per item with k = 7</li>
              <li>Doubling m cuts FP rate by ~75%</li>
            </ul>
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

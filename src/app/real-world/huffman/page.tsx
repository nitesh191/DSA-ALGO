'use client'
import { useState, useCallback, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

/* ═══════════════════════════════════════════════════════════
   HUFFMAN CODING ALGORITHM
   ═══════════════════════════════════════════════════════════ */

interface HuffmanNode {
  char: string | null
  freq: number
  left: HuffmanNode | null
  right: HuffmanNode | null
  id: number
}

let nodeIdCounter = 0

function buildHuffmanTree(text: string): {
  tree: HuffmanNode | null
  codes: Map<string, string>
  freqMap: Map<string, number>
  steps: { merged: [string, string]; into: string; freq: number }[]
} {
  nodeIdCounter = 0
  const freqMap = new Map<string, number>()
  for (const ch of text) {
    freqMap.set(ch, (freqMap.get(ch) || 0) + 1)
  }

  if (freqMap.size === 0) return { tree: null, codes: new Map(), freqMap, steps: [] }

  const nodes: HuffmanNode[] = []
  freqMap.forEach((freq, char) => {
    nodes.push({ char, freq, left: null, right: null, id: nodeIdCounter++ })
  })

  if (nodes.length === 1) {
    const codes = new Map<string, string>()
    codes.set(nodes[0].char!, '0')
    return { tree: nodes[0], codes, freqMap, steps: [] }
  }

  const queue = [...nodes]
  const steps: { merged: [string, string]; into: string; freq: number }[] = []

  while (queue.length > 1) {
    queue.sort((a, b) => a.freq - b.freq)
    const left = queue.shift()!
    const right = queue.shift()!
    const parent: HuffmanNode = {
      char: null,
      freq: left.freq + right.freq,
      left,
      right,
      id: nodeIdCounter++,
    }
    queue.push(parent)
    steps.push({
      merged: [
        left.char || `(${left.freq})`,
        right.char || `(${right.freq})`,
      ],
      into: `(${parent.freq})`,
      freq: parent.freq,
    })
  }

  const codes = new Map<string, string>()
  function traverse(node: HuffmanNode | null, code: string) {
    if (!node) return
    if (node.char !== null) {
      codes.set(node.char, code || '0')
      return
    }
    traverse(node.left, code + '0')
    traverse(node.right, code + '1')
  }
  traverse(queue[0], '')

  return { tree: queue[0], codes, freqMap, steps }
}

function encodeText(text: string, codes: Map<string, string>): string {
  return text
    .split('')
    .map((ch) => codes.get(ch) || '')
    .join('')
}

/* ═══════════════════════════════════════════════════════════
   TREE LAYOUT HELPER
   ═══════════════════════════════════════════════════════════ */

interface LayoutNode {
  x: number
  y: number
  char: string | null
  freq: number
  id: number
  left?: LayoutNode
  right?: LayoutNode
}

function layoutTree(
  node: HuffmanNode | null,
  depth: number,
  xMin: number,
  xMax: number,
): LayoutNode | null {
  if (!node) return null
  const x = (xMin + xMax) / 2
  const y = 30 + depth * 60
  const left = layoutTree(node.left, depth + 1, xMin, x)
  const right = layoutTree(node.right, depth + 1, x, xMax)
  return { x, y, char: node.char, freq: node.freq, id: node.id, left: left || undefined, right: right || undefined }
}

function collectLayoutNodes(ln: LayoutNode | null): LayoutNode[] {
  if (!ln) return []
  return [ln, ...collectLayoutNodes(ln.left || null), ...collectLayoutNodes(ln.right || null)]
}

function collectEdges(ln: LayoutNode | null): { x1: number; y1: number; x2: number; y2: number; label: string }[] {
  if (!ln) return []
  const edges: { x1: number; y1: number; x2: number; y2: number; label: string }[] = []
  if (ln.left) {
    edges.push({ x1: ln.x, y1: ln.y, x2: ln.left.x, y2: ln.left.y, label: '0' })
    edges.push(...collectEdges(ln.left))
  }
  if (ln.right) {
    edges.push({ x1: ln.x, y1: ln.y, x2: ln.right.x, y2: ln.right.y, label: '1' })
    edges.push(...collectEdges(ln.right))
  }
  return edges
}

/* ═══════════════════════════════════════════════════════════
   USE CASES & CONSTANTS
   ═══════════════════════════════════════════════════════════ */

const AC = '#4ade80'

const PRESETS = [
  { label: 'Hello World', text: 'hello world' },
  { label: 'ABRACADABRA', text: 'ABRACADABRA' },
  { label: 'Mississippi', text: 'mississippi' },
  { label: 'Banana', text: 'banana' },
]

const USE_CASES = [
  { icon: 'folder_zip', title: 'File Compression', description: 'ZIP, GZIP, and RAR all use Huffman coding as a core component. DEFLATE — the algorithm behind ZIP and gzip — combines LZ77 with Huffman coding to achieve excellent compression ratios on text and binary data.', color: '#4ade80', stats: '5B+ files compressed daily' },
  { icon: 'image', title: 'Image Formats', description: 'JPEG images use Huffman coding in their final encoding step. After DCT transform and quantization, the remaining coefficients are Huffman encoded. PNG uses DEFLATE which includes Huffman coding.', color: '#22d3ee', stats: 'Used in 80% of web images' },
  { icon: 'music_note', title: 'Audio Encoding', description: 'MP3 files use Huffman coding to compress the quantized spectral data. FLAC (Free Lossless Audio Codec) uses a modified form for lossless compression. Even AAC incorporates Huffman tables.', color: '#C8A2FF', stats: '300M+ songs on Spotify' },
  { icon: 'language', title: 'HTTP/2 HPACK', description: 'HTTP/2 uses HPACK header compression which includes Huffman coding for string literals. This reduces header overhead by 85-88% compared to HTTP/1.1, making web browsing significantly faster.', color: '#fbbf24', stats: '95% of web traffic uses HTTP/2' },
]

/* ═══════════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════════ */

export default function HuffmanPage() {
  const [inputText, setInputText] = useState('hello world')
  const [treeData, setTreeData] = useState<ReturnType<typeof buildHuffmanTree> | null>(null)
  const [visibleSteps, setVisibleSteps] = useState(0)
  const [isBuilding, setIsBuilding] = useState(false)
  const [showEncoding, setShowEncoding] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const buildTree = useCallback(() => {
    if (isBuilding || !inputText.trim()) return
    setShowEncoding(false)
    setVisibleSteps(0)
    const result = buildHuffmanTree(inputText)
    setTreeData(result)
    setIsBuilding(true)

    if (result.steps.length === 0) {
      setVisibleSteps(1)
      setShowEncoding(true)
      setIsBuilding(false)
      return
    }

    let step = 0
    timerRef.current = setInterval(() => {
      step++
      setVisibleSteps(step)
      if (step >= result.steps.length) {
        if (timerRef.current) clearInterval(timerRef.current)
        setIsBuilding(false)
        setShowEncoding(true)
      }
    }, 600)
  }, [isBuilding, inputText])

  const loadPreset = useCallback(
    (text: string) => {
      if (isBuilding) return
      setInputText(text)
      setTreeData(null)
      setShowEncoding(false)
      setVisibleSteps(0)
    },
    [isBuilding],
  )

  // Computed values
  const encoded = treeData && showEncoding ? encodeText(inputText, treeData.codes) : ''
  const originalBits = inputText.length * 8
  const compressedBits = encoded.length
  const ratio = originalBits > 0 ? ((1 - compressedBits / originalBits) * 100).toFixed(1) : '0'

  // Tree SVG data
  const treeWidth = 600
  const layoutRoot = treeData?.tree ? layoutTree(treeData.tree, 0, 0, treeWidth) : null
  const layoutNodes = layoutRoot ? collectLayoutNodes(layoutRoot) : []
  const layoutEdges = layoutRoot ? collectEdges(layoutRoot) : []
  const maxY = layoutNodes.length > 0 ? Math.max(...layoutNodes.map((n) => n.y)) + 40 : 200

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
          <span className="material-symbols-outlined" style={{ fontSize: '36px', color: AC, marginTop: '2px' }}>compress</span>
          <div>
            <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: '32px', fontWeight: 600, color: '#e2e2e8', margin: 0, letterSpacing: '-0.02em' }}>
              Huffman Coding
            </h1>
            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '15px', color: '#988f85', margin: '6px 0 0', lineHeight: 1.6 }}>
              Interactive data compression &mdash; type text, watch the Huffman tree build step by step,
              and see how variable-length codes achieve optimal compression.
            </p>
          </div>
        </div>
      </motion.section>

      {/* ═══ INPUT & CONTROLS ═══ */}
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
              <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>edit_note</span>
              <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                Input Text
              </h2>
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' as const }}>
              {PRESETS.map((p) => (
                <button key={p.label} onClick={() => loadPreset(p.text)}
                  style={{
                    fontFamily: 'Sora, sans-serif', fontSize: '11px', fontWeight: 500, padding: '5px 12px',
                    borderRadius: '6px', border: inputText === p.text ? `1px solid ${AC}40` : '1px solid rgba(243,223,192,0.08)',
                    background: inputText === p.text ? `${AC}15` : 'rgba(26,28,32,0.6)',
                    color: inputText === p.text ? AC : '#988f85', cursor: 'pointer', transition: 'all 0.2s',
                  }}>
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' as const }}>
            <input
              type="text"
              value={inputText}
              onChange={(e) => { if (!isBuilding) setInputText(e.target.value.slice(0, 40)) }}
              placeholder="Type a message..."
              maxLength={40}
              style={{
                fontFamily: 'Space Mono, monospace', fontSize: '16px', fontWeight: 700,
                padding: '12px 20px', borderRadius: '10px', border: `1px solid ${AC}30`,
                background: `${AC}08`, color: '#e2e2e8', flex: 1, minWidth: '200px',
                outline: 'none', transition: 'border-color 0.2s',
              }}
              onFocus={(e) => (e.target.style.borderColor = `${AC}60`)}
              onBlur={(e) => (e.target.style.borderColor = `${AC}30`)}
            />
            <button onClick={buildTree} disabled={isBuilding || !inputText.trim()}
              style={{
                fontFamily: 'Sora, sans-serif', fontSize: '13px', fontWeight: 600, padding: '12px 28px',
                borderRadius: '10px', border: 'none',
                background: isBuilding ? `${AC}30` : `linear-gradient(135deg, ${AC}, #22c55e)`,
                color: isBuilding ? AC : '#0a0c10',
                cursor: isBuilding ? 'default' : 'pointer',
                transition: 'all 0.25s', display: 'flex', alignItems: 'center', gap: '6px',
                boxShadow: isBuilding ? 'none' : `0 4px 20px ${AC}40`,
              }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                {isBuilding ? 'hourglass_top' : 'account_tree'}
              </span>
              {isBuilding ? 'Building...' : 'Build Huffman Tree'}
            </button>
          </div>

          {/* Frequency Table */}
          {inputText.trim() && (
            <div>
              <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '11px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: '#6a7f94', marginBottom: '10px' }}>
                Character Frequencies
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' as const }}>
                {(() => {
                  const fm = new Map<string, number>()
                  for (const ch of inputText) fm.set(ch, (fm.get(ch) || 0) + 1)
                  return [...fm.entries()]
                    .sort((a, b) => b[1] - a[1])
                    .map(([char, freq]) => (
                      <div key={char} style={{
                        padding: '6px 12px', borderRadius: '8px', background: `${AC}08`,
                        border: `1px solid ${AC}15`, display: 'flex', alignItems: 'center', gap: '8px',
                      }}>
                        <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '14px', fontWeight: 700, color: AC }}>
                          {char === ' ' ? '␣' : `"${char}"`}
                        </span>
                        <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '12px', color: '#988f85' }}>
                          ×{freq}
                        </span>
                      </div>
                    ))
                })()}
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* ═══ BUILD STEPS ═══ */}
      {treeData && treeData.steps.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }} style={{ maxWidth: '1300px', margin: '24px auto 0', padding: '0 48px' }}>
          <div style={{
            background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}15`,
            borderRadius: '16px', padding: '28px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>merge_type</span>
              <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                Tree Construction Steps
              </h2>
              <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '12px', color: '#6a7f94', marginLeft: 'auto' }}>
                {Math.min(visibleSteps, treeData.steps.length)}/{treeData.steps.length}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' as const, gap: '8px' }}>
              {treeData.steps.map((step, i) => {
                const visible = i < visibleSteps
                return (
                  <motion.div key={i}
                    initial={{ opacity: 0.15, x: -10 }}
                    animate={{ opacity: visible ? 1 : 0.15, x: visible ? 0 : -10 }}
                    transition={{ duration: 0.3 }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 16px',
                      borderRadius: '10px', background: visible ? `${AC}06` : 'transparent',
                      border: `1px solid ${visible ? `${AC}15` : 'transparent'}`,
                    }}>
                    <div style={{
                      width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
                      background: visible ? `${AC}20` : 'rgba(255,255,255,0.03)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'Space Mono, monospace', fontSize: '11px', fontWeight: 700,
                      color: visible ? AC : '#4c463d',
                    }}>
                      {i + 1}
                    </div>
                    <div style={{ flex: 1 }}>
                      <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '12px', color: visible ? '#cfc5b9' : '#4c463d' }}>
                        Merge{' '}
                      </span>
                      <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '13px', fontWeight: 700, color: visible ? AC : '#333539' }}>
                        {visible ? `${step.merged[0]} + ${step.merged[1]} → ${step.into}` : '• • •'}
                      </span>
                    </div>
                    {visible && (
                      <span className="material-symbols-outlined" style={{ fontSize: '16px', color: AC }}>
                        check_circle
                      </span>
                    )}
                  </motion.div>
                )
              })}
            </div>
          </div>
        </motion.div>
      )}

      {/* ═══ HUFFMAN TREE VISUALIZATION ═══ */}
      {treeData && showEncoding && layoutRoot && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }} style={{ maxWidth: '1300px', margin: '24px auto 0', padding: '0 48px' }}>
          <div style={{
            background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}15`,
            borderRadius: '16px', padding: '28px', overflow: 'hidden',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>account_tree</span>
              <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                Huffman Tree
              </h2>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <svg viewBox={`0 0 ${treeWidth} ${maxY}`} style={{ width: '100%', maxHeight: '400px', display: 'block' }}>
                {/* Edges */}
                {layoutEdges.map((e, i) => (
                  <motion.g key={`e-${i}`}>
                    <motion.line
                      x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
                      stroke={`${AC}40`} strokeWidth="2"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                      transition={{ duration: 0.4, delay: i * 0.05 }}
                    />
                    <text x={(e.x1 + e.x2) / 2 + (e.label === '0' ? -10 : 10)} y={(e.y1 + e.y2) / 2}
                      fill={AC} fontSize="11" fontFamily="Space Mono, monospace" fontWeight="700" textAnchor="middle">
                      {e.label}
                    </text>
                  </motion.g>
                ))}
                {/* Nodes */}
                {layoutNodes.map((n, i) => {
                  const isLeaf = n.char !== null
                  return (
                    <motion.g key={`n-${n.id}`}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.3, delay: 0.2 + i * 0.04 }}
                      style={{ transformOrigin: `${n.x}px ${n.y}px` }}>
                      <circle cx={n.x} cy={n.y} r={isLeaf ? 18 : 14}
                        fill={isLeaf ? `${AC}25` : `${AC}10`}
                        stroke={isLeaf ? AC : `${AC}40`}
                        strokeWidth={isLeaf ? 2 : 1.5}
                      />
                      <text x={n.x} y={n.y - (isLeaf ? 3 : 0)} textAnchor="middle"
                        fill={isLeaf ? '#fff' : `${AC}80`}
                        fontSize={isLeaf ? '12' : '10'} fontFamily="Space Mono, monospace" fontWeight="700"
                        dominantBaseline="middle">
                        {isLeaf ? (n.char === ' ' ? '␣' : n.char!) : n.freq}
                      </text>
                      {isLeaf && (
                        <text x={n.x} y={n.y + 10} textAnchor="middle"
                          fill={`${AC}80`} fontSize="8" fontFamily="Space Mono, monospace">
                          ×{n.freq}
                        </text>
                      )}
                    </motion.g>
                  )
                })}
              </svg>
            </div>
          </div>
        </motion.div>
      )}

      {/* ═══ ENCODING TABLE & COMPRESSION ═══ */}
      {treeData && showEncoding && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }} style={{ maxWidth: '1300px', margin: '24px auto 0', padding: '0 48px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px' }}>
            {/* Encoding Table */}
            <div style={{
              background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}15`,
              borderRadius: '16px', padding: '28px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>data_object</span>
                <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  Huffman Codes
                </h2>
              </div>

              {/* Header */}
              <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr 80px 80px', gap: '8px', marginBottom: '8px', padding: '0 8px' }}>
                {['Char', 'Huffman Code', 'Bits', 'Fixed'].map((h) => (
                  <div key={h} style={{ fontFamily: 'Sora, sans-serif', fontSize: '9px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: '#6a7f94' }}>
                    {h}
                  </div>
                ))}
              </div>

              {/* Rows */}
              {[...treeData.codes.entries()]
                .sort((a, b) => a[1].length - b[1].length)
                .map(([char, code], i) => (
                  <motion.div key={char}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    style={{
                      display: 'grid', gridTemplateColumns: '60px 1fr 80px 80px', gap: '8px',
                      padding: '8px', borderRadius: '8px',
                      background: i % 2 === 0 ? `${AC}04` : 'transparent',
                    }}>
                    <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '14px', fontWeight: 700, color: AC }}>
                      {char === ' ' ? '␣' : `"${char}"`}
                    </span>
                    <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '14px', fontWeight: 700, color: '#e2e2e8' }}>
                      {code}
                    </span>
                    <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '13px', color: AC }}>
                      {code.length} bits
                    </span>
                    <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '13px', color: '#6a7f94' }}>
                      8 bits
                    </span>
                  </motion.div>
                ))}
            </div>

            {/* Compression Stats */}
            <div style={{ display: 'flex', flexDirection: 'column' as const, gap: '16px' }}>
              <motion.div animate={{ opacity: 1 }}
                style={{
                  background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}20`,
                  borderRadius: '16px', padding: '24px',
                }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>compress</span>
                  <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '13px', fontWeight: 600, color: AC, letterSpacing: '0.08em', textTransform: 'uppercase' as const }}>
                    Compression Stats
                  </span>
                </div>

                {[
                  { label: 'Original', value: `${originalBits} bits`, sub: `${inputText.length} chars × 8 bits` },
                  { label: 'Compressed', value: `${compressedBits} bits`, sub: `Variable-length codes` },
                  { label: 'Saved', value: `${ratio}%`, sub: `${originalBits - compressedBits} bits saved` },
                ].map((stat) => (
                  <div key={stat.label} style={{ marginBottom: '16px' }}>
                    <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: '#6a7f94', marginBottom: '4px' }}>
                      {stat.label}
                    </div>
                    <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '24px', fontWeight: 700, color: stat.label === 'Saved' ? AC : '#e2e2e8' }}>
                      {stat.value}
                    </div>
                    <div style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', color: '#6a7f94' }}>
                      {stat.sub}
                    </div>
                  </div>
                ))}

                {/* Compression bar */}
                <div style={{ marginTop: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', color: '#6a7f94' }}>Original</span>
                    <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', color: '#6a7f94' }}>Compressed</span>
                  </div>
                  <div style={{ height: '12px', borderRadius: '6px', background: 'rgba(255,255,255,0.03)', overflow: 'hidden', position: 'relative' }}>
                    <motion.div
                      initial={{ width: '100%' }}
                      animate={{ width: `${originalBits > 0 ? (compressedBits / originalBits) * 100 : 100}%` }}
                      transition={{ duration: 1 }}
                      style={{ height: '100%', borderRadius: '6px', background: `linear-gradient(90deg, ${AC}60, ${AC})` }}
                    />
                  </div>
                </div>
              </motion.div>

              {/* Encoded output */}
              <div style={{
                padding: '16px', borderRadius: '12px', background: `${AC}06`,
                border: `1px solid ${AC}15`, flex: 1,
              }}>
                <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: AC, marginBottom: '8px' }}>
                  Encoded Binary
                </div>
                <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '11px', color: '#988f85', lineHeight: 1.8, wordBreak: 'break-all' as const }}>
                  {encoded}
                </div>
              </div>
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
            How Huffman Coding Works
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '24px' }}>
          {/* The Algorithm */}
          <div style={{ background: 'rgba(26,28,32,0.6)', border: `1px solid ${AC}18`, borderRadius: '16px', padding: '28px', backdropFilter: 'blur(12px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${AC}15`,
                display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>account_tree</span>
              </div>
              <div>
                <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  The Algorithm
                </h3>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#6a7f94' }}>
                  David A. Huffman &mdash; 1952
                </span>
              </div>
            </div>

            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '14px', lineHeight: 1.7, color: '#988f85', margin: '0 0 16px' }}>
              Huffman coding is a greedy algorithm that assigns shorter binary codes to more frequent
              characters. It builds a binary tree from the bottom up by repeatedly merging the two
              least frequent nodes.
            </p>

            <div style={{ margin: '16px 0' }}>
              <h4 style={{ fontFamily: 'Sora, sans-serif', fontSize: '12px', fontWeight: 600, color: AC,
                letterSpacing: '0.08em', textTransform: 'uppercase' as const, marginBottom: '10px' }}>
                Build Process
              </h4>
              <ol style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', color: '#7a756e', lineHeight: 1.8, paddingLeft: '18px', margin: 0 }}>
                <li>Count the frequency of each character</li>
                <li>Create a leaf node for each unique character</li>
                <li>Insert all nodes into a priority queue (min-heap)</li>
                <li>Repeatedly extract two minimum nodes and merge them</li>
                <li>The last remaining node is the root of the Huffman tree</li>
                <li>Traverse the tree to assign codes: left = 0, right = 1</li>
              </ol>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '16px' }}>
              {[
                { label: 'Type', value: 'Greedy / Tree' },
                { label: 'Time', value: 'O(n log n)' },
                { label: 'Optimality', value: 'Prefix-free' },
                { label: 'Compression', value: 'Lossless' },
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

          {/* Prefix-Free Codes */}
          <div style={{ background: 'rgba(26,28,32,0.6)', border: '1px solid rgba(110,198,255,0.12)', borderRadius: '16px', padding: '28px', backdropFilter: 'blur(12px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(110,198,255,0.1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#6EC6FF' }}>code</span>
              </div>
              <div>
                <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  Prefix-Free Property
                </h3>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#6a7f94' }}>
                  Why Huffman codes are uniquely decodable
                </span>
              </div>
            </div>

            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '14px', lineHeight: 1.7, color: '#988f85', margin: '0 0 16px' }}>
              A critical property of Huffman codes is that no code is a prefix of another code.
              This means the encoded binary string can be decoded unambiguously without any separators
              or length markers.
            </p>

            <div style={{ margin: '16px 0' }}>
              <h4 style={{ fontFamily: 'Sora, sans-serif', fontSize: '12px', fontWeight: 600, color: '#6EC6FF',
                letterSpacing: '0.08em', textTransform: 'uppercase' as const, marginBottom: '10px' }}>
                Key Properties
              </h4>
              <ul style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', color: '#7a756e', lineHeight: 1.8, paddingLeft: '18px', margin: 0 }}>
                <li>Frequent characters get <strong style={{ color: AC }}>shorter codes</strong></li>
                <li>Rare characters get <strong style={{ color: '#6EC6FF' }}>longer codes</strong></li>
                <li>The tree structure guarantees no prefix conflicts</li>
                <li>Achieves optimal compression for known character frequencies</li>
                <li>Matches the <strong style={{ color: '#cfc5b9' }}>Shannon entropy</strong> lower bound</li>
              </ul>
            </div>

            <div style={{
              padding: '14px 16px', borderRadius: '10px', background: 'rgba(110,198,255,0.05)',
              border: '1px solid rgba(110,198,255,0.1)', marginTop: '16px',
            }}>
              <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: '#6EC6FF', marginBottom: '6px' }}>
                Entropy Formula
              </div>
              <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '13px', color: '#e2e2e8', lineHeight: 1.6, margin: 0 }}>
                H = -Σ p(x) · log₂(p(x))
              </p>
              <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', color: '#6a7f94', margin: '6px 0 0' }}>
                Huffman coding achieves average code length within 1 bit of the theoretical entropy.
              </p>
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

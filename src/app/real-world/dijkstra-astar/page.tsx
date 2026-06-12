'use client'
import { useState, useCallback, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

/* ═══════════════════════════════════════════════════════════
   CONSTANTS & TYPES
   ═══════════════════════════════════════════════════════════ */
const ROWS = 25
const COLS = 45
const DIRECTIONS: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]]

type Algorithm = 'dijkstra' | 'astar'
type Scenario = 'city' | 'maze' | 'terrain' | 'network'
type Speed = 'slow' | 'medium' | 'fast' | 'instant'

interface AlgoResult {
  visitedOrder: [number, number][]
  path: [number, number][]
}

const SPEED_CONFIG: Record<Speed, { batch: number; interval: number }> = {
  slow: { batch: 2, interval: 40 },
  medium: { batch: 8, interval: 20 },
  fast: { batch: 30, interval: 8 },
  instant: { batch: Infinity, interval: 0 },
}

/* ═══════════════════════════════════════════════════════════
   ALGORITHM IMPLEMENTATIONS
   ═══════════════════════════════════════════════════════════ */

function runDijkstra(
  grid: number[][],
  start: [number, number],
  end: [number, number],
): AlgoResult {
  const rows = grid.length
  const cols = grid[0].length
  const dist: number[][] = Array.from({ length: rows }, () => Array(cols).fill(Infinity))
  const prev: ([number, number] | null)[][] = Array.from({ length: rows }, () =>
    Array(cols).fill(null),
  )
  const visited = new Set<string>()
  const visitedOrder: [number, number][] = []

  dist[start[0]][start[1]] = 0
  const queue: [number, number, number][] = [[0, start[0], start[1]]]

  while (queue.length > 0) {
    let minIdx = 0
    for (let i = 1; i < queue.length; i++) {
      if (queue[i][0] < queue[minIdx][0]) minIdx = i
    }
    const [d, r, c] = queue.splice(minIdx, 1)[0]
    const key = `${r}-${c}`

    if (visited.has(key)) continue
    visited.add(key)
    visitedOrder.push([r, c])

    if (r === end[0] && c === end[1]) break

    for (const [dr, dc] of DIRECTIONS) {
      const nr = r + dr
      const nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      if (grid[nr][nc] === 1) continue
      const nk = `${nr}-${nc}`
      if (visited.has(nk)) continue
      const nd = d + 1
      if (nd < dist[nr][nc]) {
        dist[nr][nc] = nd
        prev[nr][nc] = [r, c]
        queue.push([nd, nr, nc])
      }
    }
  }

  const path: [number, number][] = []
  let cur: [number, number] | null = end
  if (dist[end[0]][end[1]] === Infinity) return { visitedOrder, path: [] }
  while (cur) {
    path.unshift(cur)
    cur = prev[cur[0]][cur[1]]
  }
  return { visitedOrder, path }
}

function runAStar(
  grid: number[][],
  start: [number, number],
  end: [number, number],
): AlgoResult {
  const rows = grid.length
  const cols = grid[0].length
  const gScore: number[][] = Array.from({ length: rows }, () => Array(cols).fill(Infinity))
  const fScore: number[][] = Array.from({ length: rows }, () => Array(cols).fill(Infinity))
  const prev: ([number, number] | null)[][] = Array.from({ length: rows }, () =>
    Array(cols).fill(null),
  )
  const visited = new Set<string>()
  const visitedOrder: [number, number][] = []

  const h = (r: number, c: number) => Math.abs(r - end[0]) + Math.abs(c - end[1])

  gScore[start[0]][start[1]] = 0
  fScore[start[0]][start[1]] = h(start[0], start[1])
  const openSet: [number, number, number][] = [[fScore[start[0]][start[1]], start[0], start[1]]]

  while (openSet.length > 0) {
    let minIdx = 0
    for (let i = 1; i < openSet.length; i++) {
      if (openSet[i][0] < openSet[minIdx][0]) minIdx = i
    }
    const [, r, c] = openSet.splice(minIdx, 1)[0]
    const key = `${r}-${c}`

    if (visited.has(key)) continue
    visited.add(key)
    visitedOrder.push([r, c])

    if (r === end[0] && c === end[1]) break

    for (const [dr, dc] of DIRECTIONS) {
      const nr = r + dr
      const nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      if (grid[nr][nc] === 1) continue
      if (visited.has(`${nr}-${nc}`)) continue
      const ng = gScore[r][c] + 1
      if (ng < gScore[nr][nc]) {
        gScore[nr][nc] = ng
        fScore[nr][nc] = ng + h(nr, nc)
        prev[nr][nc] = [r, c]
        openSet.push([fScore[nr][nc], nr, nc])
      }
    }
  }

  const path: [number, number][] = []
  let cur: [number, number] | null = end
  if (gScore[end[0]][end[1]] === Infinity) return { visitedOrder, path: [] }
  while (cur) {
    path.unshift(cur)
    cur = prev[cur[0]][cur[1]]
  }
  return { visitedOrder, path }
}

/* ═══════════════════════════════════════════════════════════
   SCENARIO GENERATORS
   ═══════════════════════════════════════════════════════════ */

function generateCity(): {
  grid: number[][]
  start: [number, number]
  end: [number, number]
} {
  const grid: number[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(0))
  // City blocks
  for (let r = 3; r < ROWS - 3; r += 5) {
    for (let c = 4; c < COLS - 4; c += 7) {
      for (let dr = 0; dr < 3; dr++) {
        for (let dc = 0; dc < 5; dc++) {
          if (r + dr < ROWS && c + dc < COLS) grid[r + dr][c + dc] = 1
        }
      }
    }
  }
  // Add some random gaps in blocks (alleys)
  for (let r = 3; r < ROWS - 3; r += 5) {
    for (let c = 4; c < COLS - 4; c += 7) {
      const gapR = r + Math.floor(Math.random() * 3)
      const gapC = c + Math.floor(Math.random() * 5)
      if (gapR < ROWS && gapC < COLS) grid[gapR][gapC] = 0
    }
  }
  return { grid, start: [1, 2], end: [ROWS - 2, COLS - 3] }
}

function generateMaze(): {
  grid: number[][]
  start: [number, number]
  end: [number, number]
} {
  const grid: number[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(1))
  const stack: [number, number][] = [[1, 1]]
  grid[1][1] = 0

  while (stack.length > 0) {
    const [r, c] = stack[stack.length - 1]
    const dirs: [number, number][] = (
      [[0, 2], [2, 0], [0, -2], [-2, 0]] as [number, number][]
    )
      .filter(([dr, dc]) => {
        const nr = r + dr
        const nc = c + dc
        return nr > 0 && nr < ROWS - 1 && nc > 0 && nc < COLS - 1 && grid[nr][nc] === 1
      })
      .sort(() => Math.random() - 0.5)

    if (dirs.length === 0) {
      stack.pop()
    } else {
      const [dr, dc] = dirs[0]
      grid[r + dr / 2][c + dc / 2] = 0
      grid[r + dr][c + dc] = 0
      stack.push([r + dr, c + dc])
    }
  }
  // Ensure end cell is open
  const endR = ROWS % 2 === 0 ? ROWS - 3 : ROWS - 2
  const endC = COLS % 2 === 0 ? COLS - 3 : COLS - 2
  grid[endR][endC] = 0
  return { grid, start: [1, 1], end: [endR, endC] }
}

function generateTerrain(): {
  grid: number[][]
  start: [number, number]
  end: [number, number]
} {
  const grid: number[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(0))
  // Scattered clusters of obstacles
  const numClusters = 12
  for (let i = 0; i < numClusters; i++) {
    const cr = 3 + Math.floor(Math.random() * (ROWS - 6))
    const cc = 3 + Math.floor(Math.random() * (COLS - 6))
    const size = 2 + Math.floor(Math.random() * 4)
    for (let dr = -size; dr <= size; dr++) {
      for (let dc = -size; dc <= size; dc++) {
        if (Math.random() < 0.6 && cr + dr >= 0 && cr + dr < ROWS && cc + dc >= 0 && cc + dc < COLS) {
          grid[cr + dr][cc + dc] = 1
        }
      }
    }
  }
  // Clear start and end areas
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      grid[Math.max(0, 2 + dr)][Math.max(0, 2 + dc)] = 0
      grid[Math.min(ROWS - 1, ROWS - 3 + dr)][Math.min(COLS - 1, COLS - 3 + dc)] = 0
    }
  }
  return { grid, start: [2, 2], end: [ROWS - 3, COLS - 3] }
}

function generateNetwork(): {
  grid: number[][]
  start: [number, number]
  end: [number, number]
} {
  const grid: number[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(1))
  // Create corridors
  const corridorRows = [2, 6, 10, 14, 18, 22]
  const corridorCols = [2, 8, 14, 20, 26, 32, 38, 43]
  // Horizontal corridors
  for (const r of corridorRows) {
    if (r < ROWS) {
      for (let c = 0; c < COLS; c++) {
        grid[r][c] = 0
        if (r + 1 < ROWS && Math.random() < 0.3) grid[r + 1][c] = 0
      }
    }
  }
  // Vertical corridors
  for (const c of corridorCols) {
    if (c < COLS) {
      for (let r = 0; r < ROWS; r++) {
        grid[r][c] = 0
        if (c + 1 < COLS && Math.random() < 0.3) grid[r][c + 1] = 0
      }
    }
  }
  // Random extra passages
  for (let i = 0; i < 40; i++) {
    const r = Math.floor(Math.random() * ROWS)
    const c = Math.floor(Math.random() * COLS)
    grid[r][c] = 0
  }
  return { grid, start: [2, 2], end: [ROWS - 3, COLS - 3] }
}

const SCENARIOS: Record<
  Scenario,
  { label: string; icon: string; desc: string; generate: () => ReturnType<typeof generateCity> }
> = {
  city: { label: 'City Navigation', icon: 'location_city', desc: 'GPS route planning through city blocks', generate: generateCity },
  maze: { label: 'Maze Solver', icon: 'grid_4x4', desc: 'Find path through complex maze corridors', generate: generateMaze },
  terrain: { label: 'Open Terrain', icon: 'terrain', desc: 'Navigate around scattered obstacles', generate: generateTerrain },
  network: { label: 'Network Routing', icon: 'hub', desc: 'Packet routing through network nodes', generate: generateNetwork },
}

/* ═══════════════════════════════════════════════════════════
   USE CASE DATA
   ═══════════════════════════════════════════════════════════ */
const USE_CASES = [
  {
    icon: 'map',
    title: 'GPS Navigation',
    description:
      'Google Maps, Apple Maps, and Waze all rely on variants of Dijkstra and A* to compute turn-by-turn directions. The road network is modeled as a weighted graph where intersections are nodes and roads are edges weighted by travel time.',
    color: '#4ade80',
    stats: 'Used in 1B+ daily route calculations',
  },
  {
    icon: 'router',
    title: 'Network Packet Routing',
    description:
      "The OSPF (Open Shortest Path First) protocol, one of the internet's core routing protocols, uses Dijkstra's algorithm. Every router builds a complete map of the network and computes the shortest path tree to all destinations.",
    color: '#6EC6FF',
    stats: 'Powers ~70% of enterprise networks',
  },
  {
    icon: 'smart_toy',
    title: 'Robotics & Autonomous Vehicles',
    description:
      'Self-driving cars use A* combined with motion planning algorithms for real-time pathfinding. Warehouse robots (Amazon, Ocado) use grid-based A* to navigate between shelving units without collisions.',
    color: '#fbbf24',
    stats: '750K+ Amazon warehouse robots',
  },
  {
    icon: 'sports_esports',
    title: 'Video Game AI',
    description:
      'Nearly every modern game uses A* for NPC pathfinding. From strategy games like StarCraft to open-world RPGs, A* with navigation meshes enables characters to find optimal routes around obstacles in real-time.',
    color: '#C8A2FF',
    stats: 'Standard in 95% of game engines',
  },
]

/* ═══════════════════════════════════════════════════════════
   MAIN PAGE COMPONENT
   ═══════════════════════════════════════════════════════════ */

export default function DijkstraAStarPage() {
  // ── State ──
  const [algorithm, setAlgorithm] = useState<Algorithm>('dijkstra')
  const [scenario, setScenario] = useState<Scenario>('city')
  const [speed, setSpeed] = useState<Speed>('medium')
  const [isRunning, setIsRunning] = useState(false)
  const [isComplete, setIsComplete] = useState(false)

  const [grid, setGrid] = useState<number[][]>(() => generateCity().grid)
  const [start, setStart] = useState<[number, number]>([1, 2])
  const [end, setEnd] = useState<[number, number]>([ROWS - 2, COLS - 3])

  const [visitedCells, setVisitedCells] = useState<Map<string, number>>(new Map())
  const [pathCells, setPathCells] = useState<Set<string>>(new Set())
  const [stats, setStats] = useState({ nodesExpanded: 0, pathLength: 0, timeMs: 0 })

  const [isDrawing, setIsDrawing] = useState(false)
  const [drawMode, setDrawMode] = useState<'add' | 'remove'>('add')

  const animTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const animIdxRef = useRef(0)
  const resultRef = useRef<AlgoResult | null>(null)

  // ── Cleanup ──
  useEffect(() => {
    return () => {
      if (animTimerRef.current) clearInterval(animTimerRef.current)
    }
  }, [])

  // ── Load scenario ──
  const loadScenario = useCallback(
    (s: Scenario) => {
      if (isRunning) return
      setScenario(s)
      const { grid: g, start: st, end: en } = SCENARIOS[s].generate()
      setGrid(g)
      setStart(st)
      setEnd(en)
      setVisitedCells(new Map())
      setPathCells(new Set())
      setIsComplete(false)
      setStats({ nodesExpanded: 0, pathLength: 0, timeMs: 0 })
    },
    [isRunning],
  )

  // ── Reset visualization ──
  const resetVisualization = useCallback(() => {
    if (animTimerRef.current) {
      clearInterval(animTimerRef.current)
      animTimerRef.current = null
    }
    setIsRunning(false)
    setIsComplete(false)
    setVisitedCells(new Map())
    setPathCells(new Set())
    setStats({ nodesExpanded: 0, pathLength: 0, timeMs: 0 })
    animIdxRef.current = 0
    resultRef.current = null
  }, [])

  // ── Run algorithm ──
  const runAlgorithm = useCallback(() => {
    if (isRunning) return
    resetVisualization()

    const t0 = performance.now()
    const result =
      algorithm === 'dijkstra'
        ? runDijkstra(grid, start, end)
        : runAStar(grid, start, end)
    const elapsed = performance.now() - t0

    resultRef.current = result
    setIsRunning(true)

    const { batch, interval } = SPEED_CONFIG[speed]

    if (speed === 'instant') {
      // Show everything at once
      const vMap = new Map<string, number>()
      result.visitedOrder.forEach(([r, c], i) => vMap.set(`${r}-${c}`, i))
      setVisitedCells(vMap)
      const pSet = new Set(result.path.map(([r, c]) => `${r}-${c}`))
      setPathCells(pSet)
      setStats({
        nodesExpanded: result.visitedOrder.length,
        pathLength: result.path.length,
        timeMs: Math.round(elapsed * 100) / 100,
      })
      setIsRunning(false)
      setIsComplete(true)
      return
    }

    animIdxRef.current = 0
    const totalVisited = result.visitedOrder.length

    animTimerRef.current = setInterval(() => {
      const idx = animIdxRef.current
      if (idx >= totalVisited) {
        // Show path
        if (animTimerRef.current) clearInterval(animTimerRef.current)
        const pSet = new Set(result.path.map(([r, c]) => `${r}-${c}`))
        setPathCells(pSet)
        setStats({
          nodesExpanded: totalVisited,
          pathLength: result.path.length,
          timeMs: Math.round(elapsed * 100) / 100,
        })
        setIsRunning(false)
        setIsComplete(true)
        return
      }

      // Add batch of visited cells
      const end2 = Math.min(idx + batch, totalVisited)
      setVisitedCells((prev) => {
        const next = new Map(prev)
        for (let i = idx; i < end2; i++) {
          const [r, c] = result.visitedOrder[i]
          next.set(`${r}-${c}`, i)
        }
        return next
      })
      setStats((prev) => ({ ...prev, nodesExpanded: end2 }))
      animIdxRef.current = end2
    }, interval)
  }, [algorithm, grid, start, end, speed, isRunning, resetVisualization])

  // ── Wall drawing ──
  const handleCellMouseDown = useCallback(
    (r: number, c: number) => {
      if (isRunning) return
      if ((r === start[0] && c === start[1]) || (r === end[0] && c === end[1])) return
      resetVisualization()
      const mode = grid[r][c] === 1 ? 'remove' : 'add'
      setDrawMode(mode)
      setIsDrawing(true)
      setGrid((prev) => {
        const next = prev.map((row) => [...row])
        next[r][c] = mode === 'add' ? 1 : 0
        return next
      })
    },
    [isRunning, grid, start, end, resetVisualization],
  )

  const handleCellMouseEnter = useCallback(
    (r: number, c: number) => {
      if (!isDrawing || isRunning) return
      if ((r === start[0] && c === start[1]) || (r === end[0] && c === end[1])) return
      setGrid((prev) => {
        const next = prev.map((row) => [...row])
        next[r][c] = drawMode === 'add' ? 1 : 0
        return next
      })
    },
    [isDrawing, isRunning, drawMode, start, end],
  )

  const handleMouseUp = useCallback(() => {
    setIsDrawing(false)
  }, [])

  // ── Cell styling ──
  const getCellStyle = useCallback(
    (r: number, c: number): React.CSSProperties => {
      const key = `${r}-${c}`
      const isStart = r === start[0] && c === start[1]
      const isEnd = r === end[0] && c === end[1]
      const isPath = pathCells.has(key)
      const isVisited = visitedCells.has(key)
      const isWall = grid[r][c] === 1

      let bg = 'rgba(255, 255, 255, 0.015)'
      let shadow = 'none'
      let border = '1px solid rgba(255,255,255,0.03)'
      let zIndex = 0

      if (isWall) {
        bg = 'rgba(255, 255, 255, 0.055)'
        border = '1px solid rgba(255,255,255,0.04)'
      }

      if (isVisited && !isStart && !isEnd) {
        const order = visitedCells.get(key) || 0
        const total = visitedCells.size || 1
        const ratio = order / total
        const alpha = 0.12 + ratio * 0.45
        bg = `rgba(56, 165, 255, ${alpha})`
        shadow = `0 0 ${3 + ratio * 5}px rgba(56, 165, 255, ${0.2 + ratio * 0.3})`
        border = `1px solid rgba(56, 165, 255, ${0.1 + ratio * 0.2})`
      }

      if (isPath && !isStart && !isEnd) {
        bg = 'rgba(74, 222, 128, 0.7)'
        shadow = '0 0 10px rgba(74, 222, 128, 0.5), 0 0 20px rgba(74, 222, 128, 0.2)'
        border = '1px solid rgba(74, 222, 128, 0.6)'
        zIndex = 2
      }

      if (isStart) {
        bg = '#4ade80'
        shadow = '0 0 14px rgba(74, 222, 128, 0.7), 0 0 30px rgba(74, 222, 128, 0.3)'
        border = '1px solid rgba(74, 222, 128, 0.8)'
        zIndex = 3
      }

      if (isEnd) {
        bg = '#f87171'
        shadow = '0 0 14px rgba(248, 113, 113, 0.7), 0 0 30px rgba(248, 113, 113, 0.3)'
        border = '1px solid rgba(248, 113, 113, 0.8)'
        zIndex = 3
      }

      return {
        background: bg,
        boxShadow: shadow,
        border,
        zIndex,
        borderRadius: isStart || isEnd ? '50%' : '2px',
        transition: 'background 0.15s ease, box-shadow 0.15s ease',
        cursor: isRunning ? 'default' : 'pointer',
      }
    },
    [grid, start, end, visitedCells, pathCells, isRunning],
  )

  return (
    <div style={{ paddingTop: '80px', minHeight: '100vh' }} onMouseUp={handleMouseUp}>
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

      {/* ── Page Header ── */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ padding: '24px 48px 0', maxWidth: '1300px', margin: '0 auto' }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '8px' }}>
          <span
            className="material-symbols-outlined"
            style={{ fontSize: '36px', color: '#6EC6FF', marginTop: '2px' }}
          >
            route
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
              {"Dijkstra's & A* Search Algorithms"}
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
              Interactive pathfinding visualization &mdash; watch algorithms explore and find the
              shortest path in real time. Click cells to draw walls, choose a scenario, and compare
              Dijkstra vs A*.
            </p>
          </div>
        </div>
      </motion.section>

      {/* ── Stats Bar ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        style={{
          maxWidth: '1300px',
          margin: '20px auto 0',
          padding: '0 48px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0',
            background: 'rgba(12, 14, 18, 0.9)',
            borderRadius: '12px 12px 0 0',
            border: '1px solid rgba(110, 198, 255, 0.12)',
            borderBottom: 'none',
            overflow: 'hidden',
          }}
        >
          {/* Algorithm label */}
          <div
            style={{
              padding: '12px 24px',
              borderRight: '1px solid rgba(110, 198, 255, 0.1)',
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
              ALGORITHM
            </span>
            <span
              style={{
                fontFamily: 'Space Mono, monospace',
                fontSize: '14px',
                fontWeight: 700,
                color: '#6EC6FF',
              }}
            >
              {algorithm === 'dijkstra' ? 'DIJKSTRA' : 'A* SEARCH'}
            </span>
          </div>
          {/* Nodes expanded */}
          <div
            style={{
              padding: '12px 24px',
              borderRight: '1px solid rgba(110, 198, 255, 0.1)',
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
              EXP
            </span>
            <span
              style={{
                fontFamily: 'Space Mono, monospace',
                fontSize: '18px',
                fontWeight: 700,
                color: '#4ade80',
              }}
            >
              {stats.nodesExpanded.toLocaleString()}
            </span>
          </div>
          {/* Path length */}
          <div
            style={{
              padding: '12px 24px',
              borderRight: '1px solid rgba(110, 198, 255, 0.1)',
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
              DIST
            </span>
            <span
              style={{
                fontFamily: 'Space Mono, monospace',
                fontSize: '18px',
                fontWeight: 700,
                color: '#6EC6FF',
              }}
            >
              {stats.pathLength > 0 ? `${stats.pathLength} cells` : '—'}
            </span>
          </div>
          {/* Time */}
          <div
            style={{
              padding: '12px 24px',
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
              TIME
            </span>
            <span
              style={{
                fontFamily: 'Space Mono, monospace',
                fontSize: '18px',
                fontWeight: 700,
                color: '#fbbf24',
              }}
            >
              {stats.timeMs > 0 ? `${stats.timeMs}ms` : '—'}
            </span>
          </div>
          {/* Status indicator */}
          <div style={{ marginLeft: 'auto', padding: '12px 24px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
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
                  animation: isRunning ? 'pulse-glow 1s infinite' : 'none',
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
                {isRunning ? 'RUNNING' : isComplete ? 'COMPLETE' : 'READY'}
              </span>
            </div>
          </div>
        </div>

        {/* ── Visualization Grid ── */}
        <div
          style={{
            background: '#0a0c10',
            border: '1px solid rgba(110, 198, 255, 0.12)',
            borderTop: 'none',
            borderRadius: '0 0 12px 12px',
            padding: '16px',
            overflow: 'auto',
            position: 'relative',
          }}
        >
          {/* Subtle grid background */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'linear-gradient(rgba(110, 198, 255, 0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(110, 198, 255, 0.02) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
              pointerEvents: 'none',
              borderRadius: '0 0 12px 12px',
            }}
          />
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${COLS}, 1fr)`,
              gridTemplateRows: `repeat(${ROWS}, 1fr)`,
              gap: '1px',
              aspectRatio: `${COLS} / ${ROWS}`,
              maxHeight: '500px',
              position: 'relative',
              userSelect: 'none',
            }}
          >
            {Array.from({ length: ROWS }).map((_, r) =>
              Array.from({ length: COLS }).map((_, c) => (
                <div
                  key={`${r}-${c}`}
                  style={getCellStyle(r, c)}
                  onMouseDown={() => handleCellMouseDown(r, c)}
                  onMouseEnter={() => handleCellMouseEnter(r, c)}
                />
              )),
            )}
          </div>

          {/* Legend */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              marginTop: '12px',
              flexWrap: 'wrap' as const,
            }}
          >
            {[
              { color: '#4ade80', label: 'Start' },
              { color: '#f87171', label: 'End' },
              { color: 'rgba(56, 165, 255, 0.5)', label: 'Explored' },
              { color: 'rgba(74, 222, 128, 0.7)', label: 'Shortest Path' },
              { color: 'rgba(255,255,255,0.055)', label: 'Wall' },
            ].map((item) => (
              <div
                key={item.label}
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <div
                  style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: item.label === 'Start' || item.label === 'End' ? '50%' : '2px',
                    background: item.color,
                  }}
                />
                <span
                  style={{
                    fontFamily: 'Hanken Grotesk, sans-serif',
                    fontSize: '11px',
                    color: '#6a7f94',
                  }}
                >
                  {item.label}
                </span>
              </div>
            ))}
            <span
              style={{
                fontFamily: 'Hanken Grotesk, sans-serif',
                fontSize: '11px',
                color: '#4c463d',
                marginLeft: 'auto',
              }}
            >
              Click &amp; drag to draw walls
            </span>
          </div>
        </div>
      </motion.div>

      {/* ── Controls ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        style={{
          maxWidth: '1300px',
          margin: '20px auto 0',
          padding: '0 48px',
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: '16px',
            flexWrap: 'wrap' as const,
            alignItems: 'flex-start',
          }}
        >
          {/* Algorithm toggle */}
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
              Algorithm
            </div>
            <div
              style={{
                display: 'flex',
                borderRadius: '10px',
                overflow: 'hidden',
                border: '1px solid rgba(243,223,192,0.1)',
              }}
            >
              {(['dijkstra', 'astar'] as Algorithm[]).map((a) => (
                <button
                  key={a}
                  onClick={() => {
                    if (!isRunning) {
                      setAlgorithm(a)
                      resetVisualization()
                    }
                  }}
                  style={{
                    fontFamily: 'Sora, sans-serif',
                    fontSize: '12px',
                    fontWeight: 500,
                    padding: '8px 18px',
                    border: 'none',
                    cursor: isRunning ? 'default' : 'pointer',
                    background:
                      algorithm === a ? 'rgba(110, 198, 255, 0.15)' : 'rgba(26, 28, 32, 0.8)',
                    color: algorithm === a ? '#6EC6FF' : '#988f85',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {a === 'dijkstra' ? "Dijkstra's" : 'A* Search'}
                </button>
              ))}
            </div>
          </div>

          {/* Scenario selector */}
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
            <div
              style={{
                display: 'flex',
                gap: '6px',
                flexWrap: 'wrap' as const,
              }}
            >
              {(Object.entries(SCENARIOS) as [Scenario, (typeof SCENARIOS)[Scenario]][]).map(
                ([key, val]) => (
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
                          ? '1px solid rgba(110, 198, 255, 0.3)'
                          : '1px solid rgba(243,223,192,0.08)',
                      background:
                        scenario === key ? 'rgba(110, 198, 255, 0.1)' : 'rgba(26, 28, 32, 0.6)',
                      color: scenario === key ? '#6EC6FF' : '#988f85',
                      cursor: isRunning ? 'default' : 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>
                      {val.icon}
                    </span>
                    {val.label}
                  </button>
                ),
              )}
            </div>
          </div>

          {/* Speed selector */}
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
                      speed === s ? 'rgba(243,223,192,0.12)' : 'rgba(26, 28, 32, 0.8)',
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
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '10px', alignSelf: 'flex-end' }}>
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
                  ? 'rgba(110, 198, 255, 0.2)'
                  : 'linear-gradient(135deg, #6EC6FF, #38a5ff)',
                color: isRunning ? '#6EC6FF' : '#0a0c10',
                cursor: isRunning ? 'default' : 'pointer',
                transition: 'all 0.25s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: isRunning ? 'none' : '0 4px 20px rgba(110, 198, 255, 0.3)',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                {isRunning ? 'hourglass_top' : 'play_arrow'}
              </span>
              {isRunning ? 'Running...' : 'Visualize'}
            </button>
          </div>
        </div>
      </motion.div>

      {/* ═══ ALGORITHM DEEP DIVE ═══ */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        style={{ maxWidth: '1300px', margin: '60px auto 0', padding: '0 48px' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '28px',
          }}
        >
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
            How They Work
          </h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))',
            gap: '24px',
          }}
        >
          {/* Dijkstra Card */}
          <div
            style={{
              background: 'rgba(26, 28, 32, 0.6)',
              border: '1px solid rgba(110, 198, 255, 0.12)',
              borderRadius: '16px',
              padding: '28px',
              backdropFilter: 'blur(12px)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '16px',
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'rgba(110, 198, 255, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#6EC6FF' }}>
                  hub
                </span>
              </div>
              <div>
                <h3
                  style={{
                    fontFamily: 'Sora, sans-serif',
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#e2e2e8',
                    margin: 0,
                  }}
                >
                  {"Dijkstra's Algorithm"}
                </h3>
                <span
                  style={{
                    fontFamily: 'Hanken Grotesk, sans-serif',
                    fontSize: '12px',
                    color: '#6a7f94',
                  }}
                >
                  Edsger W. Dijkstra, 1956
                </span>
              </div>
            </div>

            <p
              style={{
                fontFamily: 'Hanken Grotesk, sans-serif',
                fontSize: '14px',
                lineHeight: 1.7,
                color: '#988f85',
                margin: '0 0 16px',
              }}
            >
              Explores all reachable nodes in order of increasing distance from the source. It
              maintains a priority queue of unvisited nodes and always processes the node with the
              smallest known distance first. This guarantees that when a node is dequeued, its
              shortest distance is final.
            </p>

            <div style={{ margin: '16px 0' }}>
              <h4
                style={{
                  fontFamily: 'Sora, sans-serif',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#6EC6FF',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase' as const,
                  marginBottom: '10px',
                }}
              >
                Step by Step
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
                <li>Set distance of source to 0, all others to &infin;</li>
                <li>Add source to priority queue</li>
                <li>Dequeue node with smallest distance</li>
                <li>For each neighbor, compute tentative distance</li>
                <li>If shorter path found, update and enqueue neighbor</li>
                <li>Repeat until target is dequeued or queue is empty</li>
              </ol>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '8px',
                marginTop: '16px',
              }}
            >
              {[
                { label: 'Time', value: 'O((V + E) log V)' },
                { label: 'Space', value: 'O(V)' },
                { label: 'Optimal', value: 'Always ✓' },
                { label: 'Heuristic', value: 'None' },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    background: 'rgba(110, 198, 255, 0.05)',
                    border: '1px solid rgba(110, 198, 255, 0.08)',
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'Sora, sans-serif',
                      fontSize: '9px',
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase' as const,
                      color: '#6a7f94',
                      marginBottom: '2px',
                    }}
                  >
                    {item.label}
                  </div>
                  <div
                    style={{
                      fontFamily: 'Space Mono, monospace',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#6EC6FF',
                    }}
                  >
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* A* Card */}
          <div
            style={{
              background: 'rgba(26, 28, 32, 0.6)',
              border: '1px solid rgba(74, 222, 128, 0.12)',
              borderRadius: '16px',
              padding: '28px',
              backdropFilter: 'blur(12px)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '16px',
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'rgba(74, 222, 128, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#4ade80' }}>
                  assistant_navigation
                </span>
              </div>
              <div>
                <h3
                  style={{
                    fontFamily: 'Sora, sans-serif',
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#e2e2e8',
                    margin: 0,
                  }}
                >
                  A* Search Algorithm
                </h3>
                <span
                  style={{
                    fontFamily: 'Hanken Grotesk, sans-serif',
                    fontSize: '12px',
                    color: '#6a7f94',
                  }}
                >
                  Hart, Nilsson, Raphael — 1968
                </span>
              </div>
            </div>

            <p
              style={{
                fontFamily: 'Hanken Grotesk, sans-serif',
                fontSize: '14px',
                lineHeight: 1.7,
                color: '#988f85',
                margin: '0 0 16px',
              }}
            >
              Extends Dijkstra by adding a heuristic function h(n) that estimates the cost from any
              node to the goal. By evaluating f(n) = g(n) + h(n), A* preferentially explores nodes
              that appear closer to the goal, dramatically reducing the search space while still
              guaranteeing an optimal path.
            </p>

            <div style={{ margin: '16px 0' }}>
              <h4
                style={{
                  fontFamily: 'Sora, sans-serif',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#4ade80',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase' as const,
                  marginBottom: '10px',
                }}
              >
                Key Insight
              </h4>
              <div
                style={{
                  fontFamily: 'Space Mono, monospace',
                  fontSize: '14px',
                  color: '#e2e2e8',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  background: 'rgba(74, 222, 128, 0.05)',
                  border: '1px solid rgba(74, 222, 128, 0.1)',
                  marginBottom: '12px',
                }}
              >
                f(n) = g(n) + h(n)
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
                <li>
                  <strong style={{ color: '#cfc5b9' }}>g(n)</strong> = actual cost from start to n
                </li>
                <li>
                  <strong style={{ color: '#cfc5b9' }}>h(n)</strong> = heuristic estimate from n to
                  goal
                </li>
                <li>
                  <strong style={{ color: '#cfc5b9' }}>f(n)</strong> = total estimated cost through n
                </li>
                <li>With admissible h(n), A* is guaranteed optimal</li>
                <li>Manhattan distance is used for grid-based maps</li>
              </ul>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '8px',
                marginTop: '16px',
              }}
            >
              {[
                { label: 'Time', value: 'O(E log V)*' },
                { label: 'Space', value: 'O(V)' },
                { label: 'Optimal', value: 'With admissible h ✓' },
                { label: 'Heuristic', value: 'Manhattan dist' },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    background: 'rgba(74, 222, 128, 0.05)',
                    border: '1px solid rgba(74, 222, 128, 0.08)',
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'Sora, sans-serif',
                      fontSize: '9px',
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase' as const,
                      color: '#6a7f94',
                      marginBottom: '2px',
                    }}
                  >
                    {item.label}
                  </div>
                  <div
                    style={{
                      fontFamily: 'Space Mono, monospace',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#4ade80',
                    }}
                  >
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.section>

      {/* ═══ REAL-WORLD USE CASES ═══ */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        style={{ maxWidth: '1300px', margin: '60px auto 0', padding: '0 48px 80px' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '28px',
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '24px', color: '#d7c4a6' }}>
            deployed_code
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
              {/* Icon */}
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
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: '22px', color: uc.color }}
                >
                  {uc.icon}
                </span>
              </div>

              <h3
                style={{
                  fontFamily: 'Sora, sans-serif',
                  fontSize: '16px',
                  fontWeight: 600,
                  color: '#e2e2e8',
                  margin: '0 0 8px',
                }}
              >
                {uc.title}
              </h3>

              <p
                style={{
                  fontFamily: 'Hanken Grotesk, sans-serif',
                  fontSize: '13px',
                  lineHeight: 1.65,
                  color: '#7a756e',
                  margin: '0 0 14px',
                }}
              >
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
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: '14px', color: uc.color }}
                >
                  insights
                </span>
                <span
                  style={{
                    fontFamily: 'Space Mono, monospace',
                    fontSize: '11px',
                    color: uc.color,
                    fontWeight: 700,
                  }}
                >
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
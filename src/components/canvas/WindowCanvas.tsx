'use client'
import { useRef, useEffect, useCallback } from 'react'
import { WindowStep } from '@/engine/types'

interface WindowCanvasProps {
  step: WindowStep
}

export default function WindowCanvas({ step }: WindowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const animRef = useRef<number>(0)

  const draw = useCallback(() => {
    const render = () => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const dpr = window.devicePixelRatio || 1
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.scale(dpr, dpr)

      const w = rect.width
      const h = rect.height
      const arr = step.array
      const n = arr.length

      ctx.clearRect(0, 0, w, h)

      // Layout constants
      const cellPadding = 6
      const maxCellW = 58
      const minCellW = 32
      const cellH = 44
      const gap = 4
      const totalGaps = (n - 1) * gap
      const availableW = w - 60  // padding on sides
      let cellW = Math.min(maxCellW, Math.max(minCellW, (availableW - totalGaps) / n))
      // If still too wide, shrink more
      if (n * cellW + totalGaps > availableW) {
        cellW = (availableW - totalGaps) / n
      }
      const totalWidth = n * cellW + totalGaps
      const startX = (w - totalWidth) / 2
      const cellY = h / 2 - cellH / 2 - 10
      const pointerLabelOffset = 32
      const indexLabelOffset = 20

      // ── Window region highlight ──
      if (step.windowStart >= 0 && step.windowEnd >= 0 && step.windowStart <= step.windowEnd && step.windowEnd < n) {
        const rx = startX + step.windowStart * (cellW + gap) - 6
        const rw = (step.windowEnd - step.windowStart + 1) * (cellW + gap) - gap + 12
        const ry = cellY - 12
        const rh = cellH + 24

        // Glow
        ctx.shadowBlur = 24
        ctx.shadowColor = 'rgba(214, 195, 165, 0.15)'
        ctx.fillStyle = 'rgba(243, 223, 192, 0.06)'
        ctx.beginPath()
        ctx.roundRect(rx, ry, rw, rh, 10)
        ctx.fill()

        // Border
        ctx.shadowBlur = 0
        ctx.strokeStyle = 'rgba(243, 223, 192, 0.2)'
        ctx.lineWidth = 1.5
        ctx.setLineDash([6, 4])
        ctx.beginPath()
        ctx.roundRect(rx, ry, rw, rh, 10)
        ctx.stroke()
        ctx.setLineDash([])
      }

      // ── Cells ──
      for (let i = 0; i < n; i++) {
        const x = startX + i * (cellW + gap)
        const y = cellY
        const val = String(arr[i])

        // Determine cell state
        const isActive = step.activeIndex === i
        const isHighlighted = step.highlightIndices.includes(i)
        const isInWindow = step.windowStart >= 0 && step.windowEnd >= 0 && i >= step.windowStart && i <= step.windowEnd

        // Cell background
        let bgColor = 'rgba(40, 42, 46, 0.7)'
        let borderColor = 'rgba(76, 70, 61, 0.4)'
        let textColor = '#988f85'

        if (isHighlighted) {
          bgColor = 'rgba(213, 231, 202, 0.18)'
          borderColor = 'rgba(213, 231, 202, 0.45)'
          textColor = '#d5e7ca'
        } else if (isActive) {
          bgColor = 'rgba(243, 223, 192, 0.15)'
          borderColor = '#d6c3a5'
          textColor = '#f3dfc0'
        } else if (isInWindow) {
          bgColor = 'rgba(243, 223, 192, 0.08)'
          borderColor = 'rgba(243, 223, 192, 0.25)'
          textColor = '#d7c4a6'
        }

        // Glow for active/highlighted
        if (isActive || isHighlighted) {
          ctx.shadowBlur = 14
          ctx.shadowColor = isHighlighted ? 'rgba(213, 231, 202, 0.3)' : 'rgba(214, 195, 165, 0.35)'
        }

        // Draw cell
        ctx.fillStyle = bgColor
        ctx.beginPath()
        ctx.roundRect(x, y, cellW, cellH, 8)
        ctx.fill()

        ctx.strokeStyle = borderColor
        ctx.lineWidth = isActive || isHighlighted ? 1.5 : 1
        ctx.beginPath()
        ctx.roundRect(x, y, cellW, cellH, 8)
        ctx.stroke()

        ctx.shadowBlur = 0

        // Cell value text
        ctx.fillStyle = textColor
        ctx.font = `600 ${cellW < 36 ? 12 : 14}px 'Sora', sans-serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(val, x + cellW / 2, y + cellH / 2)

        // Index label below cell
        ctx.fillStyle = '#5a554f'
        ctx.font = `400 10px 'Hanken Grotesk', sans-serif`
        ctx.fillText(String(i), x + cellW / 2, y + cellH + indexLabelOffset)
      }

      // ── Pointer labels ──
      const labelEntries = Object.entries(step.pointerLabels)
      for (const [idxStr, label] of labelEntries) {
        const idx = Number(idxStr)
        if (idx < 0 || idx >= n) continue
        const x = startX + idx * (cellW + gap) + cellW / 2
        const y = cellY - pointerLabelOffset

        // Connecting line
        ctx.strokeStyle = label === '×' ? 'rgba(196, 92, 92, 0.5)' : 'rgba(243, 223, 192, 0.3)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(x, y + 14)
        ctx.lineTo(x, cellY - 4)
        ctx.stroke()

        // Arrow head
        ctx.fillStyle = label === '×' ? 'rgba(196, 92, 92, 0.5)' : 'rgba(243, 223, 192, 0.3)'
        ctx.beginPath()
        ctx.moveTo(x, cellY - 4)
        ctx.lineTo(x - 3, cellY - 10)
        ctx.lineTo(x + 3, cellY - 10)
        ctx.closePath()
        ctx.fill()

        // Label background
        const labelColors: Record<string, string> = {
          'L': 'rgba(139, 195, 74, 0.15)',
          'R': 'rgba(100, 181, 246, 0.15)',
          'i': 'rgba(243, 223, 192, 0.15)',
          'j': 'rgba(206, 147, 216, 0.15)',
          '×': 'rgba(196, 92, 92, 0.15)',
        }
        const labelTextColors: Record<string, string> = {
          'L': '#8bc34a',
          'R': '#64b5f6',
          'i': '#f3dfc0',
          'j': '#ce93d8',
          '×': '#c45c5c',
        }

        const bgCol = labelColors[label] || 'rgba(243, 223, 192, 0.1)'
        const txtCol = labelTextColors[label] || '#d7c4a6'

        const labelW = 24
        const labelH = 20
        ctx.fillStyle = bgCol
        ctx.beginPath()
        ctx.roundRect(x - labelW / 2, y - labelH / 2, labelW, labelH, 6)
        ctx.fill()
        ctx.strokeStyle = txtCol
        ctx.lineWidth = 1
        ctx.globalAlpha = 0.5
        ctx.beginPath()
        ctx.roundRect(x - labelW / 2, y - labelH / 2, labelW, labelH, 6)
        ctx.stroke()
        ctx.globalAlpha = 1

        ctx.fillStyle = txtCol
        ctx.font = `700 11px 'Sora', sans-serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(label, x, y)
      }

      // ── Value displays at bottom ──
      const bottomY = cellY + cellH + indexLabelOffset + 30

      // Window value (left)
      if (step.windowValue) {
        ctx.fillStyle = '#d7c4a6'
        ctx.font = `500 13px 'Sora', sans-serif`
        ctx.textAlign = 'left'
        ctx.fillText(step.windowValue, startX, bottomY)
      }

      // Best value (right)
      if (step.bestValue) {
        ctx.fillStyle = '#d5e7ca'
        ctx.font = `500 13px 'Sora', sans-serif`
        ctx.textAlign = 'right'
        ctx.fillText(step.bestValue, startX + totalWidth, bottomY)
      }
    }

    render()
  }, [step])

  useEffect(() => {
    draw()
    return () => cancelAnimationFrame(animRef.current)
  }, [draw])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const observer = new ResizeObserver(() => draw())
    observer.observe(container)
    return () => observer.disconnect()
  }, [draw])

  return (
    <div ref={containerRef} className="w-full h-full min-h-[300px]">
      <canvas ref={canvasRef} className="w-full h-full" style={{ display: 'block' }} />
    </div>
  )
}

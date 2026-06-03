'use client'
import { useState, useEffect, memo } from 'react'

/**
 * Isolated countdown timer component.
 * This is separated from the main LivePage to prevent the 1-second
 * setInterval from re-rendering the entire page tree every tick.
 */
function CountdownTimerInner({ style }: { style?: React.CSSProperties }) {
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
      setCountdown(
        `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
      )
    }
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [])

  return <span style={style}>{countdown}</span>
}

export const CountdownTimer = memo(CountdownTimerInner)

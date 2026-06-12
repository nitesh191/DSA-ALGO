'use client'
import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

/* ═══════════════════════════════════════════════════════════
   FFT IMPLEMENTATION
   ═══════════════════════════════════════════════════════════ */

interface Complex {
  re: number
  im: number
}

function fft(input: Complex[]): Complex[] {
  const n = input.length
  if (n <= 1) return input

  const even = fft(input.filter((_, i) => i % 2 === 0))
  const odd = fft(input.filter((_, i) => i % 2 === 1))

  const result: Complex[] = new Array(n)
  for (let k = 0; k < n / 2; k++) {
    const angle = (-2 * Math.PI * k) / n
    const twiddle: Complex = {
      re: Math.cos(angle) * odd[k].re - Math.sin(angle) * odd[k].im,
      im: Math.cos(angle) * odd[k].im + Math.sin(angle) * odd[k].re,
    }
    result[k] = { re: even[k].re + twiddle.re, im: even[k].im + twiddle.im }
    result[k + n / 2] = { re: even[k].re - twiddle.re, im: even[k].im - twiddle.im }
  }
  return result
}

function magnitude(c: Complex): number {
  return Math.sqrt(c.re * c.re + c.im * c.im)
}

/* ═══════════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════════ */

const AC = '#22d3ee'
const N = 128 // signal sample count (power of 2)

interface WaveComponent {
  frequency: number
  amplitude: number
  label: string
}

const WAVE_PRESETS: { label: string; icon: string; waves: WaveComponent[] }[] = [
  {
    label: 'Simple Tone',
    icon: 'music_note',
    waves: [
      { frequency: 3, amplitude: 1.0, label: '3 Hz' },
    ],
  },
  {
    label: 'Chord',
    icon: 'piano',
    waves: [
      { frequency: 3, amplitude: 1.0, label: '3 Hz' },
      { frequency: 7, amplitude: 0.6, label: '7 Hz' },
      { frequency: 12, amplitude: 0.4, label: '12 Hz' },
    ],
  },
  {
    label: 'Complex Signal',
    icon: 'graphic_eq',
    waves: [
      { frequency: 2, amplitude: 0.8, label: '2 Hz' },
      { frequency: 5, amplitude: 1.0, label: '5 Hz' },
      { frequency: 11, amplitude: 0.5, label: '11 Hz' },
      { frequency: 20, amplitude: 0.3, label: '20 Hz' },
    ],
  },
  {
    label: 'Beat Frequency',
    icon: 'waves',
    waves: [
      { frequency: 10, amplitude: 1.0, label: '10 Hz' },
      { frequency: 12, amplitude: 1.0, label: '12 Hz' },
    ],
  },
]

const USE_CASES = [
  { icon: 'cell_tower', title: '5G / LTE Networks', description: 'OFDM (Orthogonal Frequency-Division Multiplexing), the modulation scheme behind 4G LTE and 5G, uses FFT/IFFT to encode data across thousands of sub-carriers simultaneously. Every text, call, and video stream relies on FFT.', color: '#22d3ee', stats: '8.6B mobile subscriptions' },
  { icon: 'medical_information', title: 'Medical Imaging', description: 'MRI scanners collect frequency-domain data and use 2D/3D Inverse FFT to reconstruct anatomical images. CT scans use FFT for filtered back-projection. Without FFT, an MRI scan would take hours instead of minutes.', color: '#4ade80', stats: '100M+ MRI scans per year' },
  { icon: 'headphones', title: 'Audio Processing', description: 'DAWs, equalizers, noise cancellation, and speech recognition all use FFT to convert audio from the time domain to frequency domain. Shazam identifies songs by computing spectrograms using Short-Time FFT.', color: '#C8A2FF', stats: 'Used in every audio device' },
  { icon: 'bolt', title: 'Scientific Computing', description: 'FFT accelerates polynomial multiplication, large integer arithmetic, and convolution operations from O(n²) to O(n log n). It is used in fluid dynamics, quantum mechanics, signal analysis, and seismology.', color: '#fbbf24', stats: 'Top 10 algorithms of 20th century' },
]

/* ═══════════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════════ */

export default function FFTPage() {
  const [waves, setWaves] = useState<WaveComponent[]>(WAVE_PRESETS[1].waves)
  const [presetIdx, setPresetIdx] = useState(1)
  const [showFFT, setShowFFT] = useState(false)
  const [isComputing, setIsComputing] = useState(false)
  const [visibleBars, setVisibleBars] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  // Generate the time-domain signal
  const signal = useMemo(() => {
    const samples: number[] = []
    for (let i = 0; i < N; i++) {
      let val = 0
      for (const w of waves) {
        val += w.amplitude * Math.sin((2 * Math.PI * w.frequency * i) / N)
      }
      samples.push(val)
    }
    return samples
  }, [waves])

  // FFT result
  const fftResult = useMemo(() => {
    const input: Complex[] = signal.map((v) => ({ re: v, im: 0 }))
    return fft(input)
  }, [signal])

  const maxMag = useMemo(() => {
    let m = 0
    for (let i = 1; i < N / 2; i++) {
      const mag = magnitude(fftResult[i])
      if (mag > m) m = mag
    }
    return m || 1
  }, [fftResult])

  const runFFT = useCallback(() => {
    if (isComputing) return
    setShowFFT(false)
    setVisibleBars(0)
    setIsComputing(true)

    const totalBars = N / 2
    let bar = 0
    timerRef.current = setInterval(() => {
      bar += 3
      setVisibleBars(Math.min(bar, totalBars))
      if (bar >= totalBars) {
        if (timerRef.current) clearInterval(timerRef.current)
        setIsComputing(false)
        setShowFFT(true)
      }
    }, 15)
  }, [isComputing])

  const loadPreset = useCallback(
    (idx: number) => {
      if (isComputing) return
      setPresetIdx(idx)
      setWaves(WAVE_PRESETS[idx].waves)
      setShowFFT(false)
      setVisibleBars(0)
    },
    [isComputing],
  )

  const updateWave = useCallback(
    (idx: number, field: 'frequency' | 'amplitude', value: number) => {
      if (isComputing) return
      setWaves((prev) => {
        const next = [...prev]
        next[idx] = { ...next[idx], [field]: value, label: field === 'frequency' ? `${value} Hz` : next[idx].label }
        return next
      })
      setShowFFT(false)
      setVisibleBars(0)
    },
    [isComputing],
  )

  const addWave = useCallback(() => {
    if (isComputing || waves.length >= 5) return
    setWaves((prev) => [...prev, { frequency: 8, amplitude: 0.5, label: '8 Hz' }])
    setShowFFT(false)
  }, [isComputing, waves.length])

  const removeWave = useCallback(
    (idx: number) => {
      if (isComputing || waves.length <= 1) return
      setWaves((prev) => prev.filter((_, i) => i !== idx))
      setShowFFT(false)
    },
    [isComputing, waves.length],
  )

  // SVG path for time-domain signal
  const signalPath = useMemo(() => {
    const w = 800
    const h = 160
    const mid = h / 2
    const maxVal = Math.max(...signal.map(Math.abs), 1)
    const pts = signal.map((v, i) => {
      const x = (i / (N - 1)) * w
      const y = mid - (v / maxVal) * (mid - 10)
      return `${x},${y}`
    })
    return `M ${pts.join(' L ')}`
  }, [signal])

  // Waveform colors
  const waveColors = ['#22d3ee', '#4ade80', '#C8A2FF', '#fbbf24', '#f472b6']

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
          <span className="material-symbols-outlined" style={{ fontSize: '36px', color: AC, marginTop: '2px' }}>graphic_eq</span>
          <div>
            <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: '32px', fontWeight: 600, color: '#e2e2e8', margin: 0, letterSpacing: '-0.02em' }}>
              Fast Fourier Transform
            </h1>
            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '15px', color: '#988f85', margin: '6px 0 0', lineHeight: 1.6 }}>
              Interactive signal analysis &mdash; compose signals from sine waves, run the FFT,
              and see how it decomposes complex signals into their constituent frequencies.
            </p>
          </div>
        </div>
      </motion.section>

      {/* ═══ SIGNAL COMPOSER ═══ */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
        style={{ maxWidth: '1300px', margin: '28px auto 0', padding: '0 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }}>
          {/* Time Domain Signal */}
          <div style={{
            background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}20`,
            borderRadius: '16px', padding: '28px', position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
              background: `linear-gradient(90deg, transparent, ${AC}, transparent)`, opacity: 0.4 }} />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap' as const, gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>timeline</span>
                <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  Time Domain Signal
                </h2>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' as const }}>
                {WAVE_PRESETS.map((p, i) => (
                  <button key={p.label} onClick={() => loadPreset(i)}
                    style={{
                      fontFamily: 'Sora, sans-serif', fontSize: '11px', fontWeight: 500, padding: '5px 12px',
                      borderRadius: '6px', border: presetIdx === i ? `1px solid ${AC}40` : '1px solid rgba(243,223,192,0.08)',
                      background: presetIdx === i ? `${AC}15` : 'rgba(26,28,32,0.6)',
                      color: presetIdx === i ? AC : '#988f85', cursor: 'pointer', transition: 'all 0.2s',
                      display: 'flex', alignItems: 'center', gap: '4px',
                    }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>{p.icon}</span>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Signal waveform */}
            <div style={{ borderRadius: '12px', background: `${AC}04`, border: `1px solid ${AC}10`, padding: '16px', marginBottom: '16px' }}>
              <svg viewBox="0 0 800 160" style={{ width: '100%', height: '160px', display: 'block' }}>
                {/* Grid lines */}
                <line x1="0" y1="80" x2="800" y2="80" stroke={`${AC}15`} strokeWidth="1" strokeDasharray="4 4" />
                <line x1="0" y1="40" x2="800" y2="40" stroke={`${AC}08`} strokeWidth="0.5" strokeDasharray="2 4" />
                <line x1="0" y1="120" x2="800" y2="120" stroke={`${AC}08`} strokeWidth="0.5" strokeDasharray="2 4" />
                {/* Signal path */}
                <motion.path d={signalPath} fill="none" stroke={AC} strokeWidth="2.5" opacity={0.8}
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                  transition={{ duration: 1 }} />
                {/* Individual component faint waves */}
                {waves.map((w, wi) => {
                  const pts: string[] = []
                  const maxVal = Math.max(...signal.map(Math.abs), 1)
                  for (let i = 0; i < N; i++) {
                    const x = (i / (N - 1)) * 800
                    const val = w.amplitude * Math.sin((2 * Math.PI * w.frequency * i) / N)
                    const y = 80 - (val / maxVal) * 70
                    pts.push(`${x},${y}`)
                  }
                  return (
                    <path key={wi} d={`M ${pts.join(' L ')}`}
                      fill="none" stroke={waveColors[wi % waveColors.length]}
                      strokeWidth="1" opacity={0.2} strokeDasharray="3 3" />
                  )
                })}
              </svg>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <button onClick={runFFT} disabled={isComputing}
                style={{
                  fontFamily: 'Sora, sans-serif', fontSize: '13px', fontWeight: 600, padding: '10px 24px',
                  borderRadius: '10px', border: 'none',
                  background: isComputing ? `${AC}30` : `linear-gradient(135deg, ${AC}, #06b6d4)`,
                  color: isComputing ? AC : '#0a0c10',
                  cursor: isComputing ? 'default' : 'pointer',
                  transition: 'all 0.25s', display: 'flex', alignItems: 'center', gap: '6px',
                  boxShadow: isComputing ? 'none' : `0 4px 20px ${AC}40`,
                }}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  {isComputing ? 'hourglass_top' : 'transform'}
                </span>
                {isComputing ? 'Computing FFT...' : 'Run FFT Analysis'}
              </button>
              <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '11px', color: '#6a7f94' }}>
                {N} samples · O(n log n)
              </span>
            </div>
          </div>

          {/* Wave Controls */}
          <div style={{
            background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}15`,
            borderRadius: '16px', padding: '24px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>tune</span>
                <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '16px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  Wave Components
                </h2>
              </div>
              {waves.length < 5 && (
                <button onClick={addWave}
                  style={{
                    fontFamily: 'Sora, sans-serif', fontSize: '11px', fontWeight: 600, padding: '4px 10px',
                    borderRadius: '6px', border: `1px solid ${AC}30`, background: `${AC}10`,
                    color: AC, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px',
                  }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>add</span>
                  Add
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' as const, gap: '16px' }}>
              {waves.map((w, i) => (
                <div key={i} style={{
                  padding: '14px', borderRadius: '10px', background: `${waveColors[i % waveColors.length]}06`,
                  border: `1px solid ${waveColors[i % waveColors.length]}15`,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '12px', fontWeight: 600, color: waveColors[i % waveColors.length] }}>
                      Wave {i + 1}
                    </span>
                    {waves.length > 1 && (
                      <button onClick={() => removeWave(i)}
                        style={{
                          background: 'none', border: 'none', cursor: 'pointer', padding: '2px',
                          color: '#6a7f94', display: 'flex',
                        }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>close</span>
                      </button>
                    )}
                  </div>

                  <div style={{ marginBottom: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', color: '#6a7f94', textTransform: 'uppercase' as const, letterSpacing: '0.1em' }}>Frequency</span>
                      <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '12px', fontWeight: 700, color: waveColors[i % waveColors.length] }}>{w.frequency} Hz</span>
                    </div>
                    <input type="range" min={1} max={30} value={w.frequency}
                      onChange={(e) => updateWave(i, 'frequency', parseInt(e.target.value))}
                      style={{ width: '100%', accentColor: waveColors[i % waveColors.length] }} />
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', color: '#6a7f94', textTransform: 'uppercase' as const, letterSpacing: '0.1em' }}>Amplitude</span>
                      <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '12px', fontWeight: 700, color: waveColors[i % waveColors.length] }}>{w.amplitude.toFixed(1)}</span>
                    </div>
                    <input type="range" min={1} max={10} value={w.amplitude * 10}
                      onChange={(e) => updateWave(i, 'amplitude', parseInt(e.target.value) / 10)}
                      style={{ width: '100%', accentColor: waveColors[i % waveColors.length] }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Formula */}
            <div style={{
              marginTop: '16px', padding: '12px 14px', borderRadius: '10px',
              background: `${AC}05`, border: `1px solid ${AC}10`,
            }}>
              <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '10px', color: '#988f85', lineHeight: 1.6 }}>
                f(t) = {waves.map((w, i) => `${w.amplitude.toFixed(1)}·sin(2π·${w.frequency}·t)`).join(' + ')}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ═══ FREQUENCY DOMAIN ═══ */}
      {(visibleBars > 0 || showFFT) && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }} style={{ maxWidth: '1300px', margin: '24px auto 0', padding: '0 48px' }}>
          <div style={{
            background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}15`,
            borderRadius: '16px', padding: '28px', overflow: 'hidden',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>bar_chart</span>
              <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                Frequency Domain (FFT Output)
              </h2>
              {showFFT && (
                <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '11px', color: AC, marginLeft: 'auto' }}>
                  Detected peaks: {waves.map((w) => `${w.frequency} Hz`).join(', ')}
                </span>
              )}
            </div>

            {/* Frequency bars */}
            <div style={{ borderRadius: '12px', background: `${AC}04`, border: `1px solid ${AC}10`, padding: '16px' }}>
              <svg viewBox="0 0 800 200" style={{ width: '100%', height: '200px', display: 'block' }}>
                {/* Axis */}
                <line x1="0" y1="190" x2="800" y2="190" stroke={`${AC}20`} strokeWidth="1" />
                {/* Bars */}
                {Array.from({ length: Math.min(visibleBars, N / 2) }, (_, i) => {
                  if (i === 0) return null
                  const mag = magnitude(fftResult[i]) / maxMag
                  const barH = mag * 170
                  const x = (i / (N / 2)) * 780 + 10
                  const barW = Math.max(780 / (N / 2) - 1, 2)
                  const isPeak = mag > 0.4
                  return (
                    <g key={i}>
                      <rect x={x} y={190 - barH} width={barW} height={barH}
                        rx="1"
                        fill={isPeak ? AC : `${AC}30`}
                        opacity={isPeak ? 0.9 : 0.5}
                      />
                      {isPeak && showFFT && (
                        <text x={x + barW / 2} y={190 - barH - 6} textAnchor="middle"
                          fill={AC} fontSize="9" fontFamily="Space Mono, monospace" fontWeight="700">
                          {i} Hz
                        </text>
                      )}
                    </g>
                  )
                })}
                {/* X axis label */}
                <text x="400" y="210" textAnchor="middle" fill="#6a7f94" fontSize="10" fontFamily="Sora, sans-serif">
                  Frequency (Hz)
                </text>
              </svg>
            </div>

            {/* Detected frequencies */}
            {showFFT && (
              <div style={{ marginTop: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap' as const }}>
                {waves.map((w, i) => (
                  <div key={i} style={{
                    padding: '8px 16px', borderRadius: '8px', background: `${waveColors[i % waveColors.length]}08`,
                    border: `1px solid ${waveColors[i % waveColors.length]}20`,
                    display: 'flex', alignItems: 'center', gap: '8px',
                  }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: waveColors[i % waveColors.length] }} />
                    <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '13px', fontWeight: 700, color: waveColors[i % waveColors.length] }}>
                      {w.frequency} Hz
                    </span>
                    <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', color: '#6a7f94' }}>
                      amp: {w.amplitude.toFixed(1)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* ═══ SPEED COMPARISON ═══ */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }} style={{ maxWidth: '1300px', margin: '48px auto 0', padding: '0 48px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '24px', color: '#d7c4a6' }}>speed</span>
          <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '24px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
            DFT vs FFT Speed
          </h2>
        </div>

        <div style={{
          background: 'rgba(12, 14, 18, 0.9)', border: `1px solid ${AC}10`,
          borderRadius: '16px', padding: '28px',
        }}>
          <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '14px', color: '#988f85', margin: '0 0 24px', lineHeight: 1.6 }}>
            The naive DFT requires O(n²) operations. The Cooley-Tukey FFT algorithm reduces this to
            O(n log n) &mdash; an exponential speedup that makes real-time signal processing possible.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column' as const, gap: '10px' }}>
            {[
              { n: 64, dft: 4096, fft: 384 },
              { n: 256, dft: 65536, fft: 2048 },
              { n: 1024, dft: 1048576, fft: 10240 },
              { n: 4096, dft: 16777216, fft: 49152 },
              { n: 65536, dft: 4294967296, fft: 1048576 },
            ].map((row) => {
              const dftPct = Math.min((Math.log10(row.dft) / 10) * 100, 100)
              const fftPct = Math.min((Math.log10(row.fft) / 10) * 100, 100)
              return (
                <div key={row.n} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '12px', fontWeight: 700, color: '#6a7f94', width: '70px', textAlign: 'right' as const }}>
                    n={row.n.toLocaleString()}
                  </span>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column' as const, gap: '3px' }}>
                    {/* DFT bar */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '9px', color: '#f87171', width: '30px' }}>DFT</span>
                      <div style={{ flex: 1, height: '14px', borderRadius: '4px', background: 'rgba(255,255,255,0.03)', overflow: 'hidden' }}>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${dftPct}%` }}
                          transition={{ duration: 0.8, delay: 0.1 }}
                          style={{ height: '100%', borderRadius: '4px', background: 'linear-gradient(90deg, rgba(248,113,113,0.3), rgba(248,113,113,0.6))' }} />
                      </div>
                      <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '10px', color: '#f87171', width: '100px' }}>
                        {row.dft.toLocaleString()}
                      </span>
                    </div>
                    {/* FFT bar */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '9px', color: AC, width: '30px' }}>FFT</span>
                      <div style={{ flex: 1, height: '14px', borderRadius: '4px', background: 'rgba(255,255,255,0.03)', overflow: 'hidden' }}>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${fftPct}%` }}
                          transition={{ duration: 0.8, delay: 0.2 }}
                          style={{ height: '100%', borderRadius: '4px', background: `linear-gradient(90deg, ${AC}30, ${AC}60)` }} />
                      </div>
                      <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '10px', color: AC, width: '100px' }}>
                        {row.fft.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '11px', fontWeight: 700, color: '#4ade80', width: '50px' }}>
                    {Math.round(row.dft / row.fft)}×
                  </span>
                </div>
              )
            })}
          </div>

          <div style={{
            marginTop: '20px', padding: '14px 16px', borderRadius: '10px',
            background: `${AC}05`, border: `1px solid ${AC}10`,
            display: 'flex', alignItems: 'center', gap: '10px',
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: AC }}>info</span>
            <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', color: '#988f85', lineHeight: 1.5 }}>
              At <strong style={{ color: AC }}>n = 65,536</strong>, FFT is <strong style={{ color: '#4ade80' }}>4,096×</strong> faster
              than naive DFT. This difference grows exponentially with signal size.
            </span>
          </div>
        </div>
      </motion.section>

      {/* ═══ HOW FFT WORKS ═══ */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }} style={{ maxWidth: '1300px', margin: '48px auto 0', padding: '0 48px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '24px', color: '#d7c4a6' }}>school</span>
          <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '24px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
            How FFT Works
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '24px' }}>
          <div style={{ background: 'rgba(26,28,32,0.6)', border: `1px solid ${AC}18`, borderRadius: '16px', padding: '28px', backdropFilter: 'blur(12px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${AC}15`,
                display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>calculate</span>
              </div>
              <div>
                <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  Cooley-Tukey Algorithm
                </h3>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#6a7f94' }}>
                  J. W. Cooley &amp; John Tukey &mdash; 1965
                </span>
              </div>
            </div>

            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '14px', lineHeight: 1.7, color: '#988f85', margin: '0 0 16px' }}>
              The Cooley-Tukey algorithm is the most common FFT implementation. It recursively divides
              the DFT of size n into two DFTs of size n/2, exploiting the symmetry of complex roots of unity.
            </p>

            <div style={{ margin: '16px 0' }}>
              <h4 style={{ fontFamily: 'Sora, sans-serif', fontSize: '12px', fontWeight: 600, color: AC,
                letterSpacing: '0.08em', textTransform: 'uppercase' as const, marginBottom: '10px' }}>
                Key Steps
              </h4>
              <ol style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', color: '#7a756e', lineHeight: 1.8, paddingLeft: '18px', margin: 0 }}>
                <li>Split the input into even-indexed and odd-indexed elements</li>
                <li>Recursively compute FFT on each half</li>
                <li>Combine results using &ldquo;butterfly&rdquo; operations with twiddle factors</li>
                <li>The twiddle factor e<sup>-2πik/n</sup> rotates complex numbers</li>
                <li>This divide-and-conquer yields O(n log n) complexity</li>
              </ol>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '16px' }}>
              {[
                { label: 'Complexity', value: 'O(n log n)' },
                { label: 'vs DFT', value: 'O(n²)' },
                { label: 'Requirement', value: 'n = 2^k' },
                { label: 'Invented', value: '1965' },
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

          {/* DFT Formula */}
          <div style={{ background: 'rgba(26,28,32,0.6)', border: '1px solid rgba(200,162,255,0.12)', borderRadius: '16px', padding: '28px', backdropFilter: 'blur(12px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(200,162,255,0.1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#C8A2FF' }}>functions</span>
              </div>
              <div>
                <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  The DFT Formula
                </h3>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#6a7f94' }}>
                  From time domain to frequency domain
                </span>
              </div>
            </div>

            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '14px', lineHeight: 1.7, color: '#988f85', margin: '0 0 16px' }}>
              The Discrete Fourier Transform converts a sequence of N complex numbers into another
              sequence of N complex numbers representing the frequency components of the original signal.
            </p>

            <div style={{
              padding: '16px', borderRadius: '10px', background: 'rgba(200,162,255,0.06)',
              border: '1px solid rgba(200,162,255,0.15)', margin: '16px 0',
            }}>
              <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '14px', color: '#C8A2FF', lineHeight: 1.8, textAlign: 'center' as const }}>
                X[k] = Σ x[n] · e<sup>-j2πkn/N</sup>
              </div>
              <div style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', color: '#6a7f94', textAlign: 'center' as const, marginTop: '6px' }}>
                for k = 0, 1, ..., N-1
              </div>
            </div>

            <ul style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', color: '#7a756e', lineHeight: 1.8, paddingLeft: '18px', margin: '16px 0 0' }}>
              <li><strong style={{ color: '#C8A2FF' }}>x[n]</strong> = input signal samples (time domain)</li>
              <li><strong style={{ color: '#C8A2FF' }}>X[k]</strong> = frequency component at frequency k</li>
              <li><strong style={{ color: '#C8A2FF' }}>|X[k]|</strong> = magnitude (amplitude at frequency k)</li>
              <li><strong style={{ color: '#C8A2FF' }}>∠X[k]</strong> = phase (offset of frequency k)</li>
              <li>The inverse DFT (IDFT) reconstructs the original signal from its frequencies</li>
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

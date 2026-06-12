'use client'
import { useState, useCallback, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

/* ═══════════════════════════════════════════════════════════
   MATH HELPERS
   ═══════════════════════════════════════════════════════════ */

function modPow(base: number, exp: number, mod: number): number {
  let result = 1
  base = base % mod
  while (exp > 0) {
    if (exp % 2 === 1) result = (result * base) % mod
    exp = Math.floor(exp / 2)
    base = (base * base) % mod
  }
  return result
}

function gcd(a: number, b: number): number {
  while (b) {
    ;[a, b] = [b, a % b]
  }
  return a
}

function modInverse(e: number, phi: number): number {
  let [old_r, r] = [phi, e]
  let [old_s, s] = [0, 1]
  while (r !== 0) {
    const q = Math.floor(old_r / r)
    ;[old_r, r] = [r, old_r - q * r]
    ;[old_s, s] = [s, old_s - q * s]
  }
  return ((old_s % phi) + phi) % phi
}

function generateKeys(p: number, q: number) {
  const n = p * q
  const phi = (p - 1) * (q - 1)
  let e = 3
  while (gcd(e, phi) !== 1) e += 2
  const d = modInverse(e, phi)
  return { p, q, n, phi, e, d }
}

/* ═══════════════════════════════════════════════════════════
   PRESETS & DATA
   ═══════════════════════════════════════════════════════════ */

const PRIME_PRESETS = [
  { label: 'Small (11 \u00D7 17)', p: 11, q: 17 },
  { label: 'Medium (61 \u00D7 53)', p: 61, q: 53 },
  { label: 'Larger (101 \u00D7 103)', p: 101, q: 103 },
]

const KEY_STEPS = [
  { label: 'Select Primes', icon: 'casino', formula: (k: ReturnType<typeof generateKeys>) => `p = ${k.p}, q = ${k.q}` },
  { label: 'Compute n', icon: 'close', formula: (k: ReturnType<typeof generateKeys>) => `n = p \u00D7 q = ${k.p} \u00D7 ${k.q} = ${k.n}` },
  { label: "Euler's Totient", icon: 'functions', formula: (k: ReturnType<typeof generateKeys>) => `\u03C6(n) = (p\u22121)(q\u22121) = ${k.p - 1} \u00D7 ${k.q - 1} = ${k.phi}` },
  { label: 'Choose e', icon: 'key', formula: (k: ReturnType<typeof generateKeys>) => `e = ${k.e} (gcd(${k.e}, ${k.phi}) = 1 \u2713)` },
  { label: 'Compute d', icon: 'lock_open', formula: (k: ReturnType<typeof generateKeys>) => `d = e\u207B\u00B9 mod \u03C6 = ${k.d} (${k.e} \u00D7 ${k.d} mod ${k.phi} = ${(k.e * k.d) % k.phi})` },
  { label: 'Keys Ready', icon: 'verified', formula: (k: ReturnType<typeof generateKeys>) => `Public: (${k.e}, ${k.n}) | Private: (${k.d}, ${k.n})` },
]

const SECURITY_LEVELS = [
  { bits: 8, label: '8-bit', time: '< 0.001s', status: 'broken', color: '#f87171' },
  { bits: 16, label: '16-bit', time: '< 0.01s', status: 'broken', color: '#f87171' },
  { bits: 512, label: '512-bit', time: '~4 hours', status: 'weak', color: '#fbbf24' },
  { bits: 1024, label: '1024-bit', time: '~10\u2078 years', status: 'deprecated', color: '#fbbf24' },
  { bits: 2048, label: '2048-bit', time: '~10\u2076\u2070\u2070 years', status: 'secure', color: '#4ade80' },
  { bits: 4096, label: '4096-bit', time: '\u221E', status: 'very secure', color: '#4ade80' },
]

const USE_CASES = [
  { icon: 'language', title: 'HTTPS / TLS', description: 'Every time you see the padlock icon in your browser, RSA (or its successor) is establishing a secure connection. TLS handshakes use RSA to exchange symmetric keys that encrypt your session.', color: '#fb923c', stats: '95%+ of websites use HTTPS' },
  { icon: 'account_balance', title: 'Online Banking', description: 'Banks use RSA digital certificates to prove their identity and encrypt transactions. Your card details, account info, and transfers are all protected by public-key cryptography.', color: '#6EC6FF', stats: '$7.4T in daily transactions secured' },
  { icon: 'draw', title: 'Digital Signatures', description: 'RSA signatures verify that a document, email, or software package is authentic and untampered. Code signing, PDF signatures, and S/MIME email all rely on RSA.', color: '#4ade80', stats: 'Used by 190+ country governments' },
  { icon: 'vpn_key', title: 'SSH & VPN', description: 'When you SSH into a server or connect to a VPN, RSA key pairs authenticate your identity without transmitting passwords. Your private key never leaves your machine.', color: '#C8A2FF', stats: '100M+ daily SSH connections' },
]

/* ═══════════════════════════════════════════════════════════
   MAIN PAGE COMPONENT
   ═══════════════════════════════════════════════════════════ */

export default function RSAPage() {
  const [primeIdx, setPrimeIdx] = useState(0)
  const [keys, setKeys] = useState(() => generateKeys(11, 17))
  const [keyStep, setKeyStep] = useState(0)
  const [isKeyAnimating, setIsKeyAnimating] = useState(false)
  const keyTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const [message, setMessage] = useState('Hello')
  const [encryptedChars, setEncryptedChars] = useState<
    { char: string; ascii: number; encrypted: number; decrypted: number }[]
  >([])
  const [visibleChars, setVisibleChars] = useState(0)
  const [isEncrypting, setIsEncrypting] = useState(false)
  const encTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (keyTimerRef.current) clearInterval(keyTimerRef.current)
      if (encTimerRef.current) clearInterval(encTimerRef.current)
    }
  }, [])

  // Load prime preset
  const loadPreset = useCallback(
    (idx: number) => {
      if (isKeyAnimating || isEncrypting) return
      setPrimeIdx(idx)
      const { p, q } = PRIME_PRESETS[idx]
      setKeys(generateKeys(p, q))
      setKeyStep(0)
      setEncryptedChars([])
      setVisibleChars(0)
    },
    [isKeyAnimating, isEncrypting],
  )

  // Animate key generation
  const animateKeyGen = useCallback(() => {
    if (isKeyAnimating) return
    setKeyStep(0)
    setIsKeyAnimating(true)
    let step = 0
    keyTimerRef.current = setInterval(() => {
      step++
      setKeyStep(step)
      if (step >= KEY_STEPS.length) {
        if (keyTimerRef.current) clearInterval(keyTimerRef.current)
        setIsKeyAnimating(false)
      }
    }, 800)
  }, [isKeyAnimating])

  // Encrypt message
  const encryptMessage = useCallback(() => {
    if (isEncrypting) return
    const chars = message.split('').map((char) => {
      const ascii = char.charCodeAt(0)
      const encrypted = modPow(ascii, keys.e, keys.n)
      const decrypted = modPow(encrypted, keys.d, keys.n)
      return { char, ascii, encrypted, decrypted }
    })
    setEncryptedChars(chars)
    setVisibleChars(0)
    setIsEncrypting(true)
    let idx = 0
    encTimerRef.current = setInterval(() => {
      idx++
      setVisibleChars(idx)
      if (idx >= chars.length) {
        if (encTimerRef.current) clearInterval(encTimerRef.current)
        setIsEncrypting(false)
      }
    }, 400)
  }, [isEncrypting, message, keys])

  const AC = '#fb923c' // accent color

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
          <span className="material-symbols-outlined" style={{ fontSize: '36px', color: AC, marginTop: '2px' }}>lock</span>
          <div>
            <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: '32px', fontWeight: 600, color: '#e2e2e8', margin: 0, letterSpacing: '-0.02em' }}>
              RSA Encryption
            </h1>
            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '15px', color: '#988f85', margin: '6px 0 0', lineHeight: 1.6 }}>
              Interactive public-key cryptography &mdash; generate keys, encrypt messages, and see
              why factoring large primes keeps the internet secure.
            </p>
          </div>
        </div>
      </motion.section>

      {/* ═══ KEY GENERATION ═══ */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
        style={{ maxWidth: '1300px', margin: '28px auto 0', padding: '0 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px' }}>
          {/* Steps panel */}
          <div style={{
            background: 'rgba(12, 14, 18, 0.9)', border: '1px solid rgba(251,146,60,0.12)',
            borderRadius: '16px', padding: '28px', position: 'relative', overflow: 'hidden',
          }}>
            {/* Glow */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
              background: `linear-gradient(90deg, transparent, ${AC}, transparent)`, opacity: 0.4 }} />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap' as const, gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>vpn_key</span>
                <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  Key Generation
                </h2>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                {PRIME_PRESETS.map((pp, i) => (
                  <button key={i} onClick={() => loadPreset(i)}
                    style={{
                      fontFamily: 'Sora, sans-serif', fontSize: '11px', fontWeight: 500, padding: '5px 12px',
                      borderRadius: '6px', border: primeIdx === i ? `1px solid ${AC}40` : '1px solid rgba(243,223,192,0.08)',
                      background: primeIdx === i ? `${AC}15` : 'rgba(26,28,32,0.6)',
                      color: primeIdx === i ? AC : '#988f85', cursor: 'pointer', transition: 'all 0.2s',
                    }}>
                    {pp.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Steps */}
            <div style={{ display: 'flex', flexDirection: 'column' as const, gap: '10px' }}>
              {KEY_STEPS.map((step, i) => {
                const isVisible = i < keyStep
                const isCurrent = i === keyStep - 1
                return (
                  <motion.div key={i}
                    initial={{ opacity: 0.2, x: -10 }}
                    animate={{ opacity: isVisible ? 1 : 0.2, x: isVisible ? 0 : -10 }}
                    transition={{ duration: 0.3 }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px',
                      borderRadius: '10px', background: isCurrent ? `${AC}10` : 'transparent',
                      border: isCurrent ? `1px solid ${AC}25` : '1px solid transparent',
                    }}>
                    <div style={{
                      width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0,
                      background: isVisible ? `${AC}15` : 'rgba(255,255,255,0.03)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <span className="material-symbols-outlined"
                        style={{ fontSize: '18px', color: isVisible ? AC : '#4c463d' }}>
                        {isVisible ? step.icon : 'radio_button_unchecked'}
                      </span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '11px', fontWeight: 600,
                        letterSpacing: '0.1em', textTransform: 'uppercase' as const,
                        color: isVisible ? '#cfc5b9' : '#4c463d', marginBottom: '2px' }}>
                        {step.label}
                      </div>
                      <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '13px', fontWeight: 700,
                        color: isVisible ? AC : '#333539' }}>
                        {isVisible ? step.formula(keys) : '\u2022 \u2022 \u2022'}
                      </div>
                    </div>
                    {isVisible && (
                      <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#4ade80' }}>
                        check_circle
                      </span>
                    )}
                  </motion.div>
                )
              })}
            </div>

            <button onClick={animateKeyGen} disabled={isKeyAnimating}
              style={{
                marginTop: '20px', fontFamily: 'Sora, sans-serif', fontSize: '13px', fontWeight: 600,
                padding: '10px 24px', borderRadius: '10px', border: 'none', cursor: isKeyAnimating ? 'default' : 'pointer',
                background: isKeyAnimating ? `${AC}30` : `linear-gradient(135deg, ${AC}, #e67e22)`,
                color: isKeyAnimating ? AC : '#0a0c10', transition: 'all 0.25s',
                display: 'flex', alignItems: 'center', gap: '6px',
                boxShadow: isKeyAnimating ? 'none' : `0 4px 20px ${AC}40`,
              }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                {isKeyAnimating ? 'hourglass_top' : 'play_arrow'}
              </span>
              {isKeyAnimating ? 'Generating...' : keyStep > 0 ? 'Regenerate Keys' : 'Generate Keys'}
            </button>
          </div>

          {/* Key display cards */}
          <div style={{ display: 'flex', flexDirection: 'column' as const, gap: '16px' }}>
            {/* Public Key */}
            <motion.div animate={{ opacity: keyStep >= 6 ? 1 : 0.3 }}
              style={{
                background: 'rgba(12, 14, 18, 0.9)', border: '1px solid rgba(74,222,128,0.15)',
                borderRadius: '16px', padding: '24px', flex: 1,
              }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#4ade80' }}>lock</span>
                <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '13px', fontWeight: 600, color: '#4ade80', letterSpacing: '0.08em', textTransform: 'uppercase' as const }}>
                  Public Key
                </span>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '10px', color: '#6a7f94', marginLeft: 'auto' }}>
                  Share freely
                </span>
              </div>
              <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '22px', fontWeight: 700, color: '#4ade80', marginBottom: '4px' }}>
                ({keys.e}, {keys.n})
              </div>
              <div style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', color: '#6a7f94' }}>
                e = {keys.e}, n = {keys.n}
              </div>
            </motion.div>

            {/* Private Key */}
            <motion.div animate={{ opacity: keyStep >= 6 ? 1 : 0.3 }}
              style={{
                background: 'rgba(12, 14, 18, 0.9)', border: '1px solid rgba(248,113,113,0.15)',
                borderRadius: '16px', padding: '24px', flex: 1,
              }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#f87171' }}>key</span>
                <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '13px', fontWeight: 600, color: '#f87171', letterSpacing: '0.08em', textTransform: 'uppercase' as const }}>
                  Private Key
                </span>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '10px', color: '#6a7f94', marginLeft: 'auto' }}>
                  Keep secret!
                </span>
              </div>
              <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '22px', fontWeight: 700, color: '#f87171', marginBottom: '4px' }}>
                ({keys.d}, {keys.n})
              </div>
              <div style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', color: '#6a7f94' }}>
                d = {keys.d}, n = {keys.n}
              </div>
            </motion.div>

            {/* Quick info */}
            <div style={{
              padding: '14px 16px', borderRadius: '10px', background: 'rgba(251,146,60,0.05)',
              border: '1px solid rgba(251,146,60,0.1)',
            }}>
              <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '11px', color: AC, lineHeight: 1.6 }}>
                Encrypt: C = M<sup>e</sup> mod n<br />
                Decrypt: M = C<sup>d</sup> mod n
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ═══ ENCRYPTION DEMO ═══ */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }} style={{ maxWidth: '1300px', margin: '32px auto 0', padding: '0 48px' }}>
        <div style={{
          background: 'rgba(12, 14, 18, 0.9)', border: '1px solid rgba(251,146,60,0.12)',
          borderRadius: '16px', padding: '28px', overflow: 'hidden',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>mail_lock</span>
            <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
              Message Encryption Demo
            </h2>
          </div>

          {/* Input + Button */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' as const }}>
            <input
              type="text"
              value={message}
              onChange={(e) => { if (!isEncrypting) setMessage(e.target.value.slice(0, 20)) }}
              placeholder="Type a message..."
              maxLength={20}
              style={{
                fontFamily: 'Space Mono, monospace', fontSize: '16px', fontWeight: 700,
                padding: '12px 20px', borderRadius: '10px', border: `1px solid ${AC}30`,
                background: 'rgba(251,146,60,0.05)', color: '#e2e2e8', flex: 1, minWidth: '200px',
                outline: 'none', transition: 'border-color 0.2s',
              }}
              onFocus={(e) => (e.target.style.borderColor = `${AC}60`)}
              onBlur={(e) => (e.target.style.borderColor = `${AC}30`)}
            />
            <button onClick={encryptMessage} disabled={isEncrypting || !message || keyStep < 6}
              style={{
                fontFamily: 'Sora, sans-serif', fontSize: '13px', fontWeight: 600, padding: '12px 28px',
                borderRadius: '10px', border: 'none',
                background: isEncrypting || keyStep < 6 ? `${AC}30` : `linear-gradient(135deg, ${AC}, #e67e22)`,
                color: isEncrypting || keyStep < 6 ? AC : '#0a0c10',
                cursor: isEncrypting || keyStep < 6 ? 'default' : 'pointer',
                transition: 'all 0.25s', display: 'flex', alignItems: 'center', gap: '6px',
                boxShadow: isEncrypting || keyStep < 6 ? 'none' : `0 4px 20px ${AC}40`,
                opacity: keyStep < 6 ? 0.5 : 1,
              }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                {isEncrypting ? 'hourglass_top' : 'enhanced_encryption'}
              </span>
              {isEncrypting ? 'Encrypting...' : 'Encrypt & Decrypt'}
            </button>
            {keyStep < 6 && (
              <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#988f85', alignSelf: 'center' }}>
                Generate keys first &uarr;
              </span>
            )}
          </div>

          {/* Encryption Pipeline Visual */}
          {encryptedChars.length > 0 && (
            <div style={{ overflowX: 'auto' }}>
              {/* Pipeline header */}
              <div style={{ display: 'grid', gridTemplateColumns: '60px 80px 120px 100px 120px 80px 60px', gap: '4px', marginBottom: '8px', padding: '0 4px' }}>
                {['Char', 'ASCII', 'Encryption', 'Cipher', 'Decryption', 'ASCII', 'Char'].map((h, i) => (
                  <div key={h+i} style={{ fontFamily: 'Sora, sans-serif', fontSize: '9px', fontWeight: 600,
                    letterSpacing: '0.12em', textTransform: 'uppercase' as const,
                    color: [0, 1, 5, 6].includes(i) ? '#4ade80' : i === 3 ? '#f87171' : '#6a7f94',
                    textAlign: 'center' as const }}>
                    {h}
                  </div>
                ))}
              </div>

              {/* Animated rows */}
              {encryptedChars.map((c, i) => {
                const visible = i < visibleChars
                return (
                  <motion.div key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: visible ? 1 : 0.1, y: visible ? 0 : 8 }}
                    transition={{ duration: 0.3 }}
                    style={{
                      display: 'grid', gridTemplateColumns: '60px 80px 120px 100px 120px 80px 60px',
                      gap: '4px', padding: '6px 4px', borderRadius: '8px',
                      background: visible ? 'rgba(251,146,60,0.03)' : 'transparent',
                      marginBottom: '4px',
                    }}>
                    {/* Plaintext char */}
                    <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '16px', fontWeight: 700,
                      color: '#4ade80', textAlign: 'center' as const }}>
                      {visible ? `"${c.char}"` : '\u2022'}
                    </div>
                    {/* ASCII value */}
                    <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '14px', fontWeight: 700,
                      color: '#4ade80', textAlign: 'center' as const, opacity: 0.7 }}>
                      {visible ? c.ascii : ''}
                    </div>
                    {/* Encryption formula */}
                    <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '10px',
                      color: '#988f85', textAlign: 'center' as const, lineHeight: '20px' }}>
                      {visible ? `${c.ascii}^${keys.e} mod ${keys.n}` : ''}
                    </div>
                    {/* Cipher value */}
                    <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '16px', fontWeight: 700,
                      color: '#f87171', textAlign: 'center' as const,
                      background: visible ? 'rgba(248,113,113,0.08)' : 'transparent',
                      borderRadius: '6px', padding: '2px 0' }}>
                      {visible ? c.encrypted : ''}
                    </div>
                    {/* Decryption formula */}
                    <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '10px',
                      color: '#988f85', textAlign: 'center' as const, lineHeight: '20px' }}>
                      {visible ? `${c.encrypted}^${keys.d} mod ${keys.n}` : ''}
                    </div>
                    {/* Decrypted ASCII */}
                    <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '14px', fontWeight: 700,
                      color: '#4ade80', textAlign: 'center' as const, opacity: 0.7 }}>
                      {visible ? c.decrypted : ''}
                    </div>
                    {/* Decrypted char */}
                    <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '16px', fontWeight: 700,
                      color: c.decrypted === c.ascii ? '#4ade80' : '#f87171', textAlign: 'center' as const }}>
                      {visible ? `"${String.fromCharCode(c.decrypted)}"` : ''}
                      {visible && c.decrypted === c.ascii && (
                        <span style={{ fontSize: '10px', marginLeft: '2px' }}>&check;</span>
                      )}
                    </div>
                  </motion.div>
                )
              })}

              {/* Summary */}
              {visibleChars >= encryptedChars.length && encryptedChars.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
                  style={{ marginTop: '16px', display: 'flex', gap: '16px', flexWrap: 'wrap' as const }}>
                  <div style={{ padding: '10px 16px', borderRadius: '8px', background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.12)' }}>
                    <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', color: '#6a7f94', letterSpacing: '0.1em', textTransform: 'uppercase' as const }}>Encrypted </span>
                    <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '13px', fontWeight: 700, color: '#f87171' }}>
                      [{encryptedChars.map((c) => c.encrypted).join(', ')}]
                    </span>
                  </div>
                  <div style={{ padding: '10px 16px', borderRadius: '8px', background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.12)' }}>
                    <span style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', color: '#6a7f94', letterSpacing: '0.1em', textTransform: 'uppercase' as const }}>Decrypted </span>
                    <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '13px', fontWeight: 700, color: '#4ade80' }}>
                      &quot;{encryptedChars.map((c) => String.fromCharCode(c.decrypted)).join('')}&quot;
                    </span>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </motion.div>

      {/* ═══ SECURITY STRENGTH ═══ */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }} style={{ maxWidth: '1300px', margin: '48px auto 0', padding: '0 48px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '24px', color: '#d7c4a6' }}>shield</span>
          <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '24px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
            Security Strength
          </h2>
        </div>

        <div style={{
          background: 'rgba(12, 14, 18, 0.9)', border: '1px solid rgba(251,146,60,0.1)',
          borderRadius: '16px', padding: '28px',
        }}>
          <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '14px', color: '#988f85', margin: '0 0 24px', lineHeight: 1.6 }}>
            RSA security depends on the difficulty of factoring n = p &times; q. As key size grows,
            the time to factor increases exponentially &mdash; making large keys practically unbreakable.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column' as const, gap: '8px' }}>
            {SECURITY_LEVELS.map((level) => {
              const barPct = Math.min((Math.log2(level.bits + 1) / 12) * 100, 100)
              return (
                <div key={level.bits} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '12px', fontWeight: 700,
                    color: '#6a7f94', width: '70px', textAlign: 'right' as const }}>
                    {level.label}
                  </span>
                  <div style={{ flex: 1, height: '28px', borderRadius: '6px', background: 'rgba(255,255,255,0.03)',
                    overflow: 'hidden', position: 'relative' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${barPct}%` }}
                      transition={{ duration: 0.8, delay: level.bits * 0.0005 }}
                      style={{
                        height: '100%', borderRadius: '6px',
                        background: `linear-gradient(90deg, ${level.color}30, ${level.color}60)`,
                        display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: '8px',
                      }}>
                    </motion.div>
                    <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                      fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '11px', color: '#988f85' }}>
                      Factor time: {level.time}
                    </span>
                  </div>
                  <span style={{
                    fontFamily: 'Sora, sans-serif', fontSize: '10px', fontWeight: 600, letterSpacing: '0.08em',
                    textTransform: 'uppercase' as const, color: level.color, width: '90px',
                    padding: '4px 8px', borderRadius: '4px', background: `${level.color}10`,
                    textAlign: 'center' as const,
                  }}>
                    {level.status}
                  </span>
                </div>
              )
            })}
          </div>

          <div style={{
            marginTop: '20px', padding: '14px 16px', borderRadius: '10px',
            background: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.1)',
            display: 'flex', alignItems: 'center', gap: '10px',
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: '#4ade80' }}>info</span>
            <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', color: '#988f85', lineHeight: 1.5 }}>
              NIST recommends a minimum of <strong style={{ color: '#4ade80' }}>2048-bit</strong> RSA keys.
              For long-term security beyond 2030, <strong style={{ color: '#4ade80' }}>4096-bit</strong> keys are advised.
            </span>
          </div>
        </div>
      </motion.section>

      {/* ═══ HOW RSA WORKS ═══ */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }} style={{ maxWidth: '1300px', margin: '48px auto 0', padding: '0 48px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '24px', color: '#d7c4a6' }}>school</span>
          <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '24px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
            How RSA Works
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '24px' }}>
          {/* The Math */}
          <div style={{ background: 'rgba(26,28,32,0.6)', border: `1px solid ${AC}18`, borderRadius: '16px', padding: '28px', backdropFilter: 'blur(12px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${AC}15`,
                display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: AC }}>calculate</span>
              </div>
              <div>
                <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  The Mathematics
                </h3>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#6a7f94' }}>
                  Rivest, Shamir, Adleman &mdash; 1977
                </span>
              </div>
            </div>

            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '14px', lineHeight: 1.7, color: '#988f85', margin: '0 0 16px' }}>
              RSA relies on a beautiful mathematical property: while multiplying two large primes is
              trivial, factoring their product back into the original primes is computationally
              infeasible for sufficiently large numbers.
            </p>

            <div style={{ margin: '16px 0' }}>
              <h4 style={{ fontFamily: 'Sora, sans-serif', fontSize: '12px', fontWeight: 600, color: AC,
                letterSpacing: '0.08em', textTransform: 'uppercase' as const, marginBottom: '10px' }}>
                Core Principle
              </h4>
              <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '14px', color: '#e2e2e8',
                padding: '14px 18px', borderRadius: '10px', background: `${AC}08`, border: `1px solid ${AC}15`, marginBottom: '12px' }}>
                Easy: p &times; q = n<br />
                Hard: n &rarr; p, q (factor)
              </div>
              <ul style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', color: '#7a756e', lineHeight: 1.8, paddingLeft: '18px', margin: 0 }}>
                <li>Euler&apos;s theorem: M<sup>&#x3C6;(n)</sup> &equiv; 1 (mod n)</li>
                <li>Since e &times; d &equiv; 1 (mod &#x3C6;(n))</li>
                <li>M<sup>e&times;d</sup> = M<sup>1+k&times;&#x3C6;(n)</sup> = M &times; (M<sup>&#x3C6;(n)</sup>)<sup>k</sup> &equiv; M</li>
                <li>Therefore decryption always recovers the original</li>
              </ul>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '16px' }}>
              {[
                { label: 'Key Gen', value: 'O(k\u00B4) bits' },
                { label: 'Encrypt', value: 'O(k\u00B2) bits' },
                { label: 'Decrypt', value: 'O(k\u00B3) bits' },
                { label: 'Best Attack', value: 'GNFS O(e^{n\u00B9\u00B3})' },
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

          {/* Asymmetric Key Concept */}
          <div style={{ background: 'rgba(26,28,32,0.6)', border: '1px solid rgba(110,198,255,0.12)', borderRadius: '16px', padding: '28px', backdropFilter: 'blur(12px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(110,198,255,0.1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#6EC6FF' }}>swap_horiz</span>
              </div>
              <div>
                <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 600, color: '#e2e2e8', margin: 0 }}>
                  Asymmetric Encryption
                </h3>
                <span style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#6a7f94' }}>
                  The Key Exchange Problem
                </span>
              </div>
            </div>

            <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '14px', lineHeight: 1.7, color: '#988f85', margin: '0 0 16px' }}>
              Before RSA, sharing encrypted messages required both parties to first agree on a secret
              key &mdash; but how do you share that key securely? RSA solved this with two keys: one
              to lock (public) and another to unlock (private).
            </p>

            <div style={{ margin: '16px 0' }}>
              <h4 style={{ fontFamily: 'Sora, sans-serif', fontSize: '12px', fontWeight: 600, color: '#6EC6FF',
                letterSpacing: '0.08em', textTransform: 'uppercase' as const, marginBottom: '10px' }}>
                How Two Parties Communicate
              </h4>
              <ol style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '13px', color: '#7a756e', lineHeight: 1.8, paddingLeft: '18px', margin: 0 }}>
                <li>Alice generates a key pair and publishes her <strong style={{ color: '#4ade80' }}>public key</strong></li>
                <li>Bob encrypts his message using Alice&apos;s public key</li>
                <li>Only Alice&apos;s <strong style={{ color: '#f87171' }}>private key</strong> can decrypt it</li>
                <li>Even if Eve intercepts the ciphertext, she cannot read it</li>
                <li>Bob never needed to know Alice&apos;s private key</li>
              </ol>
            </div>

            <div style={{
              padding: '14px 16px', borderRadius: '10px', background: 'rgba(110,198,255,0.05)',
              border: '1px solid rgba(110,198,255,0.1)', marginTop: '16px',
            }}>
              <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '10px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: '#6EC6FF', marginBottom: '6px' }}>
                Real-World Analogy
              </div>
              <p style={{ fontFamily: 'Hanken Grotesk, sans-serif', fontSize: '12px', color: '#988f85', lineHeight: 1.6, margin: 0 }}>
                Think of a <strong style={{ color: '#cfc5b9' }}>mailbox</strong>: anyone can drop a
                letter through the slot (encrypt with public key), but only the person with the
                mailbox key can open it and read the contents (decrypt with private key).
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

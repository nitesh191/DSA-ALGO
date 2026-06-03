'use client'
import { useState, useRef, useCallback, useEffect, KeyboardEvent } from 'react'
import { Language } from './questions'

interface CodeEditorProps {
  code: string
  language: Language
  onChange: (code: string) => void
  onRun: () => void
  onSubmit: () => void
}

const LANG_LABELS: Record<Language, string> = { javascript: 'JavaScript', python: 'Python', java: 'Java', cpp: 'C++' }

export default function CodeEditor({ code, language, onChange, onRun, onSubmit }: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const lineNumbersRef = useRef<HTMLDivElement>(null)
  const [isFocused, setIsFocused] = useState(false)

  const lines = code.split('\n')
  const lineCount = lines.length

  // Sync scroll between textarea and line numbers
  const handleScroll = useCallback(() => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop
    }
  }, [])

  // Handle tab key for indentation
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const textarea = textareaRef.current
      if (!textarea) return
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const newCode = code.substring(0, start) + '    ' + code.substring(end)
      onChange(newCode)
      // Set cursor position after tab
      requestAnimationFrame(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 4
      })
    }

    // Ctrl+Enter = Run
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
      e.preventDefault()
      onRun()
    }

    // Ctrl+Shift+Enter = Submit
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.shiftKey) {
      e.preventDefault()
      onSubmit()
    }
  }

  // Auto-resize
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.max(textareaRef.current.scrollHeight, 400) + 'px'
    }
  }, [code])

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      background: '#0c0e12',
      borderRadius: '12px',
      overflow: 'hidden',
      border: isFocused ? '1px solid rgba(243,223,192,0.15)' : '1px solid rgba(243,223,192,0.06)',
      transition: 'border-color 0.2s ease',
    }}>
      {/* Editor Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 16px',
        borderBottom: '1px solid rgba(243,223,192,0.06)',
        background: 'rgba(22,24,28,0.6)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '14px', color: '#d7c4a6' }}>code</span>
          <span style={{
            fontFamily: 'Hanken Grotesk, sans-serif',
            fontSize: '11px',
            fontWeight: 600,
            color: '#988f85',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}>
            {LANG_LABELS[language]}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{
            fontFamily: 'Hanken Grotesk, sans-serif',
            fontSize: '10px',
            color: '#4c463d',
          }}>
            Ctrl+Enter = Run · Ctrl+Shift+Enter = Submit
          </span>
        </div>
      </div>

      {/* Editor Body */}
      <div style={{
        flex: 1,
        display: 'flex',
        overflow: 'auto',
        position: 'relative',
        minHeight: '300px',
      }}>
        {/* Line Numbers */}
        <div
          ref={lineNumbersRef}
          style={{
            padding: '16px 0',
            minWidth: '48px',
            textAlign: 'right',
            userSelect: 'none',
            overflow: 'hidden',
            borderRight: '1px solid rgba(243,223,192,0.04)',
            background: 'rgba(12,14,18,0.8)',
          }}
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i} style={{
              paddingRight: '12px',
              paddingLeft: '8px',
              fontFamily: "'Space Mono', monospace",
              fontSize: '13px',
              lineHeight: '22px',
              color: '#4c463d',
              height: '22px',
            }}>
              {i + 1}
            </div>
          ))}
        </div>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={code}
          onChange={e => onChange(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          style={{
            flex: 1,
            padding: '16px',
            border: 'none',
            outline: 'none',
            resize: 'none',
            background: 'transparent',
            color: '#e2e2e8',
            fontFamily: "'Space Mono', monospace",
            fontSize: '13px',
            lineHeight: '22px',
            tabSize: 4,
            whiteSpace: 'pre',
            overflowWrap: 'normal',
            overflowX: 'auto',
            caretColor: '#f3dfc0',
          }}
        />
      </div>
    </div>
  )
}

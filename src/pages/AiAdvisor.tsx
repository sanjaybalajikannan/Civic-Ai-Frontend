import React, { useState, useRef, useEffect, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { loadChatHistory } from '../api/ai'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  streaming?: boolean
  intent?: string
  recommendations?: string[]  // service codes from streaming done event
  timestamp: number
}

const STORAGE_KEY = 'civicai_chat_v2'

const GREETING: ChatMessage = {
  role: 'assistant',
  content: "Hello! I'm CivicAI, your government schemes assistant.\n\nI can help you:\n• Find schemes you're eligible for\n• Explain what any scheme is about\n• Guide you on how to apply\n• Answer questions about eligibility and documents\n\nWhat would you like to know?",
  timestamp: Date.now(),
}

const QUICK_PROMPTS = [
  'What schemes am I eligible for?',
  'Explain Ayushman Bharat PM-JAY',
  'Schemes for farmers',
  'How to apply for PM Kisan?',
  'Scholarships for students',
  'PM MUDRA Yojana benefits',
]

const INTENT_LABELS: Record<string, string> = {
  FIND_SERVICES: '🔍 Searching schemes…',
  FIND_JOBS: '💼 Looking up jobs…',
  ELIGIBILITY: '✅ Checking eligibility…',
  INFORMATION: '💬 Thinking…',
  GREETING: '👋',
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

function inlineFormat(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|https?:\/\/[^\s<>"]+)/g)
  return parts.map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>
    if (/^\*[^*]+\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>
    if (/^`[^`]+`$/.test(part)) return <code key={i} className="bg-[#F1F5F9] text-[#1D4ED8] px-1.5 py-0.5 rounded text-xs font-mono">{part.slice(1, -1)}</code>
    if (/^https?:\/\//.test(part)) return <a key={i} href={part} target="_blank" rel="noreferrer" className="text-[#1D4ED8] underline hover:text-blue-800 break-all">{part}</a>
    return part
  })
}

function renderMarkdown(text: string) {
  const lines = text.split('\n')
  const elements: React.ReactNode[] = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (/^#{1,3} (.+)/.test(line)) {
      elements.push(<p key={i} className="font-bold text-[#1E3A8A] text-sm mt-3 mb-1">{line.replace(/^#{1,3} /, '')}</p>)
    } else if (/^(\d+)\. (.+)/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\. /.test(lines[i])) { items.push(lines[i].replace(/^\d+\. /, '')); i++ }
      elements.push(<ol key={`ol-${i}`} className="list-decimal list-inside space-y-1 my-2 ml-1">{items.map((it, j) => <li key={j} className="text-sm leading-relaxed">{inlineFormat(it)}</li>)}</ol>)
      continue
    } else if (/^[-•*] (.+)/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^[-•*] /.test(lines[i])) { items.push(lines[i].replace(/^[-•*] /, '')); i++ }
      elements.push(
        <ul key={`ul-${i}`} className="space-y-1 my-2 ml-1">
          {items.map((it, j) => (
            <li key={j} className="text-sm leading-relaxed flex gap-2">
              <span className="text-[#0F766E] shrink-0 mt-0.5">•</span>
              <span>{inlineFormat(it)}</span>
            </li>
          ))}
        </ul>
      )
      continue
    } else if (line.startsWith('---') || line.startsWith('___')) {
      elements.push(<hr key={i} className="border-[#E2E8F0] my-2" />)
    } else if (line.trim() === '') {
      elements.push(<div key={i} className="h-1.5" />)
    } else {
      elements.push(<p key={i} className="text-sm leading-relaxed">{inlineFormat(line)}</p>)
    }
    i++
  }
  return elements
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`flex gap-2.5 mb-5 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5 ${isUser ? 'bg-[#0F766E]' : 'bg-[#6D28D9]'}`}>
        {isUser ? 'You' : 'AI'}
      </div>
      <div className={`flex-1 max-w-[85%] ${isUser ? 'flex flex-col items-end' : ''}`}>
        {/* Intent badge — shown while streaming */}
        {!isUser && msg.streaming && msg.intent && (
          <span className="text-xs text-[#6D28D9] mb-1 inline-block animate-pulse">
            {INTENT_LABELS[msg.intent] ?? '💬 Thinking…'}
          </span>
        )}
        <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? 'bg-[#1D4ED8] text-white rounded-tr-sm shadow-sm'
            : 'bg-white dark:bg-[#111A2E] border border-[#E2E8F0] dark:border-[#22304A] text-[#0F172A] dark:text-[#E5EAF3] rounded-tl-sm shadow-sm'
        }`}>
          {isUser ? (
            <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
          ) : (
            <div className="space-y-0.5">
              {renderMarkdown(msg.content)}
              {msg.streaming && (
                <span className="inline-block w-[2px] h-4 bg-[#6D28D9] animate-pulse ml-0.5 align-middle" />
              )}
            </div>
          )}
        </div>
        <p className="text-xs text-[#475569] mt-1 px-1">{formatTime(msg.timestamp)}</p>

        {/* Recommendation chips — service codes from streaming done event */}
        {!isUser && (msg.recommendations?.length ?? 0) > 0 && (
          <div className="mt-2 w-full">
            <p className="text-xs text-[#475569] mb-1.5 font-medium">Relevant schemes:</p>
            <div className="flex flex-wrap gap-2">
              {msg.recommendations!.map(code => (
                <Link key={code} to={`/services/${code}`}
                  className="text-xs bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] rounded-full px-3 py-1.5 hover:bg-[#BFDBFE] transition-colors font-medium">
                  📋 {code}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function AiAdvisor() {
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [restored, setRestored] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  // Restore history: try API first (server-side), fall back to localStorage for offline use
  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      loadChatHistory(40)
        .then(turns => {
          if (turns.length > 0) {
            const restored: ChatMessage[] = turns.map(t => ({
              role: t.role,
              content: t.content,
              intent: t.intent ?? undefined,
              timestamp: new Date(t.createdAt).getTime(),
            }))
            setMessages([{ ...GREETING, timestamp: Date.now() }, ...restored])
            setRestored(true)
          }
        })
        .catch(() => {
          // Fall back to localStorage if API fails
          try {
            const stored = localStorage.getItem(STORAGE_KEY)
            if (stored) {
              const parsed = JSON.parse(stored) as { messages: ChatMessage[] }
              if (parsed.messages && parsed.messages.length > 1) {
                setMessages(parsed.messages)
                setRestored(true)
              }
            }
          } catch {}
        })
    } else {
      try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored) {
          const parsed = JSON.parse(stored) as { messages: ChatMessage[] }
          if (parsed.messages && parsed.messages.length > 1) {
            setMessages(parsed.messages)
            setRestored(true)
          }
        }
      } catch {}
    }
  }, [])

  // Persist to localStorage (but skip messages that are still streaming)
  useEffect(() => {
    const stable = messages.filter(m => !m.streaming)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ messages: stable, savedAt: new Date().toISOString() }))
    } catch {}
  }, [messages])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  function newChat() {
    if (abortRef.current) abortRef.current.abort()
    localStorage.removeItem(STORAGE_KEY)
    setMessages([{ ...GREETING, timestamp: Date.now() }])
    setRestored(false)
    setError('')
    setLoading(false)
    textareaRef.current?.focus()
  }

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return
    setError('')

    const userMsg: ChatMessage = { role: 'user', content: text, timestamp: Date.now() }
    const updatedMessages = [...messages, userMsg]
    setMessages(updatedMessages)
    setInput('')
    setLoading(true)
    if (textareaRef.current) textareaRef.current.style.height = 'auto'

    // Cancel any in-flight stream
    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller

    // Add a placeholder streaming message immediately
    const placeholderMsg: ChatMessage = {
      role: 'assistant',
      content: '',
      streaming: true,
      timestamp: Date.now(),
    }
    setMessages(prev => [...prev, placeholderMsg])

    // History: last 10 completed messages, excluding current user message and placeholder.
    // Use pre-update `messages` so the current question isn't sent twice (once in history, once as message).
    const history = messages.slice(1).slice(-10).map(m => ({
      role: m.role,
      content: m.content,
    }))

    try {
      const jwtToken = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE}/api/v1/ai/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(jwtToken ? { Authorization: `Bearer ${jwtToken}` } : {}),
        },
        body: JSON.stringify({ message: text, history }),
        signal: controller.signal,
      })

      if (!response.ok) {
        const errText = await response.text().catch(() => 'Chat request failed')
        throw new Error(errText || `HTTP ${response.status}`)
      }

      const reader = response.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let accumulatedContent = ''
      let currentIntent: string | undefined

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const raw = line.slice(6).trim()
          if (!raw || raw === '[DONE]') continue

          let event: { type: string; token?: string; intent?: string; recommendations?: string[]; message?: string }
          try { event = JSON.parse(raw) } catch { continue }

          if (event.type === 'intent') {
            currentIntent = event.intent
            setMessages(prev => {
              const copy = [...prev]
              const last = copy[copy.length - 1]
              if (last.streaming) copy[copy.length - 1] = { ...last, intent: event.intent }
              return copy
            })
          } else if (event.type === 'token' && event.token) {
            accumulatedContent += event.token
            const snapshot = accumulatedContent
            setMessages(prev => {
              const copy = [...prev]
              const last = copy[copy.length - 1]
              if (last.streaming) copy[copy.length - 1] = { ...last, content: snapshot }
              return copy
            })
          } else if (event.type === 'done') {
            setMessages(prev => {
              const copy = [...prev]
              const last = copy[copy.length - 1]
              if (last.streaming) {
                copy[copy.length - 1] = {
                  ...last,
                  streaming: false,
                  intent: currentIntent,
                  recommendations: event.recommendations?.length ? event.recommendations : undefined,
                }
              }
              return copy
            })
          } else if (event.type === 'error') {
            throw new Error(event.message || 'AI service error')
          }
        }
      }

      // Finalise — ensure streaming flag is cleared even if no done event came
      setMessages(prev => {
        const copy = [...prev]
        const last = copy[copy.length - 1]
        if (last.streaming) copy[copy.length - 1] = { ...last, streaming: false, intent: currentIntent }
        return copy
      })

    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        // User cancelled — remove the placeholder
        setMessages(prev => prev.filter(m => !m.streaming))
        return
      }
      const msg = err instanceof Error ? err.message : 'Request failed. Please try again.'
      setError(msg)
      // Replace streaming placeholder with error state
      setMessages(prev => {
        const copy = [...prev]
        const last = copy[copy.length - 1]
        if (last.streaming) {
          copy[copy.length - 1] = {
            ...last,
            streaming: false,
            content: last.content || '⚠️ Could not get a response. Please try again.',
          }
        }
        return copy
      })
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    sendMessage(input)
  }

  function handleTextareaInput(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setInput(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
  }

  const userCount = messages.filter(m => m.role === 'user').length
  const showQuickPrompts = messages.length <= 1

  return (
    <div className="h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1220] overflow-hidden">
      <Navbar />

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="hidden lg:flex flex-col w-60 bg-white dark:bg-[#111A2E] border-r border-[#E2E8F0] dark:border-[#22304A] p-4 shrink-0">
          <div className="mb-4">
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-9 h-9 bg-gradient-to-br from-[#6D28D9] to-[#1D4ED8] rounded-xl flex items-center justify-center text-white font-bold text-sm">AI</div>
              <div>
                <p className="font-semibold text-sm text-[#0F172A] dark:text-[#E5EAF3]">CivicAI</p>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-[#15803D] rounded-full"></span>
                  <span className="text-xs text-[#475569] dark:text-[#9AA8BF]">Online</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-[#475569] dark:text-[#9AA8BF] mt-2 leading-relaxed">
              AI-powered government schemes navigator. Powered by Gemini.
            </p>
          </div>

          <button onClick={newChat}
            className="w-full mb-4 py-2 bg-[#6D28D9] text-white rounded-xl text-xs font-medium hover:bg-violet-800 transition-colors flex items-center justify-center gap-1.5">
            <span>+</span> New Conversation
          </button>

          {restored && (
            <div className="bg-[#EDE9FE] border border-[#DDD6FE] rounded-lg px-3 py-2 mb-4 text-xs text-[#6D28D9]">
              ↩ Restored previous chat
            </div>
          )}

          <div className="flex-1 overflow-y-auto">
            <p className="text-xs font-medium text-[#475569] uppercase tracking-wide mb-2">Quick Questions</p>
            <div className="space-y-1">
              {QUICK_PROMPTS.map(prompt => (
                <button key={prompt} onClick={() => sendMessage(prompt)} disabled={loading}
                  className="w-full text-left text-xs text-[#475569] hover:text-[#1D4ED8] hover:bg-[#EFF6FF] px-3 py-2 rounded-lg transition-colors disabled:opacity-50 leading-tight">
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-[#E2E8F0] dark:border-[#22304A]">
            <p className="text-xs text-[#475569] dark:text-[#9AA8BF] leading-relaxed">
              Scheme data from official government portals. Final eligibility determined by respective authorities.
            </p>
          </div>
        </aside>

        {/* Chat area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="bg-white dark:bg-[#111A2E] border-b border-[#E2E8F0] dark:border-[#22304A] px-4 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-gradient-to-br from-[#6D28D9] to-[#1D4ED8] rounded-lg flex items-center justify-center text-white text-xs font-bold">AI</div>
              <span className="text-sm font-semibold text-[#0F172A] dark:text-[#E5EAF3]">Government Schemes Assistant</span>
              <span className="text-xs text-[#475569] hidden sm:inline">· {userCount} messages</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={newChat}
                className="text-xs text-[#475569] hover:text-[#1D4ED8] hover:bg-[#EFF6FF] px-3 py-1.5 rounded-lg transition-colors lg:hidden">
                New chat
              </button>
              <span className="text-xs text-[#475569] hidden sm:flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-[#15803D] rounded-full"></span>
                {loading ? <span className="animate-pulse text-[#6D28D9]">Streaming…</span> : 'Gemini AI'}
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-5">
            {showQuickPrompts && (
              <div className="mb-6">
                <p className="text-xs text-[#475569] mb-2 font-medium">Suggested questions:</p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_PROMPTS.map(prompt => (
                    <button key={prompt} onClick={() => sendMessage(prompt)} disabled={loading}
                      className="text-xs bg-white border border-[#E2E8F0] text-[#1D4ED8] px-3 py-1.5 rounded-full hover:border-[#1D4ED8] hover:bg-[#EFF6FF] transition-colors disabled:opacity-50 shadow-sm">
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, i) => <MessageBubble key={i} msg={msg} />)}

            {error && (
              <div className="bg-[#FEE2E2] border border-[#FCA5A5] rounded-xl p-3 mb-3 text-sm text-[#B91C1C]">
                ⚠️ {error}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="bg-white dark:bg-[#111A2E] border-t border-[#E2E8F0] dark:border-[#22304A] px-4 py-3">
            <form onSubmit={handleSubmit} className="flex gap-2 items-end">
              <div className="flex-1 bg-[#F8FAFC] dark:bg-[#0B1220] rounded-2xl border border-[#E2E8F0] dark:border-[#22304A] focus-within:border-[#6D28D9] focus-within:ring-1 focus-within:ring-[#6D28D9] transition-all px-4 py-2.5">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={handleTextareaInput}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input) } }}
                  placeholder="Ask about schemes, jobs, eligibility…"
                  rows={1}
                  maxLength={1000}
                  className="w-full resize-none focus:outline-none text-sm text-[#0F172A] dark:text-[#E5EAF3] placeholder-[#475569] bg-transparent leading-relaxed max-h-28 overflow-y-auto"
                />
              </div>
              <button type="submit" disabled={loading || !input.trim()}
                className="w-10 h-10 bg-[#6D28D9] text-white rounded-xl hover:bg-violet-800 disabled:opacity-40 transition-colors flex items-center justify-center shrink-0">
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2Z" />
                  </svg>
                )}
              </button>
            </form>
            <p className="text-xs text-[#475569] text-center mt-1.5">Press Enter to send · Shift+Enter for new line</p>
            <p className="text-xs text-[#94A3B8] text-center mt-1">
              CivicAI can make mistakes. Please verify important information from official government portals.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

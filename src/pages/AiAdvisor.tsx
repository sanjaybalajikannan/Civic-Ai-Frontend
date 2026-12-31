import React, { useState, useRef, useEffect, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { loadChatHistory } from '../api/ai'
import { ensureValidToken, doRefresh, BASE_URL } from '../api/client'

// ── types ─────────────────────────────────────────────────────────────────
interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  streaming?: boolean
  intent?: string
  recommendations?: string[]
  timestamp: number
}

// ── constants ─────────────────────────────────────────────────────────────
const STORAGE_KEY = 'civicai_chat_v2'

const GREETING: ChatMessage = {
  role: 'assistant',
  content: "Hello! I'm **CivicAI**, your AI-powered government services navigator.\n\nI can help you:\n- Find schemes you're eligible for\n- Explain what any scheme is about\n- Guide you through the application process\n- Answer eligibility and document questions\n\nWhat would you like to know today?",
  timestamp: Date.now(),
}

const QUICK_PROMPTS = [
  { label: 'Schemes I qualify for',      icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
  { label: 'Explain Ayushman Bharat',    icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z' },
  { label: 'Schemes for farmers',        icon: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2 2z' },
  { label: 'How to apply PM Kisan?',     icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
  { label: 'Scholarships for students',  icon: 'M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z' },
  { label: 'PM MUDRA Yojana benefits',   icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
]

const INTENT_LABELS: Record<string, { text: string; color: string; path: string }> = {
  FIND_SERVICES: { text: 'Searching schemes…',    color: 'text-indigo-600 dark:text-indigo-400',  path: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },
  FIND_JOBS:     { text: 'Looking up jobs…',      color: 'text-emerald-600 dark:text-emerald-400', path: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
  ELIGIBILITY:   { text: 'Checking eligibility…', color: 'text-violet-600 dark:text-violet-400',   path: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
  INFORMATION:   { text: 'Thinking…',             color: 'text-indigo-500 dark:text-indigo-400',   path: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
  GREETING:      { text: 'Responding…',           color: 'text-zinc-500',                          path: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' },
}

// ── helpers ───────────────────────────────────────────────────────────────
function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

function inlineFormat(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|https?:\/\/[^\s<>"]+)/g)
  return parts.map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i} className="font-semibold text-zinc-900 dark:text-zinc-100">{part.slice(2, -2)}</strong>
    if (/^\*[^*]+\*$/.test(part))     return <em key={i} className="italic">{part.slice(1, -1)}</em>
    if (/^`[^`]+`$/.test(part))       return <code key={i} className="bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-1.5 py-0.5 rounded-md text-xs font-mono border border-indigo-100 dark:border-indigo-800">{part.slice(1, -1)}</code>
    if (/^https?:\/\//.test(part))    return <a key={i} href={part} target="_blank" rel="noreferrer" className="text-indigo-600 dark:text-indigo-400 underline underline-offset-2 hover:text-violet-600 break-all">{part}</a>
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
      elements.push(
        <p key={i} className="font-bold text-indigo-900 dark:text-indigo-300 text-sm mt-3 mb-1 pb-1 border-b border-indigo-100 dark:border-indigo-800/40">
          {line.replace(/^#{1,3} /, '')}
        </p>
      )
    } else if (/^(\d+)\. (.+)/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\. /.test(lines[i])) { items.push(lines[i].replace(/^\d+\. /, '')); i++ }
      elements.push(
        <ol key={`ol-${i}`} className="list-none space-y-1.5 my-2">
          {items.map((it, j) => (
            <li key={j} className="text-sm leading-relaxed flex gap-2.5">
              <span className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{j + 1}</span>
              <span>{inlineFormat(it)}</span>
            </li>
          ))}
        </ol>
      )
      continue
    } else if (/^[-•*] (.+)/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^[-•*] /.test(lines[i])) { items.push(lines[i].replace(/^[-•*] /, '')); i++ }
      elements.push(
        <ul key={`ul-${i}`} className="space-y-1.5 my-2">
          {items.map((it, j) => (
            <li key={j} className="text-sm leading-relaxed flex gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 shrink-0 mt-2" />
              <span>{inlineFormat(it)}</span>
            </li>
          ))}
        </ul>
      )
      continue
    } else if (line.startsWith('---') || line.startsWith('___')) {
      elements.push(<hr key={i} className="border-zinc-200 dark:border-zinc-700 my-3" />)
    } else if (line.trim() === '') {
      elements.push(<div key={i} className="h-2" />)
    } else {
      elements.push(<p key={i} className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{inlineFormat(line)}</p>)
    }
    i++
  }
  return elements
}

// ── MessageBubble ─────────────────────────────────────────────────────────
function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === 'user'
  const intentMeta = msg.intent ? INTENT_LABELS[msg.intent] : null

  return (
    <div className={`flex gap-3 mb-6 animate-fade-in ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-2xl flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5 shadow-md ${
        isUser
          ? 'bg-gradient-to-br from-emerald-500 to-teal-600'
          : 'bg-gradient-to-br from-violet-600 to-indigo-600'
      }`}>
        {isUser
          ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
        }
      </div>

      <div className={`flex flex-col max-w-[80%] ${isUser ? 'items-end' : 'items-start'}`}>
        {/* Intent badge — shown while streaming */}
        {!isUser && msg.streaming && intentMeta && (
          <div className={`flex items-center gap-1.5 text-xs font-medium mb-1.5 ${intentMeta.color}`}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-pulse">
              <path d={intentMeta.path}/>
            </svg>
            <span className="animate-pulse">{intentMeta.text}</span>
          </div>
        )}

        {/* Bubble */}
        {isUser ? (
          <div className="bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-lg shadow-indigo-500/20">
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl rounded-tl-sm px-4 py-3.5 shadow-sm">
            {msg.streaming && msg.content === '' ? (
              <div className="flex items-center gap-1.5 py-1">
                <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            ) : (
              <div className="space-y-0.5">
                {renderMarkdown(msg.content)}
                {msg.streaming && (
                  <span className="inline-block w-0.5 h-4 bg-indigo-500 animate-pulse ml-0.5 align-middle rounded-full" />
                )}
              </div>
            )}
          </div>
        )}

        {/* Timestamp */}
        <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1.5 px-1">{formatTime(msg.timestamp)}</p>

        {/* Scheme recommendation chips */}
        {!isUser && (msg.recommendations?.length ?? 0) > 0 && (
          <div className="mt-2.5 w-full">
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-2 font-medium flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
              Relevant schemes:
            </p>
            <div className="flex flex-wrap gap-2">
              {msg.recommendations!.map(code => (
                <Link key={code} to={`/services/${code}`}
                  className="inline-flex items-center gap-1.5 text-xs bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-full px-3 py-1.5 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-all font-medium">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
                  {code}
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Welcome screen (shown before first message) ───────────────────────────
function WelcomeScreen({ onPrompt, loading }: { onPrompt: (p: string) => void; loading: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-4 py-10 animate-fade-in">
      <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-brand mb-5">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
        </svg>
      </div>
      <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-1 text-center">Government Schemes AI</h2>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center max-w-xs mb-8 leading-relaxed">
        Ask me anything about Indian government schemes, jobs, eligibility, and applications.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-lg">
        {QUICK_PROMPTS.map(({ label, icon }) => (
          <button key={label} onClick={() => onPrompt(label)} disabled={loading}
            className="flex items-center gap-3 text-left bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-4 py-3 hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 transition-all group disabled:opacity-50 shadow-sm">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center shrink-0 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/60 transition-colors">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2">
                <path d={icon}/>
              </svg>
            </div>
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 leading-tight">{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────
export default function AiAdvisor() {
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING])
  const [input, setInput]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [restored, setRestored] = useState(false)
  const bottomRef   = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const abortRef    = useRef<AbortController | null>(null)

  // Restore history from API, fall back to localStorage
  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    const tryLocal = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored) {
          const parsed = JSON.parse(stored) as { messages: ChatMessage[] }
          if (parsed.messages?.length > 1) { setMessages(parsed.messages); setRestored(true) }
        }
      } catch {}
    }
    if (token) {
      loadChatHistory(40)
        .then(turns => {
          if (turns.length > 0) {
            setMessages([{ ...GREETING, timestamp: Date.now() }, ...turns.map(t => ({
              role: t.role, content: t.content, intent: t.intent ?? undefined,
              timestamp: new Date(t.createdAt).getTime(),
            }))])
            setRestored(true)
          }
        })
        .catch(tryLocal)
    } else {
      tryLocal()
    }
  }, [])

  useEffect(() => {
    const stable = messages.filter(m => !m.streaming)
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ messages: stable, savedAt: new Date().toISOString() })) }
    catch {}
  }, [messages])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  function newChat() {
    if (abortRef.current) abortRef.current.abort()
    localStorage.removeItem(STORAGE_KEY)
    setMessages([{ ...GREETING, timestamp: Date.now() }])
    setRestored(false); setError(''); setLoading(false)
    textareaRef.current?.focus()
  }

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return
    setError('')
    setMessages(prev => [...prev, { role: 'user', content: text, timestamp: Date.now() }])
    setInput('')
    setLoading(true)
    if (textareaRef.current) textareaRef.current.style.height = 'auto'

    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setMessages(prev => [...prev, { role: 'assistant', content: '', streaming: true, timestamp: Date.now() }])

    const history = messages.slice(1).slice(-10).map(m => ({ role: m.role, content: m.content }))

    try {
      let jwtToken = await ensureValidToken()
      let response = await fetch(`${BASE_URL}/api/v1/ai/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(jwtToken ? { Authorization: `Bearer ${jwtToken}` } : {}) },
        body: JSON.stringify({ message: text, history }),
        signal: controller.signal,
      })

      if (response.status === 401) {
        jwtToken = await doRefresh()
        if (!jwtToken) return  // doRefresh already redirected to /login
        response = await fetch(`${BASE_URL}/api/v1/ai/chat/stream`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwtToken}` },
          body: JSON.stringify({ message: text, history }),
          signal: controller.signal,
        })
      }

      if (!response.ok) {
        let errMsg = 'Chat request failed. Please try again.'
        try {
          const parsed = JSON.parse(await response.text())
          if (parsed.message) errMsg = parsed.message
        } catch { /* ignore parse failure */ }
        throw new Error(errMsg)
      }

      const reader = response.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = '', accumulatedContent = '', currentIntent: string | undefined

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n'); buffer = lines.pop() ?? ''
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const raw = line.slice(6).trim()
          if (!raw || raw === '[DONE]') continue
          let event: { type: string; token?: string; intent?: string; recommendations?: string[]; message?: string }
          try { event = JSON.parse(raw) } catch { continue }

          if (event.type === 'intent') {
            currentIntent = event.intent
            setMessages(prev => { const c=[...prev]; const l=c[c.length-1]; if(l.streaming) c[c.length-1]={...l,intent:event.intent}; return c })
          } else if (event.type === 'token' && event.token) {
            accumulatedContent += event.token
            const snap = accumulatedContent
            setMessages(prev => { const c=[...prev]; const l=c[c.length-1]; if(l.streaming) c[c.length-1]={...l,content:snap}; return c })
          } else if (event.type === 'done') {
            setMessages(prev => { const c=[...prev]; const l=c[c.length-1]; if(l.streaming) c[c.length-1]={...l,streaming:false,intent:currentIntent,recommendations:event.recommendations?.length?event.recommendations:undefined}; return c })
          } else if (event.type === 'error') {
            throw new Error(event.message || 'AI service error')
          }
        }
      }
      setMessages(prev => { const c=[...prev]; const l=c[c.length-1]; if(l.streaming) c[c.length-1]={...l,streaming:false,intent:currentIntent}; return c })

    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        setMessages(prev => prev.filter(m => !m.streaming)); return
      }
      const msg = err instanceof Error ? err.message : 'Request failed. Please try again.'
      setError(msg)
      setMessages(prev => { const c=[...prev]; const l=c[c.length-1]; if(l.streaming) c[c.length-1]={...l,streaming:false,content:l.content||'Sorry, I could not get a response. Please try again.'}; return c })
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(e: FormEvent) { e.preventDefault(); sendMessage(input) }

  function handleTextareaInput(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setInput(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px'
  }

  const userCount     = messages.filter(m => m.role === 'user').length
  const showWelcome   = messages.length <= 1
  const charCount     = input.length

  return (
    <div className="h-screen flex flex-col bg-[#F5F3FF] dark:bg-zinc-950 overflow-hidden">
      <Navbar />

      <div className="flex-1 flex overflow-hidden">

        {/* ── Sidebar ───────────────────────────────────────────────── */}
        <aside className="hidden lg:flex flex-col w-64 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border-r border-zinc-200 dark:border-zinc-800 shrink-0">

          {/* Header */}
          <div className="p-5 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-md shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
                </svg>
              </div>
              <div>
                <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100">AI Advisor</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse-slow" />
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    {loading ? <span className="text-violet-600 dark:text-violet-400 animate-pulse">Responding…</span> : 'Gemini · Online'}
                  </span>
                </div>
              </div>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Powered by Google Gemini. Covers 175+ government schemes and 260+ job listings.
            </p>
          </div>

          {/* New chat button */}
          <div className="p-4">
            <button onClick={newChat}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold py-2.5 rounded-xl shadow-md transition-all duration-200 hover:-translate-y-0.5 active:scale-95">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              New Conversation
            </button>
            {restored && (
              <div className="mt-3 flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 rounded-xl px-3 py-2 text-xs text-indigo-700 dark:text-indigo-300">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/></svg>
                History restored
              </div>
            )}
          </div>

          {/* Quick prompts */}
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            <p className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2">Suggested</p>
            <div className="space-y-1">
              {QUICK_PROMPTS.map(({ label, icon }) => (
                <button key={label} onClick={() => sendMessage(label)} disabled={loading}
                  className="w-full flex items-center gap-2.5 text-left px-3 py-2.5 rounded-xl hover:bg-indigo-50 dark:hover:bg-zinc-800 transition-all group disabled:opacity-40">
                  <div className="w-6 h-6 rounded-lg bg-indigo-50 dark:bg-zinc-800 flex items-center justify-center shrink-0 group-hover:bg-indigo-100 dark:group-hover:bg-zinc-700 transition-colors">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2">
                      <path d={icon}/>
                    </svg>
                  </div>
                  <span className="text-xs text-zinc-600 dark:text-zinc-400 group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition-colors leading-tight">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-zinc-100 dark:border-zinc-800">
            <p className="text-xs text-zinc-400 dark:text-zinc-500 leading-relaxed">
              Data sourced from official portals. Final eligibility decided by respective authorities.
            </p>
          </div>
        </aside>

        {/* ── Chat panel ────────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col overflow-hidden">

          {/* Chat header */}
          <div className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 px-5 py-3 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 leading-tight">Government Schemes Assistant</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {userCount > 0 ? `${userCount} message${userCount !== 1 ? 's' : ''} · ` : ''}
                  {loading
                    ? <span className="text-violet-600 dark:text-violet-400 animate-pulse">Streaming response…</span>
                    : 'Gemini AI · Ready'
                  }
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={newChat}
                className="lg:hidden flex items-center gap-1.5 text-xs text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-zinc-800 px-3 py-1.5 rounded-xl transition-all">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                New
              </button>
              <div className="hidden sm:flex items-center gap-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-full px-3 py-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                <span className="text-xs text-zinc-500 dark:text-zinc-400">Gemini</span>
              </div>
            </div>
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto">
            {showWelcome ? (
              <WelcomeScreen onPrompt={sendMessage} loading={loading} />
            ) : (
              <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
                {messages.map((msg, i) => <MessageBubble key={i} msg={msg} />)}
                {error && (
                  <div className="flex items-start gap-3 mb-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-2xl p-4">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2.5" className="shrink-0 mt-0.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>
            )}
          </div>

          {/* Input bar */}
          <div className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 px-4 sm:px-6 py-4 shrink-0">
            <div className="max-w-3xl mx-auto">
              <form onSubmit={handleSubmit}>
                <div className="flex gap-3 items-end">
                  <div className="flex-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl focus-within:border-indigo-500 dark:focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all px-4 py-3">
                    <textarea
                      ref={textareaRef}
                      value={input}
                      onChange={handleTextareaInput}
                      onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input) } }}
                      placeholder="Ask about schemes, eligibility, jobs, or how to apply…"
                      rows={1}
                      maxLength={1000}
                      className="w-full resize-none focus:outline-none text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 bg-transparent leading-relaxed max-h-32 overflow-y-auto"
                    />
                  </div>
                  <button type="submit" disabled={loading || !input.trim()}
                    className="w-11 h-11 bg-gradient-to-br from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center shrink-0 active:scale-95">
                    {loading
                      ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      : <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2Z"/></svg>
                    }
                  </button>
                </div>
              </form>
              <div className="flex items-center justify-between mt-2 px-1">
                <p className="text-xs text-zinc-400 dark:text-zinc-500">
                  <kbd className="bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded px-1 py-0.5 text-xs font-mono">Enter</kbd> to send ·{' '}
                  <kbd className="bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded px-1 py-0.5 text-xs font-mono">Shift+Enter</kbd> for new line
                </p>
                <p className={`text-xs transition-colors ${charCount > 900 ? 'text-amber-500' : 'text-zinc-400 dark:text-zinc-500'}`}>
                  {charCount}/1000
                </p>
              </div>
              <p className="text-center text-xs text-zinc-400 dark:text-zinc-500 mt-1.5">
                CivicAI may make mistakes. Verify important details from official government portals.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

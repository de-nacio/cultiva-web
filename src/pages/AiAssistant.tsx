import { useState, useEffect, useRef } from 'react'
import { api } from '../api/client'
import { PageHeader } from '../components/ui/PageHeader'
import { Spinner } from '../components/ui/Spinner'
import { Bot, Send, User, Plus, MessageSquare, Leaf } from 'lucide-react'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface Session {
  id: string
  title: string | null
  createdAt: string
  messages: Message[]
}

function MarkdownText({ text }: { text: string }) {
  // Simple inline markdown rendering
  const lines = text.split('\n')
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {lines.map((line, i) => {
        if (line.startsWith('## ')) return <strong key={i} style={{ fontSize: 15, color: 'var(--text-primary)', display: 'block' }}>{line.slice(3)}</strong>
        if (line.startsWith('# ')) return <strong key={i} style={{ fontSize: 16, color: 'var(--text-primary)', display: 'block' }}>{line.slice(2)}</strong>
        if (line.startsWith('**') && line.endsWith('**')) return <strong key={i} style={{ color: 'var(--text-primary)' }}>{line.slice(2, -2)}</strong>
        if (line.startsWith('- ') || line.startsWith('• ')) return <div key={i} style={{ display: 'flex', gap: 8 }}><span style={{ color: 'var(--green-500)', flexShrink: 0 }}>•</span><span>{line.slice(2)}</span></div>
        if (line.trim() === '') return <div key={i} style={{ height: 4 }} />
        return <p key={i} style={{ lineHeight: 1.65 }}>{line}</p>
      })}
    </div>
  )
}

const suggestions = [
  'Analise o desempenho geral da minha fazenda',
  'Quais atividades devo priorizar essa semana?',
  'Como está meu resultado financeiro este ciclo?',
  'Previsão de colheita para os talhões ativos',
  'Identifique riscos na minha operação atual',
]

export function AiAssistant() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [activeSession, setActiveSession] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [loadingSessions, setLoadingSessions] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    api.get<Session[]>('/ai/sessions')
      .then(data => {
        setSessions(data)
        if (data.length > 0) {
          selectSession(data[0])
        }
      })
      .finally(() => setLoadingSessions(false))
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const selectSession = (s: Session) => {
    setActiveSession(s.id)
    setMessages(s.messages || [])
  }

  const newSession = () => {
    setActiveSession(null)
    setMessages([])
  }

  const send = async (text?: string) => {
    const content = text || input.trim()
    if (!content || sending) return
    setInput('')
    setSending(true)

    const userMsg: Message = { role: 'user', content }
    setMessages(prev => [...prev, userMsg])

    try {
      const res = await api.post<{ response: string; sessionId: string }>('/ai/chat', {
        message: content,
        sessionId: activeSession,
      })

      const assistantMsg: Message = { role: 'assistant', content: res.response }
      setMessages(prev => [...prev, assistantMsg])

      if (!activeSession) {
        setActiveSession(res.sessionId)
        const newS: Session = {
          id: res.sessionId,
          title: content.slice(0, 50),
          createdAt: new Date().toISOString(),
          messages: [userMsg, assistantMsg],
        }
        setSessions(prev => [newS, ...prev])
      } else {
        setSessions(prev => prev.map(s =>
          s.id === res.sessionId
            ? { ...s, messages: [...(s.messages || []), userMsg, assistantMsg] }
            : s
        ))
      }
    } catch (e: any) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Erro ao processar sua mensagem. Tente novamente.' }])
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="animate-fade-in" style={{ height: 'calc(100vh - 112px)', display: 'flex', flexDirection: 'column' }}>
      <PageHeader
        title="Assistente IA"
        subtitle="Converse com a IA sobre sua fazenda, atividades e previsões"
      />

      <div style={{ flex: 1, display: 'flex', gap: 20, overflow: 'hidden' }}>
        {/* Sidebar sessions — oculto em mobile */}
        <div className="hide-mobile" style={{
          width: 240,
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          flexShrink: 0,
        }}>
          <div style={{ padding: 12 }}>
            <button onClick={newSession} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}>
              <Plus size={14} /> Nova conversa
            </button>
          </div>
          <div style={{ flex: 1, overflow: 'auto', padding: '0 8px 8px' }}>
            {loadingSessions ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: 20 }}><Spinner /></div>
            ) : sessions.length === 0 ? (
              <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: 16 }}>Nenhuma conversa</p>
            ) : (
              sessions.map(s => (
                <button
                  key={s.id}
                  onClick={() => selectSession(s)}
                  style={{
                    width: '100%', textAlign: 'left',
                    padding: '9px 10px',
                    borderRadius: 'var(--radius)',
                    background: activeSession === s.id ? 'rgba(34,197,94,0.08)' : 'transparent',
                    border: activeSession === s.id ? '1px solid rgba(34,197,94,0.15)' : '1px solid transparent',
                    cursor: 'pointer',
                    color: activeSession === s.id ? 'var(--green-400)' : 'var(--text-secondary)',
                    fontSize: 12,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 2,
                    transition: 'all 0.15s ease',
                  }}
                >
                  <MessageSquare size={12} style={{ flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {s.title || 'Nova conversa'}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat area */}
        <div style={{
          flex: 1,
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}>
          {/* Messages */}
          <div style={{ flex: 1, overflow: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {messages.length === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: 20 }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 16,
                  background: 'rgba(34,197,94,0.1)',
                  border: '1px solid rgba(34,197,94,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 0 24px rgba(34,197,94,0.15)',
                }}>
                  <Bot size={26} color="var(--green-400)" />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>Assistente Cultiva IA</p>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 360 }}>
                    Sou seu assistente agrícola com IA. Conheço sua fazenda e posso ajudar com análises, previsões e recomendações.
                  </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', maxWidth: 480 }}>
                  {suggestions.map(s => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      style={{
                        padding: '10px 16px',
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius)',
                        color: 'var(--text-secondary)',
                        fontSize: 13,
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={e => { (e.target as HTMLElement).style.borderColor = 'var(--border-light)'; (e.target as HTMLElement).style.color = 'var(--text-primary)' }}
                      onMouseLeave={e => { (e.target as HTMLElement).style.borderColor = 'var(--border)'; (e.target as HTMLElement).style.color = 'var(--text-secondary)' }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  gap: 12,
                  flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                  animation: 'fadeIn 0.3s ease',
                }}
              >
                <div style={{
                  width: 32, height: 32,
                  borderRadius: 8,
                  background: msg.role === 'user' ? 'var(--green-700)' : 'rgba(34,197,94,0.1)',
                  border: msg.role === 'assistant' ? '1px solid rgba(34,197,94,0.2)' : 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {msg.role === 'user'
                    ? <User size={14} color="white" />
                    : <Bot size={14} color="var(--green-400)" />
                  }
                </div>
                <div style={{
                  maxWidth: '75%',
                  padding: '12px 16px',
                  borderRadius: msg.role === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                  background: msg.role === 'user' ? 'var(--green-700)' : 'var(--bg-card)',
                  border: msg.role === 'assistant' ? '1px solid var(--border)' : 'none',
                  fontSize: 14,
                  color: msg.role === 'user' ? 'white' : 'var(--text-secondary)',
                  lineHeight: 1.65,
                }}>
                  {msg.role === 'assistant' ? <MarkdownText text={msg.content} /> : msg.content}
                </div>
              </div>
            ))}

            {sending && (
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: 'rgba(34,197,94,0.1)',
                  border: '1px solid rgba(34,197,94,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Bot size={14} color="var(--green-400)" />
                </div>
                <div style={{
                  padding: '12px 16px',
                  borderRadius: '4px 16px 16px 16px',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  display: 'flex', gap: 4, alignItems: 'center',
                }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{
                      width: 6, height: 6, borderRadius: '50%',
                      background: 'var(--green-500)',
                      animation: `pulse-glow 1.2s ease-in-out ${i * 0.2}s infinite`,
                    }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            gap: 12,
            alignItems: 'flex-end',
          }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <textarea
                className="input"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
                placeholder="Pergunte sobre sua fazenda... (Enter para enviar)"
                rows={1}
                style={{
                  resize: 'none',
                  paddingRight: 12,
                  lineHeight: 1.5,
                  maxHeight: 120,
                  overflow: 'auto',
                }}
                disabled={sending}
              />
            </div>
            <button
              onClick={() => send()}
              disabled={!input.trim() || sending}
              className="btn btn-primary"
              style={{ padding: '10px 14px', flexShrink: 0 }}
            >
              {sending ? <Spinner size={16} /> : <Send size={16} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

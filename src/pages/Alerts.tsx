import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { PageHeader } from '../components/ui/PageHeader'
import { PageSpinner } from '../components/ui/Spinner'
import { EmptyState } from '../components/ui/EmptyState'
import { Bell, CheckCheck, AlertTriangle, Info } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface Alert {
  id: string
  title: string
  message: string
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  type: string
  read: boolean
  createdAt: string
}

const severityConfig: Record<string, { color: string; badge: string; icon: typeof AlertTriangle }> = {
  LOW: { color: 'var(--text-muted)', badge: 'badge-gray', icon: Info },
  MEDIUM: { color: 'var(--amber-500)', badge: 'badge-amber', icon: AlertTriangle },
  HIGH: { color: 'var(--red-500)', badge: 'badge-red', icon: AlertTriangle },
  CRITICAL: { color: 'var(--red-500)', badge: 'badge-red', icon: AlertTriangle },
}

export function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  const load = () => {
    setLoading(true)
    const path = filter === 'unread' ? '/alerts/unread' : '/alerts'
    api.get<Alert[]>(path).then(setAlerts).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [filter])

  const markRead = async (id: string) => {
    await api.patch(`/alerts/${id}/read`)
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a))
  }

  const markAllRead = async () => {
    await api.patch('/alerts/read-all')
    setAlerts(prev => prev.map(a => ({ ...a, read: true })))
  }

  const unreadCount = alerts.filter(a => !a.read).length

  if (loading) return <PageSpinner />

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Alertas"
        subtitle={`${unreadCount} não lidos`}
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ display: 'flex', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--border)' }}>
              {(['all', 'unread'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  style={{
                    padding: '8px 14px', fontSize: 13, cursor: 'pointer',
                    background: filter === f ? 'var(--bg-elevated)' : 'transparent',
                    color: filter === f ? 'var(--text-primary)' : 'var(--text-muted)',
                    border: 'none', fontFamily: 'inherit', fontWeight: filter === f ? 600 : 400,
                  }}
                >
                  {f === 'all' ? 'Todos' : 'Não lidos'}
                </button>
              ))}
            </div>
            {unreadCount > 0 && (
              <button onClick={markAllRead} className="btn btn-secondary">
                <CheckCheck size={14} /> Marcar todos como lidos
              </button>
            )}
          </div>
        }
      />

      {alerts.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="Nenhum alerta"
          description="Você está em dia! Nenhum alerta pendente."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {alerts.map(alert => {
            const cfg = severityConfig[alert.severity] || severityConfig.LOW
            const Icon = cfg.icon
            return (
              <div
                key={alert.id}
                className="card"
                style={{
                  display: 'flex', gap: 14, alignItems: 'flex-start',
                  opacity: alert.read ? 0.6 : 1,
                  borderLeft: `3px solid ${alert.read ? 'transparent' : cfg.color}`,
                  transition: 'opacity 0.2s ease',
                }}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: 10,
                  background: `${cfg.color}18`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <Icon size={16} color={cfg.color} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{alert.title}</p>
                      <span className={`badge ${cfg.badge}`} style={{ fontSize: 10 }}>{alert.severity}</span>
                      {!alert.read && (
                        <span style={{
                          width: 6, height: 6, borderRadius: '50%',
                          background: 'var(--green-500)', display: 'inline-block',
                        }} />
                      )}
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>
                      {format(new Date(alert.createdAt), "dd MMM, HH:mm", { locale: ptBR })}
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{alert.message}</p>
                  {!alert.read && (
                    <button
                      onClick={() => markRead(alert.id)}
                      className="btn btn-ghost"
                      style={{ padding: '4px 0', fontSize: 12, marginTop: 6, color: 'var(--green-500)' }}
                    >
                      <CheckCheck size={12} /> Marcar como lido
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

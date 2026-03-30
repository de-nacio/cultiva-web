import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { PageHeader } from '../components/ui/PageHeader'
import { StatCard } from '../components/ui/StatCard'
import { PageSpinner } from '../components/ui/Spinner'
import {
  MapPin, Wheat, DollarSign, ClipboardList, Bot, CloudRain,
  TrendingUp, AlertTriangle, RefreshCw, Droplets, Wind
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from 'recharts'
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface DashboardData {
  farm: { name: string; totalArea: number; city: string; state: string }
  fields: { total: number; active: number; totalArea: number }
  activities: { thisWeek: number; thisMonth: number; recentList: any[] }
  harvests: { count: number; totalKg: number; avgYieldPerHa: number }
  financial: { totalIncome: number; totalExpense: number; balance: number; roi: number; revenuePerHa: number }
  alerts: any[]
  unreadAlerts: number
  weather: {
    current: { temperature: number; humidity: number; windSpeed: number; precipitation: number; condition: string }
    daily: Array<{ date: string; tempMin: number; tempMax: number; precipitation: number; condition: string; suitableForSpraying: boolean; suitableForHarvest: boolean }>
  } | null
}

const ACTIVITY_TYPE_COLORS: Record<string, string> = {
  PLANTING: '#22c55e',
  SPRAYING: '#3b82f6',
  FERTILIZATION: '#f59e0b',
  IRRIGATION: '#06b6d4',
  HARVESTING: '#84cc16',
  SOIL_PREPARATION: '#a78bfa',
  MAINTENANCE: '#fb923c',
  INSPECTION: '#38bdf8',
  OTHER: '#6b7280',
}

const activityTypeLabel: Record<string, string> = {
  PLANTING: 'Plantio', SPRAYING: 'Pulverização', FERTILIZATION: 'Adubação',
  IRRIGATION: 'Irrigação', HARVESTING: 'Colheita', SOIL_PREPARATION: 'Prep. Solo',
  MAINTENANCE: 'Manutenção', INSPECTION: 'Inspeção', OTHER: 'Outro',
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px' }}>
      <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
      <p style={{ fontSize: 13, fontWeight: 600, color: payload[0].color ?? 'var(--green-400)' }}>{payload[0].value}</p>
    </div>
  )
}

function ActivityTypeChart({ activities }: { activities: any[] }) {
  const counts = activities.reduce<Record<string, number>>((acc, a) => {
    acc[a.type] = (acc[a.type] ?? 0) + 1
    return acc
  }, {})

  const data = Object.entries(counts)
    .map(([type, count]) => ({
      name: activityTypeLabel[type] ?? type,
      value: count,
      color: ACTIVITY_TYPE_COLORS[type] ?? '#6b7280',
    }))
    .sort((a, b) => b.value - a.value)

  if (data.length === 0) return null

  return (
    <div className="card">
      <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Atividades por Tipo</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 0, right: 8, left: -16, bottom: 0 }}>
          <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip content={<ChartTooltip />} />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} fillOpacity={0.85} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function MonthlyProductionChart({ harvests }: { harvests: any[] }) {
  // Group by month (last 6 months)
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = subMonths(new Date(), 5 - i)
    return {
      key: format(d, 'yyyy-MM'),
      label: format(d, 'MMM', { locale: ptBR }),
      start: startOfMonth(d),
      end: endOfMonth(d),
      total: 0,
    }
  })

  for (const h of harvests) {
    const hDate = new Date(h.date)
    const month = months.find(m => hDate >= m.start && hDate <= m.end)
    if (month) month.total += h.quantity ?? 0
  }

  const data = months.map(m => ({ name: m.label, kg: Math.round(m.total) }))
  const hasData = data.some(d => d.kg > 0)
  if (!hasData) return null

  return (
    <div className="card">
      <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Produção Mensal (kg)</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 0, right: 8, left: -16, bottom: 0 }}>
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false}
            tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(0)}t` : String(v)} />
          <Tooltip content={<ChartTooltip />} />
          <Bar dataKey="kg" fill="#22c55e" fillOpacity={0.8} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function AiInsightWidget() {
  const [insight, setInsight] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get<{ insight: string }>('/ai/insight/dashboard')
      .then(d => setInsight(d.insight))
      .catch(() => setInsight('Não foi possível carregar o insight de IA no momento.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(22,163,74,0.08), rgba(22,163,74,0.03))',
      border: '1px solid rgba(34,197,94,0.2)',
      borderRadius: 'var(--radius-xl)',
      padding: 24,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Glow */}
      <div style={{
        position: 'absolute', top: -40, right: -40,
        width: 160, height: 160, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(34,197,94,0.1) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        <div style={{
          width: 38, height: 38, borderRadius: 10,
          background: 'rgba(34,197,94,0.15)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 0 16px rgba(34,197,94,0.2)',
        }}>
          <Bot size={18} color="var(--green-400)" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--green-400)' }}>Insight da IA</span>
            <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 99, background: 'rgba(34,197,94,0.12)', color: 'var(--green-500)', fontWeight: 600, letterSpacing: '0.04em' }}>
              CLAUDE
            </span>
          </div>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="skeleton" style={{ height: 14, width: '100%' }} />
              <div className="skeleton" style={{ height: 14, width: '80%' }} />
              <div className="skeleton" style={{ height: 14, width: '60%' }} />
            </div>
          ) : (
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{insight}</p>
          )}
        </div>
      </div>
    </div>
  )
}

function WeatherCard({ weather }: { weather: NonNullable<DashboardData['weather']> }) {
  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600 }}>Previsão do Tempo</h3>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>7 dias</span>
      </div>

      {/* Current */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 32, fontWeight: 700, color: 'var(--green-400)' }}>
            {Math.round(weather.current.temperature)}°
          </span>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{weather.current.condition}</span>
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
          {[
            { icon: Droplets, value: `${weather.current.humidity}%`, label: 'Umidade' },
            { icon: Wind, value: `${Math.round(weather.current.windSpeed)} km/h`, label: 'Vento' },
            { icon: CloudRain, value: `${weather.current.precipitation} mm`, label: 'Chuva' },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Icon size={13} color="var(--text-muted)" />
              <div>
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{value}</p>
                <p style={{ fontSize: 10, color: 'var(--text-muted)' }}>{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Daily forecast */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
        {weather.daily.slice(0, 7).map((day, i) => (
          <div key={i} style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            padding: '10px 6px',
            textAlign: 'center',
            position: 'relative',
          }}>
            {day.suitableForSpraying && (
              <div style={{
                position: 'absolute', top: 4, right: 4,
                width: 6, height: 6, borderRadius: '50%',
                background: 'var(--green-500)',
              }} title="Bom para pulverização" />
            )}
            <p style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 4 }}>
              {i === 0 ? 'Hoje' : format(new Date(day.date + 'T12:00:00'), 'EEE', { locale: ptBR })}
            </p>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{Math.round(day.tempMax)}°</p>
            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{Math.round(day.tempMin)}°</p>
            {day.precipitation > 0 && (
              <p style={{ fontSize: 10, color: '#60a5fa', marginTop: 2 }}>{day.precipitation.toFixed(1)}mm</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function fmtCurrency(v: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0 }).format(v)
}

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const load = async (silent = false) => {
    if (!silent) setLoading(true)
    else setRefreshing(true)
    try {
      const d = await api.get<DashboardData>('/dashboard')
      setData(d)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { load() }, [])

  if (loading) return <PageSpinner />

  const d = data!

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={d.farm?.name || 'Dashboard'}
        subtitle={d.farm ? `${d.farm.city}, ${d.farm.state} · ${d.farm.totalArea} ha` : undefined}
        action={
          <button onClick={() => load(true)} className="btn btn-secondary" disabled={refreshing}>
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            Atualizar
          </button>
        }
      />

      {/* AI Insight */}
      <div style={{ marginBottom: 24 }}>
        <AiInsightWidget />
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
        <StatCard label="Talhões Ativos" value={d.fields.active} sub={`${d.fields.total} total · ${d.fields.totalArea.toFixed(0)} ha`} icon={MapPin} />
        <StatCard label="Colheitas" value={d.harvests.count} sub={`${(d.harvests.totalKg / 1000).toFixed(0)} t total`} icon={Wheat} />
        <StatCard label="Atividades / Mês" value={d.activities.thisMonth} sub={`${d.activities.thisWeek} esta semana`} icon={ClipboardList} />
        <StatCard label="Receita Total" value={fmtCurrency(d.financial.totalIncome)} sub={`ROI ${d.financial.roi.toFixed(0)}%`} icon={TrendingUp} color="var(--green-500)" />
        <StatCard label="Saldo" value={fmtCurrency(d.financial.balance)} sub={fmtCurrency(d.financial.revenuePerHa) + ' /ha'} icon={DollarSign} color={d.financial.balance >= 0 ? 'var(--green-500)' : 'var(--red-500)'} />
        <StatCard label="Alertas" value={d.unreadAlerts} sub="não lidos" icon={AlertTriangle} color={d.unreadAlerts > 0 ? 'var(--amber-500)' : 'var(--text-muted)'} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20, alignItems: 'start' }}>
        {/* Recent Activities */}
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Atividades Recentes</h3>
          {d.activities.recentList.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', padding: '24px 0' }}>Nenhuma atividade registrada</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {d.activities.recentList.map((act: any, i: number) => (
                <div key={act.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 0',
                  borderTop: i > 0 ? '1px solid var(--border)' : 'none',
                }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: 8,
                    background: 'rgba(34,197,94,0.08)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    <ClipboardList size={14} color="var(--green-500)" />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {activityTypeLabel[act.type] || act.type}
                      {act.field && <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}> · {act.field.name}</span>}
                    </p>
                    {act.description && (
                      <p style={{ fontSize: 12, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {act.description}
                      </p>
                    )}
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {format(new Date(act.date), "dd MMM", { locale: ptBR })}
                    </p>
                    {act.operator && (
                      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{act.operator.name}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Alerts */}
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Alertas</h3>
          {d.alerts.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', padding: '24px 0' }}>Nenhum alerta pendente</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {d.alerts.map((alert: any) => (
                <div key={alert.id} style={{
                  padding: '12px',
                  background: 'var(--bg-elevated)',
                  borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)',
                }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <AlertTriangle size={14} color={alert.severity === 'HIGH' || alert.severity === 'CRITICAL' ? 'var(--red-500)' : 'var(--amber-500)'} style={{ flexShrink: 0, marginTop: 1 }} />
                    <div>
                      <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{alert.title}</p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{alert.message}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Charts */}
      {d.activities.recentList.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20, marginTop: 20 }}>
          <ActivityTypeChart activities={d.activities.recentList} />
        </div>
      )}

      {/* Weather */}
      {d.weather && (
        <div style={{ marginTop: 20 }}>
          <WeatherCard weather={d.weather} />
        </div>
      )}
    </div>
  )
}

import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { PageHeader } from '../components/ui/PageHeader'
import { StatCard } from '../components/ui/StatCard'
import { PageSpinner } from '../components/ui/Spinner'
import { EmptyState } from '../components/ui/EmptyState'
import { Modal } from '../components/ui/Modal'
import { DollarSign, Plus, TrendingUp, TrendingDown, Scale, Download } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface Entry {
  id: string
  type: 'INCOME' | 'EXPENSE'
  category: string
  amount: number
  date: string
  description?: string
}

interface Summary {
  totalIncome: number
  totalExpense: number
  balance: number
  roi: number
  costPerHa: number
  revenuePerHa: number
  byCategory: Array<{ category: string; type: string; total: number }>
}

function fmtCurrency(v: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0 }).format(v)
}

const INCOME_CATS = ['HARVEST_SALE', 'SUBSIDY', 'OTHER_INCOME']
const EXPENSE_CATS = ['SEEDS', 'FERTILIZERS', 'PESTICIDES', 'FUEL', 'LABOR', 'EQUIPMENT', 'MAINTENANCE', 'OTHER_EXPENSE']
const catLabel: Record<string, string> = {
  HARVEST_SALE: 'Venda de Colheita', SUBSIDY: 'Subsídio', OTHER_INCOME: 'Outra Receita',
  SEEDS: 'Sementes', FERTILIZERS: 'Fertilizantes', PESTICIDES: 'Defensivos',
  FUEL: 'Combustível', LABOR: 'Mão de Obra', EQUIPMENT: 'Equipamentos',
  MAINTENANCE: 'Manutenção', OTHER_EXPENSE: 'Outra Despesa',
}

function NewEntryModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({
    type: 'EXPENSE', category: 'FERTILIZERS',
    amount: '', date: new Date().toISOString().split('T')[0],
    description: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))
  const cats = form.type === 'INCOME' ? INCOME_CATS : EXPENSE_CATS

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await api.post('/financial', { ...form, amount: parseFloat(form.amount) })
      onCreated()
      onClose()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Novo Lançamento" onClose={onClose}>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="grid-2">
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Tipo</label>
            <select className="input" value={form.type} onChange={e => { set('type', e.target.value); setForm(f => ({ ...f, category: e.target.value === 'INCOME' ? 'HARVEST_SALE' : 'FERTILIZERS' })) }}>
              <option value="INCOME">Receita</option>
              <option value="EXPENSE">Despesa</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Categoria</label>
            <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
              {cats.map(c => <option key={c} value={c}>{catLabel[c]}</option>)}
            </select>
          </div>
        </div>
        <div className="grid-2">
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Valor (R$)</label>
            <input className="input" type="number" step="0.01" value={form.amount} onChange={e => set('amount', e.target.value)} required />
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Data</label>
            <input className="input" type="date" value={form.date} onChange={e => set('date', e.target.value)} required />
          </div>
        </div>
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Descrição</label>
          <input className="input" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Descrição do lançamento" />
        </div>
        {error && <p style={{ fontSize: 12, color: 'var(--red-500)' }}>{error}</p>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
          <button type="button" onClick={onClose} className="btn btn-secondary">Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Salvando...' : 'Salvar'}</button>
        </div>
      </form>
    </Modal>
  )
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px' }}>
      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
      <p style={{ fontSize: 14, fontWeight: 600, color: payload[0].color }}>{fmtCurrency(payload[0].value)}</p>
    </div>
  )
}

function exportFinancialCSV(entries: Entry[]) {
  const header = ['Data', 'Tipo', 'Categoria', 'Descrição', 'Valor (R$)']
  const rows = entries.map(e => [
    format(new Date(e.date), 'dd/MM/yyyy', { locale: ptBR }),
    e.type === 'INCOME' ? 'Receita' : 'Despesa',
    catLabel[e.category] ?? e.category,
    e.description ?? '',
    (e.type === 'INCOME' ? e.amount : -e.amount).toFixed(2),
  ])
  const csv = [header, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `financeiro_${format(new Date(), 'yyyy-MM-dd')}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export function Financial() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [typeFilter, setTypeFilter] = useState('')

  const load = () => {
    setLoading(true)
    const qs = typeFilter ? `?type=${typeFilter}` : ''
    Promise.all([
      api.get<Entry[]>(`/financial${qs}`),
      api.get<Summary>('/financial/summary'),
    ]).then(([e, s]) => {
      setEntries(e)
      setSummary(s)
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [typeFilter])

  if (loading) return <PageSpinner />

  // Prepare chart data
  const chartData = summary?.byCategory?.map(c => ({
    name: catLabel[c.category] || c.category,
    value: c.total,
    type: c.type,
  })) || []

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Financeiro"
        subtitle={`${entries.length} lançamentos`}
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <select className="input" value={typeFilter} onChange={e => setTypeFilter(e.target.value)} style={{ width: 140 }}>
              <option value="">Todos</option>
              <option value="INCOME">Receitas</option>
              <option value="EXPENSE">Despesas</option>
            </select>
            {entries.length > 0 && (
              <button onClick={() => exportFinancialCSV(entries)} className="btn btn-secondary">
                <Download size={14} /> Exportar CSV
              </button>
            )}
            <button onClick={() => setShowModal(true)} className="btn btn-primary">
              <Plus size={14} /> Novo Lançamento
            </button>
          </div>
        }
      />

      {summary && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 24 }}>
            <StatCard label="Receita Total" value={fmtCurrency(summary.totalIncome)} icon={TrendingUp} color="var(--green-500)" />
            <StatCard label="Despesa Total" value={fmtCurrency(summary.totalExpense)} icon={TrendingDown} color="var(--red-500)" />
            <StatCard label="Saldo" value={fmtCurrency(summary.balance)} icon={Scale} color={summary.balance >= 0 ? 'var(--green-500)' : 'var(--red-500)'} />
            <StatCard label="ROI" value={`${summary.roi.toFixed(1)}%`} icon={TrendingUp} color={summary.roi >= 0 ? 'var(--green-500)' : 'var(--red-500)'} />
            <StatCard label="Receita/ha" value={fmtCurrency(summary.revenuePerHa)} icon={DollarSign} />
            <StatCard label="Custo/ha" value={fmtCurrency(summary.costPerHa)} icon={DollarSign} color="var(--amber-500)" />
          </div>

          {chartData.length > 0 && (
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 20 }}>Por Categoria</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, i) => (
                      <Cell key={i} fill={entry.type === 'INCOME' ? '#22c55e' : '#ef4444'} fillOpacity={0.8} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}

      {entries.length === 0 ? (
        <EmptyState
          icon={DollarSign}
          title="Nenhum lançamento financeiro"
          description="Registre receitas e despesas da sua fazenda"
          action={<button onClick={() => setShowModal(true)} className="btn btn-primary"><Plus size={14} /> Novo Lançamento</button>}
        />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Tipo</th>
                <th>Categoria</th>
                <th>Descrição</th>
                <th>Valor</th>
              </tr>
            </thead>
            <tbody>
              {entries.map(e => (
                <tr key={e.id}>
                  <td data-label="Data">{format(new Date(e.date), "dd MMM yyyy", { locale: ptBR })}</td>
                  <td data-label="Tipo">
                    <span className={`badge ${e.type === 'INCOME' ? 'badge-green' : 'badge-red'}`} style={{ fontSize: 11 }}>
                      {e.type === 'INCOME' ? 'Receita' : 'Despesa'}
                    </span>
                  </td>
                  <td data-label="Categoria">{catLabel[e.category] || e.category}</td>
                  <td data-label="Descrição" className="full" style={{ color: 'var(--text-primary)' }}>{e.description || '—'}</td>
                  <td data-label="Valor" style={{ fontWeight: 600, color: e.type === 'INCOME' ? 'var(--green-400)' : 'var(--red-500)' }}>
                    {e.type === 'INCOME' ? '+' : '-'}{fmtCurrency(e.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && <NewEntryModal onClose={() => setShowModal(false)} onCreated={load} />}
    </div>
  )
}

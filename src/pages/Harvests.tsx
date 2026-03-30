import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { PageHeader } from '../components/ui/PageHeader'
import { StatCard } from '../components/ui/StatCard'
import { PageSpinner } from '../components/ui/Spinner'
import { EmptyState } from '../components/ui/EmptyState'
import { Modal } from '../components/ui/Modal'
import { Wheat, Plus, TrendingUp, Scale, Download } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface Harvest {
  id: string
  date: string
  quantity: number
  unit: string
  yieldPerHa: number
  moistureContent?: number
  pricePerUnit?: number
  notes?: string
  field?: { name: string }
  cycle?: { season: string }
}

function fmtCurrency(v: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0 }).format(v)
}

function NewHarvestModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [fields, setFields] = useState<{ id: string; name: string; cycles: { id: string; season: string }[] }[]>([])
  const [form, setForm] = useState({
    fieldId: '', cycleId: '',
    date: new Date().toISOString().split('T')[0],
    quantity: '', unit: 'kg',
    moistureContent: '', pricePerUnit: '', notes: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get<any[]>('/fields').then(f => {
      setFields(f)
      if (f.length > 0) {
        setForm(prev => ({ ...prev, fieldId: f[0].id, cycleId: f[0].cycles?.[0]?.id || '' }))
      }
    })
  }, [])

  const selectedField = fields.find(f => f.id === form.fieldId)
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await api.post('/harvests', {
        ...form,
        quantity: parseFloat(form.quantity),
        moistureContent: form.moistureContent ? parseFloat(form.moistureContent) : undefined,
        pricePerUnit: form.pricePerUnit ? parseFloat(form.pricePerUnit) : undefined,
        cycleId: form.cycleId || undefined,
      })
      onCreated()
      onClose()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Registrar Colheita" onClose={onClose}>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Talhão</label>
          <select className="input" value={form.fieldId} onChange={e => {
            const f = fields.find(f => f.id === e.target.value)
            set('fieldId', e.target.value)
            set('cycleId', f?.cycles?.[0]?.id || '')
          }} required>
            {fields.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </div>
        {selectedField?.cycles && selectedField.cycles.length > 0 && (
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Ciclo</label>
            <select className="input" value={form.cycleId} onChange={e => set('cycleId', e.target.value)}>
              <option value="">Sem ciclo</option>
              {selectedField.cycles.map(c => <option key={c.id} value={c.id}>{c.season}</option>)}
            </select>
          </div>
        )}
        <div className="grid-2">
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Data</label>
            <input className="input" type="date" value={form.date} onChange={e => set('date', e.target.value)} required />
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Unidade</label>
            <select className="input" value={form.unit} onChange={e => set('unit', e.target.value)}>
              <option value="kg">kg</option>
              <option value="sc">saca (60kg)</option>
              <option value="t">tonelada</option>
            </select>
          </div>
        </div>
        <div className="grid-2">
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Quantidade</label>
            <input className="input" type="number" step="0.01" value={form.quantity} onChange={e => set('quantity', e.target.value)} required />
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Umidade (%)</label>
            <input className="input" type="number" step="0.1" value={form.moistureContent} onChange={e => set('moistureContent', e.target.value)} placeholder="14.0" />
          </div>
        </div>
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Preço por unidade (R$)</label>
          <input className="input" type="number" step="0.01" value={form.pricePerUnit} onChange={e => set('pricePerUnit', e.target.value)} placeholder="0,00" />
        </div>
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Observações</label>
          <textarea className="input" value={form.notes} onChange={e => set('notes', e.target.value)} rows={2} style={{ resize: 'vertical' }} />
        </div>
        {error && <p style={{ fontSize: 12, color: 'var(--red-500)' }}>{error}</p>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
          <button type="button" onClick={onClose} className="btn btn-secondary">Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Salvando...' : 'Registrar'}</button>
        </div>
      </form>
    </Modal>
  )
}

function exportHarvestsCSV(harvests: Harvest[]) {
  const header = ['Data', 'Talhão', 'Ciclo', 'Quantidade', 'Unidade', 'Produtividade (kg/ha)', 'Umidade (%)', 'Preço/Un (R$)', 'Valor Total (R$)']
  const rows = harvests.map(h => [
    format(new Date(h.date), 'dd/MM/yyyy', { locale: ptBR }),
    h.field?.name ?? '',
    h.cycle?.season ?? '',
    h.quantity.toString(),
    h.unit,
    h.yieldPerHa?.toFixed(0) ?? '',
    h.moistureContent?.toString() ?? '',
    h.pricePerUnit?.toFixed(2) ?? '',
    h.pricePerUnit ? (h.quantity * h.pricePerUnit).toFixed(2) : '',
  ])
  const csv = [header, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `colheitas_${format(new Date(), 'yyyy-MM-dd')}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export function Harvests() {
  const [harvests, setHarvests] = useState<Harvest[]>([])
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([
      api.get<Harvest[]>('/harvests'),
      api.get<any>('/harvests/stats'),
    ]).then(([h, s]) => {
      setHarvests(h)
      setStats(s)
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  if (loading) return <PageSpinner />

  const totalValue = harvests.reduce((s, h) => s + (h.pricePerUnit ? h.quantity * h.pricePerUnit : 0), 0)

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Colheitas"
        subtitle={`${harvests.length} registros`}
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            {harvests.length > 0 && (
              <button onClick={() => exportHarvestsCSV(harvests)} className="btn btn-secondary">
                <Download size={14} /> Exportar CSV
              </button>
            )}
            <button onClick={() => setShowModal(true)} className="btn btn-primary">
              <Plus size={14} /> Registrar Colheita
            </button>
          </div>
        }
      />

      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 24 }}>
          <StatCard label="Total Colhido" value={`${(stats.totalKg / 1000).toFixed(1)} t`} icon={Wheat} />
          <StatCard label="Produtividade Média" value={`${stats.avgYieldPerHa?.toFixed(0) || 0} kg/ha`} icon={TrendingUp} />
          <StatCard label="Colheitas" value={stats.count} icon={Scale} />
          {totalValue > 0 && <StatCard label="Valor Total" value={fmtCurrency(totalValue)} icon={TrendingUp} color="var(--green-500)" />}
        </div>
      )}

      {harvests.length === 0 ? (
        <EmptyState
          icon={Wheat}
          title="Nenhuma colheita registrada"
          description="Registre suas colheitas para acompanhar a produtividade"
          action={<button onClick={() => setShowModal(true)} className="btn btn-primary"><Plus size={14} /> Registrar Colheita</button>}
        />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Talhão</th>
                <th>Ciclo</th>
                <th>Quantidade</th>
                <th>Produtiv.</th>
                <th>Umidade</th>
                <th>Preço/Un</th>
                <th>Valor Total</th>
              </tr>
            </thead>
            <tbody>
              {harvests.map(h => (
                <tr key={h.id}>
                  <td data-label="Data">{format(new Date(h.date), "dd MMM yyyy", { locale: ptBR })}</td>
                  <td data-label="Talhão" style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{h.field?.name || '—'}</td>
                  <td data-label="Ciclo">{h.cycle?.season || '—'}</td>
                  <td data-label="Quantidade">{h.quantity.toLocaleString('pt-BR')} {h.unit}</td>
                  <td data-label="Produtiv."><span className="badge badge-green" style={{ fontSize: 11 }}>{h.yieldPerHa?.toFixed(0)} kg/ha</span></td>
                  <td data-label="Umidade">{h.moistureContent ? `${h.moistureContent}%` : '—'}</td>
                  <td data-label="Preço/Un">{h.pricePerUnit ? fmtCurrency(h.pricePerUnit) : '—'}</td>
                  <td data-label="Total">{h.pricePerUnit ? fmtCurrency(h.quantity * h.pricePerUnit) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && <NewHarvestModal onClose={() => setShowModal(false)} onCreated={load} />}
    </div>
  )
}

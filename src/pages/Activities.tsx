import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { PageHeader } from '../components/ui/PageHeader'
import { PageSpinner } from '../components/ui/Spinner'
import { EmptyState } from '../components/ui/EmptyState'
import { Modal } from '../components/ui/Modal'
import { ClipboardList, Plus, Bot, ChevronDown } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface Activity {
  id: string
  type: string
  date: string
  description?: string
  notes?: string
  cost?: number
  field?: { id: string; name: string }
  operator?: { id: string; name: string }
  aiAnalysis?: { summary: string; recommendations: string[] }
}

const typeLabels: Record<string, string> = {
  PLANTING: 'Plantio', SPRAYING: 'Pulverização', FERTILIZATION: 'Adubação',
  IRRIGATION: 'Irrigação', HARVESTING: 'Colheita', SOIL_PREPARATION: 'Prep. Solo',
  MAINTENANCE: 'Manutenção', INSPECTION: 'Inspeção', OTHER: 'Outro',
}

const typeColors: Record<string, string> = {
  PLANTING: 'badge-green', SPRAYING: 'badge-blue', FERTILIZATION: 'badge-amber',
  IRRIGATION: 'badge-blue', HARVESTING: 'badge-green', SOIL_PREPARATION: 'badge-gray',
  MAINTENANCE: 'badge-gray', INSPECTION: 'badge-blue', OTHER: 'badge-gray',
}

function fmtCurrency(v: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)
}

function NewActivityModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [fields, setFields] = useState<{ id: string; name: string }[]>([])
  const [form, setForm] = useState({
    type: 'INSPECTION', date: new Date().toISOString().split('T')[0],
    fieldId: '', description: '', notes: '', cost: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get<any[]>('/fields').then(f => {
      setFields(f)
      if (f.length > 0) setForm(prev => ({ ...prev, fieldId: f[0].id }))
    })
  }, [])

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await api.post('/activities', {
        ...form,
        cost: form.cost ? parseFloat(form.cost) : undefined,
        fieldId: form.fieldId || undefined,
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
    <Modal title="Nova Atividade" onClose={onClose}>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="grid-2">
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Tipo</label>
            <select className="input" value={form.type} onChange={e => set('type', e.target.value)}>
              {Object.entries(typeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Data</label>
            <input className="input" type="date" value={form.date} onChange={e => set('date', e.target.value)} required />
          </div>
        </div>
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Talhão</label>
          <select className="input" value={form.fieldId} onChange={e => set('fieldId', e.target.value)}>
            <option value="">Sem talhão específico</option>
            {fields.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </div>
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Descrição</label>
          <input className="input" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Descreva a atividade..." />
        </div>
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Observações</label>
          <textarea className="input" value={form.notes} onChange={e => set('notes', e.target.value)} rows={2} style={{ resize: 'vertical' }} placeholder="Notas adicionais..." />
        </div>
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Custo (R$)</label>
          <input className="input" type="number" step="0.01" value={form.cost} onChange={e => set('cost', e.target.value)} placeholder="0,00" />
        </div>
        {error && <p style={{ fontSize: 12, color: 'var(--red-500)' }}>{error}</p>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
          <button type="button" onClick={onClose} className="btn btn-secondary">Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Registrando...' : 'Registrar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export function Activities() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [typeFilter, setTypeFilter] = useState('')

  const load = () => {
    setLoading(true)
    const qs = typeFilter ? `?type=${typeFilter}` : ''
    api.get<Activity[]>(`/activities${qs}`)
      .then(setActivities)
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [typeFilter])

  if (loading) return <PageSpinner />

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Atividades"
        subtitle={`${activities.length} registros`}
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <select className="input" value={typeFilter} onChange={e => setTypeFilter(e.target.value)} style={{ width: 160 }}>
              <option value="">Todos os tipos</option>
              {Object.entries(typeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <button onClick={() => setShowModal(true)} className="btn btn-primary">
              <Plus size={14} /> Nova Atividade
            </button>
          </div>
        }
      />

      {activities.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Nenhuma atividade registrada"
          description="Registre atividades de campo para manter o histórico atualizado"
          action={<button onClick={() => setShowModal(true)} className="btn btn-primary"><Plus size={14} /> Nova Atividade</button>}
        />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Data</th>
                <th>Talhão</th>
                <th>Descrição</th>
                <th>Custo</th>
                <th>IA</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {activities.map(act => (
                <>
                  <tr key={act.id}>
                    <td data-label="Tipo"><span className={`badge ${typeColors[act.type] || 'badge-gray'}`}>{typeLabels[act.type] || act.type}</span></td>
                    <td data-label="Data">{format(new Date(act.date), "dd MMM yyyy", { locale: ptBR })}</td>
                    <td data-label="Talhão" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{act.field?.name || '—'}</td>
                    <td data-label="Descrição" className="full">
                      <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {act.description || '—'}
                      </p>
                    </td>
                    <td data-label="Custo">{act.cost ? fmtCurrency(act.cost) : '—'}</td>
                    <td data-label="IA">
                      {act.aiAnalysis
                        ? <span className="badge badge-green" style={{ fontSize: 10 }}><Bot size={10} /> Analisado</span>
                        : <span className="badge badge-gray" style={{ fontSize: 10 }}>Pendente</span>
                      }
                    </td>
                    <td>
                      {act.aiAnalysis && (
                        <button
                          onClick={() => setExpandedId(expandedId === act.id ? null : act.id)}
                          className="btn btn-ghost"
                          style={{ padding: '4px 8px', fontSize: 12 }}
                        >
                          <ChevronDown size={12} style={{ transform: expandedId === act.id ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                        </button>
                      )}
                    </td>
                  </tr>
                  {expandedId === act.id && act.aiAnalysis && (
                    <tr key={`${act.id}-ai`} className="row-expand">
                      <td colSpan={7} style={{ background: 'rgba(34,197,94,0.04)', padding: 0 }}>
                        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                            <Bot size={14} color="var(--green-400)" style={{ flexShrink: 0, marginTop: 1 }} />
                            <div>
                              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>{act.aiAnalysis.summary}</p>
                              {act.aiAnalysis.recommendations?.length > 0 && (
                                <div>
                                  <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Recomendações</p>
                                  <ul style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                    {act.aiAnalysis.recommendations.map((r, i) => (
                                      <li key={i} style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', gap: 6 }}>
                                        <span style={{ color: 'var(--green-500)' }}>•</span> {r}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && <NewActivityModal onClose={() => setShowModal(false)} onCreated={load} />}
    </div>
  )
}

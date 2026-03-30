import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { PageHeader } from '../components/ui/PageHeader'
import { PageSpinner } from '../components/ui/Spinner'
import { EmptyState } from '../components/ui/EmptyState'
import { Modal } from '../components/ui/Modal'
import { MapPin, Plus, Activity } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface Field {
  id: string
  name: string
  area: number
  cropType: string
  active: boolean
  soilType?: string
  cycles: Array<{ id: string; season: string; status: string; cropType: string; plantingDate: string; expectedHarvestDate: string }>
}

const cropLabel: Record<string, string> = {
  SOY: 'Soja', CORN: 'Milho', COTTON: 'Algodão', WHEAT: 'Trigo',
  COFFEE: 'Café', SUGARCANE: 'Cana-de-açúcar', RICE: 'Arroz', OTHER: 'Outro',
}
const soilLabel: Record<string, string> = {
  CLAY: 'Argiloso', SANDY: 'Arenoso', LOAMY: 'Franco', SILTY: 'Siltoso', OTHER: 'Outro',
}

function FieldCard({ field }: { field: Field }) {
  const activeCycle = field.cycles?.[0]
  return (
    <div className="card card-hover" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: field.active ? 'rgba(34,197,94,0.1)' : 'var(--bg-elevated)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <MapPin size={16} color={field.active ? 'var(--green-500)' : 'var(--text-muted)'} />
          </div>
          <div>
            <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{field.name}</p>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{field.area} ha · {soilLabel[field.soilType || ''] || 'Solo'}</p>
          </div>
        </div>
        <span className={`badge ${field.active ? 'badge-green' : 'badge-gray'}`}>
          {field.active ? 'Ativo' : 'Inativo'}
        </span>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <span className="badge badge-blue">{cropLabel[field.cropType] || field.cropType}</span>
        {activeCycle && (
          <span className="badge badge-amber">{activeCycle.season}</span>
        )}
      </div>

      {activeCycle && (
        <div style={{
          padding: '10px 12px',
          background: 'var(--bg-elevated)',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8,
        }}>
          <div>
            <p style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>Plantio</p>
            <p style={{ fontSize: 12, fontWeight: 500 }}>{format(new Date(activeCycle.plantingDate), 'dd MMM yy', { locale: ptBR })}</p>
          </div>
          <div>
            <p style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>Colheita prev.</p>
            <p style={{ fontSize: 12, fontWeight: 500 }}>{format(new Date(activeCycle.expectedHarvestDate), 'dd MMM yy', { locale: ptBR })}</p>
          </div>
          <div>
            <p style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>Status</p>
            <span className="badge badge-green" style={{ fontSize: 10 }}>{activeCycle.status}</span>
          </div>
        </div>
      )}
    </div>
  )
}

function NewFieldModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({
    name: '', area: '', cropType: 'SOY', soilType: 'CLAY',
    latitude: '', longitude: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await api.post('/fields', {
        ...form,
        area: parseFloat(form.area),
        latitude: form.latitude ? parseFloat(form.latitude) : undefined,
        longitude: form.longitude ? parseFloat(form.longitude) : undefined,
      })
      onCreated()
      onClose()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  return (
    <Modal title="Novo Talhão" onClose={onClose}>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Nome do Talhão</label>
          <input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Ex: Talhão Norte" required />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Área (ha)</label>
            <input className="input" type="number" step="0.1" value={form.area} onChange={e => set('area', e.target.value)} placeholder="0.0" required />
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Cultura</label>
            <select className="input" value={form.cropType} onChange={e => set('cropType', e.target.value)}>
              {Object.entries(cropLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Tipo de Solo</label>
          <select className="input" value={form.soilType} onChange={e => set('soilType', e.target.value)}>
            {Object.entries(soilLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Latitude</label>
            <input className="input" type="number" step="any" value={form.latitude} onChange={e => set('latitude', e.target.value)} placeholder="-12.55" />
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Longitude</label>
            <input className="input" type="number" step="any" value={form.longitude} onChange={e => set('longitude', e.target.value)} placeholder="-55.72" />
          </div>
        </div>
        {error && <p style={{ fontSize: 12, color: 'var(--red-500)' }}>{error}</p>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
          <button type="button" onClick={onClose} className="btn btn-secondary">Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Criando...' : 'Criar Talhão'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export function Fields() {
  const [fields, setFields] = useState<Field[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  const load = () => {
    setLoading(true)
    api.get<Field[]>('/fields')
      .then(setFields)
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  if (loading) return <PageSpinner />

  const totalArea = fields.reduce((s, f) => s + f.area, 0)
  const activeCount = fields.filter(f => f.active).length

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Talhões"
        subtitle={`${fields.length} talhões · ${activeCount} ativos · ${totalArea.toFixed(0)} ha total`}
        action={
          <button onClick={() => setShowModal(true)} className="btn btn-primary">
            <Plus size={14} /> Novo Talhão
          </button>
        }
      />

      {fields.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="Nenhum talhão cadastrado"
          description="Comece cadastrando os talhões da sua fazenda"
          action={<button onClick={() => setShowModal(true)} className="btn btn-primary"><Plus size={14} /> Novo Talhão</button>}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {fields.map(f => <FieldCard key={f.id} field={f} />)}
        </div>
      )}

      {showModal && <NewFieldModal onClose={() => setShowModal(false)} onCreated={load} />}
    </div>
  )
}

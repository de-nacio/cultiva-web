import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { PageHeader } from '../components/ui/PageHeader'
import { StatCard } from '../components/ui/StatCard'
import { PageSpinner, Spinner } from '../components/ui/Spinner'
import { Tractor, MapPin, Wheat, BarChart3, Save } from 'lucide-react'

interface Farm {
  id: string
  name: string
  totalArea: number
  city: string
  state: string
  country: string
  latitude?: number
  longitude?: number
  primaryCrop?: string
}

interface FarmStats {
  totalFields: number
  activeFields: number
  totalArea: number
  activeCycles: number
  totalHarvests: number
  totalActivities: number
}

const cropLabel: Record<string, string> = {
  SOY: 'Soja', CORN: 'Milho', COTTON: 'Algodão', WHEAT: 'Trigo',
  COFFEE: 'Café', SUGARCANE: 'Cana-de-açúcar', RICE: 'Arroz', OTHER: 'Outro',
}

export function Farm() {
  const [farm, setFarm] = useState<Farm | null>(null)
  const [stats, setStats] = useState<FarmStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<Partial<Farm>>({})
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    Promise.all([
      api.get<Farm>('/farms/me'),
      api.get<FarmStats>('/farms/me/stats'),
    ]).then(([f, s]) => {
      setFarm(f)
      setStats(s)
      setForm(f)
    }).finally(() => setLoading(false))
  }, [])

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const updated = await api.patch<Farm>('/farms/me', {
        name: form.name,
        city: form.city,
        state: form.state,
        country: form.country,
        primaryCrop: form.primaryCrop,
        latitude: form.latitude ? parseFloat(String(form.latitude)) : undefined,
        longitude: form.longitude ? parseFloat(String(form.longitude)) : undefined,
      })
      setFarm(updated)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageSpinner />
  if (!farm) return <p style={{ color: 'var(--text-muted)' }}>Fazenda não encontrada</p>

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Minha Fazenda"
        subtitle={`${farm.city}, ${farm.state}`}
      />

      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 16, marginBottom: 28 }}>
          <StatCard label="Talhões" value={stats.totalFields} sub={`${stats.activeFields} ativos`} icon={MapPin} />
          <StatCard label="Área Total" value={`${stats.totalArea?.toFixed(0)} ha`} icon={Tractor} />
          <StatCard label="Ciclos Ativos" value={stats.activeCycles} icon={Wheat} />
          <StatCard label="Colheitas" value={stats.totalHarvests} icon={Wheat} />
          <StatCard label="Atividades" value={stats.totalActivities} icon={BarChart3} />
        </div>
      )}

      <div className="card" style={{ maxWidth: 600 }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 20 }}>Dados da Fazenda</h3>
        <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Nome da Fazenda</label>
            <input className="input" value={form.name || ''} onChange={e => set('name', e.target.value)} required />
          </div>
          <div className="grid-2">
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Cidade</label>
              <input className="input" value={form.city || ''} onChange={e => set('city', e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Estado</label>
              <input className="input" value={form.state || ''} onChange={e => set('state', e.target.value)} placeholder="MT" maxLength={2} />
            </div>
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Cultura Principal</label>
            <select className="input" value={form.primaryCrop || ''} onChange={e => set('primaryCrop', e.target.value)}>
              <option value="">Selecione</option>
              {Object.entries(cropLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Latitude</label>
              <input className="input" type="number" step="any" value={form.latitude || ''} onChange={e => set('latitude', e.target.value)} placeholder="-12.55" />
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Longitude</label>
              <input className="input" type="number" step="any" value={form.longitude || ''} onChange={e => set('longitude', e.target.value)} placeholder="-55.72" />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 4 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <Spinner size={16} /> : <Save size={14} />}
              {saving ? 'Salvando...' : 'Salvar Alterações'}
            </button>
            {saved && <span style={{ fontSize: 13, color: 'var(--green-400)' }}>Salvo!</span>}
          </div>
        </form>
      </div>
    </div>
  )
}

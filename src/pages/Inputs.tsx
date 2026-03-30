import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { PageHeader } from '../components/ui/PageHeader'
import { PageSpinner } from '../components/ui/Spinner'
import { EmptyState } from '../components/ui/EmptyState'
import { Modal } from '../components/ui/Modal'
import { Package, Plus, AlertTriangle } from 'lucide-react'

interface Input {
  id: string
  name: string
  type: string
  unit: string
  quantity: number
  minStock: number
  costPerUnit: number
  supplier?: string
}

const typeLabels: Record<string, string> = {
  FERTILIZER: 'Fertilizante', PESTICIDE: 'Defensivo', HERBICIDE: 'Herbicida',
  FUNGICIDE: 'Fungicida', SEED: 'Semente', FUEL: 'Combustível', OTHER: 'Outro',
}

function fmtCurrency(v: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)
}

function NewInputModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({
    name: '', type: 'FERTILIZER', unit: 'kg',
    quantity: '', minStock: '', costPerUnit: '', supplier: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await api.post('/inputs', {
        ...form,
        quantity: parseFloat(form.quantity),
        minStock: parseFloat(form.minStock),
        costPerUnit: parseFloat(form.costPerUnit),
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
    <Modal title="Novo Insumo" onClose={onClose}>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Nome</label>
          <input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Ex: Fertilizante NPK 10-10-10" required />
        </div>
        <div className="grid-2">
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Tipo</label>
            <select className="input" value={form.type} onChange={e => set('type', e.target.value)}>
              {Object.entries(typeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Unidade</label>
            <input className="input" value={form.unit} onChange={e => set('unit', e.target.value)} placeholder="kg, L, sc..." required />
          </div>
        </div>
        <div className="grid-3">
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Quantidade</label>
            <input className="input" type="number" step="0.01" value={form.quantity} onChange={e => set('quantity', e.target.value)} required />
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Estoque Mín.</label>
            <input className="input" type="number" step="0.01" value={form.minStock} onChange={e => set('minStock', e.target.value)} required />
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Custo/Un.</label>
            <input className="input" type="number" step="0.01" value={form.costPerUnit} onChange={e => set('costPerUnit', e.target.value)} required />
          </div>
        </div>
        <div>
          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>Fornecedor</label>
          <input className="input" value={form.supplier} onChange={e => set('supplier', e.target.value)} placeholder="Nome do fornecedor" />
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

export function Inputs() {
  const [inputs, setInputs] = useState<Input[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  const load = () => {
    setLoading(true)
    api.get<Input[]>('/inputs').then(setInputs).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  if (loading) return <PageSpinner />

  const lowStock = inputs.filter(i => i.quantity <= i.minStock)

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Insumos"
        subtitle={`${inputs.length} itens · ${lowStock.length} com estoque baixo`}
        action={
          <button onClick={() => setShowModal(true)} className="btn btn-primary">
            <Plus size={14} /> Novo Insumo
          </button>
        }
      />

      {lowStock.length > 0 && (
        <div style={{
          padding: '12px 16px', borderRadius: 'var(--radius)', marginBottom: 20,
          background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)',
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <AlertTriangle size={15} color="var(--amber-500)" />
          <p style={{ fontSize: 13, color: 'var(--amber-500)' }}>
            {lowStock.length} insumo(s) com estoque abaixo do mínimo: {lowStock.map(i => i.name).join(', ')}
          </p>
        </div>
      )}

      {inputs.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Nenhum insumo cadastrado"
          description="Cadastre fertilizantes, defensivos e outros insumos"
          action={<button onClick={() => setShowModal(true)} className="btn btn-primary"><Plus size={14} /> Novo Insumo</button>}
        />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Tipo</th>
                <th>Estoque</th>
                <th>Mínimo</th>
                <th>Custo/Un</th>
                <th>Valor Total</th>
                <th>Fornecedor</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {inputs.map(inp => {
                const isLow = inp.quantity <= inp.minStock
                return (
                  <tr key={inp.id}>
                    <td data-label="Nome" className="full" style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{inp.name}</td>
                    <td data-label="Tipo"><span className="badge badge-blue" style={{ fontSize: 11 }}>{typeLabels[inp.type] || inp.type}</span></td>
                    <td data-label="Estoque" style={{ color: isLow ? 'var(--amber-500)' : undefined }}>{inp.quantity} {inp.unit}</td>
                    <td data-label="Mínimo">{inp.minStock} {inp.unit}</td>
                    <td data-label="Custo/Un">{fmtCurrency(inp.costPerUnit)}</td>
                    <td data-label="Valor Total">{fmtCurrency(inp.quantity * inp.costPerUnit)}</td>
                    <td data-label="Fornecedor">{inp.supplier || '—'}</td>
                    <td data-label="Status">
                      <span className={`badge ${isLow ? 'badge-amber' : 'badge-green'}`} style={{ fontSize: 11 }}>
                        {isLow ? 'Baixo' : 'OK'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {showModal && <NewInputModal onClose={() => setShowModal(false)} onCreated={load} />}
    </div>
  )
}

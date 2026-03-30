import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import { Leaf, Eye, EyeOff, Bot } from 'lucide-react'
import { Spinner } from '../components/ui/Spinner'

export function Login() {
  const [email, setEmail] = useState('proprietario@cultivademo.com')
  const [password, setPassword] = useState('cultiva123')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const login = useAuthStore(s => s.login)
  const loading = useAuthStore(s => s.loading)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      await login(email, password)
      navigate('/app/dashboard')
    } catch (err: any) {
      setError(err.message || 'Credenciais inválidas')
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'var(--bg-base)',
    }}>
      {/* Left panel */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: 40,
      }}>
        <div style={{ width: '100%', maxWidth: 400 }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 40 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'var(--green-700)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 16px rgba(34,197,94,0.3)',
            }}>
              <Leaf size={18} color="#4ade80" />
            </div>
            <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>Cultiva</span>
          </Link>

          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Bem-vindo de volta</h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 32 }}>
            Acesse o painel de gestão da sua fazenda
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                E-mail
              </label>
              <input
                className="input"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="seu@email.com"
                required
                autoFocus
              />
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                Senha
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  className="input"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
                    display: 'flex', alignItems: 'center',
                  }}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <p style={{ fontSize: 13, color: 'var(--red-500)', padding: '10px 14px', background: 'rgba(239,68,68,0.1)', borderRadius: 'var(--radius)', border: '1px solid rgba(239,68,68,0.2)' }}>
                {error}
              </p>
            )}

            <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '12px', justifyContent: 'center', marginTop: 4 }}>
              {loading ? <Spinner size={18} /> : 'Entrar'}
            </button>
          </form>

          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 16, textAlign: 'center' }}>
            Dados de demo: proprietario@cultivademo.com / cultiva123
          </p>
        </div>
      </div>

      {/* Right panel — decorative */}
      <div style={{
        width: 480,
        background: 'var(--bg-surface)',
        borderLeft: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 48,
        gap: 24,
      }} className="hide-mobile">
        <div style={{
          width: 64, height: 64, borderRadius: 18,
          background: 'linear-gradient(135deg, rgba(22,163,74,0.2), rgba(22,163,74,0.05))',
          border: '1px solid rgba(34,197,94,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 8,
          boxShadow: '0 0 40px rgba(34,197,94,0.15)',
        }}>
          <Bot size={30} color="var(--green-500)" />
        </div>

        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 10 }}>Assistente IA Agrícola</h2>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: 320 }}>
            Analise pragas, preveja colheitas e receba recomendações personalizadas para sua fazenda em tempo real.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 340 }}>
          {[
            '"Qual o melhor dia da semana para pulverizar o talhão 3?"',
            '"Identifique essa praga: manchas amarelas nas folhas da soja"',
            '"Qual a previsão de colheita para este ciclo?"',
          ].map((msg, i) => (
            <div key={i} style={{
              padding: '12px 16px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              fontSize: 13,
              color: 'var(--text-secondary)',
              lineHeight: 1.5,
              animation: `fadeIn 0.4s ease ${i * 0.15}s both`,
            }}>
              {msg}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

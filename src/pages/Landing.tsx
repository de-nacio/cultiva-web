import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Leaf, Bot, Wifi, BarChart3, MapPin, Package, ChevronRight, Wheat, CloudRain, TrendingUp } from 'lucide-react'

function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        let start = 0
        const step = target / 60
        const timer = setInterval(() => {
          start += step
          if (start >= target) { setCount(target); clearInterval(timer) }
          else setCount(Math.floor(start))
        }, 16)
        observer.disconnect()
      }
    })
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [target])

  return <span ref={ref}>{count.toLocaleString('pt-BR')}{suffix}</span>
}

function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    let animId: number

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5,
      a: Math.random(),
    }))

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0) p.x = canvas.width
        if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height
        if (p.y > canvas.height) p.y = 0

        ctx.beginPath()
        ctx.arc(p.x, p.y, Math.max(0.1, p.r), 0, Math.PI * 2)
        ctx.fillStyle = `rgba(34, 197, 94, ${p.a * 0.4})`
        ctx.fill()
      })

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 120) {
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.strokeStyle = `rgba(34, 197, 94, ${(1 - dist / 120) * 0.08})`
            ctx.lineWidth = 1
            ctx.stroke()
          }
        }
      }

      animId = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
    />
  )
}

const features = [
  {
    icon: Bot,
    title: 'IA Agrícola Nativa',
    description: 'Assistente inteligente que conhece sua fazenda em detalhes. Analise pragas, preveja colheitas e receba insights em tempo real.',
  },
  {
    icon: Wifi,
    title: 'Campo sem Internet',
    description: 'O app mobile funciona 100% offline. Registre atividades no campo e sincronize quando tiver sinal.',
  },
  {
    icon: MapPin,
    title: 'Gestão de Talhões',
    description: 'Mapeie seus talhões com geolocalização, acompanhe ciclos produtivos e histórico por área.',
  },
  {
    icon: BarChart3,
    title: 'Relatórios e Previsões',
    description: 'Dashboards em tempo real com análise financeira, produtividade por hectare e previsões baseadas em IA.',
  },
  {
    icon: Package,
    title: 'Controle de Insumos',
    description: 'Rastreie uso de fertilizantes, defensivos e sementes. Alertas de estoque baixo automáticos.',
  },
  {
    icon: CloudRain,
    title: 'Previsão do Tempo',
    description: 'Integração com dados meteorológicos para saber o melhor dia para pulverização e colheita.',
  },
]

const stats = [
  { value: 2400, suffix: '+', label: 'Produtores ativos' },
  { value: 8500000, suffix: ' ha', label: 'Hectares gerenciados' },
  { value: 98, suffix: '%', label: 'Satisfação dos clientes' },
]

export function Landing() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', overflowX: 'hidden' }}>
      {/* Nav */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 40px',
        borderBottom: '1px solid rgba(255,255,255,0.04)',
        backdropFilter: 'blur(16px)',
        background: 'rgba(8, 14, 10, 0.8)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'var(--green-700)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 16px rgba(34,197,94,0.4)',
          }}>
            <Leaf size={16} color="#4ade80" />
          </div>
          <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>Cultiva</span>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Link to="/login" className="btn btn-ghost" style={{ fontSize: 14 }}>Entrar</Link>
          <Link to="/login" className="btn btn-primary" style={{ fontSize: 14 }}>Começar grátis</Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <ParticleCanvas />

        {/* Glow BG */}
        <div style={{
          position: 'absolute', width: 600, height: 600, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(22,163,74,0.12) 0%, transparent 70%)',
          top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
        }} />

        <div style={{ position: 'relative', textAlign: 'center', padding: '0 24px', maxWidth: 800, margin: '0 auto', paddingTop: 80 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '6px 16px', borderRadius: 99,
            background: 'rgba(34, 197, 94, 0.1)',
            border: '1px solid rgba(34, 197, 94, 0.2)',
            marginBottom: 24,
            animation: 'fadeIn 0.6s ease',
          }}>
            <Bot size={13} color="var(--green-400)" />
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--green-400)', letterSpacing: '0.04em' }}>
              POWERED BY CLAUDE AI
            </span>
          </div>

          <h1 style={{
            fontSize: 'clamp(36px, 7vw, 72px)',
            fontWeight: 800,
            lineHeight: 1.08,
            color: 'var(--text-primary)',
            marginBottom: 20,
            animation: 'fadeIn 0.6s ease 0.1s both',
          }}>
            O agronegócio do futuro,{' '}
            <span style={{
              background: 'linear-gradient(135deg, var(--green-400), var(--green-600))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              inteligente
            </span>
            {' '}do campo ao relatório.
          </h1>

          <p style={{
            fontSize: 18, color: 'var(--text-secondary)', lineHeight: 1.6,
            marginBottom: 36, maxWidth: 560, margin: '0 auto 36px',
            animation: 'fadeIn 0.6s ease 0.2s both',
          }}>
            Gerencie sua fazenda com IA de ponta a ponta — registro offline no campo, análise de pragas, previsão de colheita e controle financeiro em um único ecossistema.
          </p>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', animation: 'fadeIn 0.6s ease 0.3s both' }}>
            <Link to="/login" className="btn btn-primary" style={{ fontSize: 15, padding: '12px 24px' }}>
              Começar agora <ChevronRight size={16} />
            </Link>
            <a href="#features" className="btn btn-secondary" style={{ fontSize: 15, padding: '12px 24px' }}>
              Ver funcionalidades
            </a>
          </div>

          {/* Floating cards */}
          <div style={{
            display: 'flex', gap: 12, justifyContent: 'center',
            marginTop: 64, flexWrap: 'wrap',
            animation: 'fadeIn 0.6s ease 0.5s both',
          }}>
            {[
              { icon: TrendingUp, text: '+32% produtividade', color: 'var(--green-500)' },
              { icon: Bot, text: 'IA em tempo real', color: 'var(--green-400)' },
              { icon: Wifi, text: '100% offline', color: '#60a5fa' },
            ].map(({ icon: Icon, text, color }) => (
              <div key={text} style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '8px 14px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 99,
              }}>
                <Icon size={13} color={color} />
                <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{
        padding: '60px 40px',
        background: 'var(--bg-surface)',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 40, textAlign: 'center' }}>
          {stats.map(({ value, suffix, label }) => (
            <div key={label}>
              <p style={{ fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 800, color: 'var(--green-400)' }}>
                <AnimatedCounter target={value} suffix={suffix} />
              </p>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 4 }}>{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{ padding: '80px 40px', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--green-500)', letterSpacing: '0.1em', marginBottom: 12, textTransform: 'uppercase' }}>
            Funcionalidades
          </p>
          <h2 style={{ fontSize: 'clamp(24px, 4vw, 40px)', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 14 }}>
            Tudo que sua operação precisa
          </h2>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)', maxWidth: 480, margin: '0 auto' }}>
            Da semeadura à colheita, do campo ao financeiro — controle total com inteligência artificial.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
          {features.map(({ icon: Icon, title, description }) => (
            <div key={title} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: 'rgba(22, 163, 74, 0.1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon size={20} color="var(--green-500)" />
              </div>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>{title}</h3>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.65 }}>{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{
        padding: '80px 40px',
        textAlign: 'center',
        background: 'var(--bg-surface)',
        borderTop: '1px solid var(--border)',
      }}>
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18,
            background: 'linear-gradient(135deg, var(--green-700), var(--green-600))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 24px',
            boxShadow: '0 0 40px rgba(34,197,94,0.3)',
          }}>
            <Wheat size={30} color="white" />
          </div>
          <h2 style={{ fontSize: 32, fontWeight: 800, marginBottom: 14 }}>
            Pronto para transformar sua fazenda?
          </h2>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 32 }}>
            Comece gratuitamente e veja a diferença que a IA faz na gestão do seu agronegócio.
          </p>
          <Link to="/login" className="btn btn-primary" style={{ fontSize: 15, padding: '14px 32px' }}>
            Criar conta grátis <ChevronRight size={16} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '24px 40px',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 12,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Leaf size={14} color="var(--green-600)" />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Cultiva</span>
        </div>
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          © 2025 Cultiva. Todos os direitos reservados.
        </p>
      </footer>
    </div>
  )
}

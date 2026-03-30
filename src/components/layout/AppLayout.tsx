import { useState, useEffect } from 'react'
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../store/auth'
import {
  LayoutDashboard, Tractor, MapPin, ClipboardList, Package,
  Wheat, DollarSign, Bot, Bell, LogOut, Leaf, ChevronLeft, Menu, X
} from 'lucide-react'

const nav = [
  { to: '/app/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/app/farm',      icon: Tractor,         label: 'Fazenda' },
  { to: '/app/fields',    icon: MapPin,           label: 'Talhões' },
  { to: '/app/activities',icon: ClipboardList,    label: 'Atividades' },
  { to: '/app/inputs',    icon: Package,          label: 'Insumos' },
  { to: '/app/harvests',  icon: Wheat,            label: 'Colheitas' },
  { to: '/app/financial', icon: DollarSign,       label: 'Financeiro' },
  { to: '/app/ai',        icon: Bot,              label: 'Assistente IA', ai: true },
  { to: '/app/alerts',    icon: Bell,             label: 'Alertas' },
]

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return isMobile
}

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const isMobile = useIsMobile()
  const user = useAuthStore(s => s.user)
  const logout = useAuthStore(s => s.logout)
  const navigate = useNavigate()
  const location = useLocation()

  // Close mobile sidebar on navigation
  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  const handleLogout = () => { logout(); navigate('/login') }

  const sidebarWidth = isMobile ? 240 : (collapsed ? 64 : 240)
  const showLabels = isMobile ? true : !collapsed

  const sidebarContent = (
    <aside style={{
      width: sidebarWidth,
      height: '100%',
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      transition: 'width 0.25s ease',
      overflow: 'hidden',
      flexShrink: 0,
    }}>
      {/* Logo + toggle */}
      <div style={{
        padding: '0 12px',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        borderBottom: '1px solid var(--border)',
        height: 64,
        flexShrink: 0,
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: 'var(--green-700)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 0 12px rgba(34,197,94,0.3)',
        }}>
          <Leaf size={16} color="#4ade80" />
        </div>

        {showLabels && (
          <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', flex: 1 }}>
            Cultiva
          </span>
        )}

        {/* Desktop collapse button — inside header, right-aligned */}
        {!isMobile && (
          <button
            onClick={() => setCollapsed(v => !v)}
            title={collapsed ? 'Expandir menu' : 'Colapsar menu'}
            style={{
              marginLeft: 'auto',
              width: 28, height: 28,
              borderRadius: 6,
              background: 'transparent',
              border: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              flexShrink: 0,
              transition: 'background 0.15s, color 0.15s',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-elevated)'
              ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--text-primary)'
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.background = 'transparent'
              ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)'
            }}
          >
            <ChevronLeft size={14} style={{ transition: 'transform 0.25s', transform: collapsed ? 'rotate(180deg)' : 'none' }} />
          </button>
        )}

        {/* Mobile close button */}
        {isMobile && (
          <button
            onClick={() => setMobileOpen(false)}
            style={{
              marginLeft: 'auto', width: 28, height: 28, borderRadius: 6,
              background: 'transparent', border: 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: 'var(--text-muted)',
            }}
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
        {nav.map(({ to, icon: Icon, label, ai }) => (
          <NavLink
            key={to}
            to={to}
            title={!showLabels ? label : undefined}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px',
              borderRadius: 'var(--radius)',
              textDecoration: 'none',
              color: isActive ? 'var(--green-400)' : 'var(--text-secondary)',
              background: isActive ? 'rgba(34,197,94,0.08)' : 'transparent',
              transition: 'all 0.15s ease',
              whiteSpace: 'nowrap',
              justifyContent: showLabels ? 'flex-start' : 'center',
              border: ai && isActive ? '1px solid rgba(34,197,94,0.2)' : '1px solid transparent',
            })}
          >
            {({ isActive }) => (
              <>
                <Icon size={18} style={{ flexShrink: 0, color: isActive ? 'var(--green-400)' : (ai ? 'var(--green-600)' : undefined) }} />
                {showLabels && (
                  <span style={{ fontSize: 13, fontWeight: 500, flex: 1 }}>{label}</span>
                )}
                {showLabels && ai && (
                  <span style={{
                    fontSize: 9, fontWeight: 700, letterSpacing: '0.05em',
                    padding: '2px 6px', borderRadius: 99,
                    background: 'rgba(34,197,94,0.15)',
                    color: 'var(--green-400)',
                  }}>IA</span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User + logout */}
      <div style={{ padding: '12px 8px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {showLabels && user && (
          <div style={{ padding: '8px 10px', marginBottom: 4 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</p>
            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{user.role}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="btn btn-ghost"
          title={!showLabels ? 'Sair' : undefined}
          style={{ justifyContent: showLabels ? 'flex-start' : 'center', padding: '10px' }}
        >
          <LogOut size={16} />
          {showLabels && <span style={{ fontSize: 13 }}>Sair</span>}
        </button>
      </div>
    </aside>
  )

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-base)' }}>

      {/* Desktop sidebar */}
      {!isMobile && (
        <div style={{ position: 'sticky', top: 0, height: '100vh', flexShrink: 0 }}>
          {sidebarContent}
        </div>
      )}

      {/* Mobile overlay */}
      {isMobile && mobileOpen && (
        <>
          <div
            onClick={() => setMobileOpen(false)}
            style={{
              position: 'fixed', inset: 0, zIndex: 99,
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(2px)',
            }}
          />
          <div style={{ position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 100 }}>
            {sidebarContent}
          </div>
        </>
      )}

      {/* Main content */}
      <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>

        {/* Mobile topbar */}
        {isMobile && (
          <div style={{
            height: 56, padding: '0 16px',
            display: 'flex', alignItems: 'center', gap: 12,
            background: 'var(--bg-surface)',
            borderBottom: '1px solid var(--border)',
            flexShrink: 0,
            position: 'sticky', top: 0, zIndex: 50,
          }}>
            <button
              onClick={() => setMobileOpen(true)}
              style={{
                width: 36, height: 36, borderRadius: 8,
                background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: 'var(--text-primary)',
              }}
            >
              <Menu size={18} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 26, height: 26, borderRadius: 6,
                background: 'var(--green-700)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Leaf size={13} color="#4ade80" />
              </div>
              <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>Cultiva</span>
            </div>
            <div style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name}
            </div>
          </div>
        )}

        <div style={{ flex: 1, overflow: 'auto', padding: isMobile ? 16 : 28 }}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}

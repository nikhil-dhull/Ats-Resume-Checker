import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { LayoutDashboard, Zap, User, LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'
import clsx from 'clsx'

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/analyze',   label: 'Analyze',   icon: Zap },
  { to: '/profile',   label: 'Profile',   icon: User },
]

export default function Navbar() {
  const { user, logout }    = useAuth()
  const { pathname }        = useLocation()
  const navigate            = useNavigate()
  const [open, setOpen]     = useState(false)

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <nav className="sticky top-0 z-50 border-b border-surface-border bg-surface/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center shadow-lg shadow-brand-500/30 group-hover:shadow-brand-500/50 transition-shadow">
            <Zap size={16} className="text-white" />
          </div>
          <span className="font-display font-semibold text-white text-lg tracking-tight">
            Brand<span className="text-brand-400">Forge</span>
          </span>
        </Link>

        {/* Desktop links */}
        {user && (
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={clsx(
                  'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all',
                  pathname === to
                    ? 'text-white bg-surface-card border border-surface-border'
                    : 'text-slate-400 hover:text-white hover:bg-surface-card/50'
                )}
              >
                <Icon size={15} />
                {label}
              </Link>
            ))}
          </div>
        )}

        {/* Right actions */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <span className="text-sm text-slate-400">{user.full_name}</span>
              <button onClick={handleLogout} className="btn-ghost flex items-center gap-2 text-sm">
                <LogOut size={14} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost text-sm">Sign In</Link>
              <Link to="/register" className="btn-primary text-sm">Get Started</Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button className="md:hidden text-slate-400 hover:text-white" onClick={() => setOpen(o => !o)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-surface-border bg-surface-card px-4 py-3 flex flex-col gap-2">
          {user
            ? NAV_LINKS.map(({ to, label, icon: Icon }) => (
                <Link key={to} to={to} onClick={() => setOpen(false)}
                  className="flex items-center gap-2 text-sm text-slate-300 py-2">
                  <Icon size={15} /> {label}
                </Link>
              ))
            : <>
                <Link to="/login" onClick={() => setOpen(false)} className="text-sm text-slate-300 py-2">Sign In</Link>
                <Link to="/register" onClick={() => setOpen(false)} className="btn-primary text-sm text-center">Get Started</Link>
              </>
          }
          {user && <button onClick={handleLogout} className="text-sm text-slate-400 text-left py-2">Logout</button>}
        </div>
      )}
    </nav>
  )
}

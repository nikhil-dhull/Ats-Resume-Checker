import { Zap } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-surface-border bg-surface mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-brand-500 flex items-center justify-center">
            <Zap size={12} className="text-white" />
          </div>
          <span className="font-display font-semibold text-sm text-white">
            Brand<span className="text-brand-400">Forge</span>
          </span>
        </div>
        <p className="text-slate-600 text-xs">
          © {new Date().getFullYear()} BrandForge. Powered by Claude AI.
        </p>
        <div className="flex gap-4">
          <Link to="/" className="text-slate-600 hover:text-slate-400 text-xs transition-colors">Home</Link>
          <Link to="/analyze" className="text-slate-600 hover:text-slate-400 text-xs transition-colors">Analyze</Link>
        </div>
      </div>
    </footer>
  )
}

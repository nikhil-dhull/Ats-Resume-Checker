import clsx from 'clsx'

export default function StatsCard({ icon: Icon, label, value, sub, accent = false, className = '' }) {
  return (
    <div className={clsx(
      'card p-5 flex items-start gap-4 hover:border-brand-500/30 transition-colors',
      className
    )}>
      <div className={clsx(
        'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
        accent ? 'bg-brand-500/20 text-brand-400' : 'bg-surface text-slate-400'
      )}>
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <p className="text-slate-400 text-xs uppercase tracking-wider font-medium">{label}</p>
        <p className="text-2xl font-display font-semibold text-white mt-0.5">{value ?? '—'}</p>
        {sub && <p className="text-slate-500 text-xs mt-1 truncate">{sub}</p>}
      </div>
    </div>
  )
}

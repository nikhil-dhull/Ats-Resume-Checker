import { Link } from 'react-router-dom'
import { Clock, CheckCircle, XCircle, Loader2, Github, FileText, ChevronRight } from 'lucide-react'
import clsx from 'clsx'

const STATUS_MAP = {
  pending:    { icon: Clock,       color: 'text-yellow-400', bg: 'bg-yellow-400/10', label: 'Pending' },
  processing: { icon: Loader2,     color: 'text-brand-400',  bg: 'bg-brand-400/10',  label: 'Analyzing…', spin: true },
  completed:  { icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-400/10', label: 'Complete' },
  failed:     { icon: XCircle,     color: 'text-red-400',    bg: 'bg-red-400/10',    label: 'Failed' },
}

const TYPE_ICONS = {
  github:   Github,
  resume:   FileText,
  combined: Github,
}

export default function AnalysisCard({ analysis }) {
  const { icon: StatusIcon, color, bg, label, spin } = STATUS_MAP[analysis.status] || STATUS_MAP.pending
  const TypeIcon = TYPE_ICONS[analysis.analysis_type] || Github

  const date = new Date(analysis.created_at)
  const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  return (
    <div className="card p-4 flex items-center gap-4 hover:border-brand-500/30 transition-colors group">
      {/* Type icon */}
      <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center text-slate-400 flex-shrink-0">
        <TypeIcon size={18} />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-white font-medium text-sm truncate capitalize">
          {analysis.analysis_type} Analysis
          {analysis.github_username && (
            <span className="text-slate-400 font-normal"> · @{analysis.github_username}</span>
          )}
        </p>
        <p className="text-slate-500 text-xs mt-0.5">{formattedDate}</p>
      </div>

      {/* Score */}
      {analysis.result?.overall_score != null && (
        <div className="text-right hidden sm:block">
          <p className="text-2xl font-display font-semibold text-white">
            {Math.round(analysis.result.overall_score)}
          </p>
          <p className="text-slate-500 text-xs">/ 100</p>
        </div>
      )}

      {/* Status badge */}
      <div className={clsx('flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', bg, color)}>
        <StatusIcon size={12} className={spin ? 'animate-spin' : ''} />
        {label}
      </div>

      {/* Arrow */}
      {analysis.status === 'completed' && (
        <Link to={`/results/${analysis.id}`} className="text-slate-600 group-hover:text-brand-400 transition-colors">
          <ChevronRight size={18} />
        </Link>
      )}
    </div>
  )
}

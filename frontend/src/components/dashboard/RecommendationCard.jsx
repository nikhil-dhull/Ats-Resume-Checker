import { useState } from 'react'
import { ChevronDown, ChevronUp, ExternalLink, Target, BookOpen, Code2, Briefcase, Users, Lightbulb } from 'lucide-react'
import clsx from 'clsx'

const CATEGORY_META = {
  skill_development:    { icon: Code2,      color: 'text-blue-400',    bg: 'bg-blue-400/10',    label: 'Skill Dev' },
  profile_optimization: { icon: Target,     color: 'text-brand-400',   bg: 'bg-brand-400/10',   label: 'Profile' },
  project_ideas:        { icon: Lightbulb,  color: 'text-yellow-400',  bg: 'bg-yellow-400/10',  label: 'Projects' },
  career_path:          { icon: Briefcase,  color: 'text-purple-400',  bg: 'bg-purple-400/10',  label: 'Career' },
  networking:           { icon: Users,      color: 'text-emerald-400', bg: 'bg-emerald-400/10', label: 'Network' },
  learning_resources:   { icon: BookOpen,   color: 'text-orange-400',  bg: 'bg-orange-400/10',  label: 'Learning' },
}

const PRIORITY_MAP = {
  high:   { dot: 'bg-red-400',    label: 'High Impact' },
  medium: { dot: 'bg-yellow-400', label: 'Medium' },
  low:    { dot: 'bg-slate-500',  label: 'Low' },
}

export default function RecommendationCard({ rec, index = 0 }) {
  const [expanded, setExpanded] = useState(false)
  const meta = CATEGORY_META[rec.category] || CATEGORY_META.skill_development
  const priority = PRIORITY_MAP[rec.priority] || PRIORITY_MAP.medium
  const Icon = meta.icon

  return (
    <div
      className="card overflow-hidden transition-all duration-200 hover:border-brand-500/20"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Header */}
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-start gap-3 p-4 text-left"
      >
        <div className={clsx('w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5', meta.bg, meta.color)}>
          <Icon size={16} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={clsx('badge', meta.bg, meta.color)}>
              {meta.label}
            </span>
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <span className={clsx('w-1.5 h-1.5 rounded-full', priority.dot)} />
              {priority.label}
            </span>
            {rec.time_to_implement && (
              <span className="text-xs text-slate-600">{rec.time_to_implement}</span>
            )}
          </div>
          <p className="text-white font-medium text-sm mt-1.5 leading-snug">{rec.title}</p>
          <p className="text-slate-400 text-xs mt-1 line-clamp-2">{rec.description}</p>
        </div>

        <div className="text-slate-500 flex-shrink-0 mt-1">
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </button>

      {/* Expanded content */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-surface-border pt-3 space-y-3">
          {/* Impact */}
          {rec.estimated_impact && (
            <div className="bg-surface rounded-lg p-3">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Expected Impact</p>
              <p className="text-slate-300 text-sm">{rec.estimated_impact}</p>
            </div>
          )}

          {/* Action items */}
          {rec.action_items?.length > 0 && (
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Action Steps</p>
              <ul className="space-y-1.5">
                {rec.action_items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-slate-300 text-sm">
                    <span className="w-5 h-5 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center text-xs flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Resources */}
          {rec.resources?.length > 0 && (
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Resources</p>
              <div className="flex flex-wrap gap-2">
                {rec.resources.map((r, i) => (
                  <a
                    key={i}
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-surface rounded-lg text-xs text-brand-400 hover:bg-surface-muted transition-colors border border-surface-border hover:border-brand-500/30"
                  >
                    {r.title}
                    <ExternalLink size={10} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

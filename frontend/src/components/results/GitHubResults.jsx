import { Star, GitFork, Globe, Users } from 'lucide-react'
import ProgressChart from '../dashboard/ProgressChart'
import clsx from 'clsx'

function ScoreRing({ score }) {
  const radius = 45
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const color = score >= 70 ? '#34d399' : score >= 45 ? '#f59e0b' : '#f87171'

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-28 h-28">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="#1e2640" strokeWidth="8" />
          <circle
            cx="50" cy="50" r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-display font-bold text-white">{Math.round(score)}</span>
          <span className="text-xs text-slate-500">/ 100</span>
        </div>
      </div>
      <p className="text-slate-400 text-sm font-medium">Overall Score</p>
    </div>
  )
}

function LanguageBadge({ lang, count, max }) {
  const pct = Math.round((count / max) * 100)
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-slate-300 text-sm font-mono w-28 truncate">{lang}</span>
      <div className="flex-1 h-1.5 bg-surface rounded-full overflow-hidden">
        <div
          className="h-full bg-brand-500 rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-slate-500 text-xs w-8 text-right">{count}</span>
    </div>
  )
}

export default function GitHubResults({ result }) {
  const { github_metrics: gm, score_breakdown, strengths, weaknesses, ai_summary, skill_gap, trending_technologies } = result

  if (!gm) return null
  const maxLang = Math.max(...Object.values(gm.top_languages || {}), 1)

  return (
    <div className="space-y-6">
      {/* Score + radar */}
      <div className="card p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <ScoreRing score={result.overall_score} />
        <ProgressChart scoreBreakdown={score_breakdown} />
      </div>

      {/* Profile stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: Users, label: 'Followers',  value: gm.followers.toLocaleString() },
          { icon: Globe, label: 'Repos',       value: gm.public_repos },
          { icon: Star,  label: 'Total Stars', value: gm.total_stars.toLocaleString() },
          { icon: GitFork, label: 'Age (days)', value: gm.account_age_days },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="card p-4 text-center">
            <Icon size={16} className="text-brand-400 mx-auto mb-1" />
            <p className="text-xl font-display font-semibold text-white">{value}</p>
            <p className="text-slate-500 text-xs mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Languages */}
      {Object.keys(gm.top_languages || {}).length > 0 && (
        <div className="card p-5">
          <h3 className="section-title mb-4">Top Languages</h3>
          <div className="space-y-2.5">
            {Object.entries(gm.top_languages).slice(0, 8).map(([lang, count]) => (
              <LanguageBadge key={lang} lang={lang} count={count} max={maxLang} />
            ))}
          </div>
        </div>
      )}

      {/* AI Summary */}
      {ai_summary && (
        <div className="card p-5 border-l-4 border-l-brand-500">
          <h3 className="section-title mb-3">AI Assessment</h3>
          <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">{ai_summary}</p>
        </div>
      )}

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="section-title mb-3 text-emerald-400">Strengths</h3>
          <ul className="space-y-2">
            {strengths?.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                <span className="text-emerald-400 mt-0.5">✓</span> {s}
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <h3 className="section-title mb-3 text-red-400">Areas to Improve</h3>
          <ul className="space-y-2">
            {weaknesses?.map((w, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                <span className="text-red-400 mt-0.5">→</span> {w}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Skill gap + trending */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {skill_gap?.length > 0 && (
          <div className="card p-5">
            <h3 className="section-title mb-3">Skill Gaps</h3>
            <div className="flex flex-wrap gap-2">
              {skill_gap.map(s => (
                <span key={s} className="badge bg-red-400/10 text-red-400 border border-red-400/20">{s}</span>
              ))}
            </div>
          </div>
        )}
        {trending_technologies?.length > 0 && (
          <div className="card p-5">
            <h3 className="section-title mb-3">Trending Tech</h3>
            <div className="flex flex-wrap gap-2">
              {trending_technologies.map(t => (
                <span key={t} className="badge bg-brand-500/10 text-brand-400 border border-brand-500/20">{t}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { useQuery } from 'react-query'
import { Zap, BarChart2, Clock, Github, Plus } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { analysisAPI } from '../services/api'
import StatsCard from '../components/dashboard/StatsCard'
import AnalysisCard from '../components/dashboard/AnalysisCard'
import LoadingSpinner from '../components/common/LoadingSpinner'

export default function Dashboard() {
  const { user } = useAuth()

  const { data, isLoading } = useQuery(
    ['analyses', 1],
    () => analysisAPI.list(1, 10),
    { staleTime: 30_000 }
  )

  const analyses    = data?.items || []
  const completed   = analyses.filter(a => a.status === 'completed')
  const avgScore    = completed.length
    ? Math.round(completed.reduce((s, a) => s + (a.result?.overall_score || 0), 0) / completed.length)
    : null

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-white">
            Welcome back, {user?.full_name?.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-400 text-sm mt-1">Here's your personal branding overview</p>
        </div>
        <Link to="/analyze" className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={15} /> New Analysis
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatsCard icon={BarChart2}  label="Analyses Run"  value={data?.total ?? '—'} accent />
        <StatsCard icon={Zap}        label="Avg Score"     value={avgScore != null ? avgScore : '—'} sub="out of 100" />
        <StatsCard icon={Github}     label="GitHub"        value={user?.github_username || '—'} sub="connected profile" />
        <StatsCard icon={Clock}      label="Last Analysis" value={analyses[0] ? new Date(analyses[0].created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—'} />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link to="/analyze" className="card p-5 hover:border-brand-500/40 transition-colors group flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-400 flex items-center justify-center group-hover:bg-brand-500/20 transition-colors">
            <Github size={18} />
          </div>
          <div>
            <p className="text-white font-medium text-sm">Analyze GitHub Profile</p>
            <p className="text-slate-500 text-xs mt-0.5">Score your repos, skills & activity</p>
          </div>
        </Link>
        <Link to="/analyze?tab=resume" className="card p-5 hover:border-brand-500/40 transition-colors group flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center group-hover:bg-purple-500/20 transition-colors">
            <BarChart2 size={18} />
          </div>
          <div>
            <p className="text-white font-medium text-sm">Analyze Resume</p>
            <p className="text-slate-500 text-xs mt-0.5">ATS score, skills & improvements</p>
          </div>
        </Link>
      </div>

      {/* Recent analyses */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">Recent Analyses</h2>
          {data?.total > 10 && (
            <span className="text-slate-500 text-xs">{data.total} total</span>
          )}
        </div>

        {isLoading ? (
          <LoadingSpinner size="md" label="Loading analyses…" className="py-10" />
        ) : analyses.length === 0 ? (
          <div className="card p-10 text-center">
            <p className="text-slate-400 text-sm">No analyses yet.</p>
            <Link to="/analyze" className="btn-primary inline-flex items-center gap-2 mt-4 text-sm">
              <Zap size={14} /> Run your first analysis
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {analyses.map(a => <AnalysisCard key={a.id} analysis={a} />)}
          </div>
        )}
      </div>
    </div>
  )
}

import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Github, FileText, Loader2, CheckCircle, AlertCircle, Clock } from 'lucide-react'
import { useAnalysis } from '../hooks/useAnalysis'
import GitHubForm from '../components/forms/GitHubForm'
import ResumeUpload from '../components/forms/ResumeUpload'
import GitHubResults from '../components/results/GitHubResults'
import ResumeResults from '../components/results/ResumeResults'
import clsx from 'clsx'

const STATUS_MESSAGES = {
  pending:    { icon: Clock,        color: 'text-yellow-400', msg: 'Queued for analysis…' },
  processing: { icon: Loader2,      color: 'text-brand-400',  msg: 'Claude is analyzing your profile…', spin: true },
  completed:  { icon: CheckCircle,  color: 'text-emerald-400', msg: 'Analysis complete!' },
  failed:     { icon: AlertCircle,  color: 'text-red-400',    msg: 'Analysis failed.' },
}

const TABS = [
  { id: 'github', label: 'GitHub Profile', icon: Github },
  { id: 'resume', label: 'Resume',         icon: FileText },
]

export default function Analyze() {
  const [params]            = useSearchParams()
  const navigate            = useNavigate()
  const [tab, setTab]       = useState(params.get('tab') || 'github')
  const [resumeResult, setResumeResult] = useState(null)
  const { status, result, loading, error, startAnalysis, reset } = useAnalysis()

  useEffect(() => { reset() }, [tab])

  const statusInfo = STATUS_MESSAGES[status]

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-white">Analyze Your Profile</h1>
        <p className="text-slate-400 text-sm mt-1">Get AI-powered insights in under a minute</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-surface-card border border-surface-border rounded-xl w-fit">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              tab === id ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25' : 'text-slate-400 hover:text-white'
            )}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {/* Form card */}
      <div className="card p-6">
        {tab === 'github' ? (
          <GitHubForm onSubmit={startAnalysis} loading={loading} />
        ) : (
          <ResumeUpload onResult={(r) => { setResumeResult(r) }} />
        )}
      </div>

      {/* GitHub analysis status */}
      {tab === 'github' && status && (
        <div className={clsx(
          'card p-4 flex items-center gap-3',
          status === 'failed' ? 'border-red-500/30' : 'border-brand-500/20'
        )}>
          {statusInfo && (
            <>
              <statusInfo.icon
                size={18}
                className={clsx(statusInfo.color, statusInfo.spin && 'animate-spin')}
              />
              <div className="flex-1">
                <p className={clsx('text-sm font-medium', statusInfo.color)}>{statusInfo.msg}</p>
                {error && <p className="text-red-300 text-xs mt-0.5">{error}</p>}
              </div>
            </>
          )}
          {(status === 'completed' || status === 'failed') && (
            <button onClick={reset} className="btn-ghost text-xs border border-surface-border">
              Reset
            </button>
          )}
        </div>
      )}

      {/* GitHub Results */}
      {tab === 'github' && result?.result && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="section-title">Analysis Results</h2>
            <button
              onClick={() => navigate(`/results/${result.id}`)}
              className="text-xs text-brand-400 hover:text-brand-300 transition-colors"
            >
              Full Report →
            </button>
          </div>
          <GitHubResults result={result.result} />
        </div>
      )}

      {/* Resume Results */}
      {tab === 'resume' && resumeResult && (
        <div className="space-y-4">
          <h2 className="section-title">Resume Analysis</h2>
          <ResumeResults result={resumeResult} />
        </div>
      )}
    </div>
  )
}

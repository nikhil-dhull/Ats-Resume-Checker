import { useParams, Link } from 'react-router-dom'
import { useQuery } from 'react-query'
import { ArrowLeft, Download } from 'lucide-react'
import { analysisAPI } from '../services/api'
import GitHubResults from '../components/results/GitHubResults'
import RecommendationsList from '../components/results/RecommendationsList'
import LoadingSpinner from '../components/common/LoadingSpinner'

export default function Results() {
  const { id } = useParams()

  const { data: analysis, isLoading } = useQuery(
    ['analysis', id],
    () => analysisAPI.get(id),
    { enabled: !!id, refetchInterval: (d) => d?.status === 'processing' ? 3000 : false }
  )

  if (isLoading) return <LoadingSpinner size="lg" label="Loading report…" className="min-h-[60vh]" />

  if (!analysis) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <p className="text-slate-400">Analysis not found.</p>
      <Link to="/dashboard" className="btn-primary inline-flex mt-4 text-sm">← Dashboard</Link>
    </div>
  )

  const result = analysis.result

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="btn-ghost p-2 border border-surface-border">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="font-display font-bold text-xl text-white capitalize">
              {analysis.analysis_type} Profile Report
            </h1>
            <p className="text-slate-500 text-xs mt-0.5">
              {analysis.github_username && `@${analysis.github_username} · `}
              {new Date(analysis.created_at).toLocaleDateString('en-US', { dateStyle: 'medium' })}
              {analysis.processing_time_seconds && ` · ${analysis.processing_time_seconds}s`}
            </p>
          </div>
        </div>
        <button
          onClick={() => window.print()}
          className="btn-ghost flex items-center gap-2 text-sm border border-surface-border"
        >
          <Download size={14} /> Export
        </button>
      </div>

      {/* Analysis content */}
      {analysis.status === 'completed' && result ? (
        <div className="space-y-8">
          {analysis.analysis_type === 'github' && <GitHubResults result={result} />}

          {/* Recommendations */}
          <div>
            <h2 className="section-title mb-4">Recommendations</h2>
            <RecommendationsList analysisId={id} />
          </div>
        </div>
      ) : analysis.status === 'processing' || analysis.status === 'pending' ? (
        <LoadingSpinner size="lg" label="Analysis in progress…" className="py-20" />
      ) : (
        <div className="card p-8 text-center">
          <p className="text-red-400 font-medium">Analysis failed</p>
          <p className="text-slate-500 text-sm mt-2">{analysis.error_message || 'An unexpected error occurred.'}</p>
          <Link to="/analyze" className="btn-primary inline-flex mt-4 text-sm">Try Again</Link>
        </div>
      )}
    </div>
  )
}

import { useState } from 'react'
import { useQuery } from 'react-query'
import { recommendationsAPI } from '../../services/api'
import RecommendationCard from '../dashboard/RecommendationCard'
import LoadingSpinner from '../common/LoadingSpinner'
import clsx from 'clsx'

const CATEGORIES = ['all', 'skill_development', 'profile_optimization', 'project_ideas', 'career_path', 'networking', 'learning_resources']

export default function RecommendationsList({ analysisId }) {
  const [filter, setFilter] = useState('all')

  const { data, isLoading } = useQuery(
    ['recommendations', analysisId],
    () => recommendationsAPI.get(analysisId),
    { enabled: !!analysisId, staleTime: 5 * 60 * 1000 }
  )

  if (isLoading) return <LoadingSpinner size="md" label="Loading recommendations…" className="py-10" />
  if (!data?.recommendations?.length) return (
    <p className="text-slate-500 text-center py-10 text-sm">No recommendations yet.</p>
  )

  const filtered = filter === 'all'
    ? data.recommendations
    : data.recommendations.filter(r => r.category === filter)

  return (
    <div className="space-y-4">
      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={clsx(
              'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all',
              filter === cat
                ? 'bg-brand-500 text-white'
                : 'bg-surface-card text-slate-400 hover:text-white border border-surface-border'
            )}
          >
            {cat === 'all' ? 'All' : cat.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
            {cat === 'all' && (
              <span className="ml-1.5 text-slate-400">{data.total_count}</span>
            )}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="space-y-3">
        {filtered.map((rec, i) => (
          <RecommendationCard key={rec.id || i} rec={rec} index={i} />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-slate-500 text-center py-6 text-sm">No recommendations in this category.</p>
      )}
    </div>
  )
}

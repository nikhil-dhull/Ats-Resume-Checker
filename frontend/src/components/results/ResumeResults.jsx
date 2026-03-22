import clsx from 'clsx'

function AtsGauge({ score }) {
  const color = score >= 70 ? 'bg-emerald-400' : score >= 45 ? 'bg-yellow-400' : 'bg-red-400'
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="section-title">ATS Score</h3>
        <span className={clsx('text-2xl font-display font-bold',
          score >= 70 ? 'text-emerald-400' : score >= 45 ? 'text-yellow-400' : 'text-red-400'
        )}>{Math.round(score)}</span>
      </div>
      <div className="h-3 bg-surface rounded-full overflow-hidden">
        <div className={clsx('h-full rounded-full transition-all duration-1000', color)} style={{ width: `${score}%` }} />
      </div>
      <p className="text-slate-500 text-xs mt-2">
        {score >= 70 ? '✓ Strong ATS compatibility' : score >= 45 ? '⚠ Moderate – some improvements needed' : '✗ Low ATS score – major improvements needed'}
      </p>
    </div>
  )
}

export default function ResumeResults({ result }) {
  if (!result) return null
  const { ats_score, skills_extracted, strengths, weaknesses, improvements, skill_gap, ai_summary, keywords_found, sections_found } = result

  return (
    <div className="space-y-5">
      <AtsGauge score={ats_score || 0} />

      {/* Sections found */}
      {sections_found?.length > 0 && (
        <div className="card p-5">
          <h3 className="section-title mb-3">Sections Detected</h3>
          <div className="flex flex-wrap gap-2">
            {sections_found.map(s => (
              <span key={s} className="badge bg-emerald-400/10 text-emerald-400">{s}</span>
            ))}
          </div>
        </div>
      )}

      {/* Skills */}
      {skills_extracted?.length > 0 && (
        <div className="card p-5">
          <h3 className="section-title mb-3">Extracted Skills</h3>
          <div className="flex flex-wrap gap-2">
            {skills_extracted.map((skill, i) => (
              <span key={i} className="badge bg-brand-500/10 text-brand-300 border border-brand-500/20">
                {skill.name}
                {skill.level && <span className="text-brand-500 ml-1">· {skill.level}</span>}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Keywords */}
      {keywords_found?.length > 0 && (
        <div className="card p-5">
          <h3 className="section-title mb-3">Keywords Found</h3>
          <div className="flex flex-wrap gap-1.5">
            {keywords_found.map(k => (
              <span key={k} className="badge bg-surface text-slate-400">{k}</span>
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
        {strengths?.length > 0 && (
          <div className="card p-5">
            <h3 className="text-emerald-400 font-semibold mb-3">Strengths</h3>
            <ul className="space-y-2">
              {strengths.map((s, i) => <li key={i} className="flex gap-2 text-sm text-slate-300"><span className="text-emerald-400">✓</span>{s}</li>)}
            </ul>
          </div>
        )}
        {weaknesses?.length > 0 && (
          <div className="card p-5">
            <h3 className="text-red-400 font-semibold mb-3">Weaknesses</h3>
            <ul className="space-y-2">
              {weaknesses.map((w, i) => <li key={i} className="flex gap-2 text-sm text-slate-300"><span className="text-red-400">→</span>{w}</li>)}
            </ul>
          </div>
        )}
      </div>

      {/* Improvements */}
      {improvements?.length > 0 && (
        <div className="card p-5">
          <h3 className="section-title mb-3">Recommended Improvements</h3>
          <ol className="space-y-2">
            {improvements.map((imp, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-300">
                <span className="w-5 h-5 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center text-xs flex-shrink-0 mt-0.5">{i + 1}</span>
                {imp}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Skill gaps */}
      {skill_gap?.length > 0 && (
        <div className="card p-5">
          <h3 className="section-title mb-3">Skills to Add</h3>
          <div className="flex flex-wrap gap-2">
            {skill_gap.map(s => <span key={s} className="badge bg-red-400/10 text-red-400 border border-red-400/20">{s}</span>)}
          </div>
        </div>
      )}
    </div>
  )
}

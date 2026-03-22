import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts'

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const { subject, score, fullMark } = payload[0].payload
  return (
    <div className="bg-surface-card border border-surface-border rounded-xl px-3 py-2 text-sm shadow-xl">
      <p className="text-white font-medium">{subject}</p>
      <p className="text-brand-400">{score} <span className="text-slate-500">/ {fullMark}</span></p>
    </div>
  )
}

export default function ProgressChart({ scoreBreakdown = [] }) {
  const data = scoreBreakdown.map(s => ({
    subject: s.category.replace(' ', '\n'),
    score: Math.round(s.score),
    fullMark: s.max_score,
  }))

  if (!data.length) return null

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
          <PolarGrid stroke="#1e2640" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'Inter' }}
          />
          <Radar
            name="Score"
            dataKey="score"
            stroke="#5261f8"
            fill="#5261f8"
            fillOpacity={0.2}
            strokeWidth={2}
            dot={{ fill: '#5261f8', r: 3 }}
          />
          <Tooltip content={<CustomTooltip />} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}

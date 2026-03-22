import GitHubForm from './GitHubForm'
import ResumeUpload from './ResumeUpload'

/**
 * Generic analysis form dispatcher — picks the right form based on type prop.
 */
export default function AnalysisForm({ type = 'github', onSubmit, onResumeResult, loading }) {
  if (type === 'resume') return <ResumeUpload onResult={onResumeResult} />
  return <GitHubForm onSubmit={onSubmit} loading={loading} />
}

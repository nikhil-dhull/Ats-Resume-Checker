import { useState } from 'react'
import { Github, Search, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import { githubAPI } from '../../services/api'
import clsx from 'clsx'

export default function GitHubForm({ onSubmit, loading }) {
  const [username, setUsername]         = useState('')
  const [targetRole, setTargetRole]     = useState('')
  const [validating, setValidating]     = useState(false)
  const [validation, setValidation]     = useState(null) // null | 'valid' | 'invalid'
  const [debounceRef, setDebounceRef]   = useState(null)

  const handleUsernameChange = (e) => {
    const val = e.target.value.trim()
    setUsername(val)
    setValidation(null)
    if (debounceRef) clearTimeout(debounceRef)
    if (val.length > 1) {
      setDebounceRef(setTimeout(() => validateUsername(val), 600))
    }
  }

  const validateUsername = async (name) => {
    setValidating(true)
    try {
      const data = await githubAPI.validate(name)
      setValidation(data.exists ? 'valid' : 'invalid')
    } catch {
      setValidation('invalid')
    } finally {
      setValidating(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!username || validation !== 'valid') return
    onSubmit({ analysis_type: 'github', github_username: username, target_role: targetRole || undefined })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* GitHub username */}
      <div>
        <label className="label">GitHub Username</label>
        <div className="relative">
          <Github size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="e.g. torvalds"
            value={username}
            onChange={handleUsernameChange}
            className="input pl-10 pr-10"
            disabled={loading}
          />
          {/* Validation icon */}
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
            {validating && <Loader2 size={15} className="text-slate-500 animate-spin" />}
            {!validating && validation === 'valid' && <CheckCircle size={15} className="text-emerald-400" />}
            {!validating && validation === 'invalid' && <AlertCircle size={15} className="text-red-400" />}
          </div>
        </div>
        {validation === 'invalid' && (
          <p className="text-red-400 text-xs mt-1.5">GitHub user not found. Check the username.</p>
        )}
        {validation === 'valid' && (
          <p className="text-emerald-400 text-xs mt-1.5">✓ GitHub profile found</p>
        )}
      </div>

      {/* Target role */}
      <div>
        <label className="label">Target Role <span className="text-slate-600">(optional)</span></label>
        <input
          type="text"
          placeholder="e.g. Senior Frontend Engineer, ML Engineer…"
          value={targetRole}
          onChange={e => setTargetRole(e.target.value)}
          className="input"
          disabled={loading}
        />
        <p className="text-slate-600 text-xs mt-1.5">Tailor recommendations to a specific role</p>
      </div>

      <button
        type="submit"
        disabled={loading || validation !== 'valid' || !username}
        className="btn-primary w-full flex items-center justify-center gap-2"
      >
        {loading ? (
          <><Loader2 size={16} className="animate-spin" /> Analyzing…</>
        ) : (
          <><Search size={16} /> Analyze Profile</>
        )}
      </button>
    </form>
  )
}

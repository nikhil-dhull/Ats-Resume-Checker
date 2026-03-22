import { useState } from 'react'
import { User, Github, Mail, Shield, Save, Loader2 } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'

export default function Profile() {
  const { user, refetch }             = useAuth()
  const [github, setGithub]           = useState(user?.github_username || '')
  const [saving, setSaving]           = useState(false)

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await authAPI.updateGithub(github)
      await refetch()
      toast.success('Profile updated!')
    } catch {
      // handled by interceptor
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-white">Your Profile</h1>
        <p className="text-slate-400 text-sm mt-1">Manage your account settings</p>
      </div>

      {/* Avatar + name */}
      <div className="card p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center text-brand-400 text-2xl font-display font-bold">
          {user?.full_name?.[0]?.toUpperCase() || '?'}
        </div>
        <div>
          <p className="text-white font-semibold text-lg">{user?.full_name}</p>
          <p className="text-slate-400 text-sm flex items-center gap-1.5 mt-0.5">
            <Mail size={13} /> {user?.email}
          </p>
          <div className="flex items-center gap-3 mt-2">
            <span className="badge bg-brand-500/10 text-brand-400 text-xs">
              <Shield size={10} /> Free Plan
            </span>
            <span className="text-slate-600 text-xs">{user?.analyses_count || 0} analyses</span>
          </div>
        </div>
      </div>

      {/* GitHub integration */}
      <div className="card p-6">
        <h2 className="section-title mb-4 flex items-center gap-2">
          <Github size={18} className="text-brand-400" /> GitHub Integration
        </h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">GitHub Username</label>
            <div className="relative">
              <Github size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="e.g. octocat"
                value={github}
                onChange={e => setGithub(e.target.value)}
                className="input pl-10"
                disabled={saving}
              />
            </div>
            <p className="text-slate-600 text-xs mt-1.5">
              Link your GitHub to pre-fill analysis forms
            </p>
          </div>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 text-sm">
            {saving ? <><Loader2 size={14} className="animate-spin" /> Saving…</> : <><Save size={14} /> Save Changes</>}
          </button>
        </form>
      </div>

      {/* Account info */}
      <div className="card p-6">
        <h2 className="section-title mb-4 flex items-center gap-2">
          <User size={18} className="text-brand-400" /> Account Details
        </h2>
        <dl className="space-y-3">
          {[
            { label: 'Full Name',   value: user?.full_name },
            { label: 'Email',       value: user?.email },
            { label: 'Member Since', value: user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { dateStyle: 'long' }) : '—' },
            { label: 'Plan',        value: 'Free' },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between py-2 border-b border-surface-border last:border-0">
              <dt className="text-slate-500 text-sm">{label}</dt>
              <dd className="text-white text-sm font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}

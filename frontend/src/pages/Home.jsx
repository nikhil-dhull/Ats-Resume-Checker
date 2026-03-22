import { Link } from 'react-router-dom'
import { Zap, Github, FileText, TrendingUp, ChevronRight, Star } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const FEATURES = [
  {
    icon: Github,
    title: 'GitHub Profile Analysis',
    desc: 'Deep-dive into your repos, commit patterns, language diversity, and profile completeness with AI scoring.',
    color: 'text-brand-400',
    bg: 'bg-brand-500/10',
  },
  {
    icon: FileText,
    title: 'Resume Intelligence',
    desc: 'Upload your CV for ATS scoring, skill extraction, and targeted improvement suggestions powered by Claude.',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
  },
  {
    icon: TrendingUp,
    title: 'Career Roadmap',
    desc: 'Get personalized learning paths, skill gap analysis, and trending technology recommendations for your goals.',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
  },
]

const STEPS = [
  { step: '01', title: 'Connect your GitHub', desc: 'Enter your username to let our AI scan your developer footprint.' },
  { step: '02', title: 'AI analysis runs', desc: 'Claude analyzes your repos, skills, and profile in under a minute.' },
  { step: '03', title: 'Get your report', desc: 'Receive a scored report with prioritized, actionable recommendations.' },
]

export default function Home() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen">
      {/* ─── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-24 pb-20 px-4">
        {/* Background glow */}
        <div className="absolute inset-0 bg-hero-glow pointer-events-none" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-3xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 text-xs font-medium mb-8">
            <Zap size={11} />
            Powered by Claude AI
          </div>

          <h1 className="font-display font-bold text-5xl sm:text-6xl leading-[1.1] tracking-tight text-white mb-6">
            Your developer brand,
            <br />
            <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">
              optimized by AI
            </span>
          </h1>

          <p className="text-slate-400 text-lg leading-relaxed max-w-xl mx-auto mb-10">
            Analyze your GitHub profile, audit your resume, and get a personalized roadmap to accelerate your tech career — all in under 60 seconds.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to={user ? '/analyze' : '/register'}
              className="btn-primary flex items-center justify-center gap-2 text-base px-7 py-3"
            >
              {user ? 'Analyze My Profile' : 'Start Free Analysis'}
              <ChevronRight size={16} />
            </Link>
            {!user && (
              <Link to="/login" className="btn-ghost flex items-center justify-center gap-2 text-base border border-surface-border">
                Sign In
              </Link>
            )}
          </div>

          {/* Social proof */}
          <div className="flex items-center justify-center gap-1 mt-8 text-slate-500 text-sm">
            {[...Array(5)].map((_, i) => <Star key={i} size={13} className="fill-yellow-400 text-yellow-400" />)}
            <span className="ml-2">Trusted by 1,000+ developers</span>
          </div>
        </div>
      </section>

      {/* ─── Features ────────────────────────────────────────── */}
      <section className="py-20 px-4 border-t border-surface-border">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-display font-semibold text-3xl text-white mb-3">Everything you need to stand out</h2>
            <p className="text-slate-400">Three powerful tools, one unified AI platform.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc, color, bg }) => (
              <div key={title} className="card p-6 hover:border-brand-500/30 transition-colors group">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${bg} ${color}`}>
                  <Icon size={20} />
                </div>
                <h3 className="font-display font-semibold text-white mb-2">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How it works ────────────────────────────────────── */}
      <section className="py-20 px-4 border-t border-surface-border">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-display font-semibold text-3xl text-white mb-3">How it works</h2>
            <p className="text-slate-400">Three steps to a better developer profile.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map(({ step, title, desc }) => (
              <div key={step} className="flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-2xl bg-brand-500/10 border border-brand-500/30 flex items-center justify-center font-mono text-brand-400 font-bold mb-4">
                  {step}
                </div>
                <h3 className="font-display font-semibold text-white mb-2">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─────────────────────────────────────────────── */}
      <section className="py-20 px-4 border-t border-surface-border">
        <div className="max-w-xl mx-auto text-center">
          <h2 className="font-display font-bold text-3xl text-white mb-4">
            Ready to level up your profile?
          </h2>
          <p className="text-slate-400 mb-8">Join thousands of developers already using BrandForge to accelerate their careers.</p>
          <Link to={user ? '/analyze' : '/register'} className="btn-primary text-base px-8 py-3 inline-flex items-center gap-2">
            Get Started — It's Free <ChevronRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  )
}

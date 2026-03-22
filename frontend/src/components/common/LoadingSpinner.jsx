import clsx from 'clsx'

export default function LoadingSpinner({ size = 'md', className = '', label = '' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10', xl: 'w-16 h-16' }
  return (
    <div className={clsx('flex flex-col items-center justify-center gap-3', className)}>
      <div className={clsx('rounded-full border-2 border-surface-muted border-t-brand-400 animate-spin', sizes[size])} />
      {label && <p className="text-slate-400 text-sm animate-pulse">{label}</p>}
    </div>
  )
}

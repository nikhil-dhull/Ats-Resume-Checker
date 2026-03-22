import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, X, Loader2, CheckCircle } from 'lucide-react'
import { resumeAPI } from '../../services/api'
import clsx from 'clsx'
import toast from 'react-hot-toast'

export default function ResumeUpload({ onResult }) {
  const [file, setFile]             = useState(null)
  const [targetRole, setTargetRole] = useState('')
  const [loading, setLoading]       = useState(false)

  const onDrop = useCallback((accepted) => {
    if (accepted.length) setFile(accepted[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    onDropRejected: () => toast.error('File rejected. Use PDF, DOCX, or TXT under 10MB.'),
  })

  const handleAnalyze = async () => {
    if (!file) return
    setLoading(true)
    try {
      const result = await resumeAPI.analyze(file, targetRole || undefined)
      onResult?.(result)
    } catch (err) {
      // Error toast handled by axios interceptor
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={clsx(
          'border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200',
          isDragActive
            ? 'border-brand-500 bg-brand-500/10'
            : 'border-surface-border hover:border-brand-500/50 hover:bg-brand-500/5'
        )}
      >
        <input {...getInputProps()} />
        {file ? (
          <div className="flex flex-col items-center gap-2">
            <CheckCircle size={32} className="text-emerald-400" />
            <p className="text-white font-medium">{file.name}</p>
            <p className="text-slate-500 text-sm">{(file.size / 1024).toFixed(1)} KB</p>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setFile(null) }}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-red-400 transition-colors mt-1"
            >
              <X size={12} /> Remove
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-surface flex items-center justify-center text-brand-400">
              <Upload size={22} />
            </div>
            <div>
              <p className="text-white font-medium">
                {isDragActive ? 'Drop it here' : 'Drag & drop your resume'}
              </p>
              <p className="text-slate-500 text-sm mt-1">PDF, DOCX, or TXT · Max 10MB</p>
            </div>
            <span className="btn-ghost text-sm border border-surface-border">Browse Files</span>
          </div>
        )}
      </div>

      {/* Target role */}
      <div>
        <label className="label">Target Role <span className="text-slate-600">(optional)</span></label>
        <input
          type="text"
          placeholder="e.g. Full Stack Developer, Product Manager…"
          value={targetRole}
          onChange={e => setTargetRole(e.target.value)}
          className="input"
          disabled={loading}
        />
      </div>

      <button
        onClick={handleAnalyze}
        disabled={!file || loading}
        className="btn-primary w-full flex items-center justify-center gap-2"
      >
        {loading ? (
          <><Loader2 size={16} className="animate-spin" /> Analyzing Resume…</>
        ) : (
          <><FileText size={16} /> Analyze Resume</>
        )}
      </button>
    </div>
  )
}

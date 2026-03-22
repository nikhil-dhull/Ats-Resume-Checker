import { useState, useCallback, useRef } from 'react'
import { analysisAPI } from '../services/api'
import toast from 'react-hot-toast'

const POLL_INTERVAL_MS = 3000
const MAX_POLL_ATTEMPTS = 60 // 3 min timeout

export function useAnalysis() {
  const [analysisId, setAnalysisId]   = useState(null)
  const [status, setStatus]           = useState(null)    // pending | processing | completed | failed
  const [result, setResult]           = useState(null)
  const [loading, setLoading]         = useState(false)
  const [error, setError]             = useState(null)
  const pollRef                       = useRef(null)
  const attemptsRef                   = useRef(0)

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
  }, [])

  const poll = useCallback((id) => {
    pollRef.current = setInterval(async () => {
      attemptsRef.current += 1
      if (attemptsRef.current > MAX_POLL_ATTEMPTS) {
        stopPolling()
        setError('Analysis timed out. Please try again.')
        setLoading(false)
        return
      }
      try {
        const data = await analysisAPI.get(id)
        setStatus(data.status)
        if (data.status === 'completed') {
          setResult(data)
          stopPolling()
          setLoading(false)
          toast.success('Analysis complete!')
        } else if (data.status === 'failed') {
          setError(data.error_message || 'Analysis failed')
          stopPolling()
          setLoading(false)
        }
      } catch (err) {
        stopPolling()
        setLoading(false)
      }
    }, POLL_INTERVAL_MS)
  }, [stopPolling])

  const startAnalysis = useCallback(async (payload) => {
    setLoading(true)
    setError(null)
    setResult(null)
    setStatus('pending')
    attemptsRef.current = 0
    try {
      const data = await analysisAPI.create(payload)
      setAnalysisId(data.analysis_id)
      poll(data.analysis_id)
      return data.analysis_id
    } catch (err) {
      setLoading(false)
      setStatus(null)
      setError(err.response?.data?.detail || 'Failed to start analysis')
      throw err
    }
  }, [poll])

  const reset = useCallback(() => {
    stopPolling()
    setAnalysisId(null)
    setStatus(null)
    setResult(null)
    setLoading(false)
    setError(null)
    attemptsRef.current = 0
  }, [stopPolling])

  return { analysisId, status, result, loading, error, startAnalysis, reset }
}

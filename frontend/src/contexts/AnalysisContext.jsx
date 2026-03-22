import { createContext, useContext, useState } from 'react'

const AnalysisContext = createContext(null)

export function AnalysisProvider({ children }) {
  const [currentAnalysis, setCurrentAnalysis] = useState(null)
  const [resumeResult, setResumeResult]       = useState(null)

  return (
    <AnalysisContext.Provider value={{
      currentAnalysis, setCurrentAnalysis,
      resumeResult, setResumeResult,
    }}>
      {children}
    </AnalysisContext.Provider>
  )
}

export const useAnalysisContext = () => {
  const ctx = useContext(AnalysisContext)
  if (!ctx) throw new Error('useAnalysisContext must be inside AnalysisProvider')
  return ctx
}

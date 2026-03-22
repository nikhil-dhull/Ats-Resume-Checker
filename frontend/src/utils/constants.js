export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1'

export const ANALYSIS_TYPES = {
  GITHUB:   'github',
  RESUME:   'resume',
  COMBINED: 'combined',
}

export const ANALYSIS_STATUS = {
  PENDING:    'pending',
  PROCESSING: 'processing',
  COMPLETED:  'completed',
  FAILED:     'failed',
}

export const RECOMMENDATION_CATEGORIES = [
  'skill_development',
  'profile_optimization',
  'project_ideas',
  'career_path',
  'networking',
  'learning_resources',
]

export const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 }

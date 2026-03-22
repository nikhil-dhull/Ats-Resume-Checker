import axios from 'axios'
import toast from 'react-hot-toast'

const BASE_URL = import.meta.env.VITE_API_URL || '/api/v1'

const api = axios.create({ baseURL: BASE_URL })

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Global error handler
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message = err.response?.data?.detail || err.message || 'Something went wrong'
    if (err.response?.status === 401) {
      localStorage.removeItem('access_token')
      window.location.href = '/login'
    } else if (err.response?.status !== 422) {
      toast.error(message)
    }
    return Promise.reject(err)
  }
)

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (email, password) => {
    const form = new FormData()
    form.append('username', email)
    form.append('password', password)
    return api.post('/auth/login', form)
  },
  me: () => api.get('/auth/me'),
  updateGithub: (username) =>
    api.put(`/auth/me/github?github_username=${encodeURIComponent(username)}`),
}

// ─── Analysis ─────────────────────────────────────────────────────────────────
export const analysisAPI = {
  create: (data) => api.post('/analysis/', data),
  get: (id) => api.get(`/analysis/${id}`),
  list: (page = 1, pageSize = 10) =>
    api.get(`/analysis/?page=${page}&page_size=${pageSize}`),
}

// ─── GitHub ───────────────────────────────────────────────────────────────────
export const githubAPI = {
  validate: (username) => api.get(`/github/validate/${username}`),
  profile: (username) => api.get(`/github/profile/${username}`),
}

// ─── Resume ───────────────────────────────────────────────────────────────────
export const resumeAPI = {
  analyze: (file, targetRole) => {
    const form = new FormData()
    form.append('file', file)
    if (targetRole) form.append('target_role', targetRole)
    return api.post('/resume/analyze', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

// ─── Recommendations ──────────────────────────────────────────────────────────
export const recommendationsAPI = {
  get: (analysisId) => api.get(`/recommendations/${analysisId}`),
}

export default api

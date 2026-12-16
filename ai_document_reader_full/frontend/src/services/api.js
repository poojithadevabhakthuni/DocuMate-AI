
import axios from 'axios'

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    'http://127.0.0.1:8000/api',
})

// Attach the authentication token to API requests.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('documate_token')

  if (token) {
    config.headers.Authorization = `Token ${token}`
  }

  return config
})

// Authentication APIs
export const registerUser = (data) =>
  api.post('/auth/register/', data)

export const loginUser = (data) =>
  api.post('/auth/login/', data)

export const logoutUser = () =>
  api.post('/auth/logout/')

export const getMe = () =>
  api.get('/auth/me/')

// Delete the currently authenticated account.
export const deleteAccount = () =>
  api.delete('/auth/delete-account/')

// Document APIs
export const listDocuments = () =>
  api.get('/documents/')

export const getDocument = (id) =>
  api.get(`/documents/${id}/`)

export const uploadDocument = (file, onUploadProgress) => {
  const data = new FormData()
  data.append('file', file)

  return api.post('/documents/upload/', data, {
    onUploadProgress: (event) => {
      if (
        event.total &&
        typeof onUploadProgress === 'function'
      ) {
        const percentage = Math.round(
          (event.loaded / event.total) * 100
        )

        onUploadProgress(Math.min(percentage, 100))
      }
    },
  })
}

export const processDocument = (id) =>
  api.post(`/documents/${id}/process/`)

export const explainDocument = (id, language = 'en') =>
  api.post(`/documents/${id}/explain/`, { language })

export const rewriteDocument = (
  id,
  mode,
  language = 'en'
) =>
  api.post(`/documents/${id}/rewrite/`, {
    mode,
    language,
  })

export const chatWithAI = (data) =>
  api.post('/chat/', data)

export const deleteDocument = (id) =>
  api.delete(`/documents/${id}/`)

export default api


import { useCallback, useEffect, useRef, useState } from 'react'

import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import { COPY, LANGUAGES } from './data/i18n'

import {
  chatWithAI,
  deleteAccount,
  deleteDocument,
  explainDocument,
  getDocument,
  getMe,
  listDocuments,
  loginUser,
  logoutUser,
  processDocument,
  registerUser,
  rewriteDocument,
  uploadDocument,
} from './services/api'

const modes = ['simple', 'professional', 'academic', 'short', 'detailed']

const readError = (error) =>
  error?.response?.data?.error ||
  error?.response?.data?.detail ||
  (Array.isArray(error?.response?.data?.errors)
    ? error.response.data.errors.join(' ')
    : null) ||
  error?.message ||
  'Something went wrong. Please try again.'

function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem('documate_token') || ''
  )

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('documate_user') || 'null')
    } catch {
      return null
    }
  })

  const [authMode, setAuthMode] = useState('login')
  const [authForm, setAuthForm] = useState({
    username: '',
    email: '',
    password: '',
  })
  const [authBusy, setAuthBusy] = useState(false)
  const [authChecking, setAuthChecking] = useState(
    () => Boolean(localStorage.getItem('documate_token'))
  )

  const [language, setLanguage] = useState(
    () => localStorage.getItem('documate_language') || 'en'
  )
  const [theme, setTheme] = useState(
    () => localStorage.getItem('documate_theme') || 'light'
  )

  const [docs, setDocs] = useState([])
  const [selected, setSelected] = useState(null)
  const [file, setFile] = useState(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)

  const [busy, setBusy] = useState(false)
  const [action, setAction] = useState('')
  const [error, setError] = useState('')
  const [rewriteMode, setRewriteMode] = useState('simple')
  const [rewrite, setRewrite] = useState(null)
  const [explain, setExplain] = useState(null)

  const [chatOpen, setChatOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [chatInput, setChatInput] = useState('')
  const [chatBusy, setChatBusy] = useState(false)

  const input = useRef(null)
  const chatEnd = useRef(null)
  const authRequest = useRef(0)

  const t = {
    ...COPY.en,
    ...(COPY[language] || {}),
  }

  const clearAuth = useCallback(() => {
    authRequest.current += 1

    localStorage.removeItem('documate_token')
    localStorage.removeItem('documate_user')

    setToken('')
    setUser(null)
    setDocs([])
    setSelected(null)
    setFile(null)
    setMessages([])
    setChatInput('')
    setChatOpen(false)
    setRewrite(null)
    setExplain(null)
    setError('')
    setAuthChecking(false)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('documate_theme', theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem('documate_language', language)
  }, [language])

  // Verify the saved login session.
  useEffect(() => {
    if (!token) {
      setAuthChecking(false)
      return
    }

    let cancelled = false
    const requestId = ++authRequest.current

    setAuthChecking(true)

    const verifySession = async () => {
      try {
        const response = await getMe()

        if (cancelled || requestId !== authRequest.current) return

        const verifiedUser = response.data?.user

        if (!verifiedUser) {
          clearAuth()
          return
        }

        setUser(verifiedUser)
        localStorage.setItem(
          'documate_user',
          JSON.stringify(verifiedUser)
        )
      } catch (err) {
        if (cancelled || requestId !== authRequest.current) return

        if (
          err?.response?.status === 401 ||
          err?.response?.status === 403
        ) {
          clearAuth()
        } else {
          setError(readError(err))
        }
      } finally {
        if (!cancelled && requestId === authRequest.current) {
          setAuthChecking(false)
        }
      }
    }

    verifySession()

    return () => {
      cancelled = true
    }
  }, [token, clearAuth])

  // Load the current user's documents.
  const refresh = useCallback(async () => {
    try {
      const response = await listDocuments()
      const documents = response.data.documents || []
      setDocs(documents)
      return documents
    } catch (err) {
      if (
        err?.response?.status === 401 ||
        err?.response?.status === 403
      ) {
        clearAuth()
      } else {
        setError(readError(err))
      }
      return []
    }
  }, [clearAuth])

  useEffect(() => {
    if (token && user && !authChecking) {
      refresh()
    }
  }, [token, user, authChecking, refresh])

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, chatOpen])

  // Register or log in.
  const handleAuth = async (event) => {
    event.preventDefault()

    if (authBusy) return

    setAuthBusy(true)
    setError('')

    try {
      const isLogin = authMode === 'login'
      const apiCall = isLogin ? loginUser : registerUser

      const payload = isLogin
        ? {
            username: authForm.username.trim(),
            password: authForm.password,
          }
        : {
            username: authForm.username.trim(),
            email: authForm.email.trim(),
            password: authForm.password,
          }

      const response = await apiCall(payload)
      const newToken = response.data?.token
      const newUser = response.data?.user

      if (!newToken || !newUser) {
        throw new Error('The server did not return a valid login session.')
      }

      localStorage.setItem('documate_token', newToken)
      localStorage.setItem('documate_user', JSON.stringify(newUser))

      setToken(newToken)
      setUser(newUser)
      setError('')
      setAuthChecking(false)
    } catch (err) {
      setError(readError(err))
    } finally {
      setAuthBusy(false)
    }
  }

  const selectDoc = async (id) => {
    setError('')
    setRewrite(null)
    setExplain(null)

    try {
      const response = await getDocument(id)
      setSelected(response.data.document)
      setMessages([])
    } catch (err) {
      if (
        err?.response?.status === 401 ||
        err?.response?.status === 403
      ) {
        clearAuth()
      } else {
        setError(readError(err))
      }
    }
  }

  // Upload a document and track the actual transfer progress reported by Axios.
  const upload = async () => {
    if (!file || busy) return

    setBusy(true)
    setIsUploading(true)
    setUploadProgress(0)
    setAction('Uploading document...')
    setError('')

    try {
      const response = await uploadDocument(file, (percentage) => {
        setUploadProgress(percentage)
      })

      setUploadProgress(100)
      setAction('Upload complete. Loading document...')

      await refresh()
      await selectDoc(response.data.document_id)
      setFile(null)

      if (input.current) {
        input.current.value = ''
      }
    } catch (err) {
      setError(readError(err))
    } finally {
      setBusy(false)
      setIsUploading(false)
      setAction('')
    }
  }

  const process = async () => {
    if (!selected || busy) return

    setBusy(true)
    setAction(t.busy)
    setError('')

    try {
      const response = await processDocument(selected.id)
      setSelected((current) => ({ ...current, ...response.data }))
      await refresh()
    } catch (err) {
      setError(readError(err))
      await selectDoc(selected.id)
    } finally {
      setBusy(false)
      setAction('')
    }
  }

  const explainIt = async () => {
    if (!selected || busy) return

    setBusy(true)
    setAction(t.busy)
    setError('')

    try {
      const response = await explainDocument(selected.id, language)
      setExplain(response.data.explanation)
      setSelected((current) => ({
        ...current,
        explanation: response.data.explanation,
      }))
    } catch (err) {
      setError(readError(err))
    } finally {
      setBusy(false)
      setAction('')
    }
  }

  const rewriteIt = async () => {
    if (!selected || busy) return

    setBusy(true)
    setAction(t.busy)
    setError('')

    try {
      const response = await rewriteDocument(
        selected.id,
        rewriteMode,
        language
      )
      setRewrite(response.data)
    } catch (err) {
      setError(readError(err))
    } finally {
      setBusy(false)
      setAction('')
    }
  }

  const remove = async (id) => {
    if (!window.confirm(t.deleteConfirm)) return

    try {
      await deleteDocument(id)

      if (selected?.id === id) {
        setSelected(null)
        setRewrite(null)
        setExplain(null)
      }

      await refresh()
    } catch (err) {
      setError(readError(err))
    }
  }

  const sendChat = async (event) => {
    event?.preventDefault()

    const message = chatInput.trim()

    if (!message || chatBusy) return

    setMessages((current) => [
      ...current,
      { role: 'user', text: message },
    ])
    setChatInput('')
    setChatBusy(true)

    try {
      const response = await chatWithAI({
        message,
        language,
        document_id: selected?.id || null,
      })

      setMessages((current) => [
        ...current,
        { role: 'assistant', text: response.data.answer },
      ])
    } catch (err) {
      setMessages((current) => [
        ...current,
        { role: 'assistant', text: readError(err) },
      ])
    } finally {
      setChatBusy(false)
    }
  }

  // Log out and clear the local session.
  const doLogout = async () => {
    try {
      await logoutUser()
    } catch {
      // Clear local credentials even if the server is unavailable.
    } finally {
      clearAuth()
      setAuthMode('login')
      setAuthForm({ username: '', email: '', password: '' })
    }
  }

  // Permanently delete the signed-in account after confirmation.
  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Permanently delete your account and associated document records? This action cannot be undone.'
    )

    if (!confirmed) return

    try {
      setError('')
      await deleteAccount()

      clearAuth()
      setAuthMode('login')
      setAuthForm({ username: '', email: '', password: '' })
    } catch (err) {
      setError(readError(err))
    }
  }

  if (authChecking) {
    return (
      <div
        role="status"
        aria-live="polite"
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          padding: '24px',
        }}
      >
        Checking your session...
      </div>
    )
  }

  if (!token || !user) {
    return (
      <LoginPage
        t={t}
        authMode={authMode}
        setAuthMode={setAuthMode}
        authForm={authForm}
        setAuthForm={setAuthForm}
        authBusy={authBusy}
        error={error}
        setError={setError}
        handleAuth={handleAuth}
        language={language}
        setLanguage={setLanguage}
      />
    )
  }

  return (
    <DashboardPage
      theme={theme}
      t={t}
      user={user}
      docs={docs}
      selected={selected}
      file={file}
      setFile={setFile}
      input={input}
      busy={busy}
      action={action}
      upload={upload}
      uploadProgress={uploadProgress}
      isUploading={isUploading}
      refresh={refresh}
      selectDoc={selectDoc}
      remove={remove}
      process={process}
      explainIt={explainIt}
      rewriteIt={rewriteIt}
      rewriteMode={rewriteMode}
      setRewriteMode={setRewriteMode}
      explain={explain}
      rewrite={rewrite}
      chatOpen={chatOpen}
      setChatOpen={setChatOpen}
      language={language}
      setLanguage={setLanguage}
      setTheme={setTheme}
      error={error}
      setError={setError}
      chatEnd={chatEnd}
      messages={messages}
      setMessages={setMessages}
      chatInput={chatInput}
      setChatInput={setChatInput}
      chatBusy={chatBusy}
      sendChat={sendChat}
      doLogout={doLogout}
      onDeleteAccount={handleDeleteAccount}
      LANGUAGES={LANGUAGES}
      modes={modes}
    />
  )
}

export default App

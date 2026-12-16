
import React from 'react'
import { LANGUAGES } from '../data/i18n'
import './LoginPage.css'

export default function LoginPage({
  t,
  authMode,
  setAuthMode,
  authForm,
  setAuthForm,
  authBusy,
  error,
  setError,
  handleAuth,
  language,
  setLanguage,
}) {
  const isLogin = authMode === 'login'

  const [showPassword, setShowPassword] = React.useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false)
  const [confirmPassword, setConfirmPassword] = React.useState('')

  const updateField = (field, value) => {
    setAuthForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const switchMode = () => {
    setAuthMode(isLogin ? 'signup' : 'login')

    setAuthForm({
      username: '',
      email: '',
      password: '',
    })

    setConfirmPassword('')
    setShowPassword(false)
    setShowConfirmPassword(false)
    setError('')
  }

  const handleSubmit = (event) => {
    if (!isLogin && authForm.password !== confirmPassword) {
      event.preventDefault()
      setError('Passwords do not match. Please check both passwords.')
      return
    }

    setError('')
    handleAuth(event)
  }

  return (
    <main className="auth-shell">
      <section className="auth-art" aria-label="DocuMate AI introduction">
        <div className="brand-lockup">
          <div className="brand-icon" aria-hidden="true">
            ✳
          </div>

          <div>
            <strong>
              DocuMate <span>AI</span>
            </strong>
            <small>Your document, your language.</small>
          </div>
        </div>

        <div className="art-copy">
          <div className="eyebrow light-eyebrow">
            YOUR FRIENDLY AI WORKSPACE
          </div>

          <h1>{t.createTitle}</h1>
          <p>{t.intro}</p>

          <div className="floating-paper paper-one">
            ✦ &nbsp; Easy explanations
          </div>

          <div className="floating-paper paper-two">
            文 &nbsp; 12+ languages
          </div>

          <div className="orb orb-one" aria-hidden="true" />
          <div className="orb orb-two" aria-hidden="true" />
        </div>

        <div className="auth-foot">
          Made for curious minds. ✨
        </div>
      </section>

      <section className="auth-panel" aria-label="Account access">
        <div className="mobile-brand">
          ✳ DocuMate AI
        </div>

        <div className="auth-form-wrap">
          <div className="eyebrow">
            {isLogin ? 'WELCOME BACK' : "LET'S GET YOU STARTED"}
          </div>

          <h2>{isLogin ? t.signIn : t.signup}</h2>

          <p className="muted-text">
            {isLogin ? t.loginSub : t.signupSub}
          </p>

          {error && (
            <div className="alert" role="alert" aria-live="polite">
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="auth-username">
              {isLogin
                ? `${t.username} / ${t.email}`
                : t.username}

              <input
                id="auth-username"
                name="username"
                type="text"
                required
                minLength={isLogin ? undefined : 3}
                autoComplete="username"
                value={authForm.username}
                onChange={(event) =>
                  updateField('username', event.target.value)
                }
                placeholder={isLogin ? 'Username or email' : 'yourname'}
                disabled={authBusy}
              />
            </label>

            {!isLogin && (
              <label htmlFor="auth-email">
                {t.email}

                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={authForm.email}
                  onChange={(event) =>
                    updateField('email', event.target.value)
                  }
                  placeholder="you@example.com"
                  disabled={authBusy}
                />
              </label>
            )}

            <label htmlFor="auth-password">
              {isLogin ? t.password : 'New Password'}

              <div className="password-wrapper">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={isLogin ? undefined : 8}
                  autoComplete={
                    isLogin ? 'current-password' : 'new-password'
                  }
                  value={authForm.password}
                  onChange={(event) => {
                    updateField('password', event.target.value)
                    if (error) setError('')
                  }}
                  placeholder={
                    isLogin ? 'Enter your password' : 'Create a password'
                  }
                  disabled={authBusy}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword((current) => !current)
                  }
                  disabled={authBusy}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </label>

            {!isLogin && (
              <label htmlFor="confirm-password">
                Confirm Password

                <div className="password-wrapper">
                  <input
                    id="confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value)
                      if (error) setError('')
                    }}
                    placeholder="Re-enter your password"
                    disabled={authBusy}
                    aria-invalid={
                      confirmPassword.length > 0 &&
                      authForm.password !== confirmPassword
                    }
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowConfirmPassword((current) => !current)
                    }
                    disabled={authBusy}
                    aria-label={
                      showConfirmPassword
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                    title={
                      showConfirmPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                  >
                    {showConfirmPassword ? '🙈' : '👁️'}
                  </button>
                </div>

                {confirmPassword.length > 0 && (
                  <small
                    className={
                      authForm.password === confirmPassword
                        ? 'password-match-success'
                        : 'password-match-error'
                    }
                  >
                    {authForm.password === confirmPassword
                      ? '✓ Passwords match'
                      : 'Passwords do not match'}
                  </small>
                )}
              </label>
            )}

            <button
              className="primary full"
              type="submit"
              disabled={authBusy}
            >
              {authBusy
                ? t.busy
                : isLogin
                  ? t.login
                  : t.signup}

              {!authBusy && <span aria-hidden="true">↗</span>}
            </button>
          </form>

          <p className="switch-auth">
            {isLogin ? t.needAccount : t.haveAccount}{' '}

            <button
              type="button"
              onClick={switchMode}
              disabled={authBusy}
            >
              {isLogin ? t.signup : t.login}
            </button>
          </p>

          <div className="auth-language">
            <label htmlFor="auth-language-select">
              🌐 {t.language}
            </label>

            <select
              id="auth-language-select"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              disabled={authBusy}
            >
              {LANGUAGES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.native}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>
    </main>
  )
}

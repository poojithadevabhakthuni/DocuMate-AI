import React, { useEffect, useRef, useState } from 'react'
import './Topbar.css'

export default function Topbar({
  t,
  theme,
  language,
  setLanguage,
  setTheme,
  user,
  LANGUAGES,
  onDeleteAccount,
}) {
  const [accountOpen, setAccountOpen] = useState(false)
  const [activePanel, setActivePanel] = useState('')
  const menuRef = useRef(null)

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setAccountOpen(false)
        setActivePanel('')
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setAccountOpen(false)
        setActivePanel('')
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const username = user?.username || 'User'
  const email = user?.email || 'Email not available'
  const initial = username.charAt(0).toUpperCase()

  const togglePanel = (panel) => {
    setActivePanel((current) => (current === panel ? '' : panel))
  }

  const closeMenu = () => {
    setAccountOpen(false)
    setActivePanel('')
  }

  const handleDeleteAccount = () => {
    closeMenu()

    if (typeof onDeleteAccount === 'function') {
      onDeleteAccount()
    }
  }

  return (
    <header className="topbar">
      <div className="breadcrumb">
        Workspace <span>/</span> <strong>{t.navHome}</strong>
      </div>

      <div className="top-actions">
        <label className="language-select">
          <span>◎</span>
          <select
            aria-label={t.language}
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            {LANGUAGES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.native}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="icon-button theme-toggle"
          title={theme === 'light' ? t.dark : t.light}
          aria-label={theme === 'light' ? t.dark : t.light}
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        >
          {theme === 'light' ? '☾' : '☀'}
        </button>

        <div className="account-menu-container" ref={menuRef}>
          <button
            type="button"
            className="top-avatar"
            aria-label="Open account menu"
            aria-expanded={accountOpen}
            onClick={() => {
              setAccountOpen((open) => !open)
              setActivePanel('')
            }}
          >
            {initial}
          </button>

          {accountOpen && (
            <div className="account-dropdown">
              <div className="account-dropdown-header">
                <div className="account-avatar-large">{initial}</div>

                <div className="account-user-info">
                  <strong>{username}</strong>
                  <span>{email}</span>
                </div>
              </div>

              <div className="account-dropdown-divider" />

              {/* Account Details */}
              <button
                type="button"
                className="account-menu-item"
                aria-expanded={activePanel === 'details'}
                onClick={() => togglePanel('details')}
              >
                <span aria-hidden="true">👤</span>
                <span>Account Details</span>
                <span className="account-menu-arrow">
                  {activePanel === 'details' ? '⌃' : '›'}
                </span>
              </button>

              {activePanel === 'details' && (
                <div className="account-details-panel">
                  <div>
                    <span>Username</span>
                    <strong>{username}</strong>
                  </div>

                  <div>
                    <span>Email address</span>
                    <strong>{email}</strong>
                  </div>

                  <div>
                    <span>Account ID</span>
                    <strong>{user?.id ?? 'Not available'}</strong>
                  </div>
                </div>
              )}

              <div className="account-dropdown-divider" />

              {/* Account Settings */}
              <button
                type="button"
                className="account-menu-item"
                aria-expanded={activePanel === 'settings'}
                onClick={() => togglePanel('settings')}
              >
                <span aria-hidden="true">⚙️</span>
                <span>Account Settings</span>
                <span className="account-menu-arrow">
                  {activePanel === 'settings' ? '⌃' : '›'}
                </span>
              </button>

              {activePanel === 'settings' && (
                <div className="account-settings-panel">
                  <div className="account-setting-row">
                    <div>
                      <strong>Appearance</strong>
                      <span>Choose your preferred theme</span>
                    </div>

                    <button
                      type="button"
                      className="account-setting-action"
                      onClick={() =>
                        setTheme(theme === 'light' ? 'dark' : 'light')
                      }
                    >
                      {theme === 'light' ? 'Dark' : 'Light'}
                    </button>
                  </div>

                  <div className="account-setting-row">
                    <div>
                      <strong>Language</strong>
                      <span>Choose your display language</span>
                    </div>

                    <select
                      className="account-setting-language"
                      aria-label="Account display language"
                      value={language}
                      onChange={(event) => setLanguage(event.target.value)}
                    >
                      {LANGUAGES.map((item) => (
                        <option key={item.code} value={item.code}>
                          {item.native}
                        </option>
                      ))}
                    </select>
                  </div>

                  <p className="account-settings-note">
                    These preferences affect your app display. Username and
                    email editing are not available in this panel yet.
                  </p>
                </div>
              )}

              <div className="account-dropdown-divider" />

              {/* Delete Account */}
              <button
                type="button"
                className="account-menu-item delete-account-menu-item"
                onClick={handleDeleteAccount}
              >
                <span aria-hidden="true">🗑</span>
                <span>Delete Account</span>
                <span className="account-menu-arrow">›</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

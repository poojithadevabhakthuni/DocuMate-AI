
import React, { useState } from 'react'
import './Sidebar.css'

export default function Sidebar({
  t,
  docs = [],
  setChatOpen,
  user,
  doLogout,
}) {
  const [accountOpen, setAccountOpen] = useState(false)

  const username = user?.username || 'User'
  const email = user?.email || 'Email not available'
  const initial = username.slice(0, 1).toUpperCase()

  return (
    <aside className="sidebar">
      <div className="brand-lockup">
        <div className="brand-icon">✳</div>
        <div>
          <strong>DocuMate <span>AI</span></strong>
          <small>Your document, your language.</small>
        </div>
      </div>

      <div className="side-label">WORKSPACE</div>

      <button type="button" className="nav-item active">
        <span>⌂</span>
        {t.navHome}
      </button>

      <button
        type="button"
        className="nav-item"
        onClick={() =>
          document
            .getElementById('documents-section')
            ?.scrollIntoView({ behavior: 'smooth' })
        }
      >
        <span>▤</span>
        {t.navDocs}
        <span className="nav-count">{docs.length}</span>
      </button>

      <div className="sidebar-spacer" />

      <div className="sidebar-tip">
        <div className="tip-icon">✦</div>
        <strong>Need a hand?</strong>
        <p>Ask your AI buddy to explain a tricky topic.</p>
        <button type="button" onClick={() => setChatOpen(true)}>
          Chat with AI ↗
        </button>
      </div>

      <div className="user-card">
        <button
          type="button"
          className="sidebar-account-button"
          onClick={() => setAccountOpen(open => !open)}
          aria-expanded={accountOpen}
          aria-label="View account details"
        >
          <div className="avatar">{initial}</div>
          <div className="user-info">
            <strong>{username}</strong>
            <small>{email}</small>
          </div>
          <span className="account-chevron">
            {accountOpen ? '⌃' : '⌄'}
          </span>
        </button>

        {accountOpen && (
          <div className="sidebar-account-details">
            <div className="sidebar-account-field">
              <span>Username</span>
              <strong>{username}</strong>
            </div>
            <div className="sidebar-account-field">
              <span>Email address</span>
              <strong>{email}</strong>
            </div>
            <div className="sidebar-account-field">
              <span>Account ID</span>
              <strong>{user?.id ?? 'Not available'}</strong>
            </div>
          </div>
        )}

        <button
          type="button"
          className="sidebar-logout-button sidebar-logout-separate"
          onClick={() => {
            if (typeof doLogout === 'function') {
              doLogout()
            }
          }}
        >
          <span>⇥</span>
          Logout
        </button>
      </div>
    </aside>
  )
}

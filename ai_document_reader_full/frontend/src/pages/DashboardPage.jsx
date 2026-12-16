import React from 'react'
import { TextPanel, Info } from '../components/ContentCards'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import UploadDropzone from '../components/UploadDropzone'
import DocumentCard from '../components/DocumentCard'
import ChatPanel from '../components/ChatPanel'
import './DashboardPage.css'

export default function DashboardPage({
  theme,
  t,
  user,
  docs,
  selected,
  file,
  setFile,
  input,
  busy,
  action,
  upload,
  refresh,
  selectDoc,
  remove,
  process,
  explainIt,
  rewriteIt,
  rewriteMode,
  setRewriteMode,
  explain,
  rewrite,
  chatOpen,
  setChatOpen,
  language,
  setLanguage,
  setTheme,
  error,
  setError,
  chatEnd,
  messages,
  setMessages,
  chatInput,
  setChatInput,
  chatBusy,
  sendChat,
  doLogout,
  onDeleteAccount,
  LANGUAGES,
  modes,
}) {
  const completedCount = docs.filter(
    (document) => document.status === 'completed'
  ).length

  const handleOpenChat = () => {
    setChatOpen(true)

    setMessages((currentMessages) =>
      currentMessages.length
        ? currentMessages
        : [{ role: 'assistant', text: t.chatIntro }]
    )
  }

  return (
    <div className="app-shell" data-theme={theme}>
      {/* Sidebar */}
      <Sidebar
        t={t}
        docs={docs}
        setChatOpen={setChatOpen}
        user={user}
        doLogout={doLogout}
      />

      <main className="main-area">
        {/* Topbar and account menu */}
        <Topbar
          t={t}
          theme={theme}
          language={language}
          setLanguage={setLanguage}
          setTheme={setTheme}
          user={user}
          LANGUAGES={LANGUAGES}
          onDeleteAccount={onDeleteAccount}
        />

        <div className="page-content">
          {/* Welcome section */}
          <section className="welcome-row">
            <div>
              <div className="eyebrow">
                YOUR PERSONAL DOCUMENT WORKSPACE
              </div>

              <h1>
                {t.welcome}, {user?.username || 'User'}{' '}
                <span className="wave">✦</span>
              </h1>

              <p>{t.intro}</p>
            </div>

            <div className="welcome-illustration">
              <div className="illustration-sheet sheet-back">
                Aa
              </div>

              <div className="illustration-sheet sheet-front">
                <span>✦</span>
                <i />
                <i />
                <i />
              </div>

              <div className="sparkle sparkle-a">✦</div>
              <div className="sparkle sparkle-b">✧</div>
            </div>
          </section>

          {/* Error message */}
          {error && (
            <div className="alert" role="alert">
              <span>ⓘ</span>
              {error}

              <button
                type="button"
                onClick={() => setError('')}
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          )}

          {/* Dashboard statistics */}
          <section className="stats-row">
            <div className="stat-card">
              <div className="stat-symbol purple">▤</div>

              <div>
                <span>Total documents</span>
                <strong>{docs.length}</strong>
                <small>In your workspace</small>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-symbol green">✓</div>

              <div>
                <span>Ready to explore</span>
                <strong>{completedCount}</strong>
                <small>Successfully analysed</small>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-symbol peach">✧</div>

              <div>
                <span>Languages</span>
                <strong>12+</strong>
                <small>Talk your way</small>
              </div>
            </div>
          </section>

          {/* Upload section */}
          <section className="upload-section">
            <div className="section-title">
              <div>
                <div className="eyebrow">LET’S GET STARTED</div>
                <h2>{t.upload}</h2>
                <p>{t.uploadSub}</p>
              </div>

              <div className="upload-mini-icon">↑</div>
            </div>

            <UploadDropzone
              input={input}
              file={file}
              setFile={setFile}
              t={t}
              busy={busy}
              action={action}
              upload={upload}
            />
          </section>

          {/* Documents library */}
          <section
            className="documents-section"
            id="documents-section"
          >
            <div className="section-title document-title">
              <div>
                <div className="eyebrow">YOUR LIBRARY</div>
                <h2>{t.recent}</h2>

                <p>
                  {docs.length === 0
                    ? t.noDocs
                    : 'Your files, ready whenever you are.'}
                </p>
              </div>

              <button
                type="button"
                className="text-button"
                onClick={refresh}
                disabled={busy}
              >
                ↻ Refresh
              </button>
            </div>

            {docs.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">▤</div>

                <strong>{t.noDocs || 'No documents yet'}</strong>

                <span>
                  Upload your first PDF or image to get started.
                </span>
              </div>
            ) : (
              <div className="document-grid">
                {docs.map((document) => (
                  <DocumentCard
                    key={document.id}
                    d={document}
                    selected={selected}
                    selectDoc={selectDoc}
                    remove={remove}
                    t={t}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Selected document workspace */}
          {selected && (
            <section className="analysis-section">
              <div className="analysis-heading">
                <div>
                  <div className="eyebrow">DOCUMENT WORKSPACE</div>

                  <h2>{selected.original_filename}</h2>

                  <p>
                    Let’s make this one easier to understand.
                  </p>
                </div>

                <span className={`status-pill ${selected.status}`}>
                  {t[selected.status] || selected.status}
                </span>
              </div>

              {selected.status === 'uploaded' && (
                <button
                  type="button"
                  className="primary"
                  onClick={process}
                  disabled={busy}
                >
                  {busy ? action : t.process} ↗
                </button>
              )}

              {selected.status === 'processing' && (
                <p role="status">
                  {busy
                    ? action
                    : 'Your document is being processed.'}
                </p>
              )}

              {selected.status === 'failed' && (
                <>
                  <div className="alert" role="alert">
                    {selected.error_message || 'Processing failed.'}
                  </div>

                  <button
                    type="button"
                    className="primary"
                    onClick={process}
                    disabled={busy}
                  >
                    {busy ? action : 'Try again'}
                  </button>
                </>
              )}

              {selected.extracted_text && (
                <div className="text-columns">
                  <TextPanel
                    title={t.extracted}
                    text={selected.extracted_text}
                  />

                  <TextPanel
                    title={t.corrected}
                    text={selected.corrected_text}
                  />
                </div>
              )}

              {selected.status === 'completed' && (
                <div className="analysis-actions">
                  <button
                    type="button"
                    className="primary"
                    onClick={explainIt}
                    disabled={busy}
                  >
                    ✦ {t.explain}
                  </button>

                  <label className="mode-select">
                    <span>{t.rewriteStyle}</span>

                    <select
                      value={rewriteMode}
                      onChange={(event) =>
                        setRewriteMode(event.target.value)
                      }
                      disabled={busy}
                    >
                      {modes.map((mode) => (
                        <option key={mode} value={mode}>
                          {mode[0].toUpperCase() + mode.slice(1)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={rewriteIt}
                    disabled={busy}
                  >
                    {t.rewrite} ↗
                  </button>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={handleOpenChat}
                  >
                    ☏ {t.chatDoc}
                  </button>
                </div>
              )}
            </section>
          )}

          {/* AI explanation */}
          {explain && (
            <section className="result-card">
              <div className="eyebrow">AI MADE IT SIMPLE</div>

              <h2>{explain.title || t.explainTitle}</h2>

              <div className="explain-grid">
                <Info
                  title={t.definition}
                  text={explain.definition}
                />

                <Info
                  title={t.simple}
                  text={explain.simple_explanation}
                />

                <Info
                  title={t.detailed}
                  text={explain.detailed_explanation}
                />

                <Info
                  title={t.realExample}
                  text={explain.real_world_example}
                />

                <Info
                  title={t.technicalExample}
                  text={explain.technical_example}
                />
              </div>

              <h3>{t.keyPoints}</h3>

              <ul className="key-points">
                {(explain.key_points || []).map((point, index) => (
                  <li key={index}>{point}</li>
                ))}
              </ul>
            </section>
          )}

          {/* AI rewritten content */}
          {rewrite && (
            <section className="result-card">
              <div className="eyebrow">YOUR WORDS, POLISHED</div>

              <h2>
                {t.rewrite}: {rewriteMode}
              </h2>

              <div className="result-text">
                {rewrite.rewritten_text}
              </div>
            </section>
          )}

          <footer>
            ✳ DocuMate AI
            <span>Made to make learning feel lighter.</span>
          </footer>
        </div>
      </main>

      {/* Floating AI chat button */}
      <button
        type="button"
        className="chat-fab"
        onClick={() => setChatOpen((open) => !open)}
        aria-label={t.ask}
        aria-expanded={chatOpen}
      >
        {chatOpen ? '×' : '✦'}
        {!chatOpen && <span>{t.ask}</span>}
      </button>

      {/* AI chat panel */}
      <ChatPanel
        chatOpen={chatOpen}
        setChatOpen={setChatOpen}
        t={t}
        selected={selected}
        LANGUAGES={LANGUAGES}
        language={language}
        messages={messages}
        setChatInput={setChatInput}
        chatBusy={chatBusy}
        chatEnd={chatEnd}
        chatInput={chatInput}
        sendChat={sendChat}
      />
    </div>
  )
}
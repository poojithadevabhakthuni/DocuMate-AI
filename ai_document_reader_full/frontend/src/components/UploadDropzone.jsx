
import React, { useRef, useState } from 'react'
import './UploadDropzone.css'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10 MB

const ALLOWED_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
]

const ALLOWED_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png']

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export default function UploadDropzone({
  input,
  file,
  setFile,
  t,
  busy,
  action,
  upload,
}) {
  const [dragging, setDragging] = useState(false)
  const [validationError, setValidationError] = useState('')
  const internalInput = useRef(null)

  const inputRef = input || internalInput

  const validateFile = (selectedFile) => {
    if (!selectedFile) return false

    const extension = selectedFile.name
      .split('.')
      .pop()
      .toLowerCase()

    const validType =
      ALLOWED_TYPES.includes(selectedFile.type) ||
      (selectedFile.type === '' &&
        ALLOWED_EXTENSIONS.includes(extension))

    if (
      !validType ||
      !ALLOWED_EXTENSIONS.includes(extension)
    ) {
      setValidationError(
        'Unsupported file type. Please select a PDF, JPG, JPEG, or PNG file.'
      )
      return false
    }

    if (selectedFile.size === 0) {
      setValidationError('This file is empty. Please choose another file.')
      return false
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setValidationError('File size must be 10 MB or less.')
      return false
    }

    setValidationError('')
    setFile(selectedFile)
    return true
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setDragging(false)

    if (busy) return

    const selectedFile = event.dataTransfer.files?.[0]
    if (selectedFile) validateFile(selectedFile)
  }

  const handleInputChange = (event) => {
    const selectedFile = event.target.files?.[0]

    if (selectedFile) validateFile(selectedFile)

    // Allow selecting the same file again after removing it.
    event.target.value = ''
  }

  const removeFile = (event) => {
    event.stopPropagation()
    if (busy) return

    setFile(null)
    setValidationError('')
  }

  return (
    <div
      className={`dropzone ${dragging ? 'dragging' : ''} ${
        busy ? 'uploading' : ''
      }`}
      onClick={() => {
        if (!busy) inputRef.current?.click()
      }}
      onDragOver={(event) => {
        event.preventDefault()
        if (!busy) setDragging(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setDragging(false)
        }
      }}
      onDrop={handleDrop}
      role="button"
      tabIndex={busy ? -1 : 0}
      aria-label="Choose or drop a document"
      aria-disabled={busy}
      onKeyDown={(event) => {
        if (
          !busy &&
          (event.key === 'Enter' || event.key === ' ')
        ) {
          event.preventDefault()
          inputRef.current?.click()
        }
      }}
    >
      <input
        ref={inputRef}
        type="file"
        hidden
        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
        onChange={handleInputChange}
        disabled={busy}
      />

      <div className="upload-circle">
        {file ? '✓' : '↑'}
      </div>

      <h3>
        {file
          ? 'Document ready to upload'
          : 'Drag and drop your document here'}
      </h3>

      <p>
        {file
          ? 'Review your file below before uploading.'
          : 'Or choose a file from your device.'}
      </p>

      <p className="upload-supported">
        PDF, JPG, JPEG or PNG · Maximum 10 MB
      </p>

      {file && (
        <div className="selected-file">
          <div className="selected-file-icon">▤</div>

          <div className="selected-file-info">
            <strong title={file.name}>{file.name}</strong>
            <span>{formatFileSize(file.size)}</span>
          </div>

          {!busy && (
            <button
              type="button"
              className="remove-selected-file"
              onClick={removeFile}
              aria-label="Remove selected file"
            >
              ×
            </button>
          )}
        </div>
      )}

      {validationError && (
        <p className="upload-validation-error" role="alert">
          {validationError}
        </p>
      )}

      <div className="upload-actions">
        <button
          type="button"
          className="secondary-button"
          disabled={busy}
          onClick={(event) => {
            event.stopPropagation()
            inputRef.current?.click()
          }}
        >
          {file ? 'Choose another file' : t.choose}
        </button>

        {file && (
          <button
            type="button"
            className="primary upload-confirm"
            disabled={busy}
            onClick={(event) => {
              event.stopPropagation()
              upload()
            }}
          >
            {busy ? action || 'Uploading...' : 'Upload document'} ↗
          </button>
        )}
      </div>

      {busy && (
        <p className="upload-status" role="status">
          {action || 'Please wait while your document is uploaded...'}
        </p>
      )}
    </div>
  )
}

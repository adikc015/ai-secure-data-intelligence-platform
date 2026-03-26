import { useRef, useState } from 'react'

const ACCEPTED_EXTENSIONS = ['.log', '.txt']
const SAMPLE_LOGS = {
  password_leak: `2026-03-27 09:00:12 INFO User login started\n2026-03-27 09:00:14 WARN password=SuperSecret123`,
  api_key_leak: `2026-03-27 09:10:31 INFO outbound request\n2026-03-27 09:10:32 ERROR api_key=sk-live-ABCD1234EFGH5678`,
  clean_logs: `2026-03-27 09:20:01 INFO Service started successfully\n2026-03-27 09:20:08 INFO Health check passed\n2026-03-27 09:20:12 INFO Request completed in 22ms`,
  brute_force: `2026-03-27 10:15:12 WARN Login failed for user admin\n2026-03-27 10:15:18 WARN authentication failed for user admin\n2026-03-27 10:15:24 WARN failed login from 10.0.0.45\n2026-03-27 10:15:31 ERROR Exception at AuthService.validateToken`,
}

function UploadBox({
  inputText,
  onInputChange,
  onAnalyze,
  onClear,
  onSampleSelect,
  loading = false,
  canAnalyze = true,
}) {
  const fileInputRef = useRef(null)
  const [isDragActive, setIsDragActive] = useState(false)
  const [uploadMessage, setUploadMessage] = useState('')

  const isSupportedFile = (fileName) => {
    const normalized = String(fileName || '').toLowerCase()
    return ACCEPTED_EXTENSIONS.some((extension) => normalized.endsWith(extension))
  }

  const loadFileContent = async (file) => {
    if (!file) {
      return
    }

    if (!isSupportedFile(file.name)) {
      setUploadMessage('Unsupported file type. Please upload a .log or .txt file.')
      return
    }

    try {
      const fileContent = await file.text()
      if (typeof onInputChange === 'function') {
        onInputChange(fileContent)
      }
      setUploadMessage(`Loaded ${file.name}`)
    } catch {
      setUploadMessage('Could not read file. Please try again.')
    }
  }

  const handleFileSelect = async (event) => {
    const selectedFile = event.target.files?.[0]
    await loadFileContent(selectedFile)
    event.target.value = ''
  }

  const handleDrop = async (event) => {
    event.preventDefault()
    setIsDragActive(false)
    if (loading) {
      return
    }
    const droppedFile = event.dataTransfer.files?.[0]
    await loadFileContent(droppedFile)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!canAnalyze || loading) {
      return
    }
    if (typeof onAnalyze === 'function') {
      onAnalyze()
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-10 rounded-2xl border border-slate-700/70 bg-slate-900/45 p-6 text-left shadow-[0_24px_70px_-40px_rgba(15,23,42,1)] backdrop-blur-xl transition-all duration-300"
    >
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Demo Data</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => onSampleSelect?.(SAMPLE_LOGS.password_leak)}
            className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-100 transition-all hover:-translate-y-0.5 hover:bg-rose-500/20 disabled:opacity-60"
          >
            Test Password Leak
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => onSampleSelect?.(SAMPLE_LOGS.api_key_leak)}
            className="rounded-lg border border-orange-400/30 bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-100 transition-all hover:-translate-y-0.5 hover:bg-orange-500/20 disabled:opacity-60"
          >
            Test API Key Leak
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => onSampleSelect?.(SAMPLE_LOGS.clean_logs)}
            className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-100 transition-all hover:-translate-y-0.5 hover:bg-emerald-500/20 disabled:opacity-60"
          >
            Test Clean Logs
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => onSampleSelect?.(SAMPLE_LOGS.brute_force)}
            className="rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-100 transition-all hover:-translate-y-0.5 hover:bg-cyan-500/20 disabled:opacity-60"
          >
            Test Brute Force
          </button>
        </div>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault()
          if (!loading) {
            setIsDragActive(true)
          }
        }}
        onDragLeave={(event) => {
          event.preventDefault()
          setIsDragActive(false)
        }}
        onDrop={handleDrop}
        className={`mb-5 rounded-xl border border-dashed p-4 text-sm transition-all duration-300 ${
          isDragActive
            ? 'border-cyan-400 bg-cyan-500/10 text-cyan-100'
            : 'border-slate-700 bg-slate-900/60 text-slate-300'
        }`}
      >
        <p className="font-medium">Drag and drop a log file here</p>
        <p className="mt-1 text-xs text-slate-400">Accepted: .log, .txt</p>
        <button
          type="button"
          disabled={loading}
          onClick={() => fileInputRef.current?.click()}
          className="mt-3 inline-flex items-center rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-400 hover:bg-slate-700 hover:text-cyan-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Choose File
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".log,.txt,text/plain"
          onChange={handleFileSelect}
          className="hidden"
        />
        {uploadMessage ? <p className="mt-2 text-xs text-slate-400">{uploadMessage}</p> : null}
      </div>

      <label htmlFor="log-input" className="mb-3 block text-sm font-semibold tracking-wide text-slate-200">
        Log Input
      </label>
      <textarea
        id="log-input"
        value={inputText}
        onChange={(event) => onInputChange(event.target.value)}
        placeholder="Paste your logs here..."
        rows={8}
        disabled={loading}
        className="w-full resize-y rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-3 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 transition-all duration-300 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/35"
      />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={loading || !canAnalyze}
          className="inline-flex items-center rounded-xl border border-cyan-500/40 bg-cyan-500/20 px-5 py-2.5 text-sm font-semibold text-cyan-100 transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-300 hover:bg-cyan-500/35 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-200/80 border-t-transparent" />
              Analyzing logs...
            </span>
          ) : (
            'Analyze Logs'
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            if (typeof onClear === 'function') {
              onClear()
            }
          }}
          disabled={loading}
          className="inline-flex items-center rounded-xl border border-slate-600 bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-200 transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-400 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Clear
        </button>
      </div>
    </form>
  )
}

export default UploadBox

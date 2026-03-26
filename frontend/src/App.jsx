import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import LogViewer from './components/LogViewer'
import ResultPanel from './components/ResultPanel'
import UploadBox from './components/UploadBox'
import { analyzeLogs } from './services/api'

function App() {
  const [inputText, setInputText] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const canAnalyze = inputText.trim().length > 0
  const logViewerContent = result?.processed_content ?? inputText

  useEffect(() => {
    if (!toast) {
      return
    }
    const timeoutId = window.setTimeout(() => setToast(''), 3500)
    return () => window.clearTimeout(timeoutId)
  }, [toast])

  const handleClear = () => {
    setInputText('')
    setResult(null)
    setError('')
    setToast('')
  }

  const handleSampleSelect = (sampleText) => {
    setInputText(String(sampleText || ''))
    setError('')
    setResult(null)
  }

  const handleAnalyze = async () => {
    const content = inputText.trim()
    setError('')

    if (!content) {
      setResult({
        summary: 'Please enter log content before analysis.',
        risk_level: 'low',
        risk_score: 0,
        findings: [],
        insights: [],
      })
      return
    }

    setLoading(true)

    try {
      const responseData = await analyzeLogs({
        input_type: 'log',
        content,
        options: {},
      })

      const apiResult = responseData?.result ?? responseData
      if (!apiResult || typeof apiResult !== 'object') {
        setResult({
          summary: 'No analysis data returned by API.',
          risk_level: 'low',
          risk_score: 0,
          findings: [],
          insights: [],
          metrics: {
            lines: 0,
            findings: 0,
            processing_time_ms: 0,
          },
        })
      } else {
        setResult(apiResult)
      }
    } catch (err) {
      const apiMessage =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        'Could not connect to backend API.'
      setError(`Analysis request failed: ${apiMessage}`)
      setToast('API request failed. Please retry or verify backend status.')
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(56,189,248,0.12),transparent_45%),radial-gradient(circle_at_80%_20%,rgba(59,130,246,0.1),transparent_40%)]" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-8 lg:px-12">
        <Navbar />

        <main className="flex flex-1 items-center justify-center py-10 sm:py-14 lg:py-16">
          <section className="w-full max-w-5xl rounded-3xl border border-slate-700/70 bg-slate-900/55 p-8 shadow-[0_30px_80px_-40px_rgba(14,116,144,0.65)] backdrop-blur-xl transition-all duration-300 sm:p-10 lg:p-12">
            <div className="mx-auto max-w-4xl text-center">
              <p className="mb-5 inline-flex rounded-full border border-cyan-500/40 bg-cyan-500/10 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-cyan-200">
                Security Intelligence
              </p>
              <h1 className="text-balance text-3xl font-semibold leading-tight text-white sm:text-5xl lg:text-[3.4rem]">
                AI Secure Data Intelligence Platform
              </h1>
              <p className="mx-auto mt-6 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg lg:text-xl">
                Analyze logs and detect security risks using AI
              </p>

              <div className="mt-10 grid gap-3 text-left text-sm text-slate-300 sm:grid-cols-3">
                <article className="rounded-xl border border-slate-700/80 bg-slate-900/65 p-4 backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-500/40 hover:bg-slate-900/90">
                  <p className="text-slate-400">Detection</p>
                  <p className="mt-1 font-medium text-white">Sensitive Data Signals</p>
                </article>
                <article className="rounded-xl border border-slate-700/80 bg-slate-900/65 p-4 backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-500/40 hover:bg-slate-900/90">
                  <p className="text-slate-400">Risk</p>
                  <p className="mt-1 font-medium text-white">Automated Severity Scoring</p>
                </article>
                <article className="rounded-xl border border-slate-700/80 bg-slate-900/65 p-4 backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-500/40 hover:bg-slate-900/90">
                  <p className="text-slate-400">Insights</p>
                  <p className="mt-1 font-medium text-white">AI-Powered Log Summaries</p>
                </article>
              </div>

              <UploadBox
                inputText={inputText}
                onInputChange={setInputText}
                onAnalyze={handleAnalyze}
                onClear={handleClear}
                onSampleSelect={handleSampleSelect}
                loading={loading}
                canAnalyze={canAnalyze}
              />
              {error ? (
                <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-left text-sm text-red-200">
                  {error}
                </div>
              ) : null}
              {loading ? (
                <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-sm font-medium text-cyan-200">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-300/70 border-t-transparent" />
                  Analyzing logs...
                </div>
              ) : null}
              <ResultPanel result={result} />
              <LogViewer originalLogText={logViewerContent} findings={result?.findings || []} />
            </div>
          </section>
        </main>
      </div>

      {toast ? (
        <div className="fixed right-4 top-4 z-50 rounded-xl border border-red-500/40 bg-red-500/20 px-4 py-3 text-sm font-semibold text-red-100 shadow-xl backdrop-blur animate-[fadeIn_180ms_ease-out]">
          {toast}
        </div>
      ) : null}
    </div>
  )
}

export default App

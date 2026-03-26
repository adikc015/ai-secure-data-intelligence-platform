function getRiskBadgeClasses(level) {
  const normalized = String(level || '').toLowerCase()

  if (normalized === 'high' || normalized === 'critical') {
    return 'border-red-500/40 bg-red-500/15 text-red-200'
  }

  if (normalized === 'medium') {
    return 'border-yellow-500/40 bg-yellow-500/15 text-yellow-200'
  }

  return 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
}

function getActionBadgeClasses(action) {
  const normalized = String(action || 'allowed').toLowerCase()

  if (normalized === 'blocked') {
    return 'border-red-500/40 bg-red-500/15 text-red-200'
  }
  if (normalized === 'masked') {
    return 'border-yellow-500/40 bg-yellow-500/15 text-yellow-200'
  }
  return 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
}

function ActionBanner({ action }) {
  const normalized = String(action || '').toLowerCase()

  if (normalized === 'blocked') {
    return (
      <div className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-200">
        🚫 High Risk Content Detected (Blocked by Policy)
      </div>
    )
  }

  if (normalized === 'masked') {
    return (
      <div className="rounded-2xl border border-yellow-500/40 bg-yellow-500/10 px-4 py-3 text-sm font-semibold text-yellow-200">
        🔒 Sensitive Data Masked
      </div>
    )
  }

  return null
}

function getFindingClasses(finding) {
  const level = String(finding?.risk_level || '').toLowerCase()
  if (level === 'critical') {
    return 'border-red-500/50 bg-red-500/10 text-red-100'
  }
  return 'border-slate-700 bg-slate-900/70 text-slate-200'
}

function ResultPanel({ result }) {
  if (!result) {
    return (
      <section className="mt-8 rounded-2xl border border-slate-700/70 bg-slate-900/55 p-6 text-left backdrop-blur transition-all duration-300">
        <h2 className="text-lg font-semibold text-white">Analysis Results</h2>
        <p className="mt-2 text-sm text-slate-400">
          Submit logs to view summary, risk score, findings, and insights.
        </p>
      </section>
    )
  }

  const summary = result.summary || 'No summary available'
  const action = String(result.action || 'allowed').toLowerCase()
  const riskLevel = result.risk_level || 'low'
  const riskScore = Number.isFinite(result.risk_score) ? result.risk_score : 0
  const findings = Array.isArray(result.findings) ? result.findings : []
  const insights = Array.isArray(result.insights) ? result.insights.slice(0, 5) : []

  return (
    <section className="mt-8 space-y-4 text-left">
      <ActionBanner action={action} />

      <div className="rounded-2xl border border-slate-700/70 bg-slate-900/55 p-6 backdrop-blur transition-all duration-300">
        <h2 className="text-lg font-semibold text-white">Summary</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">{summary}</p>
      </div>

      <div className="rounded-2xl border border-slate-700/70 bg-slate-900/55 p-6 backdrop-blur transition-all duration-300">
        <h2 className="text-lg font-semibold text-white">Risk Analysis</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <article className="rounded-xl border border-slate-700/70 bg-slate-900/75 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-500/40">
            <p className="text-xs uppercase tracking-wide text-slate-400">Risk Level</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex rounded-full border px-3 py-1 text-sm font-semibold capitalize ${getRiskBadgeClasses(
                  riskLevel,
                )}`}
              >
                {riskLevel}
              </span>
              <span
                className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide ${getActionBadgeClasses(
                  action,
                )}`}
              >
                {action}
              </span>
            </div>
          </article>

          <article className="rounded-xl border border-slate-700/70 bg-slate-900/75 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-500/40">
            <p className="text-xs uppercase tracking-wide text-slate-400">Risk Score</p>
            <p className="mt-2 text-3xl font-semibold text-white">{riskScore}</p>
          </article>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-700/70 bg-slate-900/55 p-6 backdrop-blur transition-all duration-300">
        <h2 className="text-lg font-semibold text-white">Findings</h2>
        {findings.length === 0 ? (
          <p className="mt-2 text-sm text-slate-400">No findings detected.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {findings.map((finding, index) => (
              <li
                key={`${finding.type || 'finding'}-${finding.line || index}-${index}`}
                className={`rounded-xl border p-3 text-sm transition-all duration-300 hover:-translate-y-0.5 ${getFindingClasses(
                  finding,
                )}`}
              >
                <p className="font-medium text-white">Type: {finding.type || 'unknown'}</p>
                <p className="mt-1 text-xs opacity-90">Value: {finding.value || '-'}</p>
                <p className="mt-1 text-xs opacity-80">Line: {finding.line || '-'}</p>
                <p className="mt-1 text-xs uppercase opacity-80">
                  Risk Level: {finding.risk_level || 'low'}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-2xl border border-slate-700/70 bg-slate-900/55 p-6 backdrop-blur transition-all duration-300">
        <h2 className="text-lg font-semibold text-white">Insights</h2>
        {insights.length === 0 ? (
          <p className="mt-2 text-sm text-slate-400">No insights available.</p>
        ) : (
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-200 marker:text-cyan-300">
            {insights.map((insight, index) => (
              <li key={`${insight}-${index}`}>{insight}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default ResultPanel

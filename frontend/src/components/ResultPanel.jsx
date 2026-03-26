function getRiskBadgeClasses(level) {
  const normalized = String(level || '').toLowerCase()

  if (normalized === 'critical') {
    return 'border-red-500/50 bg-red-500/20 text-red-100'
  }
  if (normalized === 'high') {
    return 'border-orange-500/50 bg-orange-500/20 text-orange-100'
  }
  if (normalized === 'medium') {
    return 'border-yellow-500/50 bg-yellow-500/20 text-yellow-100'
  }

  return 'border-emerald-500/50 bg-emerald-500/20 text-emerald-100'
}

function getActionBadgeClasses(action) {
  const normalized = String(action || 'allowed').toLowerCase()

  if (normalized === 'blocked') {
    return 'border-red-500/40 bg-red-500/15 text-red-200'
  }
  if (normalized === 'masked') {
    return 'border-amber-500/40 bg-amber-500/15 text-amber-200'
  }
  return 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
}

function getTypeIcon(type) {
  const value = String(type || '').toLowerCase()
  if (value === 'password') return 'KEY'
  if (value === 'api_key') return 'API'
  if (value === 'token') return 'TKN'
  if (value === 'email') return 'MAIL'
  if (value === 'phone') return 'CALL'
  return 'LOG'
}

function getSummaryView(result) {
  const findings = Array.isArray(result?.findings) ? result.findings : []
  const criticalCount = Number(result?.critical_count) || findings.filter((item) => item?.risk_level === 'critical').length
  const logPatterns = []
  const insights = Array.isArray(result?.insights) ? result.insights : []

  if (insights.some((item) => String(item).toLowerCase().includes('brute'))) {
    logPatterns.push('brute-force')
  }
  if (insights.some((item) => String(item).toLowerCase().includes('stack trace'))) {
    logPatterns.push('stack trace exposure')
  }

  const suspiciousCount = logPatterns.length
  const patternSegment = logPatterns.length > 0 ? ` (${logPatterns.join(', ')})` : ''

  if (criticalCount > 0 || suspiciousCount > 0) {
    return {
      icon: '⚠',
      text: `${criticalCount} critical issue(s) and ${suspiciousCount} suspicious pattern(s) detected${patternSegment}`,
    }
  }

  if (findings.length > 0) {
    return {
      icon: 'ℹ',
      text: `${findings.length} finding(s) detected with low to medium impact`,
    }
  }

  return {
    icon: '✓',
    text: 'No sensitive findings detected. Logs look clean and compliant.',
  }
}

function downloadBlob(content, mimeType, fileName) {
  const blob = new Blob([content], { type: mimeType })
  const blobUrl = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = blobUrl
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(blobUrl)
}

function buildTextReport(result) {
  const lines = []
  lines.push('AI Secure Data Intelligence Platform Report')
  lines.push('')
  lines.push(`Summary: ${result?.summary || 'No summary available'}`)
  lines.push(`Risk Level: ${result?.risk_level || 'low'}`)
  lines.push(`Risk Score: ${Number(result?.risk_score) || 0}`)
  lines.push(`Total Findings: ${Number(result?.total_findings) || 0}`)
  lines.push(`Critical Issues: ${Number(result?.critical_count) || 0}`)
  lines.push(`Lines Processed: ${Number(result?.processed_lines) || Number(result?.metrics?.lines) || 0}`)
  lines.push('')
  lines.push('Findings:')

  const findings = Array.isArray(result?.findings) ? result.findings : []
  if (findings.length === 0) {
    lines.push('- None')
  } else {
    for (const finding of findings) {
      lines.push(
        `- [${finding?.risk_level || 'low'}] ${finding?.type || 'unknown'} at line ${finding?.line || '-'}: ${finding?.value || '-'}`,
      )
    }
  }

  lines.push('')
  lines.push('Insights:')
  const insights = Array.isArray(result?.insights) ? result.insights : []
  if (insights.length === 0) {
    lines.push('- None')
  } else {
    for (const insight of insights) {
      lines.push(`- ${insight}`)
    }
  }

  return lines.join('\n')
}

function categorizeInsight(insight) {
  const lowered = String(insight).toLowerCase()
  if (lowered.includes('brute') || lowered.includes('credential') || lowered.includes('sensitive')) {
    return 'Security Risk'
  }
  if (lowered.includes('stack trace') || lowered.includes('anomaly') || lowered.includes('repeated')) {
    return 'Behavior Anomaly'
  }
  return 'Compliance Issue'
}

function groupFindings(findings) {
  return findings.reduce((accumulator, finding) => {
    const key = String(finding?.type || 'unknown')
    if (!accumulator[key]) {
      accumulator[key] = []
    }
    accumulator[key].push(finding)
    return accumulator
  }, {})
}

function ResultPanel({ result }) {
  if (!result) {
    return (
      <section className="mt-8 rounded-2xl border border-slate-700/70 bg-slate-900/55 p-6 text-left backdrop-blur-xl transition-all duration-300">
        <h2 className="text-lg font-semibold text-white">Analysis Results</h2>
        <p className="mt-2 text-sm text-slate-400">
          Submit logs to view summary, metrics, findings, and actionable insights.
        </p>
      </section>
    )
  }

  const summary = result.summary || 'No summary available'
  const summaryView = getSummaryView(result)
  const action = String(result.action || 'allowed').toLowerCase()
  const riskLevel = String(result.risk_level || 'low').toLowerCase()
  const riskScore = Number(result.risk_score) || 0
  const findings = Array.isArray(result.findings) ? result.findings : []
  const groupedFindings = groupFindings(findings)
  const insightList = Array.isArray(result.insights) ? result.insights.slice(0, 6) : []

  const categorizedInsights = insightList.reduce(
    (accumulator, insight) => {
      const category = categorizeInsight(insight)
      accumulator[category].push(String(insight))
      return accumulator
    },
    {
      'Security Risk': [],
      'Behavior Anomaly': [],
      'Compliance Issue': [],
    },
  )

  const metrics = {
    totalFindings: Number(result.total_findings) || findings.length,
    criticalIssues:
      Number(result.critical_count) || findings.filter((finding) => finding?.risk_level === 'critical').length,
    riskScore,
    logLines: Number(result.processed_lines) || Number(result.metrics?.lines) || 0,
  }

  const handleCopyValue = async (value) => {
    if (!value) {
      return
    }
    try {
      await navigator.clipboard.writeText(String(value))
    } catch {
      // no-op fallback for clipboard limitations
    }
  }

  const handleCopyReport = async () => {
    const reportText = buildTextReport(result)
    try {
      await navigator.clipboard.writeText(reportText)
    } catch {
      // no-op fallback for clipboard limitations
    }
  }

  return (
    <section className="mt-8 space-y-4 text-left animate-[fadeIn_300ms_ease-out]">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-2xl border border-slate-700/70 bg-slate-900/45 p-4 backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-cyan-500/40">
          <p className="text-xs uppercase tracking-[0.15em] text-slate-400">Total Findings</p>
          <p className="mt-2 text-3xl font-semibold text-white">{metrics.totalFindings}</p>
        </article>
        <article className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 backdrop-blur-xl transition-all hover:-translate-y-0.5">
          <p className="text-xs uppercase tracking-[0.15em] text-red-200">Critical Issues</p>
          <p className="mt-2 text-3xl font-semibold text-red-100">{metrics.criticalIssues}</p>
        </article>
        <article className="rounded-2xl border border-orange-500/30 bg-orange-500/10 p-4 backdrop-blur-xl transition-all hover:-translate-y-0.5">
          <p className="text-xs uppercase tracking-[0.15em] text-orange-200">Risk Score</p>
          <p className="mt-2 text-3xl font-semibold text-orange-100">{metrics.riskScore}</p>
        </article>
        <article className="rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4 backdrop-blur-xl transition-all hover:-translate-y-0.5">
          <p className="text-xs uppercase tracking-[0.15em] text-sky-200">Log Lines Processed</p>
          <p className="mt-2 text-3xl font-semibold text-sky-100">{metrics.logLines}</p>
        </article>
      </div>

      <div className="rounded-2xl border border-slate-700/70 bg-slate-900/45 p-6 backdrop-blur-xl transition-all duration-300">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-white">Summary</h2>
          <div className="flex flex-wrap items-center gap-2">
            <span
              title="Risk levels: Low (safe), Medium (needs review), High (urgent), Critical (immediate action)."
              className={`inline-flex cursor-help rounded-full border px-3 py-1 text-xs font-semibold uppercase ${getRiskBadgeClasses(
                riskLevel,
              )}`}
            >
              Risk: {riskLevel}
            </span>
            <span
              className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase ${getActionBadgeClasses(
                action,
              )}`}
            >
              Action: {action}
            </span>
          </div>
        </div>

        <p className="mt-3 rounded-xl border border-slate-700/80 bg-slate-950/40 px-4 py-3 text-sm leading-relaxed text-slate-200">
          <span className="mr-2 font-semibold text-cyan-200">{summaryView.icon}</span>
          {summaryView.text}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">{summary}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => downloadBlob(JSON.stringify(result, null, 2), 'application/json', 'analysis_report.json')}
            className="rounded-xl border border-cyan-500/40 bg-cyan-500/20 px-4 py-2 text-sm font-semibold text-cyan-100 transition-all hover:-translate-y-0.5 hover:bg-cyan-500/35"
          >
            Download JSON
          </button>
          <button
            type="button"
            onClick={() => downloadBlob(buildTextReport(result), 'text/plain', 'analysis_report.txt')}
            className="rounded-xl border border-amber-500/40 bg-amber-500/20 px-4 py-2 text-sm font-semibold text-amber-100 transition-all hover:-translate-y-0.5 hover:bg-amber-500/35"
          >
            Download TXT
          </button>
          <button
            type="button"
            onClick={handleCopyReport}
            className="rounded-xl border border-slate-500/50 bg-slate-700/50 px-4 py-2 text-sm font-semibold text-slate-100 transition-all hover:-translate-y-0.5 hover:bg-slate-600/60"
          >
            Copy Report
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-700/70 bg-slate-900/45 p-6 backdrop-blur-xl transition-all duration-300">
        <h2 className="text-lg font-semibold text-white">Findings</h2>
        {findings.length === 0 ? (
          <p className="mt-2 text-sm text-slate-400">No findings detected.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {Object.entries(groupedFindings).map(([type, items]) => (
              <details key={type} className="group rounded-xl border border-slate-700 bg-slate-950/30 p-3" open>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-slate-800 px-2 text-[10px] text-cyan-200">
                      {getTypeIcon(type)}
                    </span>
                    {type}
                  </span>
                  <span className="text-xs text-slate-400">{items.length} item(s)</span>
                </summary>

                <ul className="mt-3 space-y-2">
                  {items.map((finding, index) => (
                    <li
                      key={`${type}-${finding?.line || index}-${index}`}
                      className="rounded-lg border border-slate-700/70 bg-slate-900/65 p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                          Line {finding?.line || '-'}
                        </p>
                        <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${getRiskBadgeClasses(finding?.risk_level)}`}>
                          {finding?.risk_level || 'low'}
                        </span>
                      </div>
                      <p className="mt-2 break-all text-sm text-slate-200">{finding?.value || '-'}</p>
                      <button
                        type="button"
                        onClick={() => handleCopyValue(finding?.value)}
                        className="mt-2 rounded-md border border-slate-600/80 bg-slate-800/80 px-2 py-1 text-xs font-semibold text-slate-200 transition-all hover:bg-slate-700"
                      >
                        Copy Value
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-700/70 bg-slate-900/45 p-6 backdrop-blur-xl transition-all duration-300">
        <h2 className="text-lg font-semibold text-white">Insights</h2>
        {insightList.length === 0 ? (
          <p className="mt-2 text-sm text-slate-400">No insights available.</p>
        ) : (
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {Object.entries(categorizedInsights).map(([category, items]) => (
              <article key={category} className="rounded-xl border border-slate-700/70 bg-slate-950/35 p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-cyan-200">{category}</p>
                {items.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">No items</p>
                ) : (
                  <ul className="mt-2 space-y-2 text-sm text-slate-200">
                    {items.map((insight, index) => (
                      <li key={`${category}-${index}`} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-cyan-300" />
                        <span>{insight}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default ResultPanel

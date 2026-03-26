const RISK_PRIORITY = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
}

function getLineClasses(riskLevel) {
  const level = String(riskLevel || 'low').toLowerCase()

  if (level === 'critical') {
    return 'border-red-500/50 bg-red-500/15 shadow-[inset_0_0_0_1px_rgba(239,68,68,0.15)]'
  }
  if (level === 'high') {
    return 'border-orange-500/50 bg-orange-500/15 shadow-[inset_0_0_0_1px_rgba(249,115,22,0.15)]'
  }
  if (level === 'medium') {
    return 'border-yellow-500/50 bg-yellow-500/15 shadow-[inset_0_0_0_1px_rgba(234,179,8,0.15)]'
  }
  return 'border-sky-500/40 bg-sky-500/10 shadow-[inset_0_0_0_1px_rgba(14,165,233,0.15)]'
}

function getBadgeClasses(riskLevel) {
  const level = String(riskLevel || 'low').toLowerCase()

  if (level === 'critical') {
    return 'border-red-400/50 bg-red-500/20 text-red-100'
  }
  if (level === 'high') {
    return 'border-orange-400/50 bg-orange-500/20 text-orange-100'
  }
  if (level === 'medium') {
    return 'border-yellow-400/50 bg-yellow-500/20 text-yellow-100'
  }
  return 'border-sky-400/50 bg-sky-500/20 text-sky-100'
}

function getLineRisk(findingsForLine) {
  let selected = 'low'
  let highestPriority = 0

  for (const finding of findingsForLine) {
    const level = String(finding?.risk_level || 'low').toLowerCase()
    const priority = RISK_PRIORITY[level] || 1
    if (priority > highestPriority) {
      highestPriority = priority
      selected = level
    }
  }

  return selected
}

function riskExplanation(riskLevel) {
  const level = String(riskLevel || 'low').toLowerCase()
  if (level === 'critical') return 'Immediate security response required for this line.'
  if (level === 'high') return 'High risk event. Investigate as soon as possible.'
  if (level === 'medium') return 'Potential issue. Review context and related events.'
  return 'Informational or low-risk line.'
}

function LogViewer({ originalLogText, findings = [] }) {
  const logText = String(originalLogText || '')
  const lines = logText.length > 0 ? logText.split('\n') : []

  const findingsByLine = findings.reduce((accumulator, finding) => {
    const lineNumber = Number(finding?.line)
    if (!Number.isFinite(lineNumber) || lineNumber <= 0) {
      return accumulator
    }

    if (!accumulator[lineNumber]) {
      accumulator[lineNumber] = []
    }
    accumulator[lineNumber].push(finding)
    return accumulator
  }, {})

  return (
    <section className="mt-8 rounded-2xl border border-slate-700/70 bg-slate-900/45 p-6 text-left backdrop-blur-xl transition-all duration-300 animate-[fadeIn_300ms_ease-out]">
      <h3 className="text-base font-semibold text-white">Log Viewer</h3>
      <p className="mt-1 text-xs text-slate-400">Line-by-line view with risk highlighting and finding badges.</p>

      {lines.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">No logs to display yet.</p>
      ) : (
        <div className="mt-4 max-h-[28rem] space-y-2 overflow-y-auto pr-1">
          {lines.map((lineText, index) => {
            const lineNumber = index + 1
            const findingsForLine = findingsByLine[lineNumber] || []
            const lineRisk = getLineRisk(findingsForLine)

            return (
              <div
                key={`line-${lineNumber}`}
                title={`${lineRisk.toUpperCase()} - ${riskExplanation(lineRisk)}`}
                className={`rounded-xl border p-3 transition-all duration-300 hover:-translate-y-0.5 ${getLineClasses(
                  lineRisk,
                )}`}
              >
                <div className="flex flex-wrap items-start gap-3">
                  <span className="w-11 shrink-0 rounded-md border border-slate-600/60 bg-slate-950/50 py-0.5 text-center font-mono text-xs font-semibold text-slate-300">
                    {lineNumber}
                  </span>
                  <p className="min-w-0 flex-1 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-slate-100">
                    {lineText || ' '}
                  </p>
                </div>

                {findingsForLine.length > 0 ? (
                  <div className="mt-2 ml-12 flex flex-wrap gap-2">
                    {findingsForLine.map((finding, findingIndex) => {
                      const findingRisk = String(finding?.risk_level || lineRisk).toLowerCase()
                      return (
                        <span
                          key={`line-${lineNumber}-finding-${findingIndex}`}
                          title={`${String(finding?.risk_level || lineRisk).toUpperCase()} - ${riskExplanation(
                            finding?.risk_level || lineRisk,
                          )}`}
                          className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold ${getBadgeClasses(
                            findingRisk,
                          )}`}
                        >
                          {finding?.type || 'finding'}
                        </span>
                      )
                    })}
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default LogViewer

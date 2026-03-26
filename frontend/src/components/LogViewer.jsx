const RISK_PRIORITY = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
}

function getLineClasses(riskLevel) {
  const level = String(riskLevel || 'low').toLowerCase()

  if (level === 'critical') {
    return 'border-red-500/50 bg-red-500/15'
  }
  if (level === 'high') {
    return 'border-orange-500/50 bg-orange-500/15'
  }
  if (level === 'medium') {
    return 'border-yellow-500/50 bg-yellow-500/15'
  }
  return 'border-sky-500/40 bg-sky-500/10'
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
    <section className="mt-8 rounded-2xl border border-slate-700/70 bg-slate-900/55 p-6 text-left backdrop-blur transition-all duration-300">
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
                className={`rounded-xl border p-3 transition-all duration-300 hover:-translate-y-0.5 ${getLineClasses(
                  lineRisk,
                )}`}
              >
                <div className="flex flex-wrap items-start gap-3">
                  <span className="w-10 shrink-0 text-right font-mono text-xs text-slate-300">{lineNumber}</span>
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

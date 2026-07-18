import { useEffect, useRef } from 'react'
import { useStore } from '../store'
import type { LogEntry } from '../store'
import { Terminal, Trash2, Shield, Download } from 'lucide-react'

export const CliTerminal = () => {
  const { logs, clearLogs } = useStore()
  const logEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  const getLogColor = (level: LogEntry['level']) => {
    switch (level) {
      case 'SUCCESS':
        return 'text-accent-teal font-semibold'
      case 'DEBUG':
        return 'text-accent-teal/80 font-medium'
      case 'WARNING':
        return 'text-accent-amber font-semibold'
      case 'ERROR':
        return 'text-red-400 font-bold'
      case 'INFO':
      default:
        return 'text-on-dark-soft'
    }
  }

  const exportLogs = () => {
    const logText = logs.map(l => `[${l.timestamp}] [${l.level}] ${l.message}`).join('\n')
    const blob = new Blob([logText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `orchestrator-simulation-logs.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="w-full bg-surface-dark border-t border-hairline p-3 font-mono flex flex-col h-[220px]">
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between border-b border-[#2d2c29] pb-2 mb-2 text-xs text-on-dark-soft">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-accent-teal" />
          <span className="text-on-dark font-semibold tracking-wider">SHELL CONSOLE ~ python -m core.orchestrator</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={exportLogs}
            disabled={logs.length === 0}
            className="flex items-center gap-1.5 hover:text-on-dark text-on-dark-soft transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            title="Download Logs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>EXPORT</span>
          </button>
          <button 
            onClick={clearLogs}
            className="flex items-center gap-1.5 hover:text-on-dark text-on-dark-soft transition-colors cursor-pointer"
            title="Clear Logs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>CLEAR</span>
          </button>
          <span className="flex items-center gap-1 text-[10px] bg-accent-teal/10 border border-accent-teal/30 text-accent-teal px-1.5 py-0.5 rounded">
            <Shield className="w-2.5 h-2.5" />
            SANDBOX: ACTIVE
          </span>
        </div>
      </div>

      {/* Terminal Output */}
      <div className="flex-1 overflow-y-auto pr-2 space-y-1 text-xs select-text">
        {logs.map((log, index) => (
          <div key={index} className="flex gap-2 leading-relaxed hover:bg-white/5 py-0.5 px-1 rounded transition-colors">
            <span className="text-muted-soft select-none">[{log.timestamp}]</span>
            <span className={`w-14 select-none shrink-0 ${getLogColor(log.level)}`}>
              [{log.level}]
            </span>
            <span className={`${getLogColor(log.level)} text-on-dark font-mono`}>
              {log.message}
            </span>
          </div>
        ))}
        {/* Terminal Blinking Cursor at bottom */}
        <div className="flex items-center gap-2 mt-1">
          <span className="text-accent-teal font-bold select-none">&gt;&gt;&gt;</span>
          <span className="terminal-cursor" />
        </div>
        <div ref={logEndRef} />
      </div>
    </div>
  )
}

import { Stepper } from './components/Stepper'
import { InteractivePanel } from './components/InteractivePanel'
import { ReferencePanel } from './components/ReferencePanel'
import { CliTerminal } from './components/CliTerminal'

function App() {
  return (
    <div className="flex flex-col h-screen bg-canvas text-body overflow-hidden font-sans text-sm antialiased">
      {/* Claude.com Styled Header */}
      <header className="flex items-center justify-between px-6 h-16 border-b border-hairline bg-canvas shrink-0 select-none">
        <div className="flex items-center gap-3">
          {/* Anthropic 4-spoke radial spike-mark logo */}
          <svg className="w-5 h-5 text-ink shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M11 2h2v7h-2zM11 15h2v7h-2zM2 11h7v2H2zM15 11h7v2h-7z" />
          </svg>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-ink tracking-tight">Claude Orchestrator</span>
            <span className="text-[10px] text-muted font-medium uppercase tracking-wider leading-none mt-0.5">Multi-Agent Simulator</span>
          </div>
        </div>

        {/* Status Indicators */}
        <div className="flex items-center gap-5 text-xs">
          <div className="hidden sm:flex items-center gap-2 text-muted font-medium">
            <span>MODEL:</span>
            <span className="text-ink font-bold">CLAUDE-3.5-SONNET</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-accent-teal animate-pulse" />
            <span className="text-[11px] text-accent-teal font-bold bg-accent-teal/10 border border-accent-teal/20 px-2.5 py-0.5 rounded-full">
              PIPELINE: ONLINE
            </span>
          </div>
        </div>
      </header>

      {/* 6 Stage Navigation Stepper */}
      <Stepper />

      {/* Main Grid View */}
      <div className="flex-1 flex min-h-0 overflow-hidden bg-canvas">
        {/* Left Interactive Panel + CLI Console */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Main stage simulator content */}
          <div className="flex-1 min-h-0 overflow-y-auto">
            <InteractivePanel />
          </div>
          
          {/* Sticky Bottom CLI Console Wrapper */}
          <CliTerminal />
        </div>

        {/* Right Collapsible Reference panel */}
        <ReferencePanel />
      </div>
    </div>
  )
}

export default App

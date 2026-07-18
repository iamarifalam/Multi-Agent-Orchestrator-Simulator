import React from 'react'
import { useStore } from '../store'
import { CheckCircle2, Play, Circle } from 'lucide-react'

const STAGES = [
  { id: '01', name: 'GOAL INPUT' },
  { id: '02', name: 'ROUTING & PLANNING' },
  { id: '03', name: 'TOOL CALLING' },
  { id: '04', name: 'SELF-REFLECTION' },
  { id: '05', name: 'MULTI-AGENT HANDOFF' },
  { id: '06', name: 'FINAL SYNTHESIS' }
]

export const Stepper: React.FC = () => {
  const { currentStage, setStage, isRunning } = useStore()

  return (
    <div className="w-full bg-surface-soft border-b border-hairline p-4 select-none font-sans">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Title & Status */}
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-accent-teal animate-ping" />
          <div className="flex flex-col">
            <span className="text-[10px] text-muted font-bold tracking-wider uppercase">SIMULATOR ENGINE</span>
            <span className="text-sm font-semibold text-ink tracking-tight flex items-center gap-2">
              ORCHESTRATOR STATUS: 
              <span className={isRunning ? "text-accent-teal" : "text-accent-amber"}>
                {isRunning ? 'RUNNING' : 'IDLE'}
              </span>
            </span>
          </div>
        </div>

        {/* Steps */}
        <div className="flex flex-wrap md:flex-nowrap items-center w-full md:w-auto justify-center gap-2 md:gap-4 overflow-x-auto py-1">
          {STAGES.map((stage, idx) => {
            const isActive = currentStage === idx
            const isCompleted = currentStage > idx

            let statusColor = "text-muted border-hairline bg-transparent hover:text-ink hover:border-muted"
            if (isActive) {
              statusColor = "text-primary border-primary bg-primary/5 shadow-[0_0_12px_rgba(204,120,92,0.1)]"
            } else if (isCompleted) {
              statusColor = "text-accent-teal border-accent-teal/50 bg-accent-teal/5"
            }

            return (
              <React.Fragment key={stage.id}>
                {/* Step Circle */}
                <button
                  onClick={() => setStage(idx)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded border text-xs font-semibold cursor-pointer transition-all duration-200 hover:scale-[1.02] ${statusColor}`}
                >
                  <span className="opacity-70 font-bold">{stage.id}</span>
                  <span className="hidden sm:inline">{stage.name}</span>
                  {isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-accent-teal shrink-0" />
                  ) : isActive && isRunning ? (
                    <Play className="w-3.5 h-3.5 text-primary animate-pulse shrink-0" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 opacity-40 shrink-0" />
                  )}
                </button>

                {/* Connector line */}
                {idx < STAGES.length - 1 && (
                  <div
                    className={`hidden md:block h-[1px] w-6 transition-colors duration-300 ${
                      isCompleted ? 'bg-accent-teal' : 'bg-hairline'
                    }`}
                  />
                )}
              </React.Fragment>
            )
          })}
        </div>
      </div>
    </div>
  )
}

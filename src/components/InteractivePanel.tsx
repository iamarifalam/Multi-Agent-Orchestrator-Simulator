import React, { useState, useEffect } from 'react'
import { useStore, getTemplateData } from '../store'
import { Play, Pause, RotateCcw, Send, HelpCircle, Code, ExternalLink, Globe, Cpu, User } from 'lucide-react'

export const InteractivePanel: React.FC = () => {
  const {
    currentStage,
    isRunning,
    isCompleted,
    activeTemplateId,
    customPrompt,
    simulationSpeed,
    routerTasks,
    activeToolName,
    activeToolArgs,
    activeToolOutput,
    toolRunningState,
    reflectionAttempt,
    reflectionState,
    handoffMessages,
    visibleHandoffCount,
    streamedMarkdownCharCount,
    setTemplate,
    setCustomPrompt,
    startSimulation,
    pauseSimulation,
    resetSimulation,
    stepNext,
    stepBack,
    setSpeed
  } = useStore()

  const [inputVal, setInputVal] = useState('')
  const templateData = getTemplateData(activeTemplateId)

  // Sync state if template changes
  useEffect(() => {
    setInputVal(customPrompt || templateData.prompt)
  }, [activeTemplateId, customPrompt])

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputVal.trim()) return
    setCustomPrompt(inputVal)
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-canvas text-body border-r border-hairline overflow-y-auto font-sans">
      {/* Simulation Controller Topbar */}
      <div className="p-4 bg-surface-soft/40 border-b border-hairline flex flex-wrap items-center justify-between gap-3 select-none">
        <div className="flex items-center gap-2">
          <button
            onClick={isRunning ? pauseSimulation : startSimulation}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
              isRunning 
                ? 'bg-accent-amber/10 text-accent-amber hover:bg-accent-amber/20 border border-accent-amber/30' 
                : 'bg-primary/10 text-primary hover:bg-primary/20 border border-primary/30'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>PAUSE</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>RUN SIMULATION</span>
              </>
            )}
          </button>
          
          <button
            onClick={resetSimulation}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-soft hover:bg-surface-card border border-hairline text-ink rounded text-xs font-bold cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>RESET</span>
          </button>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={stepBack}
            disabled={currentStage === 0 || isRunning}
            className="px-2.5 py-1 bg-surface-soft border border-hairline disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface-card hover:text-ink text-ink rounded text-xs font-bold transition-colors cursor-pointer"
          >
            BACK
          </button>
          <span className="text-[11px] font-mono text-muted">STAGE {currentStage + 1} OF 6</span>
          <button
            onClick={stepNext}
            disabled={currentStage === 5 || isRunning}
            className="px-2.5 py-1 bg-surface-soft border border-hairline disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface-card hover:text-ink text-ink rounded text-xs font-bold transition-colors cursor-pointer"
          >
            NEXT
          </button>
        </div>

        {/* Speed Controls */}
        <div className="flex items-center bg-surface-soft rounded border border-hairline p-0.5 text-[10px] font-bold">
          <span className="text-muted px-2 select-none">SPEED</span>
          <button
            onClick={() => setSpeed(0.5)}
            className={`px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
              simulationSpeed === 0.5 ? 'bg-surface-dark text-on-dark' : 'text-muted hover:text-ink'
            }`}
          >
            0.5x
          </button>
          <button
            onClick={() => setSpeed(1)}
            className={`px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
              simulationSpeed === 1 ? 'bg-surface-dark text-on-dark' : 'text-muted hover:text-ink'
            }`}
          >
            1x
          </button>
          <button
            onClick={() => setSpeed(2)}
            className={`px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
              simulationSpeed === 2 ? 'bg-surface-dark text-on-dark' : 'text-muted hover:text-ink'
            }`}
          >
            2x
          </button>
        </div>
      </div>

      {/* Primary Interaction Workspace */}
      <div className="flex-1 p-6 flex flex-col justify-start">
        
        {/* STAGE 01: GOAL INPUT */}
        {currentStage === 0 && (
          <div className="space-y-6 max-w-3xl">
            <div className="space-y-1">
              <h2 className="text-xl font-serif text-ink tracking-tight font-normal">Stage 01: Goal Specification</h2>
              <p className="text-xs text-muted leading-normal font-sans">
                Multi-agent systems begin with an unstructured target objective. Select a curated template or customize your own prompt to see how the orchestrator processes the task.
              </p>
            </div>

            {/* Template Selection Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { id: 'nvidia', title: 'NVIDIA Valuation', desc: 'Financial data parsing & valuation script computation.', theme: 'border-primary/40 bg-surface-cream-strong/50 shadow-[0_0_12px_rgba(204,120,92,0.06)]' },
                { id: 'kyoto', title: 'Kyoto Eco-Travel', desc: 'Spatial logic routing & carbon offsets calculations.', theme: 'border-primary/40 bg-surface-cream-strong/50 shadow-[0_0_12px_rgba(204,120,92,0.06)]' },
                { id: 'fibonacci', title: 'Fibonacci Bench', desc: 'Recursive vs iterative algorithms analysis.', theme: 'border-primary/40 bg-surface-cream-strong/50 shadow-[0_0_12px_rgba(204,120,92,0.06)]' }
              ].map((tpl) => {
                const isSelected = activeTemplateId === tpl.id && !customPrompt
                return (
                  <button
                    key={tpl.id}
                    onClick={() => setTemplate(tpl.id)}
                    className={`text-left p-4 rounded-lg border transition-all cursor-pointer hover:scale-[1.01] flex flex-col gap-2 ${
                      isSelected 
                        ? `${tpl.theme} border-2 ring-1 ring-primary/20` 
                        : 'border-hairline bg-surface-card/40 hover:border-muted hover:bg-surface-card/80'
                    }`}
                  >
                    <span className="text-xs font-bold text-ink flex items-center justify-between">
                      {tpl.title}
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
                    </span>
                    <span className="text-[11px] text-muted leading-normal">{tpl.desc}</span>
                  </button>
                )
              })}
            </div>

            {/* Custom Prompt Form */}
            <form onSubmit={handleCustomSubmit} className="space-y-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-muted font-bold uppercase tracking-wider">Custom Prompt Input</label>
                <div className="flex gap-2 bg-canvas border border-hairline rounded-md p-1">
                  <input
                    type="text"
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    placeholder="Enter a custom goal..."
                    className="flex-1 bg-transparent px-3 py-2 text-xs font-mono text-ink placeholder-[#b3b0a7] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-primary hover:bg-primary-active text-white px-4 py-1.5 rounded-md font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>LOAD</span>
                  </button>
                </div>
              </div>
            </form>

            <div className="bg-accent-teal/5 border border-accent-teal/20 rounded-lg p-4 text-xs space-y-2 leading-relaxed">
              <div className="flex items-center gap-2 text-ink font-bold">
                <HelpCircle className="w-4 h-4 text-accent-teal" />
                <span>Next Actions</span>
              </div>
              <p className="text-muted text-[11px]">
                Click **RUN SIMULATION** to watch the orchestrator progress sequentially through all stages, or click **NEXT** to manually execute routing & planning.
              </p>
            </div>
          </div>
        )}

        {/* STAGE 02: ROUTING & PLANNING */}
        {currentStage === 1 && (
          <div className="space-y-6 flex-1 flex flex-col min-h-0">
            <div className="space-y-1">
              <h2 className="text-xl font-serif text-ink tracking-tight font-normal">Stage 02: Routing & Task Decomposition</h2>
              <p className="text-xs text-muted leading-normal">
                The Router Agent breaks the goal into distinct execution steps, building a Directed Acyclic Graph (DAG) and assigning specialized sub-agents.
              </p>
            </div>

            {/* Layout Grid: Tasks list and Flowchart side by side */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-0">
              
              {/* Task list (Left) */}
              <div className="lg:col-span-5 space-y-3">
                <span className="text-[10px] text-muted font-bold uppercase tracking-wider block">EXECUTION DAG TASKS</span>
                <div className="space-y-2.5">
                  {routerTasks.map((task, idx) => {
                    let borderCol = 'border-hairline bg-surface-card/20'
                    let label = 'PENDING'
                    let badgeCol = 'text-muted border-hairline'
                    
                    if (task.status === 'active') {
                      borderCol = 'border-primary/50 bg-primary/5 animate-pulse-coral'
                      label = 'ACTIVE'
                      badgeCol = 'text-primary bg-primary/10 border-primary/20'
                    } else if (task.status === 'completed') {
                      borderCol = 'border-accent-teal/40 bg-accent-teal/5'
                      label = 'RESOLVED'
                      badgeCol = 'text-accent-teal bg-accent-teal/10 border-accent-teal/20'
                    }

                    return (
                      <div 
                        key={task.id} 
                        className={`p-3.5 rounded-lg border flex flex-col gap-2 transition-all duration-300 ${borderCol}`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-bold">
                          <span className="text-muted">TASK 0{idx + 1}</span>
                          <span className={`px-1.5 py-0.5 rounded-full border text-[9px] ${badgeCol}`}>{label}</span>
                        </div>
                        <span className="text-xs text-ink font-semibold leading-snug">{task.title}</span>
                        <div className="flex items-center gap-1.5 text-[10px] text-muted mt-1 font-semibold">
                          <Cpu className="w-3.5 h-3.5 text-primary" />
                          <span>Agent:</span>
                          <span className="text-primary">{task.assignedAgent}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Dynamic Flowchart Render (Right) */}
              <div className="lg:col-span-7 border border-hairline rounded-lg bg-surface-dark flex flex-col p-4 relative overflow-hidden min-h-[320px] justify-center items-center select-none">
                <span className="absolute top-3 left-3 text-[9px] text-on-dark-soft font-bold uppercase tracking-wider">DAG STATE VISUALIZER</span>
                
                {/* SVG Graph Flowchart */}
                <svg className="w-full h-full min-h-[280px]" viewBox="0 0 400 300">
                  {/* Grid Lines Background */}
                  <defs>
                    <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.015)" strokeWidth="1" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />

                  {/* Connectors (Lines) */}
                  {/* Top-to-Router */}
                  <line 
                    x1="200" y1="50" x2="200" y2="95" 
                    stroke="rgba(255,255,255,0.15)" strokeWidth="1.5"
                    strokeDasharray="4"
                  />
                  {/* Router-to-Tasks */}
                  <path 
                    d="M 200 135 L 200 160 M 200 135 L 75 160 M 200 135 L 325 160" 
                    stroke={routerTasks.some(t => t.status !== 'pending') ? '#cc785c' : 'rgba(255,255,255,0.08)'} 
                    strokeWidth="1.5" 
                    className="transition-colors duration-500"
                  />
                  {/* Tasks-to-Agents */}
                  <line x1="75" y1="190" x2="75" y2="215" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
                  <line x1="200" y1="190" x2="200" y2="215" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
                  <line x1="325" y1="190" x2="325" y2="215" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />

                  {/* Node 1: User Goal */}
                  <g transform="translate(140, 20)">
                    <rect width="120" height="30" rx="3" fill="#1f1e1b" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                    <text x="60" y="18" fill="#a09d96" fontSize="9" textAnchor="middle" fontFamily="monospace">Goal Input Node</text>
                  </g>

                  {/* Node 2: Router Agent */}
                  <g transform="translate(130, 95)">
                    <rect 
                      width="140" height="40" rx="4" 
                      fill="#1f1e1b" 
                      stroke={routerTasks.some(t => t.status === 'active' || t.status === 'completed') ? '#cc785c' : 'rgba(255,255,255,0.1)'} 
                      strokeWidth="1.5" 
                      className="transition-all duration-300"
                    />
                    <text x="70" y="24" fill="#faf9f5" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">ROUTER AGENT</text>
                  </g>

                  {/* Nodes 3, 4, 5: Task Subsets */}
                  {/* Task 1 Node */}
                  <g transform="translate(20, 160)">
                    <rect 
                      width="110" height="30" rx="3" 
                      fill="#1f1e1b" 
                      stroke={routerTasks[0]?.status === 'completed' ? '#5db8a6' : routerTasks[0]?.status === 'active' ? '#cc785c' : 'rgba(255,255,255,0.08)'} 
                      strokeWidth={routerTasks[0]?.status !== 'pending' ? '1.5' : '1'} 
                    />
                    <text x="55" y="18" fill="#faf9f5" fontSize="8" textAnchor="middle" fontFamily="monospace">Sub-Task 01</text>
                  </g>
                  {/* Task 2 Node */}
                  <g transform="translate(145, 160)">
                    <rect 
                      width="110" height="30" rx="3" 
                      fill="#1f1e1b" 
                      stroke={routerTasks[1]?.status === 'completed' ? '#5db8a6' : routerTasks[1]?.status === 'active' ? '#cc785c' : 'rgba(255,255,255,0.08)'} 
                      strokeWidth={routerTasks[1]?.status !== 'pending' ? '1.5' : '1'} 
                    />
                    <text x="55" y="18" fill="#faf9f5" fontSize="8" textAnchor="middle" fontFamily="monospace">Sub-Task 02</text>
                  </g>
                  {/* Task 3 Node */}
                  <g transform="translate(270, 160)">
                    <rect 
                      width="110" height="30" rx="3" 
                      fill="#1f1e1b" 
                      stroke={routerTasks[2]?.status === 'completed' ? '#5db8a6' : routerTasks[2]?.status === 'active' ? '#cc785c' : 'rgba(255,255,255,0.08)'} 
                      strokeWidth={routerTasks[2]?.status !== 'pending' ? '1.5' : '1'} 
                    />
                    <text x="55" y="18" fill="#faf9f5" fontSize="8" textAnchor="middle" fontFamily="monospace">Sub-Task 03</text>
                  </g>

                  {/* Nodes 6, 7, 8: Target Agent Assignments */}
                  {/* Agent 1 */}
                  <g transform="translate(20, 215)">
                    <rect 
                      width="110" height="30" rx="3" fill="#131210" 
                      stroke={routerTasks[0]?.status === 'completed' ? '#5db8a6' : 'rgba(255,255,255,0.04)'} 
                      strokeWidth="1"
                    />
                    <text x="55" y="18" fill="#e8a55a" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                      {templateData.tasks[0].assignedAgent}
                    </text>
                  </g>
                  {/* Agent 2 */}
                  <g transform="translate(145, 215)">
                    <rect 
                      width="110" height="30" rx="3" fill="#131210" 
                      stroke={routerTasks[1]?.status === 'completed' ? '#5db8a6' : 'rgba(255,255,255,0.04)'} 
                      strokeWidth="1"
                    />
                    <text x="55" y="18" fill="#e8a55a" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                      {templateData.tasks[1].assignedAgent}
                    </text>
                  </g>
                  {/* Agent 3 */}
                  <g transform="translate(270, 215)">
                    <rect 
                      width="110" height="30" rx="3" fill="#131210" 
                      stroke={routerTasks[2]?.status === 'completed' ? '#5db8a6' : 'rgba(255,255,255,0.04)'} 
                      strokeWidth="1"
                    />
                    <text x="55" y="18" fill="#e8a55a" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                      {templateData.tasks[2].assignedAgent}
                    </text>
                  </g>
                </svg>

                <div className="flex gap-4 text-[10px] mt-2 border-t border-[#2d2c29] pt-2 w-full justify-center">
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded bg-muted-soft" /> Pending</span>
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded bg-primary animate-pulse" /> Active</span>
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded bg-accent-teal" /> Resolved</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STAGE 03: TOOL CALLING */}
        {currentStage === 2 && (
          <div className="space-y-6 flex-1 flex flex-col min-h-0">
            <div className="space-y-1">
              <h2 className="text-xl font-serif text-ink tracking-tight font-normal">Stage 03: Tool Execution Console</h2>
              <p className="text-xs text-muted leading-normal font-sans">
                Specialist agents execute tasks by selecting tools, formulating JSON payloads, and calling sandbox tools to retrieve calculations or web documents.
              </p>
            </div>

            {/* Tool Exec Card */}
            {activeToolName && (
              <div className="border border-[#2d2c29] rounded-lg overflow-hidden flex flex-col bg-surface-dark max-w-4xl flex-1 min-h-[350px]">
                {/* Header */}
                <div className="bg-surface-dark-elevated px-4 py-3 border-b border-[#2d2c29] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {activeToolName === 'web_search' ? (
                      <Globe className="w-4 h-4 text-accent-teal" />
                    ) : (
                      <Code className="w-4 h-4 text-primary" />
                    )}
                    <span className="text-xs font-bold text-on-dark uppercase font-mono">
                      TOOL ID: {activeToolName}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-on-dark-soft">Execution Status:</span>
                    {toolRunningState === 'running' ? (
                      <span className="text-accent-amber animate-pulse font-bold">RUNNING...</span>
                    ) : toolRunningState === 'completed' ? (
                      <span className="text-accent-teal font-bold">COMPLETED (200 OK)</span>
                    ) : (
                      <span className="text-on-dark-soft">IDLE</span>
                    )}
                  </div>
                </div>

                {/* Split Panel: Left Payload, Right Output */}
                <div className="grid grid-cols-1 md:grid-cols-2 flex-1 min-h-0 divide-y md:divide-y-0 md:divide-x divide-[#2d2c29]">
                  
                  {/* Left: Input Arguments */}
                  <div className="p-4 flex flex-col min-h-0 font-mono text-[11px]">
                    <span className="text-[10px] text-on-dark-soft font-bold uppercase mb-2">JSON COMMAND ARGUMENTS</span>
                    <pre className="bg-surface-dark-soft text-accent-amber p-3 rounded-lg flex-1 overflow-auto border border-[#2d2c29]">
                      {activeToolArgs}
                    </pre>
                  </div>

                  {/* Right: Output Payload */}
                  <div className="p-4 flex flex-col min-h-0 font-mono text-[11px]">
                    <span className="text-[10px] text-on-dark-soft font-bold uppercase mb-2">RAW OUTPUT RESPONSE</span>
                    <div className="bg-surface-dark-soft p-3 rounded-lg flex-1 overflow-auto border border-[#2d2c29] flex flex-col justify-start">
                      {toolRunningState === 'running' && (
                        <div className="flex-1 flex flex-col items-center justify-center gap-3 py-10">
                          <div className="w-6 h-6 border-2 border-accent-teal border-t-transparent rounded-full animate-spin" />
                          <span className="text-[10px] text-on-dark-soft">Awaiting sandboxed container output...</span>
                        </div>
                      )}
                      
                      {toolRunningState === 'completed' && activeToolOutput && (
                        <pre className="text-accent-teal leading-relaxed">
                          {activeToolOutput}
                        </pre>
                      )}

                      {toolRunningState === 'idle' && (
                        <div className="flex-1 flex items-center justify-center text-on-dark-soft text-center py-10">
                          Click [Run Simulation] to trigger active tool execution.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STAGE 04: SELF-REFLECTION */}
        {currentStage === 3 && (
          <div className="space-y-6 max-w-4xl">
            <div className="space-y-1">
              <h2 className="text-xl font-serif text-ink tracking-tight font-normal">Stage 04: Agent Self-Reflection</h2>
              <p className="text-xs text-muted leading-normal font-sans">
                Agents review tool outputs against safety and context constraints. If outputs are deficient, the agent self-corrects, adjusts parameters, and runs again.
              </p>
            </div>

            {/* Reflection cards wrapper */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* Attempt 1 Card */}
              <div className={`border rounded-lg p-4 bg-surface-dark flex flex-col gap-3 font-mono transition-all duration-300 ${
                reflectionAttempt && reflectionAttempt >= 1 
                  ? 'border-[#3e2c2c] shadow-[0_0_12px_rgba(198,69,69,0.04)] opacity-100' 
                  : 'border-[#2d2c29] opacity-40'
              }`}>
                <div className="flex items-center justify-between border-b border-[#2d2c29] pb-2">
                  <span className="text-xs font-bold text-red-400">ATTEMPT #1 (INITIAL TRIGGER)</span>
                  <span className="text-[9px] bg-red-500/10 text-red-400 px-1.5 border border-red-500/20 rounded-full">FAIL</span>
                </div>
                
                <div className="space-y-2 text-[11px]">
                  <div>
                    <span className="text-on-dark-soft block">COMMAND CALL:</span>
                    <code className="text-on-dark block bg-surface-dark-soft p-1.5 rounded-md text-[10px] truncate">{templateData.reflection.attempt1.action}</code>
                  </div>
                  <div>
                    <span className="text-on-dark-soft block">MOCK RESPONSE:</span>
                    <pre className="text-on-dark-soft bg-surface-dark-soft p-1.5 rounded-md text-[10px] overflow-x-auto">{templateData.reflection.attempt1.output}</pre>
                  </div>
                  <div className="bg-red-500/5 border border-red-500/20 rounded p-2.5 text-red-400/90 leading-relaxed text-[11px] mt-2">
                    <strong className="block text-red-400 text-[10px] mb-1 font-bold">CRITIQUE / ERROR ANALYSIS:</strong>
                    {templateData.reflection.attempt1.critique}
                  </div>
                </div>
              </div>

              {/* Attempt 2 Card */}
              <div className={`border rounded-lg p-4 bg-surface-dark flex flex-col gap-3 font-mono transition-all duration-300 ${
                reflectionState === 'completed' || reflectionState === 'attempt2_eval'
                  ? 'border-[#263e36] shadow-[0_0_12px_rgba(93,184,114,0.04)] opacity-100' 
                  : 'border-[#2d2c29] opacity-40'
              }`}>
                <div className="flex items-center justify-between border-b border-[#2d2c29] pb-2">
                  <span className="text-xs font-bold text-accent-teal">ATTEMPT #2 (SELF-CORRECTED)</span>
                  <span className={`text-[9px] px-1.5 border rounded-full ${
                    reflectionState === 'completed' 
                      ? 'bg-accent-teal/10 text-accent-teal border-accent-teal/20' 
                      : 'bg-accent-amber/10 text-accent-amber border-accent-amber/20'
                  }`}>
                    {reflectionState === 'completed' ? 'PASS' : 'VALIDATING'}
                  </span>
                </div>

                <div className="space-y-2 text-[11px]">
                  <div>
                    <span className="text-on-dark-soft block">COMMAND CALL:</span>
                    <code className="text-on-dark block bg-surface-dark-soft p-1.5 rounded-md text-[10px] truncate">{templateData.reflection.attempt2.action}</code>
                  </div>
                  <div>
                    <span className="text-on-dark-soft block">MOCK RESPONSE:</span>
                    <pre className="text-on-dark-soft bg-surface-dark-soft p-1.5 rounded-md text-[10px] overflow-x-auto">{templateData.reflection.attempt2.output}</pre>
                  </div>
                  <div className={`border rounded p-2.5 leading-relaxed text-[11px] mt-2 ${
                    reflectionState === 'completed'
                      ? 'bg-accent-teal/5 border-accent-teal/20 text-accent-teal/90'
                      : 'bg-accent-amber/5 border-accent-amber/20 text-accent-amber/90'
                  }`}>
                    <strong className={`block text-[10px] mb-1 font-bold ${
                      reflectionState === 'completed' ? 'text-accent-teal' : 'text-accent-amber'
                    }`}>
                      CRITIQUE / VERIFICATION:
                    </strong>
                    {reflectionState === 'completed' 
                      ? templateData.reflection.attempt2.critique 
                      : 'Analyzing parsed response fields... running validation assertions.'}
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* STAGE 05: MULTI-AGENT HANDOFF */}
        {currentStage === 4 && (
          <div className="space-y-6 max-w-3xl flex-1 flex flex-col min-h-0">
            <div className="space-y-1">
              <h2 className="text-xl font-serif text-ink tracking-tight font-normal">Stage 05: Agent-to-Agent Handoff</h2>
              <p className="text-xs text-muted leading-normal font-sans">
                Specialist agents pass intermediate drafts to Critic/Editor agents. The Critic verifies accuracy, suggests changes, and signs off.
              </p>
            </div>

            {/* Conversation chat feed */}
            <div className="border border-hairline rounded-lg bg-surface-soft/30 flex-1 min-h-[300px] flex flex-col p-4 text-xs font-sans">
              <div className="border-b border-hairline pb-2 mb-4 flex items-center justify-between text-muted">
                <span className="font-semibold">COMMUNICATION CHANNEL: RESEARCHER &lt;=&gt; EDITOR</span>
                <span className="text-[9px] uppercase font-bold text-primary bg-primary/10 px-2 py-0.5 border border-primary/20 rounded-full">
                  COLLABORATION SESSION
                </span>
              </div>

              {/* Chat bubbles */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                {handoffMessages.slice(0, visibleHandoffCount).map((msg) => {
                  const isResearcher = msg.sender === 'Researcher'
                  return (
                    <div 
                      key={msg.id} 
                      className={`flex gap-3 max-w-[85%] transition-all duration-300 ${
                        isResearcher ? 'mr-auto' : 'ml-auto flex-row-reverse'
                      }`}
                    >
                      {/* Avatar */}
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                        isResearcher 
                          ? 'bg-primary/10 border-primary/20 text-primary' 
                          : 'bg-surface-dark border border-[#2d2c29] text-on-dark'
                      }`}>
                        {isResearcher ? <Globe className="w-4 h-4" /> : <User className="w-4 h-4" />}
                      </div>

                      {/* Content Bubble */}
                      <div className="space-y-1">
                        <div className={`flex items-center gap-2 text-[9px] font-bold ${
                          isResearcher ? 'text-primary justify-start' : 'text-ink justify-end'
                        }`}>
                          <span>{msg.sender.toUpperCase()} AGENT</span>
                          <span className="text-muted font-normal">@{msg.timestamp}</span>
                        </div>
                        <div className={`p-3 rounded-lg border text-sm leading-relaxed ${
                          isResearcher 
                            ? 'bg-surface-card border-hairline text-ink rounded-tl-none' 
                            : 'bg-surface-dark border border-[#2d2c29] text-on-dark rounded-tr-none'
                        }`}>
                          {msg.text}
                        </div>
                      </div>
                    </div>
                  )
                })}

                {visibleHandoffCount === 0 && (
                  <div className="h-full flex items-center justify-center text-muted text-center select-none font-mono">
                    Start simulation to begin message transmission.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STAGE 06: FINAL SYNTHESIS */}
        {currentStage === 5 && (
          <div className="space-y-6 max-w-4xl flex-1 flex flex-col min-h-0">
            <div className="space-y-1">
              <h2 className="text-xl font-serif text-ink tracking-tight font-normal">Stage 06: Supervisor Report Synthesis</h2>
              <p className="text-xs text-muted leading-normal font-sans">
                The Supervisor agent aggregates data from specialized sub-agents, structures final headers, and streams the finished report.
              </p>
            </div>

            {/* Markdown streaming preview */}
            <div className="border border-[#2d2c29] rounded-lg flex-1 min-h-[350px] flex flex-col bg-surface-dark overflow-hidden font-sans">
              <div className="bg-surface-dark-elevated px-4 py-2.5 border-b border-[#2d2c29] flex items-center justify-between">
                <span className="text-xs font-bold text-on-dark font-mono">COMPILED_OUTPUT.md</span>
                {isCompleted && (
                  <button 
                    onClick={() => {
                      const blob = new Blob([templateData.finalMarkdown], { type: 'text/markdown' })
                      const url = URL.createObjectURL(blob)
                      const a = document.createElement('a')
                      a.href = url
                      a.download = `agent-compiled-report.md`
                      document.body.appendChild(a)
                      a.click()
                      document.body.removeChild(a)
                      URL.revokeObjectURL(url)
                    }}
                    className="flex items-center gap-1 text-[10px] bg-accent-teal/10 hover:bg-accent-teal/20 border border-accent-teal/30 text-accent-teal px-2.5 py-1 rounded-md cursor-pointer transition-colors font-mono"
                  >
                    <span>DOWNLOAD MARKDOWN</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Streaming Output Body */}
              <div className="flex-1 p-5 overflow-y-auto bg-surface-dark text-xs select-text space-y-4 leading-relaxed text-on-dark-soft">
                {streamedMarkdownCharCount > 0 ? (
                  <div 
                    className="prose prose-invert max-w-none text-on-dark-soft space-y-4 font-sans text-xs"
                    dangerouslySetInnerHTML={{
                      __html: templateData.finalMarkdown.slice(0, streamedMarkdownCharCount)
                        // Headers
                        .replace(/^# (.*)/gm, '<h1 class="text-xl font-serif font-normal text-on-dark border-b border-[#2d2c29] pb-2 mt-4">$1</h1>')
                        .replace(/^### (.*)/gm, '<h3 class="text-sm font-serif font-normal text-on-dark mt-3">$1</h3>')
                        // Bold/Italics
                        .replace(/\*\*([^*]+)\*\*/g, '<strong class="text-on-dark font-semibold">$1</strong>')
                        // Alert Block
                        .replace(/^> \[\!NOTE\]\s*\n*> (.*)/gm, '<div class="bg-primary/10 border-l-4 border-primary text-on-dark p-3 my-3 text-[11px] rounded-r">$1</div>')
                        .replace(/^> \[\!TIP\]\s*\n*> (.*)/gm, '<div class="bg-accent-teal/10 border-l-4 border-accent-teal text-on-dark p-3 my-3 text-[11px] rounded-r">$1</div>')
                        // Table parsing (simple replacement for rendering)
                        .replace(/\| (.*) \|/g, (match, contents) => {
                          const cells = contents.split(' | ')
                          if (cells.some((c: string) => c.includes('---'))) return '' // Skip delimiter row
                          const isHeader = match.includes('Metric') || match.includes('Aspect') || match.includes('Method')
                          const cellTag = isHeader ? 'th' : 'td'
                          const cellStyle = isHeader ? 'text-on-dark border-b border-[#2d2c29] p-2 text-left bg-surface-dark-elevated font-mono text-[10px]' : 'border-b border-white/5 p-2 text-left font-mono text-[10px]'
                          return `<tr>${cells.map((c: string) => `<${cellTag} class="${cellStyle}">${c}</${cellTag}>`).join('')}</tr>`
                        })
                        .replace(/(<tr>.*<\/tr>)+/g, '<table class="w-full border-collapse border border-white/5 my-3">$1</table>')
                        // Code blocks
                        .replace(/```python([\s\S]*?)```/g, '<pre class="bg-surface-dark-soft border border-[#2d2c29] p-3 rounded font-mono text-[10px] text-accent-teal">$1</pre>')
                        .replace(/```/g, '') // remove remaining ```
                    }}
                  />
                ) : (
                  <div className="h-full flex items-center justify-center text-on-dark-soft text-center font-mono">
                    Awaiting Supervisor output generation stream.
                  </div>
                )}
                {streamedMarkdownCharCount < templateData.finalMarkdown.length && streamedMarkdownCharCount > 0 && (
                  <span className="terminal-cursor" />
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

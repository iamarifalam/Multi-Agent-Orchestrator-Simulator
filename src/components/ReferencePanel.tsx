import React, { useState } from 'react'
import { useStore, getTemplateData } from '../store'
import Editor from '@monaco-editor/react'
import { BookOpen, Code2, AlertTriangle, Copy, Check, ChevronLeft, ChevronRight } from 'lucide-react'

export const ReferencePanel: React.FC = () => {
  const { activeTemplateId } = useStore()
  const [activeTab, setActiveTab] = useState<'theory' | 'code' | 'tips'>('theory')
  const [codeFramework, setCodeFramework] = useState<'langgraph' | 'crewai'>('langgraph')
  const [copied, setCopied] = useState(false)
  const [isOpen, setIsOpen] = useState(true)

  const templateData = getTemplateData(activeTemplateId)

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const activeCode = codeFramework === 'langgraph' 
    ? templateData.codeReference.langgraph 
    : templateData.codeReference.crewai

  const getTabClass = (tab: 'theory' | 'code' | 'tips') => {
    const isActive = activeTab === tab
    return `flex-1 flex items-center justify-center gap-2 py-3.5 border-b-2 font-bold tracking-wide transition-colors cursor-pointer text-xs ${
      isActive 
        ? 'border-primary text-ink bg-canvas' 
        : 'border-transparent text-muted hover:text-ink'
    }`
  }

  return (
    <div className="flex select-none relative h-full font-sans">
      {/* Collapsible toggle tab */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="absolute top-4 -left-7 w-7 h-10 bg-canvas border-y border-l border-hairline flex items-center justify-center text-muted hover:text-ink hover:bg-surface-soft rounded-l transition-colors z-20 cursor-pointer"
        title={isOpen ? "Collapse Panel" : "Expand Panel"}
      >
        {isOpen ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>

      {/* Main Panel Content */}
      <div 
        className={`bg-canvas border-l border-hairline flex flex-col h-full transition-all duration-300 ${
          isOpen ? 'w-[420px] md:w-[480px] opacity-100' : 'w-0 opacity-0 overflow-hidden border-l-0'
        }`}
      >
        {/* Navigation Tabs */}
        <div className="flex border-b border-hairline bg-surface-soft/60 text-xs">
          <button
            onClick={() => setActiveTab('theory')}
            className={getTabClass('theory')}
          >
            <BookOpen className="w-4 h-4" />
            THEORY
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={getTabClass('code')}
          >
            <Code2 className="w-4 h-4" />
            PYTHON CODE
          </button>
          <button
            onClick={() => setActiveTab('tips')}
            className={getTabClass('tips')}
          >
            <AlertTriangle className="w-4 h-4" />
            TIPS & TRAPS
          </button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-5 text-sm leading-relaxed">
          {/* TAB 1: THEORY */}
          {activeTab === 'theory' && (
            <div className="space-y-6 text-body font-sans text-xs">
              <div className="flex items-center gap-2 border-b border-hairline pb-2">
                <BookOpen className="w-4.5 h-4.5 text-primary" />
                <h3 className="font-serif tracking-tight text-base font-normal text-ink uppercase">{templateData.theory.title}</h3>
              </div>
              <div 
                className="prose prose-stone max-w-none text-xs space-y-4 leading-relaxed"
                dangerouslySetInnerHTML={{ 
                  __html: templateData.theory.content
                    .replace(/### (.*)/g, '<h4 class="text-ink font-serif text-sm font-normal border-b border-hairline pb-1 mt-4">$1</h4>')
                    .replace(/\*\*([^*]+)\*\*/g, '<strong class="text-body-strong font-semibold">$1</strong>')
                    .replace(/- \*\*(.*?)\*\*:(.*)/g, '<li><strong class="text-body-strong">$1</strong>: $2</li>')
                    .replace(/`([^`]+)`/g, '<code class="bg-surface-card text-primary font-mono px-1 rounded text-[11px]">$1</code>')
                }} 
              />
              <div className="bg-accent-teal/5 border-l-4 border-accent-teal rounded-r p-3 text-xs text-body space-y-1">
                <strong className="block text-ink">Simulation Insight:</strong>
                Understand that multi-agent systems coordinate via graphs (nodes as logic and edges as router-driven transitions). The active simulation highlights this state flow live.
              </div>
            </div>
          )}

          {/* TAB 2: CODE */}
          {activeTab === 'code' && (
            <div className="flex flex-col h-full space-y-4 font-sans">
              <div className="flex items-center justify-between border-b border-hairline pb-2">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-primary" />
                  <span className="font-serif text-sm font-normal text-ink">Python Architecture</span>
                </div>
                {/* Code Framework Switch */}
                <div className="flex items-center bg-surface-soft rounded border border-hairline p-0.5 text-[10px] font-bold">
                  <button 
                    onClick={() => setCodeFramework('langgraph')}
                    className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                      codeFramework === 'langgraph' ? 'bg-surface-dark text-on-dark' : 'text-muted hover:text-ink'
                    }`}
                  >
                    LangGraph
                  </button>
                  <button 
                    onClick={() => setCodeFramework('crewai')}
                    className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                      codeFramework === 'crewai' ? 'bg-surface-dark text-on-dark' : 'text-muted hover:text-ink'
                    }`}
                  >
                    CrewAI
                  </button>
                </div>
              </div>

              {/* Code Editor Container */}
              <div className="flex-1 min-h-[300px] border border-hairline rounded overflow-hidden relative group bg-surface-dark-soft">
                <button
                  onClick={() => handleCopyCode(activeCode)}
                  className="absolute top-2 right-2 bg-surface-dark-elevated hover:bg-[#34322f] border border-hairline text-on-dark-soft hover:text-on-dark p-1.5 rounded transition-all z-10 opacity-0 group-hover:opacity-100 cursor-pointer"
                  title="Copy Code"
                >
                  {copied ? <Check className="w-4 h-4 text-accent-teal" /> : <Copy className="w-4 h-4" />}
                </button>
                <Editor
                  height="100%"
                  language="python"
                  theme="vs-dark"
                  value={activeCode}
                  options={{
                    readOnly: true,
                    minimap: { enabled: false },
                    fontSize: 11,
                    fontFamily: "'JetBrains Mono', monospace",
                    lineHeight: 1.5,
                    padding: { top: 12 },
                    scrollBeyondLastLine: false,
                    domReadOnly: true,
                    cursorBlinking: 'solid',
                    renderLineHighlight: 'none',
                    scrollbar: {
                      vertical: 'auto',
                      horizontal: 'auto'
                    }
                  }}
                  loading={<div className="p-4 text-xs text-muted-soft">Loading editor compiler...</div>}
                />
              </div>

              <div className="text-[11px] text-muted leading-relaxed">
                You can copy the code above to bootstrap your agent orchestrator locally. Ensure you install the appropriate SDKs first.
              </div>
            </div>
          )}

          {/* TAB 3: TIPS & PITFALLS */}
          {activeTab === 'tips' && (
            <div className="space-y-6 font-sans">
              {/* Best practices */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-hairline pb-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-accent-teal" />
                  <h3 className="font-serif text-sm font-normal text-ink">Best Practices</h3>
                </div>
                <ul className="space-y-3">
                  {templateData.tips.map((tip, idx) => (
                    <li key={idx} className="flex gap-2 text-xs text-body leading-relaxed">
                      <span className="text-primary font-mono font-bold text-xs shrink-0 mt-0.5">0{idx + 1}.</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Common Pitfalls */}
              <div className="space-y-3 pt-4">
                <div className="flex items-center gap-2 border-b border-hairline pb-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                  <h3 className="font-serif text-sm font-normal text-primary">Common Pitfalls</h3>
                </div>
                <ul className="space-y-3">
                  {templateData.pitfalls.map((pitfall, idx) => (
                    <li key={idx} className="flex gap-2 text-xs text-body leading-relaxed">
                      <span className="text-primary font-mono font-bold text-xs shrink-0 mt-0.5">0{idx + 1}.</span>
                      <span>{pitfall}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

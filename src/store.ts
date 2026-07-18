import { create } from 'zustand'

export interface LogEntry {
  timestamp: string
  level: 'INFO' | 'DEBUG' | 'WARNING' | 'SUCCESS' | 'ERROR'
  message: string
}

export interface RouterTask {
  id: string
  title: string
  assignedAgent: string
  status: 'pending' | 'active' | 'completed'
}

export interface HandoffMessage {
  id: string
  sender: 'Researcher' | 'Editor'
  text: string
  timestamp: string
}

export interface TemplateData {
  id: string
  name: string
  description: string
  prompt: string
  tasks: RouterTask[]
  toolName: string
  toolArgs: string
  toolOutput: string
  pythonCode: string
  pythonOutput: string
  reflection: {
    attempt1: {
      action: string
      output: string
      critique: string
      status: 'FAIL'
    }
    attempt2: {
      action: string
      output: string
      critique: string
      status: 'PASS'
    }
  }
  handoffMessages: HandoffMessage[]
  finalMarkdown: string
  theory: {
    title: string
    content: string
  }
  codeReference: {
    langgraph: string
    crewai: string
  }
  tips: string[]
  pitfalls: string[]
}

const TEMPLATES: Record<string, TemplateData> = {
  nvidia: {
    id: 'nvidia',
    name: 'NVIDIA Valuation Research',
    description: 'Research stock metrics and compute PEG valuation.',
    prompt: 'Research NVIDIA stock performance and write a summary paragraph',
    tasks: [
      { id: 't1', title: 'Fetch raw Q1 2026 financial metrics & growth figures', assignedAgent: 'FinancialResearcher', status: 'pending' },
      { id: 't2', title: 'Compute PEG valuation ratio using Python interpreter', assignedAgent: 'MathAnalyst', status: 'pending' },
      { id: 't3', title: 'Refine raw analysis into publisher-ready executive summary', assignedAgent: 'EditorCritic', status: 'pending' }
    ],
    toolName: 'web_search',
    toolArgs: JSON.stringify({ query: 'NVIDIA Q1 2026 revenue growth PE ratio', limit: 5 }, null, 2),
    toolOutput: JSON.stringify({
      status: 'success',
      results: [
        { title: 'NVIDIA Q1 2026 Earnings Release', revenue: '$26.0B', revenue_yoy_growth: '262%', pe_ratio: '75.4' },
        { title: 'NVDA Market Analyst Report', outlook: 'Bullish on Blackwell GPU architecture ramp-up' }
      ]
    }, null, 2),
    pythonCode: `# Calculating PEG Ratio (PE / Growth Rate)
pe_ratio = 75.4
growth_rate = 262.0  # 262% YoY

peg_ratio = pe_ratio / growth_rate
print(f"--- Python Code Executing ---")
print(f"Calculated PEG Ratio: {peg_ratio:.4f}")
if peg_ratio < 1.0:
    print("Interpretation: Undervalued relative to growth rate.")
else:
    print("Interpretation: Overvalued relative to growth rate.")
`,
    pythonOutput: `--- Python Code Executing ---
Calculated PEG Ratio: 0.2878
Interpretation: Undervalued relative to growth rate.`,
    reflection: {
      attempt1: {
        action: 'web_search({"query": "NVIDIA stock price", "limit": 1})',
        output: '{"price": "$125.40", "change": "+1.2%"}',
        critique: 'FAIL: Result contains only the nominal stock price. The goal requires performance analysis, meaning we need PE ratio, YoY growth rates, and revenue figures.',
        status: 'FAIL'
      },
      attempt2: {
        action: 'web_search({"query": "NVIDIA Q1 2026 earnings revenue growth PE ratio", "limit": 3})',
        output: '{"revenue": "$26B", "growth": "262% YoY", "pe_ratio": "75.4"}',
        critique: 'PASS: Financial parameters successfully retrieved. Ready to pass data to the Python Interpreter for calculating the PEG ratio.',
        status: 'PASS'
      }
    },
    handoffMessages: [
      { id: 'm1', sender: 'Researcher', text: 'Financial metrics collected: Revenue is $26B (+262% YoY), PE ratio is 75.4, and the computed PEG ratio is 0.288.', timestamp: '14:24:02' },
      { id: 'm2', sender: 'Editor', text: 'Good numbers. However, the tone is a bit dry. Let\'s explain what the 0.288 PEG ratio means to developers/investors.', timestamp: '14:24:15' },
      { id: 'm3', sender: 'Researcher', text: 'Understood. I\'ve added context: a PEG below 1.0 suggests the stock remains undervalued despite a high absolute PE of 75.4.', timestamp: '14:24:35' },
      { id: 'm4', sender: 'Editor', text: 'Excellent! The tone is highly professional and the valuation logic is crystal clear. Approved and passing to synthesis.', timestamp: '14:24:48' }
    ],
    finalMarkdown: `# NVIDIA Stock Performance Analysis (Q1 2026)

**Overview**: NVIDIA (NASDAQ: NVDA) continues its unprecedented trajectory, powered by unrelenting demand for its Hopper and Blackwell AI architectures. 

### Key Financial Metrics
| Metric | Value | YoY Growth | Interpretation |
| :--- | :--- | :--- | :--- |
| **Revenue** | $26.0B | +262% | Explosive demand |
| **PE Ratio** | 75.4 | - | High multiple |
| **PEG Ratio** | 0.288 | - | **Undervalued** relative to growth |

> [!NOTE]
> A Price/Earnings-to-Growth (PEG) ratio below 1.0 indicates that a stock is technically undervalued, as its high stock price is backed by monumental earnings growth.

### Executive Summary
Despite trading at a steep Price-to-Earnings (PE) multiple of 75.4, the PEG ratio of 0.288 highlights that NVIDIA's earnings growth is outstripping its valuation multiple. The orchestrator team confirms that NVDA remains a dominant force, though macroeconomic headwinds and competition from custom ASICs remain factors to monitor.`,
    theory: {
      title: 'Task Routing & ReAct Patterns in Financial Analysis',
      content: `### Task Routing
In financial research agent systems, general prompts are parsed by a **Router Agent**. 
The Router utilizes tool catalogs and agent capability registries to construct a Directed Acyclic Graph (DAG) of execution:
1. **Fetch Data** (web search tool) -> Assigned to ` + '`FinancialResearcher`' + `
2. **Compute Metrics** (sandboxed code interpreter) -> Assigned to ` + '`MathAnalyst`' + `
3. **Format Artifacts** (file writer tool) -> Assigned to ` + '`EditorCritic`' + `

### ReAct Framework (Reasoning + Acting)
Agents run in a loop: **Thought -> Action -> Observation**.
- **Thought**: The LLM reasons about what is missing.
- **Action**: The LLM emits a structured JSON command calling a tool.
- **Observation**: The system runs the tool and returns the response back to the LLM context.`
    },
    codeReference: {
      langgraph: `from typing import Annotated, TypedDict
from langgraph.graph import StateGraph, START, END
from langchain_core.messages import BaseMessage
from langchain_openai import ChatOpenAI

# 1. State Definition
class AgentState(TypedDict):
    task: str
    raw_data: dict
    calculations: dict
    draft: str
    feedback: str
    approved: bool

# 2. Define Nodes
def router_node(state: AgentState):
    print("--- ROUTING INTENT ---")
    return {"task": state["task"]}

def researcher_node(state: AgentState):
    # Call search tool to fetch Q1 2026 financials
    data = {"revenue": "$26B", "growth": "262%", "pe": 75.4}
    return {"raw_data": data}

def analyst_node(state: AgentState):
    # Run Python Code to calculate PEG
    pe = state["raw_data"]["pe"]
    growth = float(state["raw_data"]["growth"].replace("%",""))
    peg = pe / growth
    return {"calculations": {"peg": peg}}

def critic_node(state: AgentState):
    # Review draft & calculations
    peg = state["calculations"]["peg"]
    if peg < 1.0:
        return {"approved": True, "draft": "NVIDIA is undervalued."}
    return {"approved": False, "feedback": "Revise interpretation."}

# 3. Build Graph
workflow = StateGraph(AgentState)
workflow.add_node("router", router_node)
workflow.add_node("researcher", researcher_node)
workflow.add_node("analyst", analyst_node)
workflow.add_node("critic", critic_node)

workflow.add_edge(START, "router")
workflow.add_edge("router", "researcher")
workflow.add_edge("researcher", "analyst")
workflow.add_edge("analyst", "critic")

# Conditional handoff check
workflow.add_conditional_edges(
    "critic",
    lambda state: "synthesis" if state["approved"] else "researcher",
    {
        "synthesis": END,
        "researcher": "researcher"
    }
)

app = workflow.compile()
`,
      crewai: `from crewai import Agent, Crew, Process, Task
from crewai.tools import tool

# Define mock search tool
@tool("Web Search")
def web_search(query: str) -> str:
    """Search the web for financial data."""
    return "NVIDIA Q1 2026: Revenue $26B, Growth 262%, PE 75.4"

# Define specialized Agents
researcher = Agent(
    role="Senior Financial Analyst",
    goal="Extract key financial parameters from raw web searches",
    backstory="You are an expert in parsing financial releases and earnings filings.",
    tools=[web_search],
    verbose=True
)

writer = Agent(
    role="Financial Journalist",
    goal="Translate raw math and financials into engaging summaries",
    backstory="You write for major newspapers, simplifying complex metrics.",
    verbose=True
)

# Tasks
task_research = Task(
    description="Find NVIDIA's Q1 2026 earnings revenue, growth, and PE ratio.",
    expected_output="A dictionary with revenue, growth, and PE ratio.",
    agent=researcher
)

task_write = Task(
    description="Review the numbers and write a comprehensive summary explaining the PEG valuation.",
    expected_output="A markdown summary paragraph for investors.",
    agent=writer
)

# Instantiate Crew
financial_crew = Crew(
    agents=[researcher, writer],
    tasks=[task_research, task_write],
    process=Process.sequential
)

result = financial_crew.kickoff()
print(result)
`
    },
    tips: [
      'Ensure standard schemas are enforced on LLM tool arguments using Pydantic.',
      'Wrap Python execution inside isolated Docker containers or WASM sandboxes.',
      'Allow the critic agent to reject drafts up to a maximum depth of 3 cycles to avoid endless loops.'
    ],
    pitfalls: [
      'Context Window Bloat: Sending the entire web search history in subsequent steps.',
      'Unstructured Output: Let agents invoke tools without schema validators, leading to crashes.',
      'Infinite Loop: Letting the Editor and Researcher argue indefinitely due to vague prompts.'
    ]
  },
  kyoto: {
    id: 'kyoto',
    name: 'Kyoto Eco-Travel Planner',
    description: 'Find eco-hotels and compute carbon offset savings.',
    prompt: 'Plan a 3-day eco-friendly trip to Kyoto with daily budgets and activities',
    tasks: [
      { id: 't1', title: 'Locate green-certified hotels and vegetarian dining options', assignedAgent: 'EcoTravelResearcher', status: 'pending' },
      { id: 't2', title: 'Compare train vs flight carbon impact using Python script', assignedAgent: 'CarbonAnalyst', status: 'pending' },
      { id: 't3', title: 'Synthesize the daily schedule with strict budget and route limits', assignedAgent: 'TravelPlannerEditor', status: 'pending' }
    ],
    toolName: 'web_search',
    toolArgs: JSON.stringify({ query: 'Kyoto green hotels vegetarian restaurants public transit', limit: 4 }, null, 2),
    toolOutput: JSON.stringify({
      status: 'success',
      results: [
        { title: 'Good Nature Hotel Kyoto', sustainability_rating: 'LEED Gold Certified', restaurant: 'Ernte Organic Salad' },
        { title: 'Kyoto Eco transit guides', recommended_pass: 'Kyoto Subway & Bus 1-Day Pass' }
      ]
    }, null, 2),
    pythonCode: `# Compare carbon emissions (Tokyo to Kyoto: 513 km)
distance_km = 513

co2_flight_kg = distance_km * 0.145  # ~145g CO2/km per passenger
co2_train_kg = distance_km * 0.017   # ~17g CO2/km per passenger (Shinkansen)

saved_co2 = co2_flight_kg - co2_train_kg
print(f"--- Carbon Offset Engine ---")
print(f"Flight emissions: {co2_flight_kg:.2f} kg CO2")
print(f"Train emissions: {co2_train_kg:.2f} kg CO2")
print(f"Net Carbon Savings: {saved_co2:.2f} kg CO2 per traveler")
`,
    pythonOutput: `--- Carbon Offset Engine ---
Flight emissions: 74.39 kg CO2
Train emissions: 8.72 kg CO2
Net Carbon Savings: 65.67 kg CO2 per traveler`,
    reflection: {
      attempt1: {
        action: 'web_search({"query": "Kyoto luxury hotels", "limit": 2})',
        output: '{"hotels": ["Ritz-Carlton Kyoto", "Aman Kyoto"]}',
        critique: 'FAIL: Hotels returned are traditional luxury, not green-certified or eco-focused. Missing vegetarian dining logs and local transit passes.',
        status: 'FAIL'
      },
      attempt2: {
        action: 'web_search({"query": "Kyoto green certified hotels organic vegetarian dining", "limit": 3})',
        output: '{"hotel": "Good Nature Hotel (LEED)", "food": "Mumokuteki Vegan Cafe"}',
        critique: 'PASS: Sustainably certified hotel and vegan restaurants successfully found. Proceeding to calculate transport offsets.',
        status: 'PASS'
      }
    },
    handoffMessages: [
      { id: 'm1', sender: 'Researcher', text: 'Found Good Nature Hotel (LEED certified) and vegetarian Mumokuteki Cafe. Standard route is Shinkansen, saving 65.7kg CO2.', timestamp: '15:10:05' },
      { id: 'm2', sender: 'Editor', text: 'Good eco focus. Let\'s make sure we include a precise budget per day and detail the walkable routes.', timestamp: '15:10:20' },
      { id: 'm3', sender: 'Researcher', text: 'Added: ¥15,000 daily budget (covering rail pass, local meals, tickets) and focused Day 3 on a walking tour along the Philosopher\'s Path.', timestamp: '15:10:45' },
      { id: 'm4', sender: 'Editor', text: 'Perfect. The itinerary fits the sustainability criteria and is highly structured. Ready to synthesize.', timestamp: '15:11:00' }
    ],
    finalMarkdown: `# 3-Day Eco-Friendly Kyoto Itinerary

**Overview**: Explore the historic heart of Japan sustainably, minimizing carbon footprint using rail, walking paths, and green-certified lodging.

### Travel Metrics & Offsets
| Aspect | Choice | CO2 Carbon Impact |
| :--- | :--- | :--- |
| **Transit** | Tokaido Shinkansen (Train) | 8.7 kg CO2 (Saved 65.7 kg vs flight) |
| **Lodging** | Good Nature Hotel (LEED Gold) | Net-Zero Operations |
| **Daily Budget** | ¥15,000 per person | Local green dining & passes |

### Daily Schedule
- **Day 1**: Arrive via Shinkansen. Check-in. Walk the Gion District. Dinner at Mumokuteki Cafe (Vegan).
- **Day 2**: Bamboo Grove forest bathing in Arashiyama. Rent e-bikes. Visit eco-certified temples.
- **Day 3**: Walk the Philosopher's Path (zero emission). Souvenir shopping at local traditional craft co-ops.`,
    theory: {
      title: 'Geographic Search Routing and Carbon Calculations',
      content: `### Geo-Parsing and Filter Rules
In planning agents, semantic matching restricts tool inputs to local regions. 
The **Router Agent** analyzes spatial queries and applies validation filters:
1. **Geographic boundaries** are parsed to ensure restaurants and hotels are within travel limits.
2. **Filters** (e.g. ` + '`eco-certified`' + `, ` + '`vegetarian`' + `) are hardcoded into tool arguments to prevent query leakage.

### Carbon Calculators
Complex rules like calculating transit emission offsets are delegates of sandboxed calculation nodes. 
Using standard python modules keeps these numbers mathematically verifiable, preventing LLM math hallucinations.`
    },
    codeReference: {
      langgraph: `from typing import Dict
from langgraph.graph import StateGraph, START, END

# Define State
class TravelState(dict):
    destination: str
    hotels: list
    transit_saved_co2: float
    itinerary: str

# Define Nodes
def search_eco_node(state: TravelState):
    return {"hotels": ["Good Nature Hotel Kyoto"]}

def calc_offset_node(state: TravelState):
    distance = 513
    saved = (distance * 0.145) - (distance * 0.017)
    return {"transit_saved_co2": saved}

def layout_itinerary_node(state: TravelState):
    return {"itinerary": "Eco itinerary with saved CO2: " + str(state["transit_saved_co2"])}

# Build Graph
builder = StateGraph(TravelState)
builder.add_node("search_eco", search_eco_node)
builder.add_node("calc_offset", calc_offset_node)
builder.add_node("layout_itinerary", layout_itinerary_node)

builder.add_edge(START, "search_eco")
builder.add_edge("search_eco", "calc_offset")
builder.add_edge("calc_offset", "layout_itinerary")
builder.add_edge("layout_itinerary", END)

app = builder.compile()
`,
      crewai: `from crewai import Agent, Crew, Task

researcher = Agent(
    role="Eco-Travel Specialist",
    goal="Locate sustainable lodging and dining options",
    backstory="Enthusiast for green living, expert in Kyoto sustainable transit.",
    verbose=True
)

analyst = Agent(
    role="Carbon Footprint Auditor",
    goal="Verify travel carbon math and calculate emission savings",
    backstory="Statistician focusing on transportation emissions.",
    verbose=True
)

planner = Agent(
    role="Chief Tour Organizer",
    goal="Assemble findings into an optimized 3-day schedule",
    backstory="Meticulous planner who balances budget, time, and carbon metrics.",
    verbose=True
)

crew = Crew(
    agents=[researcher, analyst, planner],
    tasks=[
        Task(description="Search eco hotels in Kyoto", agent=researcher, expected_output="List of green hotels"),
        Task(description="Calculate train vs air travel footprint", agent=analyst, expected_output="Emissions difference in kg"),
        Task(description="Create a 3-day itinerary under ¥15,000 daily budget", agent=planner, expected_output="A structured day-by-day plan")
    ]
)

result = crew.kickoff()
print(result)
`
    },
    tips: [
      'Inject explicit constraints (e.g. vegetarian) into the web search tool query instead of relying on general LLM memory.',
      'Pre-calculate distance matrices or query a reliable API rather than letting the LLM estimate flight paths.',
      'Set an upper boundary on budget validation and reject options that violate it.'
    ],
    pitfalls: [
      'Hallucinated Locations: Agents adding restaurants or paths that do not exist or are in other cities.',
      'Outdated Emission Metrics: hardcoding average numbers without specifying units (kg vs lbs of CO2).',
      'Ignoring transit routes: Suggesting places requiring 3 hours of cross-town travel in a single afternoon.'
    ]
  },
  fibonacci: {
    id: 'fibonacci',
    name: 'Fibonacci Benchmarking',
    description: 'Code a Fibonacci script and run execution benchmarking.',
    prompt: 'Write a Python script to calculate Fibonacci numbers and benchmark it',
    tasks: [
      { id: 't1', title: 'Write iterative and recursive algorithms in Python', assignedAgent: 'CodeArchitect', status: 'pending' },
      { id: 't2', title: 'Execute performance benchmarks under load', assignedAgent: 'DevopsAnalyst', status: 'pending' },
      { id: 't3', title: 'Summarize results in a complexity analysis table', assignedAgent: 'TechEditor', status: 'pending' }
    ],
    toolName: 'python_interpreter',
    toolArgs: JSON.stringify({
      code: `import time
def fib_rec(n):
    if n < 2: return n
    return fib_rec(n-1) + fib_rec(n-2)

t0 = time.time()
r = fib_rec(30)
print(f"Recursive Fib(30) = {r} in {time.time()-t0:.4f}s")`
    }, null, 2),
    toolOutput: `Recursive Fib(30) = 832040 in 0.1852s`,
    pythonCode: `# Comparing O(2^N) recursive vs O(N) iterative
import time

def fib_iter(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a

t0 = time.time()
r_iter = fib_iter(30)
duration = time.time() - t0
print(f"--- Python Code Executing ---")
print(f"Iterative Fib(30) = {r_iter}")
print(f"Execution Time: {duration:.8f}s")
`,
    pythonOutput: `--- Python Code Executing ---
Iterative Fib(30) = 832040
Execution Time: 0.00000320s`,
    reflection: {
      attempt1: {
        action: 'python_interpreter({"code": "def fib(n): return fib(n-1) + fib(n-2) if n>1 else n; print(fib(40))"})',
        output: 'Timeout / CPU Exhaustion (Recursion Depth Exceeded)',
        critique: 'FAIL: Pure recursion is O(2^N) and leads to server crash / timeout for N >= 40. Need memoization or an iterative approach.',
        status: 'FAIL'
      },
      attempt2: {
        action: 'python_interpreter({"code": "def fib_iter(n):\\n    a,b = 0,1\\n    for _ in range(n): a,b = b, a+b\\n    return a\\nprint(fib_iter(40))"})',
        output: '102334155 (Time: 0.000004s)',
        critique: 'PASS: O(N) iterative approach executed successfully in microseconds. Meets safety and execution requirements.',
        status: 'PASS'
      }
    },
    handoffMessages: [
      { id: 'm1', sender: 'Researcher', text: 'Algorithm complete. Recursive takes 0.18s for N=30, and times out for N=40. Iterative runs in 3us for N=40.', timestamp: '10:05:12' },
      { id: 'm2', sender: 'Editor', text: 'Good speed comparisons. Please add a formal Big-O complexity explanation and format the comparison in a markdown table.', timestamp: '10:05:25' },
      { id: 'm3', sender: 'Researcher', text: 'Updated draft: Added table comparing Recursive O(2^N) and Iterative O(N) along with space complexities: recursive O(N) stack vs iterative O(1).', timestamp: '10:05:50' },
      { id: 'm4', sender: 'Editor', text: 'Excellent depth. The distinction between time and space overhead is clear and accurate. Approved.', timestamp: '10:06:05' }
    ],
    finalMarkdown: `# Fibonacci Benchmarking Report

An analysis of recursive vs. iterative algorithms in Python for calculating Fibonacci numbers.

### Algorithm Comparison
| Method | Time Complexity | Space Complexity | Time for N=30 | Stability |
| :--- | :--- | :--- | :--- | :--- |
| **Recursive** | O(2^N) | O(N) | ~0.1852 seconds | Risky (Timeout for N>=40) |
| **Iterative** | O(N) | O(1) | ~0.0000032 seconds | Highly Stable |

### Python Implementations
\`\`\`python
# Iterative Approach - O(N) time, O(1) space
def fib_iterative(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a
\`\`\`

> [!TIP]
> While memoization reduces recursive time complexity to O(N), it still incurs O(N) space complexity due to the call stack. The iterative approach is optimal for this problem.`,
    theory: {
      title: 'Sandboxed Execution and Code Interpretation Safety',
      content: `### Code Interpretation Nodes
When agents require code execution:
1. **Dynamic Generation**: The LLM writes code matching a specific interface.
2. **Isolation**: The code is evaluated inside a sandboxed environment (Docker or WASM) with restricted syscalls.
3. **Parsing**: stdout is captured and returned to the agent context.

### Safe execution policies
To prevent CPU locking, execution must be bound by strict timeouts (e.g. 200ms). Memory allocations should also be capped to prevent denial of service (DoS) loops during unoptimized recursions.`
    },
    codeReference: {
      langgraph: `import sys
import time
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class CodeState(TypedDict):
    code: str
    stdout: str
    exit_code: int
    is_safe: bool

def compile_node(state: CodeState):
    # Parse code safety
    code = state["code"]
    is_safe = "import os" not in code and "sys.exit" not in code
    return {"is_safe": is_safe}

def execute_node(state: CodeState):
    if not state["is_safe"]:
        return {"stdout": "BLOCKED: Security violation", "exit_code": 1}
    # Run code in safe namespace
    local_vars = {}
    try:
        exec(state["code"], {}, local_vars)
        return {"stdout": str(local_vars.get("result", "")), "exit_code": 0}
    except Exception as e:
        return {"stdout": str(e), "exit_code": 1}

# Graph Setup
g = StateGraph(CodeState)
g.add_node("compile", compile_node)
g.add_node("execute", execute_node)

g.add_edge(START, "compile")
g.add_edge("compile", "execute")
g.add_edge("execute", END)

app = g.compile()
`,
      crewai: `from crewai import Agent, Crew, Task
from crewai.tools import tool

@tool("Code Sandbox")
def run_python_code(code: str) -> str:
    """Executes Python code in a safe local namespace and returns stdout."""
    globals_dict = {}
    locals_dict = {}
    try:
        # A simple execution mock for the demo
        exec(code, globals_dict, locals_dict)
        return "Execution Success"
    except Exception as e:
        return f"Execution Error: {str(e)}"

coder = Agent(
    role="Senior Python Engineer",
    goal="Write optimal algorithms and verify speed benchmarks",
    backstory="You write performant code and audit execution bottlenecks.",
    tools=[run_python_code],
    verbose=True
)

benchmark_task = Task(
    description="Write an iterative Fibonacci script and run it using Code Sandbox.",
    expected_output="Verification of speed metrics.",
    agent=coder
)

crew = Crew(agents=[coder], tasks=[benchmark_task])
crew.kickoff()
`
    },
    tips: [
      'Always enforce standard execution timeouts on sandboxed code nodes.',
      'Avoid exposing raw subprocess / exec execution to agents without AST analysis.',
      'Log system metrics (RAM, CPU cycles) alongside stdout to aid optimization agents.'
    ],
    pitfalls: [
      'Recursive Depth Failures: letting agents deploy code that triggers Stack Overflow errors.',
      'Malicious Syscalls: Agents using standard python modules like "os" or "shutil" to inspect local file hierarchies.',
      'Infinite While Loops: Code node running "while True: pass" causing execution container lockup.'
    ]
  }
}

interface SimulationState {
  currentStage: number
  isRunning: boolean
  isCompleted: boolean
  simulationSpeed: number // ms delay multiplier (e.g. 1000ms base)
  activeTemplateId: string
  customPrompt: string
  logs: LogEntry[]
  
  // Simulation progress states
  routerTasks: RouterTask[]
  activeToolName: string | null
  activeToolArgs: string | null
  activeToolOutput: string | null
  toolRunningState: 'idle' | 'running' | 'completed'
  reflectionAttempt: 1 | 2 | null
  reflectionState: 'idle' | 'attempt1_eval' | 'attempt2_eval' | 'completed'
  handoffMessages: HandoffMessage[]
  visibleHandoffCount: number
  synthesizedMarkdown: string
  streamedMarkdownCharCount: number
  
  // Methods
  setStage: (stage: number) => void
  setTemplate: (templateId: string) => void
  setCustomPrompt: (prompt: string) => void
  addLog: (level: LogEntry['level'], message: string) => void
  clearLogs: () => void
  startSimulation: () => void
  pauseSimulation: () => void
  resetSimulation: () => void
  stepNext: () => void
  stepBack: () => void
  setSpeed: (speed: number) => void
  runCurrentStageAutomation: () => Promise<void>
}

// Helper to get timestamps
const getTimestamp = () => {
  const now = new Date()
  return now.toTimeString().split(' ')[0]
}

export const useStore = create<SimulationState>((set, get) => {
  let timerId: any = null

  const clearTimer = () => {
    if (timerId) {
      clearTimeout(timerId)
      timerId = null
    }
  }

  const addLogHelper = (level: LogEntry['level'], message: string) => {
    const entry: LogEntry = {
      timestamp: getTimestamp(),
      level,
      message
    }
    set((state) => ({ logs: [...state.logs, entry] }))
  }

  return {
    currentStage: 0,
    isRunning: false,
    isCompleted: false,
    simulationSpeed: 1, // 1 = Normal, 2 = Fast, 0.5 = Slow
    activeTemplateId: 'nvidia',
    customPrompt: '',
    logs: [
      { timestamp: getTimestamp(), level: 'INFO', message: 'System Orchestrator Core V1.0.0 Initialized.' },
      { timestamp: getTimestamp(), level: 'INFO', message: 'Ready. Choose a template or write a custom goal above, then click [Run Simulation].' }
    ],
    
    // Simulation sub-states
    routerTasks: TEMPLATES.nvidia.tasks,
    activeToolName: null,
    activeToolArgs: null,
    activeToolOutput: null,
    toolRunningState: 'idle',
    reflectionAttempt: null,
    reflectionState: 'idle',
    handoffMessages: [],
    visibleHandoffCount: 0,
    synthesizedMarkdown: '',
    streamedMarkdownCharCount: 0,

    setStage: (stage: number) => {
      clearTimer()
      set({ currentStage: stage, isRunning: false })
      get().runCurrentStageAutomation()
    },

    setTemplate: (templateId: string) => {
      const template = TEMPLATES[templateId]
      if (!template) return
      clearTimer()
      set({
        activeTemplateId: templateId,
        customPrompt: '',
        currentStage: 0,
        isRunning: false,
        isCompleted: false,
        routerTasks: template.tasks.map(t => ({ ...t, status: 'pending' })),
        activeToolName: null,
        activeToolArgs: null,
        activeToolOutput: null,
        toolRunningState: 'idle',
        reflectionAttempt: null,
        reflectionState: 'idle',
        handoffMessages: [],
        visibleHandoffCount: 0,
        synthesizedMarkdown: '',
        streamedMarkdownCharCount: 0
      })
      get().clearLogs()
      addLogHelper('INFO', `Selected Template: ${template.name}`)
      addLogHelper('INFO', `Prompt Loaded: "${template.prompt}"`)
    },

    setCustomPrompt: (prompt: string) => {
      clearTimer()
      set({
        customPrompt: prompt,
        activeTemplateId: 'nvidia', // Default to nvidia fallback data for custom prompts
        currentStage: 0,
        isRunning: false,
        isCompleted: false
      })
      get().clearLogs()
      addLogHelper('INFO', `Custom goal registered: "${prompt}"`)
      addLogHelper('INFO', `System will map this using default evaluation frameworks.`)
    },

    addLog: (level: LogEntry['level'], message: string) => {
      addLogHelper(level, message)
    },

    clearLogs: () => {
      set({ logs: [] })
    },

    setSpeed: (speed: number) => {
      set({ simulationSpeed: speed })
    },

    startSimulation: () => {
      if (get().isCompleted) {
        // Reset and run
        get().resetSimulation()
      }
      set({ isRunning: true })
      get().runCurrentStageAutomation()
    },

    pauseSimulation: () => {
      clearTimer()
      set({ isRunning: false })
      addLogHelper('WARNING', 'Simulation execution suspended by developer.')
    },

    resetSimulation: () => {
      clearTimer()
      const tId = get().activeTemplateId
      const template = TEMPLATES[tId]
      set({
        currentStage: 0,
        isRunning: false,
        isCompleted: false,
        routerTasks: template.tasks.map(t => ({ ...t, status: 'pending' })),
        activeToolName: null,
        activeToolArgs: null,
        activeToolOutput: null,
        toolRunningState: 'idle',
        reflectionAttempt: null,
        reflectionState: 'idle',
        handoffMessages: [],
        visibleHandoffCount: 0,
        synthesizedMarkdown: '',
        streamedMarkdownCharCount: 0,
        logs: []
      })
      addLogHelper('INFO', `Simulator state purged. Ready to begin.`)
    },

    stepNext: () => {
      const { currentStage } = get()
      if (currentStage < 5) {
        get().setStage(currentStage + 1)
      } else {
        set({ isCompleted: true, isRunning: false })
        addLogHelper('SUCCESS', 'All orchestrator pipeline stages completed successfully.')
      }
    },

    stepBack: () => {
      const { currentStage } = get()
      if (currentStage > 0) {
        get().setStage(currentStage - 1)
      }
    },

    runCurrentStageAutomation: async () => {
      clearTimer()
      const { currentStage, activeTemplateId, isRunning, simulationSpeed } = get()
      const template = TEMPLATES[activeTemplateId]
      const delay = (ms: number) => new Promise((resolve) => {
        timerId = setTimeout(resolve, ms / simulationSpeed)
      })

      if (currentStage === 0) {
        addLogHelper('INFO', 'Stage 01: GOAL INPUT - Verifying objective constraints...')
        await delay(500)
        addLogHelper('SUCCESS', `Goal verified: "${get().customPrompt || template.prompt}"`)
        addLogHelper('INFO', 'Press [Next Step] or [Run] to proceed to Routing & Planning.')
        
        if (isRunning) {
          await delay(1200)
          set({ currentStage: 1 })
          get().runCurrentStageAutomation()
        }
      }

      else if (currentStage === 1) {
        set({ routerTasks: template.tasks.map(t => ({ ...t, status: 'pending' })) })
        addLogHelper('INFO', 'Stage 02: ROUTING & PLANNING - Router Agent initializing...')
        await delay(600)
        addLogHelper('DEBUG', 'Analyzing intent vectors and semantic capabilities...')
        await delay(500)
        
        // Stepwise complete tasks
        set(state => ({
          routerTasks: state.routerTasks.map((t, idx) => idx === 0 ? { ...t, status: 'active' } : t)
        }))
        addLogHelper('INFO', `Router created execution plan. 3 sub-tasks mapped.`)
        await delay(600)

        set(state => ({
          routerTasks: state.routerTasks.map((t, idx) => 
            idx === 0 ? { ...t, status: 'completed' } : idx === 1 ? { ...t, status: 'active' } : t
          )
        }))
        addLogHelper('DEBUG', `Sub-task 1 routed to agent '${template.tasks[0].assignedAgent}'.`)
        await delay(600)

        set(state => ({
          routerTasks: state.routerTasks.map((t, idx) => 
            idx === 1 ? { ...t, status: 'completed' } : idx === 2 ? { ...t, status: 'active' } : t
          )
        }))
        addLogHelper('DEBUG', `Sub-task 2 routed to agent '${template.tasks[1].assignedAgent}'.`)
        await delay(600)

        set(state => ({
          routerTasks: state.routerTasks.map((t, idx) => 
            idx === 2 ? { ...t, status: 'completed' } : t
          )
        }))
        addLogHelper('DEBUG', `Sub-task 3 routed to agent '${template.tasks[2].assignedAgent}'.`)
        addLogHelper('SUCCESS', 'Task dependency graph successfully validated.')

        if (isRunning) {
          await delay(1500)
          set({ currentStage: 2 })
          get().runCurrentStageAutomation()
        }
      }

      else if (currentStage === 2) {
        set({
          activeToolName: template.toolName,
          activeToolArgs: template.toolArgs,
          activeToolOutput: null,
          toolRunningState: 'idle'
        })
        addLogHelper('INFO', `Stage 03: TOOL CALLING - '${template.tasks[0].assignedAgent}' executing...`)
        await delay(600)
        
        set({ toolRunningState: 'running' })
        addLogHelper('INFO', `Emitting JSON tool call request for '${template.toolName}'...`)
        await delay(1200)

        set({
          toolRunningState: 'completed',
          activeToolOutput: template.toolOutput
        })
        addLogHelper('DEBUG', `Tool response payload received (Status 200 OK).`)
        await delay(800)

        // Show second tool call (Python Code Interpreter)
        addLogHelper('INFO', `Moving to next task. '${template.tasks[1].assignedAgent}' running sub-task...`)
        await delay(600)
        set({
          activeToolName: 'python_interpreter',
          activeToolArgs: template.pythonCode,
          activeToolOutput: null,
          toolRunningState: 'running'
        })
        addLogHelper('INFO', 'Executing generated script in secure Python subprocess sandbox...')
        await delay(1500)
        
        set({
          toolRunningState: 'completed',
          activeToolOutput: template.pythonOutput
        })
        addLogHelper('SUCCESS', 'Python sandbox evaluation completed successfully.')

        if (isRunning) {
          await delay(1500)
          set({ currentStage: 3 })
          get().runCurrentStageAutomation()
        }
      }

      else if (currentStage === 3) {
        set({
          reflectionAttempt: 1,
          reflectionState: 'attempt1_eval'
        })
        addLogHelper('INFO', 'Stage 04: SELF-REFLECTION - Auditing search logs for compliance...')
        await delay(800)
        
        addLogHelper('WARNING', `Audit feedback: ${template.reflection.attempt1.critique}`)
        await delay(1000)

        set({
          reflectionAttempt: 2,
          reflectionState: 'attempt2_eval'
        })
        addLogHelper('INFO', `Self-correction loop triggered. Reformulating agent action parameters...`)
        await delay(1000)

        addLogHelper('DEBUG', `Executing reformulated tool action: ${template.reflection.attempt2.action}`)
        await delay(1000)

        set({
          reflectionState: 'completed'
        })
        addLogHelper('SUCCESS', `Audit verification: ${template.reflection.attempt2.critique}`)
        addLogHelper('SUCCESS', 'Reflection criteria satisfied. Exiting loop.')

        if (isRunning) {
          await delay(1500)
          set({ currentStage: 4 })
          get().runCurrentStageAutomation()
        }
      }

      else if (currentStage === 4) {
        set({
          handoffMessages: [],
          visibleHandoffCount: 0
        })
        addLogHelper('INFO', `Stage 05: MULTI-AGENT HANDOFF - Connecting agent message buses...`)
        await delay(600)

        const msgs = template.handoffMessages
        for (let i = 0; i < msgs.length; i++) {
          set(state => ({
            handoffMessages: [...state.handoffMessages, msgs[i]],
            visibleHandoffCount: i + 1
          }))
          addLogHelper('INFO', `[Message] ${msgs[i].sender} ->: "${msgs[i].text}"`)
          await delay(1500)
        }

        addLogHelper('SUCCESS', 'Handoff approvals resolved. Sequence locked.')

        if (isRunning) {
          await delay(1200)
          set({ currentStage: 5 })
          get().runCurrentStageAutomation()
        }
      }

      else if (currentStage === 5) {
        set({
          synthesizedMarkdown: template.finalMarkdown,
          streamedMarkdownCharCount: 0
        })
        addLogHelper('INFO', 'Stage 06: FINAL SYNTHESIS - Assembling report segments...')
        await delay(600)
        addLogHelper('INFO', 'Supervisor merging documents into optimized Markdown...')
        await delay(600)
        addLogHelper('SUCCESS', 'Final document compiled. Initiating terminal streaming...')

        const text = template.finalMarkdown
        const chunkSize = 15
        let currentLen = 0

        while (currentLen < text.length) {
          currentLen += chunkSize
          if (currentLen > text.length) currentLen = text.length
          set({ streamedMarkdownCharCount: currentLen })
          await delay(35)
        }

        addLogHelper('SUCCESS', 'Synthesis complete. Markdown compiled successfully.')
        set({ isCompleted: true, isRunning: false })

        // Trigger confetti!
        try {
          const { default: confetti } = await import('canvas-confetti')
          confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.8 },
            colors: ['#4ade80', '#3b82f6', '#818cf8', '#f59e0b']
          })
        } catch (e) {
          console.error(e)
        }
      }
    }
  }
})

export const getTemplateData = (templateId: string): TemplateData => {
  return TEMPLATES[templateId] || TEMPLATES.nvidia
}

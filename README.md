# Multi-Agent Orchestrator Simulator

An interactive, web-based simulator designed to teach developers the inner workings of multi-agent LLM systems. This simulator walks through the lifecycle of goal decomposition, tool execution, self-reflection, multi-agent collaboration, and synthesis.

![Multi-Agent AI Orchestrator Banner](banner.jpg)

## Core Capabilities

The simulator provides a step-by-step interactive walk-through of the six stages of agent orchestration:

1. **Goal Input**: Begins with a natural language query representing the target objective.
2. **Routing & Task Decomposition**: Breaks down the prompt into a Directed Acyclic Graph (DAG) of sub-tasks and assigns them to specialized agents.
3. **Tool Calling**: Simulates agents selecting tools, formulating structured JSON command arguments, and capturing observations from sandboxed execution runtimes.
4. **Self-Reflection (Critic Loop)**: Models the agent reviewing its own output, identifying deficiencies, self-correcting, and retrying with updated parameters.
5. **Multi-Agent Handoff**: Demonstrates how agents exchange intermediate states over a local communication bus to review, critique, and approve drafts.
6. **Final Synthesis**: Merges individual sub-agent drafts into a compiled report streamed in raw Markdown.

---

## Technology Stack

The project is built using a modern, developer-focused stack designed for high-performance state transitions:

* **React 19 & TypeScript**: Provides a robust, type-safe foundations for the component architecture.
* **Vite**: Offers fast hot-module replacement and optimal production bundle compilation.
* **Zustand**: Manages simulator states, play/pause delays, and CLI output streams with fine-grained performance controls.
* **Tailwind CSS v4**: Declares color tokens and custom animations directly in CSS for an integrated design pipeline.
* **Monaco Editor**: Renders copyable Python code templates using the VS Code highlighting engine.

---

## Architectural Philosophy

This simulator is designed with a warm, editorial layout inspired by literary publications. The main interface features:

* **Pacing Rhythm**: Alternates between light warm-cream canvas sections and dark navy product panels (mockups, terminals, and code blocks) to guide the reader.
* **Monospace CLI console**: Displays timestamped logs for real-time visibility into the orchestrator logic.
* **SVG Graph Flowchart**: Uses dynamic SVG rendering with active border animations to show active nodes and data transitions.
* **Monaco Code Tabs**: Embeds full code templates for LangGraph and CrewAI directly inside the reference panel.

---

## Getting Started

Follow these steps to run the application locally:

### 1. Clone the repository
Ensure you copy the repository to your local directory:
```bash
git clone https://github.com/iamarifalam/Multi-Agent-Orchestrator-Simulator.git
cd Multi-Agent-Orchestrator-Simulator
```

### 2. Install dependencies
Install the required packages using npm:
```bash
npm install
```

### 3. Run the development server
Start Vite locally:
```bash
npm run dev
```

### 4. Build for production
Compile the static build files:
```bash
npm run build
```
The compiled assets will be output in the `dist` folder.

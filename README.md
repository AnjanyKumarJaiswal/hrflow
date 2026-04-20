# HRFlow - Visual HR Workflow Designer

A premium, production-ready HR Workflow Designer built with **Next.js 16**, **React Flow**, **Zustand**, and **TypeScript**. Design, configure, and simulate complex HR workflows visually.

![HRFlow Preview](./public/images/project-view.png)

---

## Getting Started

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Architecture

```
hrflow/
├── app/                    # Next.js App Router
│   ├── globals.css         # Design system tokens, React Flow overrides
│   ├── layout.tsx          # Root layout with metadata
│   └── page.tsx            # Main application entry — assembles all panels
│
├── components/
│   ├── canvas/
│   │   └── WorkflowCanvas.tsx   # React Flow canvas (drag-drop, node types, events)
│   ├── nodes/
│   │   ├── StartEndNodes.tsx    # Start & End custom node components
│   │   ├── TaskNode.tsx         # Task node with assignee/due date chips
│   │   ├── ApprovalNode.tsx     # Approval node with role & threshold badges
│   │   └── AutomatedNode.tsx    # Automated step node with action badge
│   ├── panels/
│   │   ├── NodeFormPanel.tsx    # Slide-in config panel for selected nodes
│   │   └── SandboxPanel.tsx     # Workflow simulation/testing modal
│   ├── sidebar/
│   │   └── NodeSidebar.tsx      # Drag-and-drop node palette + templates
│   └── layout/
│       └── TopBar.tsx           # Editable workflow name, stats, actions
│
├── lib/
│   ├── api/
│   │   └── mockApi.ts       # Mock API layer (automations, validate, simulate)
│   └── store/
│       └── workflowStore.ts # Zustand global state (nodes, edges, UI state)
│
└── types/
    └── workflow.ts          # TypeScript interfaces (NodeData, SimulationLog, etc.)
```

---

## Features

### 1. Workflow Canvas (React Flow)

- **5 Custom Node Types**: Start, Task, Approval, Automated Step, End
- **Drag-and-drop** nodes from the sidebar onto the canvas
- **Connect nodes** with animated dashed edges
- **Select nodes** to open the configuration form panel
- **Delete** nodes and edges via keyboard (Backspace/Delete) or the panel button
- **MiniMap** with per-type color coding
- **Controls** (zoom in/out, fit view, lock)

### 2. Node Configuration Forms

Clicking any node opens a **slide-in panel** with type-specific form fields:

| Node Type | Fields |
|-----------|--------|
| **Start** | Title, optional metadata |
| **Task** | Title, Description, Assignee (select), Due Date, Custom Fields (dynamic key-value) |
| **Approval** | Title, Approver Role (Manager/HRBP/Director/VP/Legal/Finance), Auto-approve threshold (days) |
| **Automated Step** | Title, Action (fetched from mock API), Dynamic action parameters |
| **End** | Title, End Message (textarea), Summary Flag (toggle) |

All changes reflect **instantly** on the canvas node (live preview).

### 3. Mock API Layer (`/lib/api/mockApi.ts`)

Simulates backend endpoints:

**`GET /automations` -> `getAutomations()`**  
Returns 6 automation actions: `send_email`, `generate_doc`, `update_record`, `trigger_webhook`, `slack_notification`, `schedule_meeting`. Each has typed parameter schemas.

**`POST /simulate` -> `simulateWorkflow(payload)`**  
Accepts a workflow JSON and returns a step-by-step execution log. Uses **topological sort** (BFS/Kahn's algorithm) to traverse nodes in dependency order. Each log entry contains: node type, label, status, message, timestamp, and duration.

**Validation -> `validateWorkflow(payload)`**  
Validates graph structure:
- [x] Must have at least one Start node
- [x] Must have at least one End node
- [!] Warns if multiple Start nodes exist
- [!] Warns about orphan (disconnected) nodes
- [x] Detects cycles using DFS + recursion stack

### 4. Workflow Testing / Sandbox Panel

- Opens as a **modal overlay** via the "Test Workflow" button
- Runs validation first — shows blocking errors before simulating
- Displays a **step-by-step timeline** with:
  - Color-coded node type labels
  - Status icons (success, error)
  - Execution timestamps
  - Duration per step (ms)
  - Success/Error counts in the header
- Staggered CSS animations for each log entry

### 5. Templates & Quick Start

The sidebar includes a **Templates** tab with:
- **Employee Onboarding** — 5-node flow (Start -> Collect Docs -> Send Email -> Manager Approval -> End)
- **Leave Approval** — 5-node flow (Start -> Manager Review -> Update Balance -> Notify -> End)
- **Clear Canvas** — resets the workflow

---

## Design System

All design tokens are defined in `app/globals.css` as CSS custom properties:

- **Colors**: Dark navy base (`#0a0d14`), with per-type accent colors
  - Start: `#10b981` (emerald)
  - Task: `#6366f1` (indigo)
  - Approval: `#f59e0b` (amber)
  - Automated: `#0ea5e9` (sky)
  - End: `#f43f5e` (rose)
- **Typography**: Inter (UI) + JetBrains Mono (code)
- **Animations**: `fadeInUp`, `slideInRight`, CSS keyframe animations
- **Glassmorphism**: `backdrop-filter: blur(12px)` for overlays

---

## State Management (Zustand)

The `useWorkflowStore` manages:

| State | Description |
|-------|-------------|
| `nodes / edges` | React Flow graph state |
| `selectedNodeId` | Which node's form is open |
| `isPanelOpen` | Toggle for the config panel |
| `isSimulating` | Loading state during simulation |
| `simulationLogs` | Execution results from mock API |
| `isSandboxOpen` | Toggle for the sandbox modal |
| `workflowName` | Editable in the TopBar |
| `isDirty` | Unsaved changes indicator |

---

## Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 16.2.4 | App framework (App Router) |
| React | 19.2.4 | UI library |
| @xyflow/react | 12.x | Workflow canvas |
| Zustand | 5.x | Global state management |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 4.x | Utility classes |
| Lucide React | 1.x | Icon library |
| uuid | 14.x | Unique node IDs |
| pnpm | 10.x | Package manager |

---

## Design Decisions

1. **Client-side only canvas**: React Flow requires `window` access, so the canvas is lazy-loaded with `dynamic(() => ..., { ssr: false })`.

2. **Topological sort for simulation**: The mock `simulateWorkflow` uses Kahn's algorithm (BFS in-degree reduction) to traverse nodes in the correct execution order, handling any DAG shape the user builds.

3. **Cycle detection**: Uses DFS with a recursion stack rather than simple visited tracking, correctly identifying back edges in directed graphs.

4. **Zustand over Context**: Chosen for its minimal boilerplate and built-in devtools support, avoiding React Context prop-drilling issues for a moderately complex state tree.

5. **CSS custom properties for design tokens**: Allows runtime theme consistency across React Flow internal styles (which require `!important` overrides) and component inline styles.

6. **Inline styles for nodes**: Custom React Flow nodes use inline styles (not Tailwind) to avoid specificity conflicts with React Flow's own stylesheet.

---

## Assumptions

- The mock API simulates network latency (300-600ms delays) to provide a realistic async UX.
- The `POST /simulate` endpoint performs validation before execution; blocking errors prevent simulation.
- Workflows are session-persisted (in-memory via Zustand). Persistence to localStorage or a backend is not implemented but is straightforward to add via Zustand middleware.
- Multi-branch/conditional workflows (e.g., approval -> approved/rejected paths) are supported by the canvas connection model but the simulation walks in topological order without branching logic.

---

*Built for the HRFlow Frontend Assignment — demonstrating deep React + React Flow proficiency, modular architecture, and premium UI design.*

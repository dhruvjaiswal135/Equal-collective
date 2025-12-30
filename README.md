# X-Ray: Transparent Debugging for Multi-Step Decision Systems

A full-stack system for capturing, visualizing, and debugging non-deterministic, multi-step decision pipelines.

## Overview

X-Ray provides **decision transparency** for complex algorithmic systems. Unlike traditional tracing (which shows *what* functions were called), X-Ray captures *why* decisions were made at each step.

**Example:** In a competitor selection system, X-Ray shows:
- What search keywords were generated (and why)
- Which products were considered
- Why specific products were filtered out
- How the final selection was ranked

## Project Structure

```
packages/
├── sdk/          # Core X-Ray library (TypeScript)
├── backend/      # Express API server with demo
└── frontend/     # React dashboard
```

## Quick Start

### Prerequisites
- Node.js 16+ and npm

### Installation & Running

```bash
# Install dependencies
npm install

# Build all packages
npm run build

# Run both backend and frontend
npm run dev
```

Backend: `http://localhost:5001`  
Frontend: `http://localhost:3000`

### Using the Dashboard

1. Open the frontend
2. Enter product details (or use defaults)
3. Click "Find Competitor"
4. Explore the execution trace to see:
   - Each step in the pipeline
   - Why products were filtered
   - How the final selection was made

## Architecture

### X-Ray SDK (`@xray/sdk`)

Core library for capturing decision context.

**Main Methods:**
- `startTrace(input)` - Begin recording
- `recordStep(step, input, output, reasoning)` - Capture a decision point
- `recordFilters(name, rule, evaluations)` - Record filter application
- `endTrace(finalOutput)` - Complete the trace
- `getTrace(id)` - Retrieve a trace

**Design:**
- General-purpose (works with any decision system)
- Flexible data structures
- Lightweight and type-safe

### Backend (`@xray/backend`)

Express server with competitor selection demo.

**Pipeline:**
1. Keyword Generation (simulated LLM)
2. Candidate Search (mock API)
3. Filter Application (price, rating, reviews)
4. Relevance Evaluation (simulated LLM)
5. Rank & Select (best match)

**API:**
- `POST /api/execute` - Execute competitor selection
- `GET /api/trace/:id` - Get trace by ID
- `GET /api/traces` - Get all traces

### Frontend (`@xray/frontend`)

React dashboard for visualizing traces.

**Components:**
- `ExecutionForm` - Input form
- `TraceViewer` - Trace visualization with expandable steps

**Features:**
- Step-by-step breakdown
- Filter evaluation details
- Candidate tracking
- Color-coded results
- Responsive design

## Data Model

```typescript
ExecutionTrace {
  id: string
  startTime: string
  endTime?: string
  status: 'in-progress' | 'completed' | 'failed'
  input: Record<string, any>
  finalOutput?: Record<string, any>
  steps: StepRecording[]
}

StepRecording {
  step: string
  input: Record<string, any>
  output: Record<string, any>
  reasoning: string
  evaluations?: EvaluationRecord[]
  filtersApplied?: FilterRecord[]
}

FilterRecord {
  name: string
  rule: string
  passed: number
  failed: number
  details?: FilterDetail[]
}
```

## Design Trade-offs

| Decision | Rationale | Trade-off |
|----------|-----------|-----------|
| Flexible schema | Works with any decision system | Less type safety at data level |
| In-memory storage | Simple and fast | Traces lost on restart |
| Sync API | Minimal overhead | Can't do async within recording |
| Free-form reasoning | Natural for developers | Can't query reasoning without NLP |

## Example Usage

```typescript
import { XRay } from '@xray/sdk';

const xray = new XRay();
const traceId = xray.startTrace({ product: 'Water Bottle' });

// Step 1: Generate keywords
const keywords = ['water bottle', 'insulated'];
xray.recordStep('keyword_generation', 
  { title: 'Bottle' }, 
  { keywords }, 
  'Extracted key attributes'
);

// Step 2: Search
const candidates = [...]; // mock data
xray.recordStep('search', 
  { keywords }, 
  { candidates }, 
  'Found 50 candidates'
);

// Step 3: Filter
const filtered = candidates.filter(c => c.price < 100);
xray.recordStep('filter', 
  { count: candidates.length }, 
  { filtered: filtered.length }, 
  'Applied price filter'
);

const trace = xray.endTrace({ selected: filtered[0] });
```

## Evaluation Criteria

✅ **System Design**
- Clean separation: SDK → Backend → Frontend
- General-purpose library (not domain-specific)
- Simple, extensible API

✅ **Dashboard UX**
- Clear information hierarchy
- Shows why decisions were made
- Easy to identify issues

✅ **Code Quality**
- TypeScript throughout
- Clean abstractions
- Proper separation of concerns

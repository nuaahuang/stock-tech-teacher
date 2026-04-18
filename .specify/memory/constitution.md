<!--
Sync Impact Report
- Version change: N/A -> 1.0.0
- Modified principles:
  - [PRINCIPLE_1_NAME] -> I. Performance-First Financial Rendering
  - [PRINCIPLE_2_NAME] -> II. Data Authenticity and Neutrality
  - [PRINCIPLE_3_NAME] -> III. Teaching-First Experience Design
  - [PRINCIPLE_4_NAME] -> IV. Deterministic Chart Lifecycle and Memory Safety
  - [PRINCIPLE_5_NAME] -> V. Type Safety, Telemetry, and Error Boundaries
- Added sections:
  - Technical Architecture Constraints
  - Project Structure and Delivery Workflow
- Removed sections:
  - None
- Templates requiring updates:
  - ✅ updated: .specify/templates/plan-template.md
  - ✅ updated: .specify/templates/spec-template.md
  - ✅ updated: .specify/templates/tasks-template.md
  - ⚠ pending: .specify/templates/commands/*.md (directory not present in current project)
- Deferred TODOs:
  - TODO(RATIFICATION_DATE): original ratification date was not provided
-->
# Financial Visualization Teaching Tool Constitution

## Core Principles

### I. Performance-First Financial Rendering
All chart interactions MUST sustain 60 FPS under normal operation. The system MUST
render 50,000 candlesticks with initial chart readiness under 50ms in optimized
benchmark scenarios and under 100ms for 10,000 bars in baseline scenarios.
Implementations MUST use viewport-based rendering and MUST NOT render full history
eagerly when only a subset is visible.

Rationale: Learners can only build chart intuition when scrolling, zooming, and
crosshair movement remain smooth and deterministic.

### II. Data Authenticity and Neutrality
Teaching data and real-time market data MUST be logically isolated. Any teaching or
simulated dataset MUST display the watermark text "模拟数据，仅供教学使用". Product
language MUST remain neutral and MUST NOT use promotional or investment-guidance
phrasing such as "推荐", "买入", or "必涨". Use neutral phrases such as "案例展示" and
"历史模拟".

Rationale: The tool teaches interpretation skills, not investment advice.

### III. Teaching-First Experience Design
The interface MUST support progressive complexity with switchable beginner and expert
modes. Learning-critical interactions MUST include explicit visual focus guidance,
including highlight transitions, contrast emphasis, or zoom focus.

Rationale: Different user maturity levels require different cognitive load and
interaction density.

### IV. Deterministic Chart Lifecycle and Memory Safety
TradingView Lightweight Charts instances MUST be managed through Vue refs and cleaned
on component unmount. Direct DOM manipulation for chart mounting is prohibited.
Batch data updates MUST use `setData` for full-series refreshes; per-item update loops
for bulk refresh are prohibited. Chart options and heavyweight static objects SHOULD
use `markRaw` to avoid unnecessary proxy overhead.

Rationale: Deterministic lifecycle and memory release are required to prevent leaks
and preserve frame stability during long sessions.

### V. Type Safety, Telemetry, and Error Boundaries
TypeScript strictness MUST remain enabled (`strict`, `exactOptionalPropertyTypes`,
`noUncheckedIndexedAccess`). Financial domain types MUST be explicit and SHOULD use
branded types for semantically distinct numeric values. The runtime MUST include
performance marks for chart initialization, data loading, and frame updates, and MUST
implement chart-level error boundaries with exception capture for observability.

Rationale: Teaching credibility depends on predictable behavior, diagnosable failures,
and compile-time correctness guarantees.

## Technical Architecture Constraints

- Mandatory stack:
  - Vue 3.4+ with Composition API and `<script setup>`
  - Vite 5.x
  - TradingView Lightweight Charts 4.x
  - Pinia 2.x
  - TypeScript 5.x
  - UnoCSS with custom design system (third-party UI libraries prohibited)
- Compliance red lines:
  - All chart views MUST include watermark text: "模拟数据，仅供教学使用"
  - UI MUST include persistent risk notice: "市场有风险，投资需谨慎"
  - Real-money trading interfaces and real-fund account connectivity are prohibited
  - Teaching cases MUST pass manual content review before release
- Performance baselines:
  - First load under 2s (Lighthouse)
  - Interaction latency under 50ms (DevTools)
  - Memory growth under 50MB/hour (Memory Profiler)
  - Scrolling smoothness at 60 FPS (FPS Meter)

## Project Structure and Delivery Workflow

- Source layout SHOULD follow:
  - `src/core/charts`, `src/core/indicators`, `src/core/data`
  - `src/components/charts`, `src/components/controls`, `src/components/learning`
  - `src/stores`
  - `src/styles/themes`, `src/styles/charts`
- Branch naming MUST reflect intent:
  - `feat/<topic>`, `fix/<topic>`, `perf/<topic>`
- Commit messages MUST use conventional, scope-aware format:
  - `feat(chart): ...`, `perf(indicators): ...`, `fix(crosshair): ...`
- Review gates MUST verify:
  - chart instance disposal and memory safety
  - large-dataset rendering performance targets
  - complete TypeScript typing for financial data paths
  - mobile touch interaction quality
  - memory leak checks under long-session usage

## Governance

This constitution is the highest-priority engineering policy for this repository.
All plans, specs, and tasks MUST include explicit constitution compliance checks.
Any pull request that violates a MUST requirement is non-compliant and MUST be
blocked until corrected or a documented exception is ratified.

Amendment policy:
- Changes require a documented rationale, impacted artifact list, and migration notes.
- Versioning follows semantic rules:
  - MAJOR: incompatible governance changes or principle removals/redefinitions
  - MINOR: new principle/section or materially expanded guidance
  - PATCH: clarifications without behavioral governance change

Compliance review policy:
- Constitution checks are required at planning start and design completion.
- Tasks MUST include explicit work items for performance, telemetry, and compliance
  constraints when relevant to the feature scope.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE): original adoption date not provided | **Last Amended**: 2026-04-18

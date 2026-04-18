---

description: "Task list for Project Foundation Setup feature"
---

# Tasks: Project Foundation Setup

**Input**: Design documents from `/specs/001-setup-chart-foundation-project-bootstrap/`
**Prerequisites**: plan.md (complete), spec.md (complete), research.md (complete), data-model.md (complete)
**Feature Branch**: `001-setup-chart-foundation`

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `src/` at repository root
- Paths follow the plan.md structure

---

## Phase 1: Setup (Project Initialization)

**Purpose**: Initialize Vue + TypeScript + Vite project with all dependencies

### Tests for Phase 1 (OPTIONAL - only if tests requested)

> **NOTE**: Write these tests FIRST, ensure they FAIL before implementation

- [ ] T001 [P] [US1] Contract test for project initialization in tests/integration/project-init.spec.ts
- [ ] T002 [P] [US1] Contract test for build pipeline in tests/integration/build.spec.ts

### Implementation for Phase 1

- [ ] T003 [P] [US1] Initialize Vue 3 + Vite 5 + TypeScript project using `npm create vite@latest`
- [ ] T004 [P] [US1] Install dependencies: Pinia 2.x, UnoCSS, TradingView Lightweight Charts 4.x
- [ ] T005 [P] [US1] Configure TypeScript strict mode in tsconfig.json
- [ ] T006 [P] [US1] Configure UnoCSS with presetUno and presetAttributify in uno.config.ts
- [ ] T007 [P] [US1] Configure Vite with build optimizations (splitChunks, minify, sourcemap) in vite.config.ts
- [ ] T008 [US1] Add constitution compliance scaffolding (watermark placeholder, risk disclaimer component, neutral-copy guardrails)

**Checkpoint**: Project initialized - dependency installation complete and build succeeds

---

## Phase 2: Foundational (Core Architecture)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T009 [P] [US2] Create src/core/charts/types.ts with ChartConfig, CandlestickData, IndicatorData types
- [ ] T010 [P] [US2] Create src/core/charts/factory.ts with chart instance creation utilities
- [ ] T011 [P] [US2] Create src/core/charts/manager.ts with chart lifecycle management (add, remove, cleanup)
- [ ] T012 [P] [US2] Create src/core/data/generator.ts with mock market data generation utilities
- [ ] T013 [P] [US2] Create src/core/data/normalizer.ts with data transformation functions
- [ ] T014 [P] [US2] Create src/core/data/validator.ts with data validation utilities
- [ ] T015 [P] [US2] Create src/core/indicators/calculator.ts with indicator calculation base
- [ ] T016 [P] [US2] Create src/core/indicators/ma.ts with Moving Average indicator
- [ ] T017 [P] [US2] Create src/core/indicators/macd.ts with MACD indicator
- [ ] T018 [US2] Configure Pinia stores directory and base store structure
- [ ] T019 [US2] Create src/stores/chart.store.ts with chart state management
- [ ] T020 [US2] Create src/stores/player.store.ts with playback control state
- [ ] T021 [US2] Create src/stores/learning.store.ts with learning progress state

**Checkpoint**: Foundation ready - core modules and stores implemented, user story implementation can begin

---

## Phase 3: User Story 1 - 快速完成项目初始化 (Priority: P1) 🎯 MVP

**Goal**: Project initialization complete with working build pipeline

**Independent Test**: Run `npm run build` and `npm run type-check` successfully

### Implementation for User Story 1

- [ ] T022 [P] [US1] Verify package.json has correct scripts (dev, build, type-check, lint)
- [ ] T023 [US1] Run initial build to verify all configurations work together
- [ ] T024 [US1] Verify TypeScript type checking passes with zero errors
- [ ] T025 [US1] Verify directory structure matches plan.md specification

**Checkpoint**: User Story 1 complete - project builds successfully, type-check passes, structure validated

---

## Phase 4: User Story 2 - 建立图表教学基础能力 (Priority: P2)

**Goal**: Basic chart rendering capability with styling system

**Independent Test**: Create a basic chart page that renders sample market data with theme support

### Implementation for User Story 2

- [ ] T026 [P] [US2] Create src/components/charts/KLineChart.vue component
- [ ] T027 [P] [US2] Create src/components/charts/IndicatorPane.vue component
- [ ] T028 [P] [US2] Create src/components/charts/TimeFrameBar.vue component
- [ ] T029 [P] [US2] Create src/components/controls/ParameterSlider.vue component
- [ ] T030 [P] [US2] Create src/components/controls/PlaybackController.vue component
- [ ] T031 [P] [US2] Create src/styles/charts/kline.css with K-line styling
- [ ] T032 [P] [US2] Create src/styles/charts/indicators.css with indicator styling
- [ ] T033 [P] [US2] Create src/styles/themes/dark.json theme configuration
- [ ] T034 [P] [US2] Create src/styles/themes/light.json theme configuration
- [ ] T035 [US2] Integrate chart components with store state management
- [ ] T036 [US2] Add simulation watermark: "模拟数据，仅供教学使用"
- [ ] T037 [US2] Add risk disclaimer: "市场有风险，投资需谨慎"
- [ ] T038 [US2] Create example page src/App.vue with basic chart rendering

**Checkpoint**: User Story 2 complete - chart components render sample data with styling system working

---

## Phase 5: User Story 3 - 保障后续规模化开发 (Priority: P3)

**Goal**: Clear directory conventions and build optimization for team scaling

**Independent Test**: Team member can add a new module following conventions, build remains fast

### Implementation for User Story 3

- [ ] T039 [P] [US3] Create src/components/learning/CaseStudy.vue component
- [ ] T040 [P] [US3] Create src/components/learning/StepByStepGuide.vue component
- [ ] T041 [US3] Add performance instrumentation marks for critical render paths
- [ ] T042 [US3] Verify build performance meets SC-002 (< 120s first build)
- [ ] T043 [US3] Document directory conventions in README.md for team reference
- [ ] T044 [US3] Run integration test for chart-bootstrap.spec.ts
- [ ] T045 [US3] Run unit tests for chart-manager.spec.ts and data-normalizer.spec.ts

**Checkpoint**: User Story 3 complete - directory conventions established, build optimized, tests passing

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final validations and documentation

- [ ] T046 [P] Update root README.md with project overview and quickstart instructions
- [ ] T047 [P] Create quickstart.md validation checklist per spec/quickstart.md
- [ ] T048 Constitution compliance review (watermark, disclaimer, neutral copy, feature boundaries)
- [ ] T049 Security hardening check (no实盘交易能力, no真实资金账户)
- [ ] T050 Final build verification and performance baseline check

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies - starts immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 completion - BLOCKS all user stories
- **Phases 3-5 (User Stories)**: Depend on Phase 2 completion
  - User stories can proceed in parallel if team capacity allows
- **Phase 6 (Polish)**: Depends on all desired user stories being complete

### Within Each User Story

- Tests MUST be written and FAIL before implementation (if tests included)
- Core modules before services
- Services before endpoints/components
- Story complete before moving to next priority

### Parallel Opportunities

- All Phase 1 tasks marked [P] can run in parallel
- All Phase 2 tasks marked [P] can run in parallel
- Once Phase 2 completes, US2 and US3 can proceed in parallel
- All tests marked [P] can run in parallel

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- SC-001: Team should complete initialization in 20 minutes
- SC-002: First build should complete in 120 seconds
- SC-003: 90% of new modules should pass directory convention checks
- SC-004: Deliver at least 1 demo-able basic chart teaching page within 1 workday

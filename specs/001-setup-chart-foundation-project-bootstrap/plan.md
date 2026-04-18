# Implementation Plan: Project Foundation Setup

**Branch**: `001-setup-chart-foundation` | **Date**: 2026-04-18 | **Spec**: `specs/001-setup-chart-foundation-project-bootstrap/spec.md`  
**Input**: Feature specification from `/specs/001-setup-chart-foundation-project-bootstrap/spec.md`

## Summary

建立一个面向金融可视化教学的前端项目基线：完成 TypeScript + Vue + Vite 初始化，接入 UnoCSS 与 TradingView Lightweight Charts，落地宪法约束的目录结构、性能埋点与合规占位能力，确保团队可在统一工程规范下进入功能开发阶段。

## Technical Context

**Language/Version**: TypeScript 5.x, Vue 3.4+ (`<script setup>`)  
**Primary Dependencies**: Vite 5.x, Pinia 2.x, TradingView Lightweight Charts 4.x, UnoCSS  
**Storage**: N/A（前端初始化阶段不引入持久化存储）  
**Testing**: Vitest + Vue Test Utils + Playwright（基础烟测）  
**Target Platform**: 现代桌面浏览器（Chrome/Edge/Safari 最新两个主版本）  
**Project Type**: 单体前端 Web 应用  
**Performance Goals**: 首屏 <2s；1万条数据图表初始渲染 <100ms；交互延迟 <50ms；60 FPS  
**Constraints**: 禁用第三方 UI 组件库；必须保留模拟数据水印与风险提示；禁止任何实盘交易能力  
**Scale/Scope**: 初始化阶段完成工程骨架、样例图表与构建优化，不含完整业务页面

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] Performance-first rendering validated (60 FPS target, viewport rendering strategy, baseline latency goals defined)
- [x] Data authenticity and neutral wording enforced (simulation watermark + no investment-guidance language)
- [x] Teaching-first UX mode strategy documented (beginner/expert complexity split + focus guidance cues)
- [x] Chart lifecycle safety defined (ref-managed instances, unmount cleanup, bulk updates via `setData`)
- [x] Type safety + observability plan defined (strict TypeScript, performance marks, chart error boundary)
- [x] Mandatory stack aligned (Vue 3.4+, Vite 5.x, Lightweight Charts 4.x, Pinia 2.x, TypeScript 5.x, UnoCSS)

## Project Structure

### Documentation (this feature)

```text
specs/001-setup-chart-foundation-project-bootstrap/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── ui-contract.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── core/
│   ├── charts/
│   │   ├── factory.ts
│   │   ├── manager.ts
│   │   └── types.ts
│   ├── data/
│   │   ├── generator.ts
│   │   ├── normalizer.ts
│   │   └── validator.ts
│   └── indicators/
│       ├── calculator.ts
│       ├── ma.ts
│       └── macd.ts
├── components/
│   ├── charts/
│   │   ├── KLineChart.vue
│   │   ├── IndicatorPane.vue
│   │   └── TimeFrameBar.vue
│   ├── controls/
│   │   ├── ParameterSlider.vue
│   │   └── PlaybackController.vue
│   └── learning/
│       ├── CaseStudy.vue
│       └── StepByStepGuide.vue
├── stores/
│   ├── chart.store.ts
│   ├── learning.store.ts
│   └── player.store.ts
├── styles/
│   ├── charts/
│   │   ├── indicators.css
│   │   └── kline.css
│   └── themes/
│       ├── dark.json
│       └── light.json
├── App.vue
└── main.ts

tests/
├── integration/
│   └── chart-bootstrap.spec.ts
└── unit/
    ├── chart-manager.spec.ts
    └── data-normalizer.spec.ts
```

**Structure Decision**: 采用单体前端结构，按 `core/components/stores/styles` 分层，直接与宪法规定目录对齐，减少初始化后目录迁移成本。

## Phase 0: Research Plan

1. 选型验证 Vue 3.4 + Vite 5 + UnoCSS 在金融图表场景下的组合实践。
2. 明确 Lightweight Charts 4.x 初始化、批量更新和销毁最佳实践。
3. 梳理 Vite 构建优化的最小可行配置（依赖预构建、代码分包、source map 策略）。
4. 定义初始化阶段可执行的性能埋点方案与验收口径。

## Phase 1: Design Plan

1. 输出初始化阶段的数据模型与配置实体定义。
2. 输出 UI/模块接口契约（图表组件 props、状态存储边界、样式主题约束）。
3. 制定快速启动与验收步骤，覆盖本地开发、构建与基础性能验证。
4. 二次检查宪法门禁，确认无偏离后进入 `/speckit.tasks`。

## Complexity Tracking

当前无宪法违规项，无需复杂度豁免记录。

# Data Model: Project Foundation Setup

## Entity: ProjectScaffold
- **Description**: 初始化后生成的工程骨架信息与约束集合。
- **Fields**:
  - `framework`: string (`vue`)
  - `language`: string (`typescript`)
  - `buildTool`: string (`vite`)
  - `styleEngine`: string (`unocss`)
  - `createdAt`: ISO datetime
  - `version`: string
- **Validation Rules**:
  - `framework`, `language`, `buildTool`, `styleEngine` 必须与宪法技术栈一致。
  - 任一字段缺失视为初始化不完整。

## Entity: ChartBootstrapConfig
- **Description**: 图表基础能力配置，用于样例图表初始化与后续复用。
- **Fields**:
  - `theme`: enum(`dark`, `light`)
  - `width`: number
  - `height`: number
  - `watermarkText`: string
  - `showRiskDisclaimer`: boolean
  - `performanceMarksEnabled`: boolean
- **Validation Rules**:
  - `watermarkText` 必须为 `"模拟数据，仅供教学使用"`。
  - `showRiskDisclaimer` 必须为 `true`。
  - `width`、`height` 必须为正数且满足最小可视尺寸。

## Entity: BuildProfile
- **Description**: 构建优化与输出策略配置。
- **Fields**:
  - `minify`: boolean
  - `sourcemap`: boolean
  - `splitChunks`: boolean
  - `target`: string
  - `assetInlineLimit`: number
- **Validation Rules**:
  - 生产构建必须启用代码压缩。
  - 分包策略必须开启以满足初始加载目标。

## Entity: PerformanceBaseline
- **Description**: 项目初始化后需满足的基础性能指标。
- **Fields**:
  - `firstLoadSeconds`: number
  - `initialRenderMs`: number
  - `interactionLatencyMs`: number
  - `targetFps`: number
- **Validation Rules**:
  - `firstLoadSeconds <= 2`
  - `initialRenderMs <= 100` (1万条数据基线)
  - `interactionLatencyMs <= 50`
  - `targetFps = 60`

## Relationships
- `ProjectScaffold` 1:1 `BuildProfile`
- `ProjectScaffold` 1:1 `ChartBootstrapConfig`
- `ProjectScaffold` 1:1 `PerformanceBaseline`

## State Transitions
1. `draft` -> `initialized`: 工程与依赖创建完成。
2. `initialized` -> `validated`: 通过类型检查、构建检查、目录校验。
3. `validated` -> `ready-for-tasks`: 满足性能与合规基线，可进入任务拆分阶段。

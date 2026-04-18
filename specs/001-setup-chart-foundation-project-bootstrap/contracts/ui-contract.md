# UI Contract: Bootstrap Foundation

## Scope
定义初始化阶段必须提供的 UI 与模块契约，供后续实现和测试对齐。

## Component Contract: `KLineChart`

### Props
- `data`: `CandlestickData[]`（必填）
- `options`: `DeepPartial<ChartOptions>`（可选）
- `mode`: `"beginner" | "expert"`（默认 `beginner`）

### Events
- `crosshair-move`: `{ time, price, seriesData }`
- `visible-range-change`: `{ from, to }`
- `chart-error`: `{ message, code? }`

### Behavioral Requirements
- 组件挂载时创建图表实例；卸载时必须调用实例销毁。
- 批量数据刷新必须走 `setData`。
- 当 `mode=beginner` 时默认隐藏非核心指标图层。

## Store Contract: `chart.store`

### State
- `activeTimeframe`: string
- `mode`: `"beginner" | "expert"`
- `renderMetrics`: `{ initMs: number; fps: number; latencyMs: number }`

### Actions
- `setMode(mode)`
- `setTimeframe(timeframe)`
- `recordMetric(key, value)`

## Compliance Contract
- 页面必须渲染固定水印：`模拟数据，仅供教学使用`
- 页面底部必须显示：`市场有风险，投资需谨慎`
- 禁止出现交易指令型按钮或文案（买入/卖出/下单）

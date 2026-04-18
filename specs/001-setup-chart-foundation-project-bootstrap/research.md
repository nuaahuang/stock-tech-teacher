# Research: Project Foundation Setup

## Decision 1: Use Vite as build foundation (not Vue CLI)
- **Decision**: 使用 `Vite 5.x` 作为初始化与构建工具链，配合 Vue 3.4 + TypeScript。
- **Rationale**: 规格目标强调构建效率和可扩展性，Vite 在冷启动、HMR 与构建可配置性上更适合高频迭代的前端教学项目。
- **Alternatives considered**:
  - Vue CLI：生态成熟，但默认链路偏重，构建优化与现代插件体验不如 Vite。
  - Webpack 手工配置：灵活但初始化复杂度高，不适合当前“快速落地骨架”的目标。

## Decision 2: Lightweight Charts integration pattern
- **Decision**: 图表实例由 `ref` 托管，初始化与销毁在组件生命周期中处理，批量数据刷新统一使用 `setData`。
- **Rationale**: 与宪法中“实例管理、内存安全、批量更新”要求一致，可降低内存泄漏和帧率抖动风险。
- **Alternatives considered**:
  - 直接 DOM 操作挂载：违背组件化与可维护性要求。
  - 高频逐条 `update`：在批量回放场景中容易产生性能退化。

## Decision 3: Styling system with UnoCSS + custom tokens
- **Decision**: 使用 UnoCSS 原子化方案，并在 `styles/themes` 维护项目主题 token。
- **Rationale**: 满足“禁止第三方 UI 库”的约束，同时保持样式扩展速度与一致性。
- **Alternatives considered**:
  - Tailwind CSS：不符合当前宪法中指定 UnoCSS 的约束。
  - 纯手写 BEM：一致性可控但开发速度和可组合性不足。

## Decision 4: Build optimization baseline
- **Decision**: 初始化阶段启用依赖预构建、按需分包、生产环境 source map 控制、静态资源缓存策略。
- **Rationale**: 可在不引入复杂基础设施前提下，直接支撑首屏与构建时间指标。
- **Alternatives considered**:
  - 零优化默认配置：短期可跑通，但无法保证后续性能基线。
  - 过早引入复杂 SSR/多仓打包：超出本阶段范围。

## Decision 5: Observability and compliance hooks from day one
- **Decision**: 在骨架阶段即接入 `performance.mark` 关键埋点、全局错误捕获边界、固定水印与风险提示位。
- **Rationale**: 将合规和可观测性前置，可避免后续返工并保证教学场景可信性。
- **Alternatives considered**:
  - 后置补齐：实现快，但容易遗漏并导致跨模块改造成本上升。

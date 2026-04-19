# Implementation Plan: MACD 指标教学页面

**Branch**: `003-macd-indicator-teaching` | **Date**: 2026-04-18 | **Spec**: `/specs/003-macd-indicator-teaching/spec.md`
**Input**: Feature specification from `/specs/003-macd-indicator-teaching/spec.md`

## Summary

构建 MACD 指标深度教学页面，包含理论讲解、动态动画演示、7个实战案例教学和交互式学习体验。核心功能包括：MACD指标计算与可视化、动画播放系统、特征点标注、案例库浏览、子指标开关控制。

**技术方案**：
- 使用 TradingView Lightweight Charts 4.x 渲染 K 线和 MACD 指标
- 基于 Vue 3.4 Composition API 构建响应式组件
- 使用 Pinia 管理动画播放状态和案例数据
- 实现自定义动画引擎支持逐帧播放和单步控制
- 生成符合教学要求的模拟数据

## Technical Context

**Language/Version**: TypeScript 5.x, Vue 3.4+, Vite 5.x  
**Primary Dependencies**: TradingView Lightweight Charts 4.x, Pinia 2.x, UnoCSS, @iconify/vue  
**Storage**: 静态 JSON 文件存储案例数据  
**Testing**: Vitest, Vue Test Utils, Playwright（E2E）  
**Target Platform**: 现代浏览器（Chrome 90+, Firefox 88+, Safari 14+）  
**Project Type**: 单页 Web 应用（SPA），金融教学工具  
**Performance Goals**: 图表渲染 < 100ms，动画播放 ≥ 30 FPS，案例切换 < 300ms  
**Performance Test Environment**: M1 MacBook Pro + Chrome 最新版  
**Constraints**: 严格遵循宪法 v1.0，所有模拟数据必须标注水印（图表右下角），无未来函数  
**Scale/Scope**: 7个教学案例（可分批实现，MVP阶段先实现标准金叉案例），每个案例60-120根K线  
**Responsive Breakpoints**: 移动端 <768px，平板端 768-1199px，桌面端 ≥1200px  
**Accessibility**: 符合 WCAG 2.1 AA 标准  
**Error Handling**: 网络错误降级到本地缓存数据  
**Browser Support**: 仅支持现代浏览器（Chrome 90+, Firefox 88+, Safari 14+）

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Performance-first rendering validated**：目标 ≥30 FPS（M1 MacBook Pro + Chrome 最新版测试），使用视口渲染策略，已定义基线延迟目标
- [x] **Data authenticity and neutral wording enforced**：所有模拟数据标注"模拟数据，仅供教学使用"（显示在图表右下角），使用中性教学语言
- [x] **Teaching-first UX mode strategy documented**：支持渐进复杂度（新手/专家模式），包含视觉焦点引导，MVP 阶段先实现标准金叉案例
- [x] **Chart lifecycle safety defined**：Vue ref 管理 TradingView 实例，组件卸载时清理，使用 `setData` 批量更新
- [x] **Type safety + observability plan defined**：启用严格 TypeScript 配置，定义性能标记和图表错误边界
- [x] **Mandatory stack aligned**：Vue 3.4+、Vite 5.x、Lightweight Charts 4.x、Pinia 2.x、TypeScript 5.x、UnoCSS
- [x] **Responsive design defined**：移动端 <768px，平板端 768-1199px，桌面端 ≥1200px
- [x] **Accessibility aligned**：符合 WCAG 2.1 AA 标准（颜色对比度 ≥4.5:1，键盘导航，屏幕阅读器支持）
- [x] **Error handling strategy defined**：网络错误降级到本地缓存数据，支持 Service Worker

## Project Structure

### Documentation (this feature)

```text
specs/003-macd-indicator-teaching/
├── plan.md              # 本文件
├── spec.md              # 需求规格说明书
├── data-model.md        # 数据模型定义
├── contracts/           # 组件契约测试
└── tasks.md             # 详细任务分解（后续生成）
```

### Source Code (repository root)

```text
src/
├── core/
│   ├── macd/
│   │   ├── calculator.ts           # MACD指标计算器
│   │   ├── dataGenerator.ts        # 模拟数据生成器
│   │   ├── animationEngine.ts      # 动画播放引擎
│   │   └── types.ts                # MACD相关类型定义
│   └── charts/
│       ├── baseChart.ts            # 基础图表封装
│       └── tradingViewAdapter.ts   # TradingView适配器
├── components/
│   ├── macd/
│   │   ├── MacdInfoPanel.vue       # 左侧信息面板
│   │   ├── MacdChartContainer.vue  # 右侧图表容器
│   │   ├── FeatureCards.vue        # 特征说明卡片
│   │   ├── CaseLibrary.vue         # 实战案例库
│   │   ├── PlayControl.vue         # 播放控制面板
│   │   ├── SubIndicatorToggle.vue  # 子指标开关
│   │   └── ParameterControl.vue    # 参数控制区
│   └── charts/
│       ├── KlineChart.vue          # K线图表组件
│       ├── MacdChart.vue           # MACD指标图表组件
│       └── CombinedChart.vue       # 价格-MACD组合图表
├── stores/
│   ├── macdStore.ts                # MACD状态管理
│   ├── animationStore.ts           # 动画播放状态
│   └── caseStore.ts                # 案例数据管理
├── composables/
│   ├── useMacdCalculation.ts       # MACD计算逻辑
│   ├── useAnimationPlayback.ts     # 动画播放控制
│   └── useChartInteraction.ts      # 图表交互逻辑
├── data/
│   └── macd/
│       ├── cases/
│       │   ├── golden-cross.json   # 标准金叉案例
│       │   ├── double-cross.json   # 二次金叉案例
│       │   ├── top-divergence.json # 顶背离案例
│       │   ├── bottom-divergence.json # 底背离案例
│       │   ├── zero-axis-support.json # 零轴支撑案例
│       │   ├── column-analysis.json # 柱体分析案例
│       │   └── failed-cross.json   # 失败金叉案例
│       └── index.json              # 案例索引
└── styles/
    └── macd/
        ├── macd-chart.css          # MACD图表样式
        └── animation-controls.css  # 动画控制样式

public/
├── data/
│   └── macd/                       # 静态案例数据（同src/data/macd/）
└── prototypes/
    └── macd-prototype.png          # MACD页面原型设计图

tests/
├── unit/
│   ├── core/
│   │   └── macd/
│   │       ├── calculator.test.ts
│   │       └── dataGenerator.test.ts
│   └── components/
│       └── macd/
│           ├── MacdChartContainer.test.ts
│           └── PlayControl.test.ts
├── integration/
│   └── macd/
│       ├── animationPlayback.test.ts
│       └── caseSwitching.test.ts
└── e2e/
    └── macd/
        ├── basicNavigation.test.ts
        └── teachingFlow.test.ts
```

**Structure Decision**：选择单项目结构，在现有股票技术教学平台项目中新增 MACD 教学模块。所有 MACD 相关代码组织在 `src/core/macd/`、`src/components/macd/`、`src/stores/` 和 `src/data/macd/` 中，便于模块化开发和维护。

## Complexity Tracking

> **无宪法检查违规项，所有要求均符合**

## 开发阶段规划

### Phase 0：研究与设计（当前阶段）
- 完成需求规格说明书（spec.md）
- 完成数据模型设计（data-model.md）
- 完成实现计划（plan.md）
- 设计组件契约（contracts/）

### Phase 1：基础架构（阻塞性前置条件）
- 搭建 MACD 核心计算模块
- 实现 TradingView Lightweight Charts 集成
- 建立状态管理架构
- 创建模拟数据生成器

### Phase 2：核心教学功能（P1 - MVP）
- 实现**标准金叉案例**的完整教学流程（MVP 核心交付物）
- 完成动画播放系统基础功能
- 实现左侧信息面板和右侧图表容器
- 支持子指标开关控制

### Phase 3：案例库扩展（P2）
- 实现剩余6个教学案例
- 完善案例库浏览和切换功能
- 增强特征点标注系统
- 优化动画播放控制

### Phase 4：高级功能与优化（P3）
- 实现新手引导和快捷键支持
- 添加多语言技术术语对照
- 性能优化和内存管理
- 响应式布局适配

### Phase 5：测试与验收
- 单元测试和集成测试覆盖
- E2E 测试验证完整教学流程
- 性能测试确保符合要求
- 宪法合规性最终验证

## 技术风险与缓解措施

| 风险 | 影响 | 缓解措施 |
|------|------|----------|
| TradingView Lightweight Charts 性能 | 动画播放卡顿 | 使用视口渲染，限制显示数据量，启用硬件加速，目标 ≥30 FPS |
| 大量数据计算阻塞主线程 | 界面无响应 | 使用 Web Worker 进行指标计算，增量更新 |
| 内存泄漏 | 长时间使用后性能下降 | 严格管理图表实例生命周期，使用弱引用 |
| 案例数据质量 | 教学效果不佳 | 建立数据验证规则，人工审核教学案例 |
| 浏览器兼容性 | 部分浏览器功能异常 | 明确支持范围（Chrome 90+, Firefox 88+, Safari 14+），不兼容浏览器显示友好提示 |
| 网络错误 | 无法加载案例数据 | 降级到本地缓存数据，使用 Service Worker 缓存静态资源 |

## 成功标准

1. **功能完整性**：7个教学案例全部正确实现，特征点明确（MVP 阶段至少实现标准金叉案例）
2. **性能达标**：图表渲染 < 100ms，动画播放 ≥ 30 FPS（M1 MacBook Pro + Chrome 最新版测试）
3. **用户体验**：新手引导清晰，操作直观，响应迅速，响应式布局适配移动端/平板端/桌面端
4. **教学效果**：每个案例的教学目标清晰达成，技术要点明确体现
5. **可访问性**：符合 WCAG 2.1 AA 标准（颜色对比度、键盘导航、屏幕阅读器支持）
6. **数据真实性**：所有模拟数据标注水印"模拟数据，仅供教学使用"（图表右下角）
7. **代码质量**：类型安全，测试覆盖，文档完整
8. **宪法合规**：完全符合宪法 v1.0 所有要求

## 后续步骤

1. 基于本计划生成详细任务分解（tasks.md）
2. 创建组件契约测试（contracts/）
3. 开始 Phase 1 基础架构开发
4. 定期进行宪法合规性检查
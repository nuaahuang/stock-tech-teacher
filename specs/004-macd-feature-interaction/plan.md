# Implementation Plan: MACD 特征点交互教学

**Branch**: `001-setup-chart-foundation` | **Date**: 2026-04-19 | **Spec**: `/specs/004-macd-feature-interaction/spec.md`
**Input**: Feature specification from `/specs/004-macd-feature-interaction/spec.md`

## Summary

扩展现有 MACD 教学功能，实现特征点的交互式学习体验。核心功能：点击特征标签跳转并高亮，悬浮显示详细说明卡片。

**技术方案**：
- 利用现有 `FeatureJumpBar` 组件扩展交互逻辑
- 在 Lightweight Charts 中添加垂直参考线系列实现高亮
- 创建 `FeatureTooltip` 组件实现悬浮卡片
- 状态管理：特征点高亮索引、Tooltip 显示状态

## Technical Context

**Language/Version**: TypeScript 5.x, Vue 3.4+, Vite 5.x  
**Primary Dependencies**: TradingView Lightweight Charts 4.x, Pinia 2.x, UnoCSS  
**Storage**: 静态 JSON 文件存储案例数据（含特征点索引）  
**Testing**: Vitest, Playwright（E2E）  
**Target Platform**: 现代浏览器（Chrome 90+, Firefox 88+, Safari 14+）  
**Performance Goals**: 跳转响应 < 100ms，Tooltip 显示 < 50ms  
**Constraints**: 高亮效果不遮挡K线信息，Tooltip 位置合理

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Performance-first rendering validated**：跳转响应时间 < 100ms，高亮渲染不卡顿
- [x] **Data authenticity and neutral wording enforced**：卡片内容使用教学语言，模拟数据标注
- [x] **Teaching-first UX mode strategy documented**：交互设计以教学效果为导向，渐进式信息展示
- [x] **Chart lifecycle safety defined**：Vue ref 管理图表实例，组件卸载时清理
- [x] **Type safety + observability plan defined**：启用严格 TypeScript 配置
- [x] **Mandatory stack aligned**：Vue 3.4+、Vite 5.x、Lightweight Charts 4.x、Pinia 2.x
- [x] **Responsive design defined**：Tooltip 定位需要考虑移动端
- [x] **Accessibility aligned**：卡片内容可访问，键盘导航支持

## Project Structure

### Documentation (this feature)

```text
specs/004-macd-feature-interaction/
├── plan.md              # 本文件
├── spec.md              # 需求规格说明书
└── tasks.md             # 详细任务分解（后续生成）
```

### Source Code (repository root)

```text
src/
├── core/
│   ├── macd/
│   │   ├── types.ts                 # FeaturePoint 接口扩展
│   │   └── dataGenerator.ts         # 特征点检测逻辑
│   └── indicators/
│       └── types.ts                 # 指标类型定义
├── components/
│   ├── charts/
│   │   └── MacdChart.vue            # 高亮渲染、跳转方法扩展
│   └── macd/
│       ├── FeatureJumpBar.vue       # 高亮状态联动
│       ├── FeatureTooltip.vue       # 新增：悬浮信息卡片
│       └── MacdChartContainer.vue   # 暴露跳转方法
└── stores/
    └── case.store.ts                # 特征点数据管理
```

## Phases & Milestones

### Phase 1: 核心基础设施
**Duration**: 1-2 hours | **Milestone**: 数据结构和检测逻辑完成

- [ ] **1.1** 扩展 `FeaturePoint` 接口，添加 `index`、`highlightStyle` 等属性
- [ ] **1.2** 在 `dataGenerator.ts` 实现特征点检测逻辑
- [ ] **1.3** 更新案例数据，包含特征点索引

### Phase 2: 图表高亮功能
**Duration**: 2-3 hours | **Milestone**: 图表高亮功能可用

- [ ] **2.1** 添加垂直参考线系列（K线图和MACD图）
- [ ] **2.2** 实现 `scrollToFeature()` 跳转方法
- [ ] **2.3** 实现 `highlightFeature()` 高亮方法
- [ ] **2.4** 实现 `clearHighlight()` 清除方法
- [ ] **2.5** 高亮状态管理（ref）

### Phase 3: 标签交互增强
**Duration**: 1-2 hours | **Milestone**: 标签点击可控制高亮

- [ ] **3.1** 在 `FeatureJumpBar` 中实现点击切换/取消高亮逻辑
- [ ] **3.2** Props 传递 `highlightIndex`
- [ ] **3.3** 在 `MacdChartContainer` 暴露跳转方法
- [ ] **3.4** 父组件状态管理

### Phase 4: 悬浮卡片
**Duration**: 2-3 hours | **Milestone**: Tooltip 功能完整

- [ ] **4.1** 创建 `FeatureTooltip.vue` 组件
- [ ] **4.2** 实现悬浮事件监听（K线区域）
- [ ] **4.3** Tooltip 定位逻辑
- [ ] **4.4** 深色/浅色主题适配

### Phase 5: 集成测试
**Duration**: 1-2 hours | **Milestone**: 所有功能联调完成

- [ ] **5.1** 端到端交互测试
- [ ] **5.2** 主题适配验证
- [ ] **5.3** 性能测试
- [ ] **5.4** 边界情况处理

## Dependencies & Blockers

**Blocked by**:
- Phase 2 依赖 Phase 1 完成（数据结构就绪）
- Phase 3 依赖 Phase 2 完成（跳转方法可用）
- Phase 4 可与 Phase 3 并行开发

**Dependencies**:
- Lightweight Charts API 熟练度
- 现有组件架构理解

## Verification

### 验收标准
- [ ] 点击"金叉"标签，图表滚动到对应K线位置
- [ ] 跳转后，垂直参考线标注特征点位置
- [ ] 再次点击同一标签，取消高亮
- [ ] 点击其他标签，切换到新的高亮点
- [ ] 鼠标悬浮到高亮点，显示详细说明卡片
- [ ] 卡片内容包含：现象、原因、交易意义、注意事项
- [ ] 鼠标移开后卡片自动关闭
- [ ] 切换案例时，特征点列表和跳转功能正常
- [ ] 深色/浅色主题下卡片样式正确适配

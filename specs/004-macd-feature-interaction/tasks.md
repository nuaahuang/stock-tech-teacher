# Task Breakdown: MACD 特征点交互教学

**Plan**: `/specs/004-macd-feature-interaction/plan.md`  
**Last Updated**: 2026-04-19

---

## Phase 1: 核心基础设施

### Task 1.1: 扩展 FeaturePoint 接口

**File**: `src/core/macd/types.ts`

**Tasks**:
- [ ] 添加 `FeaturePoint` 接口定义
  ```typescript
  interface FeaturePoint {
    index: number              // 对应K线索引
    type: FeatureType        // 特征类型
    description: string       // 简短描述
    explanation: {
      phenomenon: string     // 现象
      reason: string         // 原因
      tradingSignificance: string  // 交易意义
      warning?: string       // 注意事项
    }
    highlightStyle?: {
      klineBorderColor?: string   // K线边框颜色
      lineColor?: string         // 垂直线颜色
    }
  }
  ```
- [ ] 导出 `FeatureType` 联合类型（golden_cross, dead_cross, top_divergence, bottom_divergence 等）
- [ ] 更新 `CaseData` 类型，添加 `features: FeaturePoint[]`

**Definition of Done**:
- [ ] TypeScript 编译无错误
- [ ] 接口被其他模块正确导入使用

---

### Task 1.2: 实现特征点检测逻辑

**File**: `src/core/macd/dataGenerator.ts`

**Tasks**:
- [ ] 实现 `detectGoldenCross()` 检测金叉
  - DIF 从负转正
  - DIF 上穿 DEA
- [ ] 实现 `detectDeadCross()` 检测死叉
  - DIF 从正转负
  - DIF 下穿 DEA
- [ ] 实现 `detectTopDivergence()` 检测顶背离
  - 价格创新高，DIF 没创新高
- [ ] 实现 `detectBottomDivergence()` 检测底背离
  - 价格创新低，DIF 没创新低
- [ ] 实现 `detectAllFeatures()` 综合检测函数
  - 遍历 K 线数据，检测所有特征点
  - 返回 `FeaturePoint[]`
- [ ] 更新数据生成器，调用特征点检测

**Definition of Done**:
- [ ] 特征点索引与 K 线数据一一对应
- [ ] 7 个教学案例都有正确的特征点数据

---

### Task 1.3: 更新案例数据

**Files**: `src/data/cases/*.json`

**Tasks**:
- [ ] 重新生成标准金叉案例数据
  - 包含 `features` 数组
  - 每个特征点包含完整 `explanation`
- [ ] 重新生成二次金叉案例数据
- [ ] 重新生成顶背离案例数据
- [ ] 重新生成底背离案例数据
- [ ] 重新生成零轴支撑案例数据
- [ ] 重新生成柱体分析案例数据
- [ ] 重新生成失败金叉案例数据

**Definition of Done**:
- [ ] 所有案例 JSON 文件包含 `features` 字段
- [ ] 特征点索引在 K 线数据范围内

---

## Phase 2: 图表高亮功能

### Task 2.1: 添加垂直参考线系列

**File**: `src/components/charts/MacdChart.vue`

**Tasks**:
- [ ] 在 K 线图表中添加垂直线系列
  ```typescript
  highlightLineSeries = klineChart.addLineSeries({
    color: '#FFD700',
    lineWidth: 1,
    lineStyle: LineStyle.Dashed,
    visible: false,
    priceLineVisible: false,
    lastValueVisible: false,
  })
  ```
- [ ] 在 MACD 图表中添加同步垂直线系列
- [ ] 同步两个图表的垂直线位置

**Definition of Done**:
- [ ] 垂直线系列创建成功
- [ ] 两个图表垂直线同步

---

### Task 2.2: 实现 scrollToFeature 跳转方法

**File**: `src/components/charts/MacdChart.vue`

**Tasks**:
- [ ] 添加 `scrollToFeature(index: number)` 方法
  ```typescript
  function scrollToFeature(index: number) {
    klineChart.timeScale().scrollToPosition(index, true)
  }
  ```
- [ ] 暴露方法给父组件
  ```typescript
  defineExpose({
    scrollToFeature,
    // ...
  })
  ```

**Definition of Done**:
- [ ] 方法可被父组件调用
- [ ] 图表正确滚动到指定位置

---

### Task 2.3: 实现 highlightFeature 高亮方法

**File**: `src/components/charts/MacdChart.vue`

**Tasks**:
- [ ] 添加 `highlightFeature(index: number, style?: HighlightStyle)` 方法
  - 获取对应 K 线数据
  - 计算垂直线位置（使用时间轴）
  - 更新垂直线系列数据
  - 设置垂直线可见
- [ ] 同步更新 MACD 图表的垂直线
- [ ] 添加 K 线边框高亮效果（通过标记线或价格线）

**Definition of Done**:
- [ ] 调用后显示垂直参考线
- [ ] K 线有视觉高亮效果

---

### Task 2.4: 实现 clearHighlight 清除方法

**File**: `src/components/charts/MacdChart.vue`

**Tasks**:
- [ ] 添加 `clearHighlight()` 方法
  - 设置垂直线数据为空数组
  - 设置垂直线不可见
  - 清除 K 线高亮效果
- [ ] 重置高亮状态

**Definition of Done**:
- [ ] 调用后高亮效果消失
- [ ] 图表恢复正常显示

---

### Task 2.5: 高亮状态管理

**File**: `src/components/charts/MacdChart.vue`

**Tasks**:
- [ ] 添加 `highlightIndex` ref 状态
  ```typescript
  const highlightIndex = ref<number | null>(null)
  ```
- [ ] 添加 `highlightData` ref 存储高亮数据
- [ ] 添加 `isHighlighted` computed 属性
- [ ] 添加 `highlightColor` 根据特征类型计算

**Definition of Done**:
- [ ] 状态正确追踪高亮索引
- [ ] 颜色根据特征类型自动变化

---

## Phase 3: 标签交互增强

### Task 3.1: FeatureJumpBar 高亮联动

**File**: `src/components/macd/FeatureJumpBar.vue`

**Tasks**:
- [ ] 添加 `highlightIndex` prop
  ```typescript
  props: {
    // ...
    highlightIndex: {
      type: Number,
      default: null
    }
  }
  ```
- [ ] 修改标签点击逻辑
  - 点击时判断：如果 `highlightIndex === feature.index`，则清除
  - 否则触发 `jump` 事件
- [ ] 添加选中状态样式
  - `.feature-tag` 添加 `.active` 类
  - 高亮样式根据特征类型颜色

**Definition of Done**:
- [ ] 点击标签触发跳转
- [ ] 再次点击取消高亮
- [ ] 选中标签有视觉区分

---

### Task 3.2: Props 传递

**File**: `src/components/macd/FeatureJumpBar.vue`

**Tasks**:
- [ ] 添加 `currentIndex` prop（用于显示当前位置）
- [ ] 标签显示当前位置标记

**Definition of Done**:
- [ ] 当前索引正确传递
- [ ] 视觉反馈正确

---

### Task 3.3: MacdChartContainer 暴露方法

**File**: `src/components/macd/MacdChartContainer.vue`

**Tasks**:
- [ ] 暴露 `scrollToFeature` 方法
  ```typescript
  defineExpose({
    scrollToFeature: (index: number) => chartRef.value?.scrollToFeature(index),
    highlightFeature: (index: number) => chartRef.value?.highlightFeature(index),
    clearHighlight: () => chartRef.value?.clearHighlight(),
  })
  ```
- [ ] 透传 `highlightIndex` prop 给 `FeatureJumpBar`

**Definition of Done**:
- [ ] 方法可被父组件调用
- [ ] 状态正确传递

---

### Task 3.4: 父组件状态管理

**File**: `src/components/macd/MacdTeachingPage.vue`

**Tasks**:
- [ ] 添加 `highlightIndex` ref 状态
- [ ] 处理 `jump` 事件
  - 设置 `highlightIndex`
  - 调用 `chartContainerRef.scrollToFeature(index)`
  - 调用 `chartContainerRef.highlightFeature(index)`
- [ ] 处理取消高亮
  - 设置 `highlightIndex = null`
  - 调用 `chartContainerRef.clearHighlight()`

**Definition of Done**:
- [ ] 点击标签触发跳转和高亮
- [ ] 再次点击取消高亮

---

## Phase 4: 悬浮卡片

### Task 4.1: 创建 FeatureTooltip 组件

**File**: `src/components/macd/FeatureTooltip.vue` (新文件)

**Tasks**:
- [ ] 创建组件基础结构
- [ ] 定义 Props
  ```typescript
  props: {
    feature: FeaturePoint,
    visible: Boolean,
    position: { x: Number, y: Number }
  }
  ```
- [ ] 实现卡片模板
  - 特征类型标签
  - 现象、原因、交易意义
  - 注意事项（可选）
- [ ] 实现定位样式

**Definition of Done**:
- [ ] 组件可独立渲染
- [ ] 样式正确

---

### Task 4.2: 实现悬浮事件监听

**File**: `src/components/charts/MacdChart.vue`

**Tasks**:
- [ ] 添加 K 线区域悬停监听
  ```typescript
  klineChart.subscribeCrosshairMove((param) => {
    // 检查是否悬停在高亮点
  })
  ```
- [ ] 检测悬停位置对应的 K 线索引
- [ ] 与 `highlightIndex` 匹配

**Definition of Done**:
- [ ] 悬停事件正确触发
- [ ] 索引匹配正确

---

### Task 4.3: Tooltip 定位逻辑

**File**: `src/components/macd/FeatureTooltip.vue`

**Tasks**:
- [ ] 实现智能定位
  - 默认显示在鼠标右侧
  - 右侧空间不足时显示在左侧
  - 底部空间不足时显示在上方
- [ ] 防止超出视口
- [ ] 添加定位动画

**Definition of Done**:
- [ ] Tooltip 不超出视口
- [ ] 定位逻辑智能

---

### Task 4.4: 主题适配

**File**: `src/components/macd/FeatureTooltip.vue`

**Tasks**:
- [ ] 获取当前主题（深色/浅色）
- [ ] 定义两套样式
  - 深色主题：深色背景、浅色文字
  - 浅色主题：浅色背景、深色文字
- [ ] 动态切换样式

**Definition of Done**:
- [ ] 深色主题样式正确
- [ ] 浅色主题样式正确

---

## Phase 5: 集成测试

### Task 5.1: 端到端交互测试

**Tasks**:
- [ ] 测试点击标签跳转
- [ ] 测试再次点击取消
- [ ] 测试点击其他标签切换
- [ ] 测试悬浮显示卡片
- [ ] 测试鼠标移出卡片消失
- [ ] 测试切换案例

**Definition of Done**: 所有交互功能正常

---

### Task 5.2: 主题适配验证

**Tasks**:
- [ ] 切换到深色主题
  - 验证 Tooltip 样式
  - 验证高亮颜色
- [ ] 切换到浅色主题
  - 验证 Tooltip 样式
  - 验证高亮颜色

**Definition of Done**: 主题切换正常

---

### Task 5.3: 性能测试

**Tasks**:
- [ ] 测量跳转响应时间 < 100ms
- [ ] 测量 Tooltip 显示时间 < 50ms
- [ ] 测量高亮渲染帧率 ≥ 30 FPS

**Definition of Done**: 性能达标

---

### Task 5.4: 边界情况处理

**Tasks**:
- [ ] 测试第一个特征点跳转
- [ ] 测试最后一个特征点跳转
- [ ] 测试快速连续点击
- [ ] 测试窗口 resize

**Definition of Done**: 边界情况正常

---

## File Change Summary

| Phase | 文件 | 操作 |
|-------|------|------|
| 1 | `src/core/macd/types.ts` | 修改 |
| 1 | `src/core/macd/dataGenerator.ts` | 修改 |
| 1 | `src/data/cases/*.json` | 修改 |
| 2 | `src/components/charts/MacdChart.vue` | 修改 |
| 3 | `src/components/macd/FeatureJumpBar.vue` | 修改 |
| 3 | `src/components/macd/MacdChartContainer.vue` | 修改 |
| 3 | `src/components/macd/MacdTeachingPage.vue` | 修改 |
| 4 | `src/components/macd/FeatureTooltip.vue` | 新增 |

---

## Checkpoints

- [ ] **Checkpoint 1**: Phase 1 完成，特征点数据就绪
- [ ] **Checkpoint 2**: Phase 2 完成，图表高亮功能可用
- [ ] **Checkpoint 3**: Phase 3 完成，标签可控制高亮
- [ ] **Checkpoint 4**: Phase 4 完成，悬浮卡片功能完整
- [ ] **Checkpoint 5**: Phase 5 完成，所有功能联调通过

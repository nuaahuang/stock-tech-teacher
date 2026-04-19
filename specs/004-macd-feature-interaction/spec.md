# 004 - MACD特征点交互教学需求规格说明书

## Clarifications

### Session 2026-04-19

1. **特征点跳转交互**：点击特征点标签（如"金叉"）时，图表自动滚动到对应K线位置并高亮显示。

2. **高亮行为**：
   - 点击标签 → 高亮保持，再次点击同一标签 → 取消高亮
   - 点击其他标签 → 切换到新的高亮点
   - 垂直参考线标记特征点位置（不是播放头，只是标注线）

3. **悬浮信息卡**：
   - 鼠标悬浮在高亮K线/特征点上时，显示详细信息卡片
   - 卡片包含：现象描述、原因分析、交易意义、注意事项
   - 使用工具提示（Tooltip）组件
   - 主题适配：深色/浅色主题自动切换样式

4. **多特征处理**：
   - 同一K线可能有多个特征
   - 点击哪个标签显示哪个特征的详情卡片
   - 不同时显示多个卡片

5. **数据生成关联**：
   - 特征点数据与K线数据同步生成
   - 每个特征点记录对应的K线索引
   - 特征点类型：golden_cross（金叉）、dead_cross（死叉）、top_divergence（顶背离）、bottom_divergence（底背离）等

## 1. 概述与目标

扩展现有MACD教学功能，实现特征点的交互式学习体验：
- 点击标签 → 跳转 + 高亮
- 悬浮点位 → 显示详情卡片
- 特征点与K线数据紧密关联

**核心约束**：
- 高亮效果不能遮挡K线信息
- 信息卡片需要可读性好、不遮挡关键图表区域
- 性能要求：跳转响应时间 < 100ms

---

## 2. 功能详细设计

### 2.1 特征点跳转交互

#### 用户流程
```
1. 用户在特征点标签栏点击"金叉"标签
2. 图表自动滚动，使金叉对应K线居中显示
3. 金叉K线添加高亮效果
4. 播放头标记移动到金叉位置（当前索引更新）
```

#### 技术实现

**数据结构扩展**：
```typescript
interface FeaturePoint {
  index: number              // 对应K线索引
  type: FeatureType          // 特征类型
  description: string        // 简短描述
  explanation: {
    phenomenon: string       // 现象
    reason: string           // 原因
    tradingSignificance: string  // 交易意义
    warning?: string         // 注意事项
  }
  highlightStyle?: {
    klineColor?: string      // K线高亮颜色
    lineColor?: string       // 垂直线颜色
  }
}
```

**跳转方法**：
```typescript
// MacdChart.vue
function scrollToFeature(featureIndex: number) {
  // 1. 滚动图表到对应位置
  klineChart.timeScale().scrollToPosition(featureIndex, true)

  // 2. 更新当前播放位置
  emit('featureFocus', featureIndex)

  // 3. 触发高亮
  highlightFeature(featureIndex)
}
```

### 2.2 高亮显示效果

#### 高亮样式定义
```typescript
// 默认高亮样式
const DEFAULT_HIGHLIGHT_STYLE = {
  // K线高亮
  klineBorderWidth: 2,
  klineBorderColor: '#FFD700',  // 金黄色
  klineGlow: '0 0 10px rgba(255, 215, 0, 0.5)',

  // 垂直标记线
  lineColor: '#FFD700',
  lineWidth: 1,
  lineStyle: LineStyle.Dashed,

  // 特征点标记
  markerColor: '#FFD700',
  markerSize: 10,
}
```

#### 高亮渲染层次
```
图表层级（从下到上）
├── K线数据层
├── 指标线层（DIF/DEA/柱状图）
├── 特征点高亮层 ← 新增
│   ├── 垂直参考线
│   └── K线边框高亮
├── 播放头层
└── 水印层
```

### 2.3 悬浮信息卡片

#### 卡片设计
```
┌─────────────────────────────┐
│ 🟡 金叉                       │  ← 特征类型标签
├─────────────────────────────┤
│ **现象**                      │
│ DIF线从下向上穿越DEA线         │
│                             │
│ **原因**                      │
│ 短期均线超过长期均线，动能转多  │
│                             │
│ **交易意义**                   │
│ 看涨信号，可考虑买入或持有      │
│                             │
│ ⚠️ **注意事项**                │  ← 可选，红色警告样式
│ 需要结合成交量验证信号的可靠性  │
└─────────────────────────────┘
```

#### 技术实现
- 使用自定义 Tooltip 组件（非原生 title）
- 定位策略：优先显示在鼠标右侧，右侧空间不足时显示在左侧
- 触发延迟：100ms（防止频繁触发）
- 关闭：鼠标移出后 200ms 自动关闭

### 2.4 数据生成关联

#### 生成时机
```typescript
// dataGenerator.ts
function generateKlineWithFeatures(params: GenerateParams): GeneratedData {
  const klines = generateKlines(params)
  const features = detectFeatures(klines)  // 从K线数据中检测特征点

  return {
    klines,
    features: features.map(f => ({
      ...f,
      index: f.klineIndex  // 关联K线索引
    }))
  }
}
```

#### 特征点检测逻辑
```typescript
function detectFeatures(klines: KLine[]): DetectedFeature[] {
  const features: DetectedFeature[] = []

  for (let i = 1; i < klines.length; i++) {
    const prev = klines[i - 1]
    const curr = klines[i]

    // 检测金叉：DIF从负转正或DIF上穿DEA
    if (isGoldenCross(prev, curr)) {
      features.push({
        type: 'golden_cross',
        klineIndex: i,
        // ... 其他属性
      })
    }

    // 检测死叉
    if (isDeadCross(prev, curr)) {
      features.push({
        type: 'dead_cross',
        klineIndex: i,
        // ...
      })
    }

    // 检测背离
    if (isTopDivergence(klines.slice(0, i + 1))) {
      features.push({
        type: 'top_divergence',
        klineIndex: i,
        // ...
      })
    }
  }

  return features
}
```

---

## 3. 组件变更

### 3.1 FeatureJumpBar 增强

**Props**：
```typescript
interface FeatureJumpBarProps {
  features: Feature[]        // 特征点列表
  currentIndex: number       // 当前播放位置
  onJump: (index: number) => void  // 跳转回调
  highlightColor?: string    // 高亮颜色
}
```

**Events**：
- `jump`: 点击标签时触发，返回特征点索引

### 3.2 MacdChart 增强

**Props 新增**：
```typescript
interface MacdChartProps {
  // ... 现有props
  highlightIndex?: number    // 需要高亮的K线索引
  showFeatureTooltip?: boolean  // 是否显示特征点提示
}
```

**Methods 新增**：
```typescript
interface MacdChartExpose {
  // ... 现有方法
  scrollToFeature(index: number): void
  highlightFeature(index: number): void
  clearHighlight(): void
}
```

**Events 新增**：
- `featureHover`: 悬浮到特征点时触发
- `featureLeave`: 离开特征点时触发

### 3.3 新增 FeatureTooltip 组件

**功能**：特征点悬浮信息卡片

**Props**：
```typescript
interface FeatureTooltipProps {
  feature: Feature           // 特征点数据
  visible: boolean          // 显示状态
  position: { x: number, y: number }  // 位置
}
```

---

## 4. 交互状态机

```
┌─────────────┐
│   Idle      │  用户未操作
└──────┬──────┘
       │ 点击特征标签
       ▼
┌─────────────┐
│  Jumping    │  图表正在滚动跳转
└──────┬──────┘
       │ 跳转完成
       ▼
┌─────────────┐
│ Highlighted │  特征点高亮显示（保持）
└──────┬──────┘
       │
       ├─── 鼠标移入高亮区域 ───┐
       │                       ▼
       │              ┌─────────────┐
       │              │   Tooltip   │  显示信息卡片
       │              └──────┬──────┘
       │                     │ 鼠标移出
       │                     ▼
       │              ┌─────────────┐
       └──────────────│ Highlighted │  隐藏卡片
       │              └─────────────┘
       │
       ├─── 点击同一标签 ──→ 取消高亮 → Idle
       └─── 点击其他标签 ──→ 切换高亮到新位置
```

---

## 5. 验收标准

### 功能验收
- [ ] 点击"金叉"标签，图表滚动到对应K线位置
- [ ] 跳转后，垂直参考线标注特征点位置
- [ ] 再次点击同一标签，取消高亮
- [ ] 点击其他标签，切换到新的高亮点
- [ ] 鼠标悬浮到高亮点，显示详细说明卡片
- [ ] 卡片内容包含：现象、原因、交易意义、注意事项
- [ ] 鼠标移开后卡片自动关闭
- [ ] 切换案例时，特征点列表和跳转功能正常
- [ ] 深色/浅色主题下卡片样式正确适配

### 性能验收
- [ ] 跳转响应时间 < 100ms
- [ ] 高亮渲染不造成卡顿
- [ ] Tooltip 显示/隐藏流畅

### 视觉验收
- [ ] 高亮效果清晰可见，不遮挡K线信息
- [ ] Tooltip 位置合理，不超出视口
- [ ] 特征类型使用对应颜色区分（金叉-金色、死叉-红色等）
- [ ] 主题切换后所有元素样式正确更新

---

## 6. 技术债务与后续优化

1. **性能优化**：大量K线时，考虑使用 WebGL 渲染高亮效果
2. **可访问性**：添加键盘导航支持，Tab 键切换特征点
3. **动画过渡**：跳转时添加平滑滚动动画（而非瞬移）
4. **手势支持**：移动端支持点击特征点标签触发跳转

---

## 7. 涉及文件

### 新增
- `src/components/macd/FeatureTooltip.vue` - 特征点悬浮信息卡片

### 修改
- `src/core/macd/types.ts` - 添加 FeaturePoint 接口
- `src/core/macd/dataGenerator.ts` - 特征点检测逻辑
- `src/components/charts/MacdChart.vue` - 高亮渲染、跳转方法
- `src/components/macd/FeatureJumpBar.vue` - 交互增强
- `src/stores/case.store.ts` - 特征点数据管理

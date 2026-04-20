# EMA 指数移动平均线指标教学 - 需求规格

> 需求版本: v1.0.0
> 创建日期: 2026-04-20
> 状态: 已确认

---

## 1. 概述

### 1.1 功能描述

**EMA 指数移动平均线指标教学页面**，用于教授用户理解和识别指数移动平均线的各种形态与交易信号。

### 1.2 指标简介

指数移动平均线（Exponential Moving Average，EMA）是一种对价格变化反应更敏感的移动平均线，通过对近期价格赋予更高权重来平滑价格波动。

### 1.3 教学目标

- 理解 EMA 的计算原理（指数加权平均）
- 识别 EMA 的多头排列与空头排列
- 掌握 EMA 金叉死叉的交易信号
- 理解 EMA 作为动态支撑阻力的概念
- 学习 EMA 与价格的背离现象
- 掌握 EMA 与其他指标的配合使用

---

## 2. 指标定义

### 2.1 EMA 线条配置

| 线条 | 周期 | 颜色 | 说明 |
|------|------|------|------|
| EMA5 | 5日 | #10B981 | 短期均线，敏感度高 |
| EMA10 | 10日 | #3B82F6 | 短期均线 |
| EMA20 | 20日 | #8B5CF6 | 中期均线 |
| EMA60 | 60日 | #F59E0B | 长期均线 |

### 2.2 计算公式

```
EMA = (C - EMA_prev) × 2/(n+1) + EMA_prev
```

其中：
- `EMA`: 指数移动平均
- `C`: 收盘价
- `EMA_prev`: 前一期的 EMA 值
- `n`: 周期数
- 初始 EMA 值通常使用 SMA 计算

---

## 3. 特征类型

### 3.1 基础特征

| 特征类型 | 标识 | 颜色 | 说明 |
|----------|------|------|------|
| 金叉 | `ema_golden_cross` | #FFD700 | EMA5 从下往上穿过 EMA20 |
| 死叉 | `ema_death_cross` | #EF4444 | EMA5 从上往下穿过 EMA20 |
| 多头排列 | `ema_bullish_alignment` | #10B981 | EMA5 > EMA10 > EMA20 > EMA60 |
| 空头排列 | `ema_bearish_alignment` | #EF4444 | EMA5 < EMA10 < EMA20 < EMA60 |

### 3.2 进阶特征

| 特征类型 | 标识 | 颜色 | 说明 |
|----------|------|------|------|
| EMA 支撑 | `ema_support` | #10B981 | 价格在 EMA 处获得支撑 |
| EMA 阻力 | `ema_resistance` | #EF4444 | 价格在 EMA 处遇到阻力 |
| EMA 背离 | `ema_divergence` | #F59E0B | 价格与 EMA 走势不一致 |
| EMA 收敛 | `ema_convergence` | #8B5CF6 | 各周期 EMA 聚集在一起 |
| EMA 发散 | `ema_expansion` | #3B82F6 | 各周期 EMA 快速分离 |

### 3.3 高级特征

| 特征类型 | 标识 | 颜色 | 说明 |
|----------|------|------|------|
| 价格穿越 EMA | `price_cross_ema` | #94A3B8 | 价格穿越 EMA 线 |
| EMA 斜率变化 | `ema_slope_change` | #F59E0B | EMA 趋势方向发生改变 |

---

## 4. 案例场景（共 7 个）

### 4.1 基础信号类（4个）

| 案例ID | 名称 | 描述 | 分类 | 难度 |
|--------|------|------|------|------|
| `ema-bullish-alignment` | EMA 多头排列 | EMA5 > EMA10 > EMA20 > EMA60 稳定上升趋势 | basic_signal | 入门 |
| `ema-bearish-alignment` | EMA 空头排列 | EMA5 < EMA10 < EMA20 < EMA60 稳定下降趋势 | basic_signal | 入门 |
| `ema-golden-cross` | EMA 经典金叉 | EMA5 上穿 EMA20 的买入信号 | basic_signal | 入门 |
| `ema-death-cross` | EMA 经典死叉 | EMA5 下穿 EMA20 的卖出信号 | basic_signal | 入门 |

### 4.2 形态分析类（2个）

| 案例ID | 名称 | 描述 | 分类 | 难度 |
|--------|------|------|------|------|
| `ema-support-bounce` | EMA 支撑反弹 | 价格回踩 EMA20 后获得支撑反弹 | pattern_analysis | 初级 |
| `ema-divergence` | EMA 背离 | 价格创新高但 EMA 未创新高的顶背离 | pattern_analysis | 中级 |

### 4.3 综合应用类（1个）

| 案例ID | 名称 | 描述 | 分类 | 难度 |
|--------|------|------|------|------|
| `ema-trend-following` | EMA 趋势跟踪 | 基于 EMA 斜率和排列的趋势交易策略 | comprehensive | 高级 |

---

## 5. 分类与难度

### 5.1 案例分类

| 分类ID | 名称 | 描述 |
|--------|------|------|
| `basic_signal` | 基础信号 | 金叉、死叉等基础信号 |
| `pattern_analysis` | 形态分析 | 支撑阻力、背离等 |
| `comprehensive` | 综合应用 | 趋势跟踪、多信号组合 |

### 5.2 难度等级

| 难度 | 颜色 | 说明 | 案例数 |
|------|------|------|--------|
| 入门 | #86C28A | 基础概念理解 | 3 |
| 初级 | #7BA3D4 | 简单形态识别 | 2 |
| 中级 | #E8A87C | 组合形态分析 | 1 |
| 高级 | #D4857A | 复杂趋势判断 | 1 |

---

## 6. 案例详情

### 6.1 基础信号类

#### 案例 1: EMA 多头排列 (`ema-bullish-alignment`)

**目标**: 展示 EMA 多头排列的典型形态

**数据要求**:
- K线数量: 100根
- 趋势: 稳定上涨
- 特征: EMA5 > EMA10 > EMA20 > EMA60 持续 30+ 根K线

**特征点**:
| 特征 | 位置 | 说明 |
|------|------|------|
| 多头排列确认 | 30% | 四条 EMA 形成多头排列 |
| 排列稳固 | 60% | 多头排列持续稳定 |

**学习要点**:
1. EMA 多头排列的形成条件：短期 > 中期 > 长期
2. EMA 对价格变化的敏感性高于 SMA
3. 顺势交易原则：只做多不做空

**教学提示**:
- 观察 EMA 之间的间距变化
- 注意 EMA 斜率的变化

---

#### 案例 2: EMA 空头排列 (`ema-bearish-alignment`)

**目标**: 展示 EMA 空头排列的典型形态

**数据要求**:
- K线数量: 100根
- 趋势: 稳定下跌
- 特征: EMA5 < EMA10 < EMA20 < EMA60 持续 30+ 根K线

**特征点**:
| 特征 | 位置 | 说明 |
|------|------|------|
| 空头排列确认 | 30% | 四条 EMA 形成空头排列 |
| 排列稳固 | 60% | 空头排列持续稳定 |

**学习要点**:
1. EMA 空头排列的形成条件：短期 < 中期 < 长期
2. EMA 对下跌趋势的反应速度
3. 逆势交易风险提示

**教学提示**:
- 观察 EMA 之间的间距变化
- 注意 EMA 斜率的变化

---

#### 案例 3: EMA 经典金叉 (`ema-golden-cross`)

**目标**: 展示 EMA5 上穿 EMA20 的金叉买入信号

**数据要求**:
- K线数量: 100根
- 前半段: 下跌趋势
- 后半段: 60%处开始上涨形成金叉

**特征点**:
| 特征 | 位置 | 说明 |
|------|------|------|
| 金叉形成 | 60% | EMA5 从下往上穿过 EMA20 |
| 金叉确认 | 70% | 金叉后 EMA5 在 EMA20 上方运行 |

**检测逻辑**:
```
遍历 K 线数据：
  当 EMA5[i-1] <= EMA20[i-1] 且 EMA5[i] > EMA20[i] 时
  确认金叉形成
```

**学习要点**:
1. EMA 金叉的形成原理：短期均线从下穿过长期均线
2. EMA 金叉比 SMA 金叉更及时
3. 顺势交易原则

**教学提示**:
- EMA 金叉在多头排列中更可靠
- 结合成交量确认信号强度

---

#### 案例 4: EMA 经典死叉 (`ema-death-cross`)

**目标**: 展示 EMA5 下穿 EMA20 的死叉卖出信号

**数据要求**:
- K线数量: 100根
- 前半段: 上涨趋势
- 后半段: 60%处开始下跌形成死叉

**特征点**:
| 特征 | 位置 | 说明 |
|------|------|------|
| 死叉形成 | 60% | EMA5 从上往下穿过 EMA20 |
| 死叉确认 | 70% | 死叉后 EMA5 在 EMA20 下方运行 |

**检测逻辑**:
```
遍历 K 线数据：
  当 EMA5[i-1] >= EMA20[i-1] 且 EMA5[i] < EMA20[i] 时
  确认死叉形成
```

**学习要点**:
1. EMA 死叉的形成原理：短期均线从上穿过长期均线
2. EMA 死叉比 SMA 死叉更及时
3. 止损纪律

**教学提示**:
- EMA 死叉在空头排列中更可靠
- 结合成交量确认信号强度

---

### 6.2 形态分析类

#### 案例 5: EMA 支撑反弹 (`ema-support-bounce`)

**目标**: 展示价格回踩 EMA 后获得支撑反弹的形态

**数据要求**:
- K线数量: 100根
- 趋势: 上涨趋势中的回调
- 特征: 价格回踩 EMA20 后反弹

**特征点**:
| 特征 | 位置 | 说明 |
|------|------|------|
| 回踩 EMA | 40% | 价格下跌至 EMA20 附近 |
| 获得支撑 | 45% | 价格在 EMA20 处企稳 |
| 反弹启动 | 50% | 价格从 EMA 处反弹 |

**检测逻辑**:
```
遍历 K 线数据：
  当价格从高处回落至 EMA20 ± 1% 范围
  且随后 K 线低点不断抬升
  确认 EMA 支撑形成
```

**学习要点**:
1. EMA 支撑的形成条件
2. EMA 作为动态支撑的优势
3. 支撑位买入的交易策略

**教学提示**:
- 回调幅度越小支撑越强
- 放量阳线确认反弹

---

#### 案例 6: EMA 背离 (`ema-divergence`)

**目标**: 展示价格与 EMA 背离的形态

**数据要求**:
- K线数量: 120根
- 前半段: 上涨趋势
- 后半段: 价格创新高但 EMA 未创新高

**特征点**:
| 特征 | 位置 | 说明 |
|------|------|------|
| 价格新高 | 60% | 价格创近期新高 |
| EMA 未新高 | 65% | EMA 未跟随价格创新高 |
| 趋势反转 | 75% | 价格开始下跌 |

**检测逻辑**:
```
计算价格与 EMA 的关系：
  当价格创 N 周期新高
  但 EMA 未创 N 周期新高
  确认顶背离形成
```

**学习要点**:
1. EMA 背离的识别方法
2. 背离作为趋势反转信号的含义
3. 背离交易策略

**教学提示**:
- 背离需要结合其他指标确认
- 背离出现后趋势可能延续一段时间

---

### 6.3 综合应用类

#### 案例 7: EMA 趋势跟踪 (`ema-trend-following`)

**目标**: 展示基于 EMA 的趋势跟踪策略

**数据要求**:
- K线数量: 150根（较长以展示完整趋势）
- 包含: 上涨、下跌、横盘等多种趋势

**策略要点**:

**买入信号**:
1. EMA5 上穿 EMA20（金叉）
2. EMA20 斜率为正
3. 价格在 EMA 上方运行

**卖出信号**:
1. EMA5 下穿 EMA20（死叉）
2. EMA20 斜率为负
3. 价格在 EMA 下方运行

**特征点**:
| 特征 | 位置 | 说明 |
|------|------|------|
| 买入信号 | 25% | EMA 金叉 + 斜率为正 |
| 趋势延续 | 50% | 多头排列持续 |
| 卖出信号 | 75% | EMA 死叉 + 斜率为负 |

**学习要点**:
1. EMA 趋势跟踪策略的原理
2. 信号确认的重要性
3. 止盈止损的设置方法

**教学提示**:
- 结合成交量判断趋势强度
- 不同市场环境下的策略调整

---

## 7. 学习要点

### 7.1 基础要点

- [x] EMA 的计算原理（指数加权平均）
- [x] 不同周期 EMA 的特性
- [x] EMA 多头排列与空头排列的识别
- [x] EMA 金叉死叉的交易逻辑

### 7.2 进阶要点

- [x] EMA 作为动态支撑阻力的应用
- [x] EMA 背离的识别与交易策略
- [x] EMA 斜率的分析方法

### 7.3 高级要点

- [x] EMA 趋势跟踪策略
- [x] EMA 与其他指标的配合使用
- [x] 不同市场环境下的 EMA 应用

---

## 8. 验收标准

### 8.1 功能验收

- [x] 7 个案例全部实现
- [x] EMA5/10/20/60 四条均线正确显示
- [x] 金叉死叉使用 EMA5 vs EMA20
- [x] 所有特征点可高亮显示
- [x] 案例切换流畅

### 8.2 教学验收

- [x] 每个案例包含学习要点
- [x] 每个案例包含教学提示
- [x] 趋势跟踪策略完整覆盖

### 8.3 技术验收

- [x] 使用通用框架组件
- [x] 遵循 CSS 变量令牌
- [x] 图表配色符合规范
- [x] 数据无未来函数

---

## 9. 实施记录

| 日期 | 版本 | 变更内容 |
|------|------|----------|
| 2026-04-20 | v0.1.0 | 创建需求规格 |
| 2026-04-20 | v1.0.0 | 确认需求，6个基础案例 + 1个综合应用 |

---

## 10. 附录：与 MA 对比

| 项目 | MA (SMA) | EMA |
|------|----------|------|
| 计算方法 | 简单平均 | 指数加权平均 |
| 价格敏感度 | 低 | 高 |
| 信号及时性 | 滞后 | 及时 |
| 趋势反应 | 缓慢 | 快速 |
| 支撑阻力 | 静态 | 动态 |
| 案例数量 | 7个 | 7个 |
| 基础信号 | 金叉、死叉、多空排列 | 金叉、死叉、多空排列 |
| 形态分析 | 支撑阻力、收敛发散 | 支撑阻力、背离 |
| 综合应用 | 葛兰碧八大法则 | 趋势跟踪策略 |
| 参数 | 固定(5,10,20,60) | 固定(5,10,20,60) |

---

## 11. 实现细节备忘

> 以下是开发过程中遇到的问题和解决方案，供后续参考。

### 11.1 图表组件样式

**问题**: EMA 图表父容器样式与 MACD/MA 不一致

**解决方案**:
- EmaChart 组件根元素使用 `class="ema-chart-root"`（避免与 ChartContainer 添加的 `class="ema-chart"` 冲突）
- `.chart-area` 不设置 background 色，背景色由更外层容器控制
- EmaChart 内部 `.chart-container` 高度设为 `100%`

### 11.2 Tooltip 功能

**问题**: 
1. tooltip 不跟随鼠标移动
2. tooltip 缺少检测逻辑字段
3. tooltip 背景透明（玻璃效果）

**解决方案**:
1. **跟随鼠标**: 在 `ChartContainer` 中添加 `handleChartMouseMove`，当有高亮特征时更新 tooltip 位置
   ```typescript
   const currentHighlightIndex = ref<number | null>(null)
   
   function handleChartMouseMove(event: MouseEvent) {
     if (currentHighlightIndex.value !== null) {
       const feature = props.features.find(f => f.index === currentHighlightIndex.value)
       if (feature) {
         hoveredFeature.value = feature
         tooltipPosition.value = { x: event.clientX, y: event.clientY }
       }
     }
   }
   ```

2. **检测逻辑字段**: 使用 `(feature.explanation as any)['检测逻辑']` 读取中文 key
   ```typescript
   function getDetectionLogic(feature: Feature): string {
     return (feature.explanation as any)['检测逻辑'] || ''
   }
   ```

3. **实色背景**: 移除 `backdrop-filter` 和 `color-mix` 透明效果，使用实色
   ```css
   .feature-tooltip {
     background: #FFFFFF;
     border: 1px solid #C3C5D8;
     /* 不使用 backdrop-filter */
   }
   ```

### 11.3 星星标记（Markers）

**问题**: 点击特征标签后图上看不到星星标记

**排查要点**:
- `scrollToFeature` → `highlightFeature` 调用链是否正确
- `candlestickSeries` 是否已初始化
- markers 的 `time` 格式是否与 candlestickSeries 数据一致
- lightweight-charts v4 支持 `shape: 'arrowUp'` + `text: '★'`

### 11.4 均线显示切换

**问题**: 需要像 MACD/MA 一样支持切换显示/隐藏各条 EMA

**解决方案**:
1. **EmaChart** 中添加 `updateVisibility()` 函数，使用 `series.applyOptions({ visible })`
   ```typescript
   function updateVisibility() {
     const v = props.visibility ?? {}
     if (ema5Series) ema5Series.applyOptions({ visible: v.ema5 !== false })
     if (ema10Series) ema10Series.applyOptions({ visible: v.ema10 !== false })
     if (ema20Series) ema20Series.applyOptions({ visible: v.ema20 !== false })
     if (ema60Series) ema60Series.applyOptions({ visible: v.ema60 !== false })
   }
   ```

2. **visibility 数据流**: 
   - `ema.config.ts` 定义 `defaultVisibility`
   - `indicator.store.ts` 管理 visibility 状态
   - `IndicatorPage` → `ChartContainer` → `EmaChart` 逐层传递

3. **InfoPanel** 使用 chip 样式（参考 MACD 的 `SubIndicatorToggle`）
   - 发光指示点（激活时带 box-shadow）
   - 激活时边框高亮
   - 支持键盘操作

### 11.5 初始化错误处理

**问题**: `Cannot read properties of null (reading 'clientWidth')`

**原因**: 异步导入 lightweight-charts 时，组件可能已卸载

**解决方案**:
```typescript
import('lightweight-charts').then((module) => {
  // 检查组件是否已卸载
  if (!chartContainer.value) return
  
  const container = chartContainer.value as HTMLElement
  chart = createChart(container, {
    width: container.clientWidth || 800,  // 提供默认值
    height: container.clientHeight || 400,
  })
})
```

### 11.6 FeatureExplanation 接口

**注意**: EMA 的 `FeatureExplanation` 接口需要包含中文 key 的字段（与 MACD/MA 保持一致）：

```typescript
interface FeatureExplanation {
  phenomenon: string        // 现象
  reason: string           // 原因
  tradingSignificance: string  // 交易意义
  notes?: string           // 注意
  '检测逻辑'?: string      // 检测逻辑（中文 key）
}
```

### 11.7 EMA 计算实现

**计算公式**:
```typescript
function calculateEMA(data: number[], period: number): number[] {
  const ema: number[] = [];
  // 初始值使用 SMA
  const sma = data.slice(0, period).reduce((sum, price) => sum + price, 0) / period;
  ema.push(sma);
  
  const multiplier = 2 / (period + 1);
  for (let i = period; i < data.length; i++) {
    const currentEMA = (data[i] - ema[i - period]) * multiplier + ema[i - period];
    ema.push(currentEMA);
  }
  
  // 填充前 period-1 个值为 NaN 或初始值
  const result: number[] = Array(period - 1).fill(NaN);
  result.push(...ema);
  return result;
}
```

### 11.8 特征检测逻辑

**EMA 背离检测**:
```typescript
function detectDivergence(prices: number[], ema: number[], lookback: number = 20): boolean {
  const recentHigh = Math.max(...prices.slice(-lookback));
  const recentHighIndex = prices.slice(-lookback).indexOf(recentHigh) + prices.length - lookback;
  
  const emaRecentHigh = Math.max(...ema.slice(-lookback));
  const emaRecentHighIndex = ema.slice(-lookback).indexOf(emaRecentHigh) + ema.length - lookback;
  
  // 价格创新高但 EMA 未创新高
  return recentHighIndex > emaRecentHighIndex;
}
```

### 11.9 EMA 斜率计算

**斜率计算**:
```typescript
function calculateEMASlope(ema: number[], periods: number = 5): number {
  if (ema.length < periods) return 0;
  const start = ema.length - periods;
  const end = ema.length - 1;
  return (ema[end] - ema[start]) / periods;
}
```

### 11.10 数据生成

**EMA 数据生成**:
- **独立数据生成模块**：为 EMA 创建独立的数据生成模块，专门针对 EMA 的特性进行优化
- **初始值处理**：使用 SMA 作为 EMA 的初始值，确保计算的准确性
- **长周期 EMA 处理**：提供足够的历史数据以计算长周期 EMA，确保数据完整性
- **数据质量保证**：确保数据无未来函数，符合技术分析的基本原则

### 11.11 特征检测实现

**EMA 特征检测**:
- **全新检测逻辑**：为 EMA 创建全新的特征检测逻辑，充分利用 EMA 的特性
- **背离检测**：实现价格与 EMA 背离的检测算法，包括顶背离和底背离
- **斜率分析**：实现 EMA 斜率的计算和分析，用于判断趋势强度
- **信号确认**：建立多条件信号确认机制，提高信号的可靠性

### 11.12 与现有系统集成

**集成要点**:
- **完全复用现有组件**：复用 MA 和 MACD 的现有组件，只修改计算逻辑
- **接口一致性**：与 MA、MACD 等指标保持一致的接口，确保系统集成的顺畅
- **框架遵循**：严格遵循现有的指标框架结构，保持代码风格的一致性

### 11.13 性能优化

**优化策略**:
- **计算优化**：优化 EMA 计算算法，减少计算复杂度，提高计算效率
- **缓存策略**：实现 EMA 计算结果的缓存机制，避免重复计算，提升响应速度
- **数据处理优化**：优化数据处理流程，减少内存使用，提高数据处理速度
- **渲染优化**：优化图表渲染性能，确保在大数据量下仍能流畅显示

---

## 12. 实施记录

| 日期 | 版本 | 变更内容 |
|------|------|----------|
| 2026-04-20 | v0.1.0 | 创建需求规格 |
| 2026-04-20 | v1.0.0 | 确认需求，6个基础案例 + 1个综合应用 |
| 2026-04-20 | v1.1.0 | 添加详细实施细节，参考 MA 开发过程中的坑点和解决方案 |
| 2026-04-20 | v1.2.0 | 澄清需求细节，确定数据生成、特征检测、系统集成和性能优化策略 |
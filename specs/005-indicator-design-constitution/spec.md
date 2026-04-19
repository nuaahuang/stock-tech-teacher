# 指标页面设计宪法

> 所有指标教学页面（MACD、MA、RSI、KDJ 等）必须遵循本文档定义的设计规范和组件模式。

---

## 1. 核心架构理念

### 1.1 框架与内容分离

**核心理念**：所有指标页面共享同一个框架组件，各指标只需实现**数据生成逻辑**，无需编写页面框架代码。

```
┌─────────────────────────────────────────────────────────────┐
│                    IndicatorPage.vue                          │
│                    (通用框架组件)                              │
│  ┌─────────────┬──────────────────────┬─────────────────┐   │
│  │  InfoPanel  │    ChartContainer    │  CaseLibrary    │   │
│  │  (配置驱动)  │    (图表区)           │  (案例区)       │   │
│  └─────────────┴──────────────────────┴─────────────────┘   │
│           ▲              ▲                    ▲             │
└───────────│──────────────│────────────────────│─────────────┘
            │              │                    │
    ┌───────┴───────┐      │            ┌───────┴───────┐
    │   Config      │      │            │   DataGenerator│
    │   (各指标配置)│      │            │  (各指标数据)  │
    └───────────────┘      │            └───────────────┘
```

### 1.2 职责划分

| 层级 | 职责 | 代码量 |
|------|------|--------|
| **IndicatorPage** | 布局、状态、案例切换逻辑 | 写一次 |
| **InfoPanel** | 接收配置，渲染静态内容 | 写一次 |
| **ChartContainer** | 图表渲染、交互、播放线 | 写一次 |
| **CaseLibrary** | 案例列表、筛选、切换 | 写一次 |
| **{Indicator}Config** | 定义公式、案例、要点 | ~80行 |
| **{Indicator}DataGenerator** | 生成模拟数据 | ~200行 |

---

## 2. 目录结构

```
src/
├── components/
│   ├── framework/                    # 通用框架组件
│   │   ├── IndicatorPage.vue          # 页面框架
│   │   ├── InfoPanel.vue              # 信息面板
│   │   ├── ChartContainer.vue         # 图表容器
│   │   ├── CaseLibrary.vue            # 案例库
│   │   └── types.ts                   # 框架类型定义
│   │
│   ├── macd/
│   │   ├── MacdPage.vue               # 页面入口（使用框架）
│   │   └── MacdChart.vue              # MACD 专用图表
│   │
│   └── ma/
│       └── ...
│
├── config/
│   └── {indicator}.config.ts         # 各指标配置文件
│
├── core/
│   ├── indicators/
│   │   └── dataGenerator.ts           # 通用数据生成器接口
│   │
│   └── {indicator}/
│       ├── dataGenerator.ts           # 各指标数据生成
│       └── types.ts                   # 各指标类型
│
└── stores/
    ├── indicator.store.ts             # 通用指标状态管理
    └── animation.store.ts             # 动画状态管理
```

---

## 3. 新建指标页面步骤

### Step 1: 创建指标配置

```typescript
// src/config/{indicator}.config.ts
import type { IndicatorConfig } from '@/components/framework/types'

export const {indicator}Config: IndicatorConfig = {
  meta: {
    id: '{indicator}',
    name: '{指标名称}',
    nameEn: '{Indicator Name}',
  },

  infoPanel: {
    name: '{指标教学}',
    nameEn: '{Indicator Teaching}',
    definitions: [
      { key: 'LINE1', formula: '计算公式', color: '#颜色' },
      // ...
    ],
    learningPoints: ['要点1', '要点2'],
    teachingTips: ['提示1', '提示2'],
    paramLabels: { period: '周期' },
  },

  defaultParams: { period: 14 },
  defaultVisibility: { line1: true },

  featureTypes: [
    { type: 'signal', label: '信号', color: '#颜色', priority: 'high' },
  ],

  categories: [
    { id: 'basic', label: '基础' },
  ],

  difficulties: [
    { value: 'beginner', label: '入门', color: '#86C28A' },
  ],
}
```

### Step 2: 创建数据生成器

```typescript
// src/core/{indicator}/dataGenerator.ts
import type { TeachingCase } from '@/components/framework/types'

export function getCaseMetadata(): CaseMeta[] {
  return TEACHING_CASES.map(c => ({
    id: c.id,
    name: c.name,
    // ...
  }))
}

export function getCaseById(id: string): TeachingCase | undefined {
  return TEACHING_CASES.find(c => c.id === id)
}
```

### Step 3: 创建页面入口

```vue
<!-- src/components/{indicator}/{Indicator}Page.vue -->
<script setup lang="ts">
import IndicatorPage from '@/components/framework/IndicatorPage.vue'
import { {indicator}Config } from '@/config/{indicator}.config'

defineProps<{
  initialCaseId?: string
}>()
</script>

<template>
  <IndicatorPage :config="{indicator}Config" :initial-case-id="initialCaseId" />
</template>
```

---

## 4. 通用组件接口

### 4.1 IndicatorConfig

```typescript
interface IndicatorConfig {
  meta: {
    id: string           // 指标ID，如 'macd'
    name: string         // 指标中文名
    nameEn: string       // 指标英文名
  }
  infoPanel: {
    name: string
    nameEn?: string
    definitions: Array<{
      key: string
      formula: string
      color?: string
    }>
    learningPoints: string[]
    teachingTips?: string[]
    paramLabels?: Record<string, string>
  }
  defaultParams: Record<string, number>
  defaultVisibility: Record<string, boolean>
  featureTypes: Array<{
    type: string
    label: string
    color: string
    priority: 'high' | 'medium' | 'low'
  }>
  categories: Array<{ id: string; label: string }>
  difficulties: Array<{ value: string; label: string; color: string }>
}
```

### 4.2 TeachingCase

```typescript
interface TeachingCase {
  id: string
  name: string
  nameEn: string
  shortDescription: string
  category: string
  difficulty: 'beginner' | 'elementary' | 'intermediate' | 'advanced'
  klines: Kline[]
  indicatorData: IndicatorData[]
  features: Feature[]
  learningPoints: string[]
  teachingTips: string[]
  tradingAdvice?: string
  dataSource: string
}
```

---

## 5. CSS 变量令牌

```css
:root {
  /* 基底色 */
  --surface: #F7F9FC;
  --surface-container-low: #F2F4F7;
  --surface-container-lowest: #FFFFFF;
  --surface-container-high: #E6E8EB;

  /* 主色调 */
  --primary: #0049DB;
  --primary-container: #2962FF;
  --on-primary: #FFFFFF;

  /* 文字色 */
  --on-surface: #191C1E;
  --on-surface-variant: #44474E;
  --outline-variant: #C3C5D8;

  /* 辅助色 */
  --tertiary-warn: #9E3500;
  --tertiary-success: #2E7D32;
}
```

---

## 6. 指标配色约定

| 指标 | 用途 | 颜色 |
|------|------|------|
| **MACD** | DIF | #2962FF |
| | DEA | #FF6D00 |
| | MACD柱(正) | #ef5350 |
| | MACD柱(负) | #26a69a |
| **MA** | MA5 | #94A3B8 |
| | MA10 | #3B82F6 |
| | MA20 | #8B5CF6 |
| | MA60 | #F59E0B |
| **RSI** | RSI线 | #8B5CF6 |
| **KDJ** | K线 | #2563EB |
| | D线 | #F59E0B |
| | J线 | #8B5CF6 |
| **K线** | 上涨 | #ef5350 |
| | 下跌 | #26a69a |
| **特征** | 金叉 | #FFD700 |
| | 死叉 | #EF4444 |
| | 背离 | #8B5CF6 |

---

## 7. 难度标签

| 难度 | 颜色 | 说明 |
|------|------|------|
| 入门 | #86C28A | 基础概念理解 |
| 初级 | #7BA3D4 | 简单信号识别 |
| 中级 | #E8A87C | 组合信号分析 |
| 高级 | #D4857A | 复杂形态识别 |

---

## 8. 验收清单

### 框架层
- [ ] IndicatorPage 布局正确（桌面端/移动端）
- [ ] InfoPanel 正确渲染配置内容
- [ ] ChartContainer 图表渲染正常
- [ ] CaseLibrary 案例切换正常
- [ ] 筛选功能正常工作

### 指标实现层
- [ ] 配置文件包含所有必填字段
- [ ] 数据生成器正确导出
- [ ] 案例数据包含所有特征点
- [ ] 图表配色符合规范

### 风格一致性
- [ ] 使用框架组件，无自定义样式
- [ ] 配色使用 CSS 变量
- [ ] 响应式布局正常
- [ ] 加载状态和错误处理完善

---

## 9. 实施记录

### 2026-04-19: 框架重构完成

**完成的工作**：
1. 创建 `src/components/framework/` 目录
2. 创建通用类型定义 `types.ts`
3. 创建通用状态管理 `indicator.store.ts`
4. 创建通用组件：
   - `InfoPanel.vue`
   - `CaseLibrary.vue`
   - `ChartContainer.vue`
   - `IndicatorPage.vue`
5. 创建 MACD 配置 `src/config/macd.config.ts`
6. 创建 MACD 页面入口 `MacdPage.vue`
7. 更新数据生成器接口 `dataGenerator.ts`

**最小工作量示例**：
```vue
<!-- 最低只需 10 行代码 -->
<script setup lang="ts">
import IndicatorPage from '@/components/framework/IndicatorPage.vue'
import { maConfig } from '@/config/ma.config'
</script>

<template>
  <IndicatorPage :config="maConfig" />
</template>
```

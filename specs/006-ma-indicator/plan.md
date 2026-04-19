# MA 移动平均线 - 实施计划

> 计划版本: v1.0.0
> 创建日期: 2026-04-19
> 基于规格: specs/006-ma-indicator/spec.md

---

## 1. 文件结构

```
src/
├── core/
│   ├── ma/
│   │   ├── types.ts           # MA 指标类型定义
│   │   └── dataGenerator.ts   # MA 数据生成器
│   └── indicators/
│       ├── ma.ts               # MA 指标计算函数
│       └── dataGenerator.ts    # 更新：添加 MA 支持
│
├── config/
│   └── ma.config.ts            # MA 指标配置
│
└── components/
    └── ma/
        └── MaPage.vue          # MA 页面入口
```

---

## 2. 实施步骤

### Step 1: 创建 MA 类型定义

**文件**: `src/core/ma/types.ts`

```typescript
// 枚举和常量
export enum MAFeatureType {
  // 基础特征
  GoldenCross = 'ma_golden_cross',
  DeathCross = 'ma_death_cross',
  BullishAlignment = 'bullish_alignment',
  BearishAlignment = 'bearish_alignment',
  
  // 进阶特征
  MaSupport = 'ma_support',
  MaResistance = 'ma_resistance',
  MaConvergence = 'ma_convergence',
  MaDivergence = 'ma_divergence',
  MaEntanglement = 'ma_entanglement',
  
  // 葛兰碧法则
  GranvilleBuy1 = 'granville_buy_1',
  GranvilleBuy2 = 'granville_buy_2',
  GranvilleBuy3 = 'granville_buy_3',
  GranvilleBuy4 = 'granville_buy_4',
  GranvilleSell1 = 'granville_sell_1',
  GranvilleSell2 = 'granville_sell_2',
  GranvilleSell3 = 'granville_sell_3',
  GranvilleSell4 = 'granville_sell_4',
}

// MA 参数
export const DEFAULT_MA_PARAMS = {
  ma5: 5,
  ma10: 10,
  ma20: 20,
  ma60: 60,
}

// 水印
export const WATERMARK_TEXT = 'Stock Tech Teacher - 仅供教学使用'
```

---

### Step 2: 创建 MA 计算函数

**文件**: `src/core/indicators/ma.ts`

```typescript
/**
 * 计算 SMA（简单移动平均）
 */
export function calculateSMA(prices: number[], period: number): number[] {
  const result: number[] = []
  for (let i = period - 1; i < prices.length; i++) {
    const sum = prices.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0)
    result.push(sum / period)
  }
  return result
}

/**
 * 计算所有 MA 数据
 */
export function calculateMA(klines: Kline[], params = DEFAULT_MA_PARAMS): MAIndicator[] {
  const closes = klines.map(k => k.close)
  const ma5 = calculateSMA(closes, params.ma5)
  const ma10 = calculateSMA(closes, params.ma10)
  const ma20 = calculateSMA(closes, params.ma20)
  const ma60 = calculateSMA(closes, params.ma60)
  
  // 返回与 K 线对齐的 MA 数据
  // ...
}
```

---

### Step 3: 创建 MA 数据生成器

**文件**: `src/core/ma/dataGenerator.ts`

```typescript
// 导出常量
export { DEFAULT_MA_PARAMS, WATERMARK_TEXT, MAFeatureType }

// 导出案例生成函数
export function generateBullishAlignmentCase(): TeachingCase { ... }
export function generateBearishAlignmentCase(): TeachingCase { ... }
export function generateGoldenCrossCase(): TeachingCase { ... }
export function generateDeathCrossCase(): TeachingCase { ... }
export function generateSupportBounceCase(): TeachingCase { ... }
export function generateConvergenceBreakCase(): TeachingCase { ... }
export function generateGranvilleRulesCase(): TeachingCase { ... }

// 导出案例元数据
export const TEACHING_CASES: TeachingCase[] = [
  generateBullishAlignmentCase(),
  generateBearishAlignmentCase(),
  generateGoldenCrossCase(),
  generateDeathCrossCase(),
  generateSupportBounceCase(),
  generateConvergenceBreakCase(),
  generateGranvilleRulesCase(),
]

export function getCaseMetadata(): CaseMeta[] { ... }
export function getCaseById(id: string): TeachingCase | undefined { ... }
```

---

### Step 4: 创建 MA 配置

**文件**: `src/config/ma.config.ts`

```typescript
export const maConfig: IndicatorConfig = {
  meta: {
    id: 'ma',
    name: 'MA',
    nameEn: 'Moving Average',
  },
  
  infoPanel: {
    name: 'MA 指标教学',
    definitions: [
      { key: 'MA5', formula: 'SMA(CLOSE, 5)', color: '#94A3B8' },
      { key: 'MA10', formula: 'SMA(CLOSE, 10)', color: '#3B82F6' },
      { key: 'MA20', formula: 'SMA(CLOSE, 20)', color: '#8B5CF6' },
      { key: 'MA60', formula: 'SMA(CLOSE, 60)', color: '#F59E0B' },
    ],
    learningPoints: [...],
    teachingTips: [...],
  },
  
  defaultParams: { ma5: 5, ma10: 10, ma20: 20, ma60: 60 },
  defaultVisibility: { ma5: true, ma10: true, ma20: true, ma60: true },
  
  featureTypes: [
    { type: 'ma_golden_cross', label: '金叉', color: '#FFD700', priority: 'high' },
    { type: 'ma_death_cross', label: '死叉', color: '#EF4444', priority: 'high' },
    // ...
  ],
  
  categories: [
    { id: 'basic_signal', label: '基础信号' },
    { id: 'pattern_analysis', label: '形态分析' },
    { id: 'comprehensive', label: '综合应用' },
  ],
  
  difficulties: [
    { value: 'beginner', label: '入门', color: '#86C28A' },
    { value: 'elementary', label: '初级', color: '#7BA3D4' },
    { value: 'advanced', label: '高级', color: '#D4857A' },
  ],
}
```

---

### Step 5: 创建 MA 页面入口

**文件**: `src/components/ma/MaPage.vue`

```vue
<script setup lang="ts">
import IndicatorPage from '@/components/framework/IndicatorPage.vue'
import { maConfig } from '@/config/ma.config'

defineProps<{
  initialCaseId?: string
}>()
</script>

<template>
  <IndicatorPage :config="maConfig" :initial-case-id="initialCaseId" />
</template>
```

---

### Step 6: 更新通用数据生成器

**文件**: `src/core/indicators/dataGenerator.ts`

```typescript
export async function getCaseMetadata(indicatorId: string): Promise<CaseMeta[]> {
  switch (indicatorId) {
    case 'macd': {
      const { getCaseMetadata: getMacdMetadata } = await import(`@/core/${indicatorId}/dataGenerator`)
      return getMacdMetadata()
    }
    case 'ma': {
      const { getCaseMetadata: getMaMetadata } = await import(`@/core/${indicatorId}/dataGenerator`)
      return getMaMetadata()
    }
    default:
      return []
  }
}

export async function getCaseById(indicatorId: string, caseId: string): Promise<TeachingCase | null> {
  switch (indicatorId) {
    case 'macd': {
      const { getCaseById: getMacdCase } = await import(`@/core/${indicatorId}/dataGenerator`)
      const caseData = getMacdCase(caseId)
      if (caseData) {
        return { ...caseData, indicatorData: caseData.macdData as unknown as IndicatorData[] }
      }
      return null
    }
    case 'ma': {
      const { getCaseById: getMaCase } = await import(`@/core/${indicatorId}/dataGenerator`)
      const caseData = getMaCase(caseId)
      if (caseData) {
        return { ...caseData, indicatorData: caseData.maData as unknown as IndicatorData[] }
      }
      return null
    }
    default:
      return null
  }
}
```

---

## 3. 案例数据生成详解

### 3.1 基础辅助函数

```typescript
/**
 * 生成时间戳序列
 */
function generateTimeSeries(startTime: number, bars: number): string[] { ... }

/**
 * 生成 K 线数据
 */
function generateKlines(
  basePrice: number,
  bars: number,
  volatility: number,
  trend: 'up' | 'down' | 'sideways',
  trendStrength: number
): Kline[] { ... }

/**
 * 计算 MA
 */
function calculateMAForKlines(klines: Kline[]): MAIndicator[] { ... }
```

### 3.2 特征点检测

```typescript
/**
 * 检测金叉：MA5 从下穿过 MA20
 */
function detectGoldenCross(maData: MAIndicator[]): number[] { ... }

/**
 * 检测死叉：MA5 从上穿过 MA20
 */
function detectDeathCross(maData: MAIndicator[]): number[] { ... }

/**
 * 检测多头排列：MA5 > MA10 > MA20 > MA60
 */
function detectBullishAlignment(maData: MAIndicator[]): number[] { ... }

/**
 * 检测均线支撑：价格回踩均线后反弹
 */
function detectMaSupport(klines: Kline[], maData: MAIndicator[]): number { ... }

/**
 * 检测均线收敛：均线间距收窄
 */
function detectMaConvergence(maData: MAIndicator[]): { start: number; end: number } { ... }
```

---

## 4. 实施顺序

```
┌─────────────────────────────────────┐
│  Step 1: MA 类型定义                 │
│  └── src/core/ma/types.ts          │
├─────────────────────────────────────┤
│  Step 2: MA 计算函数                 │
│  └── src/core/indicators/ma.ts     │
├─────────────────────────────────────┤
│  Step 3: MA 数据生成器               │
│  └── src/core/ma/dataGenerator.ts  │
│      ├── 辅助函数                    │
│      ├── 7 个案例生成函数            │
│      └── 导出函数                    │
├─────────────────────────────────────┤
│  Step 4: MA 配置                     │
│  └── src/config/ma.config.ts        │
├─────────────────────────────────────┤
│  Step 5: MA 页面入口                 │
│  └── src/components/ma/MaPage.vue  │
├─────────────────────────────────────┤
│  Step 6: 更新通用数据生成器           │
│  └── src/core/indicators/dataGenerator.ts │
└─────────────────────────────────────┘
```

---

## 5. 验收清单

### 5.1 类型和工具函数
- [ ] MAFeatureType 枚举完整
- [ ] DEFAULT_MA_PARAMS 定义正确
- [ ] calculateSMA 函数正确

### 5.2 数据生成器
- [ ] 7 个案例全部实现
- [ ] 所有特征点检测正确
- [ ] K 线数据符合要求（无未来函数）

### 5.3 配置和页面
- [ ] maConfig 包含所有必填字段
- [ ] MaPage.vue 使用通用框架
- [ ] 页面可正常访问

### 5.4 集成测试
- [ ] 案例切换正常
- [ ] 图表渲染正确
- [ ] 特征点高亮显示

---

## 6. 预计工作量

| 步骤 | 文件 | 预计代码量 |
|------|------|-----------|
| 1 | types.ts | ~50 行 |
| 2 | ma.ts | ~80 行 |
| 3 | dataGenerator.ts | ~600 行 |
| 4 | ma.config.ts | ~80 行 |
| 5 | MaPage.vue | ~15 行 |
| 6 | dataGenerator.ts (更新) | ~20 行 |
| **总计** | | **~845 行** |

相比直接实现（预计 1000+ 行），使用框架可节省约 **20%** 代码量。

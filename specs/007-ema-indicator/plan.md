# EMA 指数移动平均线 - 实施计划

> 计划版本: v1.0.0
> 创建日期: 2026-04-20
> 基于规格: specs/007-ema-indicator/spec.md

---

## 1. 文件结构

```
src/
├── core/
│   ├── ema/
│   │   ├── types.ts           # EMA 指标类型定义
│   │   └── dataGenerator.ts   # EMA 数据生成器
│   └── indicators/
│       ├── ema.ts               # EMA 指标计算函数
│       └── dataGenerator.ts    # 更新：添加 EMA 支持
│
├── config/
│   └── ema.config.ts            # EMA 指标配置
│
└── components/
    └── ema/
        └── EmaPage.vue          # EMA 页面入口
```

---

## 2. 实施步骤

### Step 1: 创建 EMA 类型定义

**文件**: `src/core/ema/types.ts`

```typescript
// 枚举和常量
export enum EMAFeatureType {
  // 基础特征
  GoldenCross = 'ema_golden_cross',
  DeathCross = 'ema_death_cross',
  BullishAlignment = 'ema_bullish_alignment',
  BearishAlignment = 'ema_bearish_alignment',
  
  // 进阶特征
  EmaSupport = 'ema_support',
  EmaResistance = 'ema_resistance',
  EmaDivergence = 'ema_divergence',
  EmaConvergence = 'ema_convergence',
  EmaExpansion = 'ema_expansion',
  
  // 高级特征
  PriceCrossEma = 'price_cross_ema',
  EmaSlopeChange = 'ema_slope_change',
}

// EMA 参数
export const DEFAULT_EMA_PARAMS = {
  ema5: 5,
  ema10: 10,
  ema20: 20,
  ema60: 60,
}

// 水印
export const WATERMARK_TEXT = 'Stock Tech Teacher - 仅供教学使用'
```

---

### Step 2: 创建 EMA 计算函数

**文件**: `src/core/indicators/ema.ts`

```typescript
/**
 * 计算 EMA（指数移动平均）
 */
export function calculateEMA(prices: number[], period: number): number[] {
  const ema: number[] = [];
  // 初始值使用 SMA
  const sma = prices.slice(0, period).reduce((sum, price) => sum + price, 0) / period;
  ema.push(sma);
  
  const multiplier = 2 / (period + 1);
  for (let i = period; i < prices.length; i++) {
    const currentEMA = (prices[i] - ema[i - period]) * multiplier + ema[i - period];
    ema.push(currentEMA);
  }
  
  // 填充前 period-1 个值为 NaN
  const result: number[] = Array(period - 1).fill(NaN);
  result.push(...ema);
  return result;
}

/**
 * 计算 EMA 斜率
 */
export function calculateEMASlope(ema: number[], periods: number = 5): number {
  if (ema.length < periods) return 0;
  const start = ema.length - periods;
  const end = ema.length - 1;
  return (ema[end] - ema[start]) / periods;
}

/**
 * 检测背离
 */
export function detectDivergence(prices: number[], ema: number[], lookback: number = 20): boolean {
  const recentHigh = Math.max(...prices.slice(-lookback));
  const recentHighIndex = prices.slice(-lookback).indexOf(recentHigh) + prices.length - lookback;
  
  const emaRecentHigh = Math.max(...ema.slice(-lookback));
  const emaRecentHighIndex = ema.slice(-lookback).indexOf(emaRecentHigh) + ema.length - lookback;
  
  return recentHighIndex > emaRecentHighIndex;
}

/**
 * 计算所有 EMA 数据
 */
export function calculateEMAForKlines(klines: Kline[], params = DEFAULT_EMA_PARAMS): EMAIndicator[] {
  const closes = klines.map(k => k.close);
  const ema5 = calculateEMA(closes, params.ema5);
  const ema10 = calculateEMA(closes, params.ema10);
  const ema20 = calculateEMA(closes, params.ema20);
  const ema60 = calculateEMA(closes, params.ema60);
  
  // 返回与 K 线对齐的 EMA 数据
  // ...
}
```

---

### Step 3: 创建 EMA 数据生成器

**文件**: `src/core/ema/dataGenerator.ts`

```typescript
// 导出常量
export { DEFAULT_EMA_PARAMS, WATERMARK_TEXT, EMAFeatureType }

// 导出案例生成函数
export function generateEmaBullishAlignmentCase(): TeachingCase { ... }
export function generateEmaBearishAlignmentCase(): TeachingCase { ... }
export function generateEmaGoldenCrossCase(): TeachingCase { ... }
export function generateEmaDeathCrossCase(): TeachingCase { ... }
export function generateEmaSupportBounceCase(): TeachingCase { ... }
export function generateEmaDivergenceCase(): TeachingCase { ... }
export function generateEmaTrendFollowingCase(): TeachingCase { ... }

// 导出案例元数据
export const TEACHING_CASES: TeachingCase[] = [
  generateEmaBullishAlignmentCase(),
  generateEmaBearishAlignmentCase(),
  generateEmaGoldenCrossCase(),
  generateEmaDeathCrossCase(),
  generateEmaSupportBounceCase(),
  generateEmaDivergenceCase(),
  generateEmaTrendFollowingCase(),
]

export function getCaseMetadata(): CaseMeta[] { ... }
export function getCaseById(id: string): TeachingCase | undefined { ... }
```

---

### Step 4: 创建 EMA 配置

**文件**: `src/config/ema.config.ts`

```typescript
export const emaConfig: IndicatorConfig = {
  meta: {
    id: 'ema',
    name: 'EMA',
    nameEn: 'Exponential Moving Average',
  },
  
  infoPanel: {
    name: 'EMA 指标教学',
    definitions: [
      { key: 'EMA5', formula: 'EMA(CLOSE, 5)', color: '#10B981' },
      { key: 'EMA10', formula: 'EMA(CLOSE, 10)', color: '#3B82F6' },
      { key: 'EMA20', formula: 'EMA(CLOSE, 20)', color: '#8B5CF6' },
      { key: 'EMA60', formula: 'EMA(CLOSE, 60)', color: '#F59E0B' },
    ],
    learningPoints: [...],
    teachingTips: [...],
  },
  
  defaultParams: { ema5: 5, ema10: 10, ema20: 20, ema60: 60 },
  defaultVisibility: { ema5: true, ema10: true, ema20: true, ema60: true },
  
  featureTypes: [
    { type: 'ema_golden_cross', label: '金叉', color: '#FFD700', priority: 'high' },
    { type: 'ema_death_cross', label: '死叉', color: '#EF4444', priority: 'high' },
    { type: 'ema_bullish_alignment', label: '多头排列', color: '#10B981', priority: 'high' },
    { type: 'ema_bearish_alignment', label: '空头排列', color: '#EF4444', priority: 'high' },
    { type: 'ema_support', label: 'EMA 支撑', color: '#10B981', priority: 'medium' },
    { type: 'ema_resistance', label: 'EMA 阻力', color: '#EF4444', priority: 'medium' },
    { type: 'ema_divergence', label: 'EMA 背离', color: '#F59E0B', priority: 'medium' },
    { type: 'ema_convergence', label: 'EMA 收敛', color: '#8B5CF6', priority: 'medium' },
    { type: 'ema_expansion', label: 'EMA 发散', color: '#3B82F6', priority: 'medium' },
  ],
  
  categories: [
    { id: 'basic_signal', label: '基础信号' },
    { id: 'pattern_analysis', label: '形态分析' },
    { id: 'comprehensive', label: '综合应用' },
  ],
  
  difficulties: [
    { value: 'beginner', label: '入门', color: '#86C28A' },
    { value: 'elementary', label: '初级', color: '#7BA3D4' },
    { value: 'intermediate', label: '中级', color: '#E8A87C' },
    { value: 'advanced', label: '高级', color: '#D4857A' },
  ],
}
```

---

### Step 5: 创建 EMA 页面入口

**文件**: `src/components/ema/EmaPage.vue`

```vue
<script setup lang="ts">
import IndicatorPage from '@/components/framework/IndicatorPage.vue'
import { emaConfig } from '@/config/ema.config'

defineProps<{
  initialCaseId?: string
}>()
</script>

<template>
  <IndicatorPage :config="emaConfig" :initial-case-id="initialCaseId" />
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
    case 'ema': {
      const { getCaseMetadata: getEmaMetadata } = await import(`@/core/${indicatorId}/dataGenerator`)
      return getEmaMetadata()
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
    case 'ema': {
      const { getCaseById: getEmaCase } = await import(`@/core/${indicatorId}/dataGenerator`)
      const caseData = getEmaCase(caseId)
      if (caseData) {
        return { ...caseData, indicatorData: caseData.emaData as unknown as IndicatorData[] }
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
 * 计算 EMA
 */
function calculateEMAForKlines(klines: Kline[]): EMAIndicator[] { ... }
```

### 3.2 特征点检测

```typescript
/**
 * 检测金叉：EMA5 从下穿过 EMA20
 */
function detectEmaGoldenCross(emaData: EMAIndicator[]): number[] { ... }

/**
 * 检测死叉：EMA5 从上穿过 EMA20
 */
function detectEmaDeathCross(emaData: EMAIndicator[]): number[] { ... }

/**
 * 检测多头排列：EMA5 > EMA10 > EMA20 > EMA60
 */
function detectEmaBullishAlignment(emaData: EMAIndicator[]): number[] { ... }

/**
 * 检测 EMA 支撑：价格回踩 EMA 后反弹
 */
function detectEmaSupport(klines: Kline[], emaData: EMAIndicator[]): number { ... }

/**
 * 检测 EMA 背离：价格与 EMA 走势不一致
 */
function detectEmaDivergence(klines: Kline[], emaData: EMAIndicator[]): number { ... }
```

---

## 4. 实施顺序

```
┌─────────────────────────────────────┐
│  Step 1: EMA 类型定义               │
│  └── src/core/ema/types.ts         │
├─────────────────────────────────────┤
│  Step 2: EMA 计算函数               │
│  └── src/core/indicators/ema.ts    │
├─────────────────────────────────────┤
│  Step 3: EMA 数据生成器             │
│  └── src/core/ema/dataGenerator.ts │
│      ├── 辅助函数                    │
│      ├── 7 个案例生成函数            │
│      └── 导出函数                    │
├─────────────────────────────────────┤
│  Step 4: EMA 配置                   │
│  └── src/config/ema.config.ts       │
├─────────────────────────────────────┤
│  Step 5: EMA 页面入口               │
│  └── src/components/ema/EmaPage.vue │
├─────────────────────────────────────┤
│  Step 6: 更新通用数据生成器           │
│  └── src/core/indicators/dataGenerator.ts │
└─────────────────────────────────────┘
```

---

## 5. 验收清单

### 5.1 类型和工具函数
- [ ] EMAFeatureType 枚举完整
- [ ] DEFAULT_EMA_PARAMS 定义正确
- [ ] calculateEMA 函数正确
- [ ] calculateEMASlope 函数正确
- [ ] detectDivergence 函数正确

### 5.2 数据生成器
- [ ] 7 个案例全部实现
- [ ] 所有特征点检测正确
- [ ] K 线数据符合要求（无未来函数）

### 5.3 配置和页面
- [ ] emaConfig 包含所有必填字段
- [ ] EmaPage.vue 使用通用框架
- [ ] 页面可正常访问

### 5.4 集成测试
- [ ] 案例切换正常
- [ ] 图表渲染正确
- [ ] 特征点高亮显示
- [ ] 性能优化有效

---

## 6. 预计工作量

| 步骤 | 文件 | 预计代码量 |
|------|------|-----------|
| 1 | types.ts | ~60 行 |
| 2 | ema.ts | ~100 行 |
| 3 | dataGenerator.ts | ~650 行 |
| 4 | ema.config.ts | ~90 行 |
| 5 | EmaPage.vue | ~15 行 |
| 6 | dataGenerator.ts (更新) | ~30 行 |
| **总计** | | **~945 行** |

相比直接实现（预计 1100+ 行），使用框架可节省约 **20%** 代码量。
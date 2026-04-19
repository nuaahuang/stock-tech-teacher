# 003 - MACD指标教学页面数据契约

---

## 概述

本契约定义了MACD指标教学页面的数据接口、数据格式和数据流规范，确保数据一致性、计算准确性和教学有效性。

---

## 1. 核心数据接口契约

### 1.1 K线数据 (KlineData)

```typescript
interface KlineData {
  date: string;           // ISO 8601格式
  open: number;           // 开盘价，保留2位小数
  high: number;           // 最高价，保留2位小数
  low: number;            // 最低价，保留2位小数
  close: number;          // 收盘价，保留2位小数
  volume: number;         // 成交量（整数）
  turnover?: number;      // 成交额（可选）
  annotations?: {
    isKeyPoint: boolean;
    note?: string;
  };
}
```

### 1.2 MACD指标数据 (MACDIndicatorData)

```typescript
interface MACDIndicatorData {
  emaFast: number[];
  emaSlow: number[];
  dif: number[];
  dea: number[];
  macd: number[];
  difNormalized: number[];
  deaNormalized: number[];
  macdNormalized: number[];
  parameters: {
    fastPeriod: number;
    slowPeriod: number;
    signalPeriod: number;
  };
  metadata: {
    calculationTime: number;
    dataPoints: number;
    warmupPeriod: number;
  };
}
```

### 1.3 特征点数据 (FeatureData)

```typescript
type FeatureType = 
  | 'golden_cross'
  | 'dead_cross'
  | 'top_divergence'
  | 'bottom_divergence'
  | 'zero_axis_touch'
  | 'volume_spike'
  | 'momentum_change'
  | 'trend_confirmation'
  | 'warning_signal';

interface FeatureData {
  id: string;
  type: FeatureType;
  frame: number;
  dataRequirements: {
    priceCondition: string;
    volumeCondition: string;
    indicatorCondition: string;
    mustBeTrue: boolean[];
  };
  annotation: {
    title: string;
    description: string;
    position: { x: number; y: number };
    visualStyle: {
      color: string;
      shape: 'circle' | 'arrow' | 'rectangle' | 'line';
      size: number;
      opacity: number;
    };
  };
  teachingPoints: {
    phenomenon: string;
    cause: string;
    tradingSignificance: string;
    cautions: string[];
  };
  affectedIndicators: string[];
}
```

### 1.4 教学案例数据 (TeachingCaseData)

```typescript
interface TeachingCaseData {
  id: string;
  name: string;
  description: string;
  teachingObjective: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  klines: KlineData[];
  indicators: MACDIndicatorData;
  features: FeatureData[];
  technicalRequirements: {
    priceTrend: string;
    volatility: 'low' | 'medium' | 'high';
    keyLocations: string[];
    specialRequirements: string;
  };
  metadata: {
    dataPoints: number;
    durationDays: number;
    simulated: boolean;
    watermark: string;  // 必须包含"模拟数据，仅供教学使用"
    validationStatus: 'valid' | 'warning' | 'invalid';
  };
}
```

---

## 2. 数据计算契约

### 2.1 MACD计算公式契约

```typescript
// EMA计算：EMA_today = (price_today × 2/(N+1)) + (EMA_yesterday × (N-1)/(N+1))
// DIF计算：DIF = EMA_fast - EMA_slow
// DEA计算：DEA = EMA(DIF, signalPeriod)
// MACD柱计算：MACD = (DIF - DEA) × 2

// 预热期：EMA需要预热期，预热期数据使用null填充
// 无未来函数：禁止使用未来数据计算当前指标
```

### 2.2 数据标准化契约

```typescript
// 价格标准化：映射到图表高度80%范围内，保留10%边距
// MACD柱标准化：zeroLine + v * scale，保持正负对称
```

### 2.3 数据验证契约

```typescript
interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  suggestions: string[];
}

// 验证内容：
// 1. 数据长度验证（60-120根K线）
// 2. 指标计算验证（公式准确性）
// 3. 特征点位置验证（frame范围）
// 4. 未来函数检测（无未来数据）
// 5. 教学逻辑验证（特征连贯性）
```

---

## 3. 数据生成契约

### 3.1 模拟数据生成契约

```typescript
interface PriceGeneratorConfig {
  startPrice: number;
  trend: 'up' | 'down' | 'sideways';
  volatility: number;
  drift: number;
  period: number;
}

// 生成要求：
// 1. 基于几何布朗运动模型
// 2. 包含完整的OHLC生成
// 3. 成交量与价格变动正相关
// 4. 支持特殊事件注入（金叉、背离等）
```

### 3.2 特征点注入契约

```typescript
// 金叉注入要求：
// 1. DIF在零轴下方开始走平
// 2. DIF上穿DEA形成金叉
// 3. 金叉当日成交量放大1.5倍以上
// 4. 金叉后MACD柱由负转正

// 背离注入要求：
// 1. 价格创新高/新低（≥5%）
// 2. DIF未创新高/新低
// 3. 成交量形成量价背离
// 4. 背离后出现确认信号
```

---

## 4. 数据存储契约

### 4.1 JSON文件结构契约

```json
// 案例数据文件结构（/public/data/macd/cases/{id}.json）
{
  "id": "golden-cross",
  "name": "标准金叉买入信号",
  "description": "...",
  "difficulty": "beginner",
  "klines": [...],
  "indicators": {...},
  "features": [...],
  "metadata": {
    "dataPoints": 80,
    "durationDays": 80,
    "simulated": true,
    "watermark": "模拟数据，仅供教学使用"
  }
}
```

### 4.2 索引文件契约

```json
// 案例索引文件结构（/public/data/macd/index.json）
{
  "cases": [
    {
      "id": "golden-cross",
      "name": "标准金叉买入信号",
      "difficulty": "beginner",
      "description": "识别最基本的买入信号",
      "estimatedDuration": "5分钟",
      "thumbnail": "/data/macd/thumbnails/golden-cross.png"
    }
  ],
  "categories": [
    {
      "id": "basic-signals",
      "name": "基础信号",
      "caseIds": ["golden-cross", "dead-cross"]
    }
  ]
}
```

---

## 5. 数据流契约

### 5.1 数据加载流程

```
用户点击案例
  → 加载案例索引
  → 获取案例ID
  → 异步加载案例数据JSON
  → 数据验证
  → 存储到状态管理
  → 传递到图表组件
```

### 5.2 数据更新流程

```
参数更改
  → 重新计算指标
  → 验证计算准确性
  → 更新状态管理
  → 图表重新渲染
```

### 5.3 数据缓存策略

```typescript
// 缓存策略：
// 1. 最近使用的案例缓存（最大3个）
// 2. 相邻案例预加载
// 3. 计算结果缓存（参数作为key）
// 4. 定时清理过期缓存
```

---

## 6. 性能契约

### 6.1 计算性能目标

| 指标 | 目标值 | 测量方式 |
|------|--------|----------|
| 指标计算时间（120根K线） | < 10ms | `console.time()` |
| 数据加载时间（压缩后） | < 100ms | Network timing |
| 内存使用（单个案例） | < 2MB | Chrome DevTools |
| 缓存命中率 | > 80% | 性能监控 |

### 6.2 优化要求

1. **Web Worker计算**：MACD指标计算在Worker中执行
2. **增量更新**：只计算变更部分，避免全量重算
3. **数据压缩**：JSON使用gzip压缩，数值使用TypedArray
4. **懒加载**：按需加载特征点标注数据

---

## 7. 错误处理契约

### 7.1 数据错误类型

| 错误类型 | 处理方式 | 用户反馈 |
|----------|----------|----------|
| 数据格式错误 | 数据验证失败 | 显示错误提示，提供修复建议 |
| 计算错误 | 回退到上一有效状态 | 显示计算错误警告 |
| 网络加载失败 | 重试3次后降级 | 显示离线模式提示 |
| 内存不足 | 主动清理缓存 | 提示重新加载 |

### 7.2 数据恢复策略

```typescript
// 恢复策略：
// 1. 本地存储最近成功加载的案例
// 2. Service Worker缓存静态数据
// 3. 降级到简化数据版本
// 4. 用户操作历史记录
```

---

## 8. 测试契约

### 8.1 数据计算测试

```typescript
// 测试要求：
// 1. MACD公式计算准确性测试
// 2. 数据标准化正确性测试
// 3. 特征点注入逻辑测试
// 4. 数据验证规则测试
```

### 8.2 数据完整性测试

```typescript
// 测试要求：
// 1. 所有案例数据通过验证
// 2. 特征点位置准确
// 3. 教学逻辑连贯性
// 4. 性能指标达标
```

---

## 9. 宪法合规性验证

- [ ] **数据真实性**：所有模拟数据标注"模拟数据，仅供教学使用"
- [ ] **无未来函数**：指标计算不使用未来数据
- [ ] **教学有效性**：数据支持教学目标达成
- [ ] **性能要求**：数据计算和加载符合性能目标
- [ ] **类型安全**：所有数据接口有TypeScript定义

---

**版本**：1.0 | **创建日期**：2026-04-18 | **更新日期**：2026-04-18
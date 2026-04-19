# MACD 指标教学数据模型

## 1. 核心数据实体

### 1.1 K线数据 (Kline)

**定义**：单个时间周期的价格与成交量数据

```typescript
interface Kline {
  date: string;           // ISO 8601 日期时间，如 "2026-04-18T09:30:00"
  open: number;           // 开盘价
  high: number;           // 最高价
  low: number;            // 最低价
  close: number;          // 收盘价
  volume: number;         // 成交量
  turnover?: number;      // 成交额（可选）
}
```

**约束**：
- 价格精度：保留2位小数
- 成交量单位：股数（整数）
- 时间序列：严格按时间升序排列

### 1.2 MACD 指标数据 (MACDIndicator)

**定义**：MACD 相关指标计算结果

```typescript
interface MACDIndicator {
  // 原始计算值
  emaFast: number[];      // 快速EMA（默认12日）
  emaSlow: number[];      // 慢速EMA（默认26日）
  dif: number[];          // DIF线 = emaFast - emaSlow
  dea: number[];          // DEA线 = DIF的9日EMA
  macd: number[];         // MACD柱 = (DIF - DEA) × 2
  
  // 标准化值（用于图表显示）
  difNormalized: number[];
  deaNormalized: number[];
  macdNormalized: number[];
  
  // 元数据
  parameters: {
    fastPeriod: number;   // 快速EMA周期，默认12
    slowPeriod: number;   // 慢速EMA周期，默认26
    signalPeriod: number; // 信号线周期，默认9
  };
}
```

### 1.3 特征点 (Feature)

**定义**：教学案例中的关键技术点

```typescript
type FeatureType =
  | 'golden_cross'        // 金叉
  | 'dead_cross'         // 死叉
  | 'top_divergence'     // 顶背离
  | 'bottom_divergence'  // 底背离
  | 'zero_axis_touch'    // 零轴触碰
  | 'volume_spike'       // 成交量放大
  | 'momentum_change'    // 动量变化
  | 'trend_confirmation' // 趋势确认
  | 'warning_signal';    // 警示信号

interface Feature {
  id: string;                    // 特征点唯一标识
  type: FeatureType;             // 特征类型
  frame: number;                 // K线索引（0-based）
  affectedIndicators: string[];  // 影响的指标，如 ['dif', 'dea', 'macd']
  
  // 视觉标注
  annotation: {
    title: string;               // 标题，如 "金叉形成"
    description: string;         // 详细描述
    position: {
      x: number;                // 图表坐标X（像素）
      y: number;                // 图表坐标Y（像素）
    };
    visualStyle: {
      color: string;            // 标注颜色
      shape: 'circle' | 'arrow' | 'rectangle' | 'line';
      size: number;             // 尺寸
      opacity: number;          // 透明度 0-1
    };
  };
  
  // 教学要点
  teachingPoints: {
    phenomenon: string;          // 当前现象描述
    cause: string;              // 形成原因
    tradingSignificance: string; // 交易意义
    cautions: string[];          // 注意事项数组
  };
}
```

### 1.4 教学案例 (TeachingCase)

**定义**：完整的教学案例包

```typescript
interface TeachingCase {
  id: string;                    // 案例ID，如 "golden-cross"
  name: string;                  // 案例名称，如 "标准金叉买入信号"
  description: string;           // 案例描述
  teachingObjective: string;     // 教学目标
  difficulty: 'beginner' | 'intermediate' | 'advanced'; // 难度等级
  
  // 数据
  klines: Kline[];               // K线数据（60-120根）
  indicators: MACDIndicator;     // 指标计算数据
  features: Feature[];           // 特征点数组
  
  // 技术特征要求
  technicalRequirements: {
    priceTrend: string;          // 价格趋势描述
    volatility: 'low' | 'medium' | 'high'; // 波动率
    keyLocations: string[];      // 关键位置描述
    specialRequirements: string; // 特殊要求
  };
  
  // 元数据
  metadata: {
    dataPoints: number;          // 数据点总数
    durationDays: number;        // 时间跨度（天）
    simulated: boolean;          // 是否为模拟数据
    watermark: string;           // 水印文本
  };
}
```

## 2. 数据结构关系

```
TeachingCase
├── klines: Kline[]                (1:N)
├── indicators: MACDIndicator      (1:1)
└── features: Feature[]            (1:N)
    └── affectedIndicators: string[] (N:M 关联指标)
```

## 3. 数据计算规则

### 3.1 MACD 计算公式

**EMA（指数移动平均）**：
```
EMA_today = (price_today × 2/(N+1)) + (EMA_yesterday × (N-1)/(N+1))
```
其中 N 为周期数（快速EMA=12，慢速EMA=26，信号线=9）

**DIF线**：
```
DIF = EMA_fast - EMA_slow
```

**DEA线**：
```
DEA = EMA(DIF, 9)
```

**MACD柱**：
```
MACD = (DIF - DEA) × 2
```

### 3.2 数据标准化规则

**价格标准化**：
```typescript
// 将价格缩放到图表显示范围
function normalizePrice(prices: number[], chartHeight: number): number[] {
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  
  return prices.map(p => 
    ((p - min) / range) * chartHeight * 0.8 + chartHeight * 0.1
  );
}
```

**MACD柱标准化**：
```typescript
// MACD柱需要对称缩放，正值向上，负值向下
function normalizeMacd(macdValues: number[], zeroLine: number, scale: number): number[] {
  return macdValues.map(v => zeroLine + v * scale);
}
```

## 4. 模拟数据生成规则

### 4.1 K线数据生成

**基础价格序列**：
```typescript
interface PriceGeneratorConfig {
  startPrice: number;     // 起始价格
  trend: 'up' | 'down' | 'sideways'; // 趋势方向
  volatility: number;     // 波动率系数 (0.01 = 1%)
  drift: number;         // 漂移率（每日平均涨跌幅）
  period: number;        // 周期（天）
}

function generateKlines(config: PriceGeneratorConfig): Kline[] {
  // 实现基于几何布朗运动的模拟
  // 包含开盘、最高、最低、收盘价生成
  // 成交量与价格变动正相关
}
```

### 4.2 特征点注入

**金叉注入规则**：
1. 确保DIF在零轴下方开始走平
2. 选择合适的时间点使DIF上穿DEA
3. 调整当日成交量放大1.5倍以上
4. 确保金叉后MACD柱由负转正

**背离注入规则**：
1. 创建两个价格高点/低点
2. 确保价格创新高/新低
3. 确保DIF未创新高/新低
4. 调整成交量形成量价背离

## 5. 数据验证规则

### 5.1 完整性验证

```typescript
interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

function validateCase(case: TeachingCase): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // 1. 数据长度验证
  if (case.klines.length < 60 || case.klines.length > 120) {
    warnings.push(`案例包含${case.klines.length}根K线，建议60-120根`);
  }
  
  // 2. 指标计算验证
  const calculated = calculateMACD(case.klines);
  if (!arraysEqual(calculated.dif, case.indicators.dif, 0.001)) {
    errors.push('DIF计算值与提供值不一致');
  }
  
  // 3. 特征点位置验证
  case.features.forEach(feature => {
    if (feature.frame >= case.klines.length) {
      errors.push(`特征点${feature.id}的frame超出K线范围`);
    }
  });
  
  // 4. 未来函数检测
  if (hasFutureFunction(case)) {
    errors.push('检测到未来函数：指标计算使用了未来数据');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}
```

### 5.2 教学有效性验证

1. **特征点可见性**：所有特征点在图表上必须清晰可见
2. **教学逻辑连贯**：特征点之间应有合理的因果关系
3. **难度梯度**：案例难度应符合标注的难度等级
4. **风险提示**：高风险案例必须包含充分的风险提示

## 6. 数据存储格式

### 6.1 JSON 文件结构

**案例数据文件** (`/public/data/macd/cases/{id}.json`)：
```json
{
  "id": "golden-cross",
  "name": "标准金叉买入信号",
  "description": "...",
  "klines": [...],
  "indicators": {
    "dif": [...],
    "dea": [...],
    "macd": [...],
    "parameters": {
      "fastPeriod": 12,
      "slowPeriod": 26,
      "signalPeriod": 9
    }
  },
  "features": [...],
  "metadata": {
    "dataPoints": 80,
    "durationDays": 80,
    "simulated": true,
    "watermark": "模拟数据，仅供教学使用"
  }
}
```

### 6.2 索引文件

**案例索引** (`/public/data/macd/index.json`)：
```json
{
  "cases": [
    {
      "id": "golden-cross",
      "name": "标准金叉买入信号",
      "difficulty": "beginner",
      "description": "识别最基本的买入信号",
      "estimatedDuration": "5分钟",
      "thumbnail": "/data/macd/thumbnails/golden-cross.png"
    },
    // ... 其他案例
  ],
  "categories": [
    {
      "id": "basic-signals",
      "name": "基础信号",
      "caseIds": ["golden-cross", "dead-cross"]
    },
    {
      "id": "divergence",
      "name": "背离分析",
      "caseIds": ["top-divergence", "bottom-divergence"]
    },
    // ... 其他分类
  ]
}
```

## 7. 性能优化考虑

### 7.1 数据懒加载

- 初始只加载案例索引和当前案例
- 预加载相邻案例数据
- 按需加载特征点标注数据

### 7.2 内存管理

- 限制同时加载的案例数量（最大3个）
- 使用 TypedArray 存储大量数值数据
- 及时释放不再使用的案例数据

### 7.3 计算优化

- 使用 Web Worker 进行指标计算
- 缓存计算结果，避免重复计算
- 增量更新，避免全量重算
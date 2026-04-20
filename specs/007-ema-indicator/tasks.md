# EMA 指数移动平均线 - 任务执行计划

**Plan**: `/specs/007-ema-indicator/plan.md`  
**Last Updated**: 2026-04-20

---

## Phase 1: 核心基础设施

### Task 1.1: 创建 EMA 类型定义

**File**: `src/core/ema/types.ts`

**Tasks**:
- [ ] 创建 EMA 类型定义文件
- [ ] 定义 `EMAFeatureType` 枚举
  ```typescript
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
  ```
- [ ] 定义 `DEFAULT_EMA_PARAMS` 常量
- [ ] 导出 `WATERMARK_TEXT` 常量

**Definition of Done**:
- [ ] TypeScript 编译无错误
- [ ] 类型定义可被其他模块正确导入

---

### Task 1.2: 实现 EMA 计算函数

**File**: `src/core/indicators/ema.ts`

**Tasks**:
- [ ] 创建 EMA 计算函数文件
- [ ] 实现 `calculateEMA()` 函数
  ```typescript
  export function calculateEMA(prices: number[], period: number): number[] {
    // 实现 EMA 计算逻辑
  }
  ```
- [ ] 实现 `calculateEMASlope()` 函数
- [ ] 实现 `detectDivergence()` 函数
- [ ] 实现 `calculateEMAForKlines()` 函数

**Definition of Done**:
- [ ] 计算结果与标准 EMA 计算公式一致
- [ ] 函数可处理不同周期的 EMA 计算

---

### Task 1.3: 创建 EMA 配置文件

**File**: `src/config/ema.config.ts`

**Tasks**:
- [ ] 创建 EMA 配置文件
- [ ] 定义 `emaConfig` 对象
- [ ] 配置 EMA 线条颜色和参数
- [ ] 配置特征类型和优先级
- [ ] 配置案例分类和难度等级

**Definition of Done**:
- [ ] 配置文件包含所有必填字段
- [ ] 与 MA、MACD 配置格式保持一致

---

### Task 1.4: 创建 EMA 页面入口

**File**: `src/components/ema/EmaPage.vue`

**Tasks**:
- [ ] 创建 EMA 页面目录
- [ ] 创建 `EmaPage.vue` 文件
- [ ] 导入 `IndicatorPage` 组件
- [ ] 导入 `emaConfig` 配置
- [ ] 实现页面基本结构

**Definition of Done**:
- [ ] 页面可正常加载
- [ ] 使用通用框架组件

---

## Phase 2: 数据生成

### Task 2.1: 实现 EMA 数据生成器基础函数

**File**: `src/core/ema/dataGenerator.ts`

**Tasks**:
- [ ] 创建 EMA 数据生成器文件
- [ ] 实现基础辅助函数
  - `generateTimeSeries()`
  - `generateKlines()`
  - `calculateEMAForKlines()`
- [ ] 实现特征点检测函数
  - `detectEmaGoldenCross()`
  - `detectEmaDeathCross()`
  - `detectEmaBullishAlignment()`
  - `detectEmaSupport()`
  - `detectEmaDivergence()`

**Definition of Done**:
- [ ] 辅助函数可正常工作
- [ ] 特征点检测逻辑正确

---

### Task 2.2: 实现 EMA 案例数据生成

**File**: `src/core/ema/dataGenerator.ts`

**Tasks**:
- [ ] 实现 `generateEmaBullishAlignmentCase()` 函数
- [ ] 实现 `generateEmaBearishAlignmentCase()` 函数
- [ ] 实现 `generateEmaGoldenCrossCase()` 函数
- [ ] 实现 `generateEmaDeathCrossCase()` 函数
- [ ] 实现 `generateEmaSupportBounceCase()` 函数
- [ ] 实现 `generateEmaDivergenceCase()` 函数
- [ ] 实现 `generateEmaTrendFollowingCase()` 函数
- [ ] 定义 `TEACHING_CASES` 数组
- [ ] 实现 `getCaseMetadata()` 和 `getCaseById()` 函数

**Definition of Done**:
- [ ] 7 个案例数据生成函数都已实现
- [ ] 案例数据包含完整的特征点信息

---

## Phase 3: 系统集成

### Task 3.1: 更新通用数据生成器

**File**: `src/core/indicators/dataGenerator.ts`

**Tasks**:
- [ ] 在 `getCaseMetadata()` 函数中添加 EMA 支持
- [ ] 在 `getCaseById()` 函数中添加 EMA 支持

**Definition of Done**:
- [ ] 通用数据生成器可正确加载 EMA 案例数据
- [ ] 与 MA、MACD 集成方式保持一致

---

### Task 3.2: 集成 EMA 页面到系统路由

**File**: `src/types/navigation.ts`

**Tasks**:
- [ ] 在导航配置中添加 EMA 页面
- [ ] 配置 EMA 页面的路由路径
- [ ] 配置 EMA 页面的显示名称

**Definition of Done**:
- [ ] EMA 页面在导航菜单中显示
- [ ] 可通过路由访问 EMA 页面

---

### Task 3.3: 测试 EMA 页面访问

**Tasks**:
- [ ] 启动开发服务器
- [ ] 访问 EMA 页面
- [ ] 测试案例切换功能
- [ ] 测试图表显示功能

**Definition of Done**:
- [ ] EMA 页面可正常访问
- [ ] 案例切换功能正常
- [ ] 图表显示正确

---

## Phase 4: 性能优化

### Task 4.1: 实现 EMA 计算缓存机制

**File**: `src/core/indicators/ema.ts`

**Tasks**:
- [ ] 添加计算结果缓存
- [ ] 实现缓存键生成逻辑
- [ ] 实现缓存过期机制

**Definition of Done**:
- [ ] 重复计算时使用缓存结果
- [ ] 缓存命中率 > 90%

---

### Task 4.2: 优化 EMA 数据处理流程

**File**: `src/core/ema/dataGenerator.ts`

**Tasks**:
- [ ] 优化数据生成算法
- [ ] 减少不必要的计算
- [ ] 优化内存使用

**Definition of Done**:
- [ ] 数据生成速度提升 30%
- [ ] 内存使用减少 20%

---

## Phase 5: 测试与验收

### Task 5.1: 功能测试

**Tasks**:
- [ ] 测试 EMA 计算准确性
- [ ] 测试特征点检测正确性
- [ ] 测试案例数据完整性
- [ ] 测试页面交互功能

**Definition of Done**:
- [ ] 所有功能测试通过
- [ ] 计算结果与标准值一致

---

### Task 5.2: 兼容性测试

**Tasks**:
- [ ] 测试 Chrome 浏览器
- [ ] 测试 Firefox 浏览器
- [ ] 测试 Safari 浏览器
- [ ] 测试不同屏幕尺寸

**Definition of Done**:
- [ ] 在主流浏览器中正常工作
- [ ] 响应式布局正确

---

### Task 5.3: 性能测试

**Tasks**:
- [ ] 测试大数据量下的计算性能
- [ ] 测试页面加载速度
- [ ] 测试交互响应时间

**Definition of Done**:
- [ ] 页面加载时间 < 2s
- [ ] 交互响应时间 < 100ms
- [ ] 大数据量计算 < 1s

---

## File Change Summary

| Phase | 文件 | 操作 |
|-------|------|------|
| 1 | `src/core/ema/types.ts` | 新增 |
| 1 | `src/core/indicators/ema.ts` | 新增 |
| 1 | `src/config/ema.config.ts` | 新增 |
| 1 | `src/components/ema/EmaPage.vue` | 新增 |
| 2 | `src/core/ema/dataGenerator.ts` | 新增 |
| 3 | `src/core/indicators/dataGenerator.ts` | 修改 |
| 3 | `src/types/navigation.ts` | 修改 |

---

## Checkpoints

- [ ] **Checkpoint 1**: Phase 1 完成，核心基础功能就绪
- [ ] **Checkpoint 2**: Phase 2 完成，数据生成功能完整
- [ ] **Checkpoint 3**: Phase 3 完成，系统集成完成
- [ ] **Checkpoint 4**: Phase 4 完成，性能优化完成
- [ ] **Checkpoint 5**: Phase 5 完成，所有测试通过

---

## 执行顺序

1. **Phase 1: 核心基础设施**
   - Task 1.1 → Task 1.2 → Task 1.3 → Task 1.4

2. **Phase 2: 数据生成**
   - Task 2.1 → Task 2.2

3. **Phase 3: 系统集成**
   - Task 3.1 → Task 3.2 → Task 3.3

4. **Phase 4: 性能优化**
   - Task 4.1 → Task 4.2

5. **Phase 5: 测试与验收**
   - Task 5.1 → Task 5.2 → Task 5.3

---

## 依赖关系

- **Task 1.2** 依赖 **Task 1.1**（需要类型定义）
- **Task 1.3** 依赖 **Task 1.1**（需要类型定义）
- **Task 1.4** 依赖 **Task 1.3**（需要配置文件）
- **Task 2.1** 依赖 **Task 1.2**（需要计算函数）
- **Task 2.2** 依赖 **Task 2.1**（需要基础函数）
- **Task 3.1** 依赖 **Task 2.2**（需要数据生成器）
- **Task 3.3** 依赖 **Task 3.1** 和 **Task 3.2**（需要集成完成）
- **Task 4.1** 依赖 **Task 1.2**（需要计算函数）
- **Task 4.2** 依赖 **Task 2.1**（需要数据生成器）
- **Task 5.1** 依赖 **Phase 3**（需要功能完整）
- **Task 5.2** 依赖 **Task 5.1**（需要功能测试通过）
- **Task 5.3** 依赖 **Task 4.1** 和 **Task 4.2**（需要性能优化完成）
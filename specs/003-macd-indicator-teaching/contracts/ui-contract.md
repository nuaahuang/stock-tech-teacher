# 003 - MACD指标教学页面 UI 契约

---

## 概述

本契约定义了MACD指标教学页面各组件的接口规范，确保组件间正确通信，符合宪法v1.0要求。

---

## 1. 组件接口契约

### 1.1 MacdInfoPanel.vue（左侧信息面板）

```typescript
// Props
interface Props {
  /** MACD指标定义和计算公式 */
  indicatorDefinition: {
    name: string;
    fullName: string;
    description: string;
    formulas: Array<{
      name: string;
      formula: string;
      description: string;
    }>;
  };
  
  /** 当前参数设置 */
  parameters: {
    fastPeriod: number;    // 快速EMA周期，默认12
    slowPeriod: number;    // 慢速EMA周期，默认26
    signalPeriod: number;  // DEA信号周期，默认9
  };
  
  /** 子指标可见性状态 */
  subIndicatorVisibility: {
    difLine: boolean;      // DIF线可见性
    deaLine: boolean;      // DEA线可见性
    macdHistogram: boolean; // MACD柱可见性
    zeroAxis: boolean;     // 零轴可见性
    priceLabels: boolean;   // 价格标签可见性
  };
  
  /** 核心要点说明 */
  keyPoints: Array<{
    title: string;
    description: string;
    icon: string;
  }>;
}

// Events
interface Emits {
  /** 参数更改事件 */
  (e: 'parameter-change', params: {
    fastPeriod?: number;
    slowPeriod?: number;
    signalPeriod?: number;
  }): void;
  
  /** 子指标可见性更改事件 */
  (e: 'subindicator-change', visibility: Partial<Props['subIndicatorVisibility']>): void;
}

// 契约要求
// - 宽度固定为30%（360px），响应式适配
// - 参数控制区提供实时参数调整
// - 子指标开关使用圆形复选框（直径20px）
// - 核心要点显示区域支持折叠/展开
```

---

### 1.2 MacdChartContainer.vue（右侧图表容器）

```typescript
// Props
interface Props {
  /** 当前案例数据 */
  caseData: TeachingCase | null;
  
  /** 当前播放帧索引（0-based） */
  currentFrame: number;
  
  /** 子指标可见性状态 */
  subIndicatorVisibility: MacdInfoPanelProps['subIndicatorVisibility'];
  
  /** 当前特征点（如果当前帧有特征点） */
  currentFeature: Feature | null;
  
  /** 图表尺寸 */
  chartSize: {
    width: number;
    height: number;  // 主图表高度400px
  };
}

// Events
interface Emits {
  /** 图表点击事件（用于交互式标注） */
  (e: 'chart-click', position: { x: number; y: number }): void;
  
  /** 特征点悬停事件 */
  (e: 'feature-hover', feature: Feature | null): void;
}

// Slots
interface Slots {
  /** 图表上方工具栏 */
  toolbar?: () => VNode;
  
  /** 图表下方说明区域 */
  caption?: () => VNode;
}

// 契约要求
// - 宽度固定为70%（840px），响应式适配
// - 包含K线图（上部）和MACD指标图（下部）
// - 支持动态数据更新（setData）
// - 正确显示子指标可见性状态
// - 高亮当前帧和特征点
```

---

### 1.3 FeatureCards.vue（特征说明卡片）

```typescript
// Props
interface Props {
  /** 当前特征点 */
  feature: Feature | null;
  
  /** 卡片位置 */
  position: {
    x: number;  // 相对于图表容器的X坐标
    y: number;  // 相对于图表容器的Y坐标
  };
  
  /** 显示模式 */
  mode: 'auto' | 'manual' | 'hover';
  
  /** 卡片尺寸 */
  size: 'small' | 'medium' | 'large';  // 默认medium
}

// Events
interface Emits {
  /** 卡片关闭事件 */
  (e: 'close'): void;
  
  /** 卡片固定事件（固定在屏幕上） */
  (e: 'pin', pinned: boolean): void;
}

// 契约要求
// - 卡片结构：图标 + 标题 + 分隔线 + 内容区域
// - 内容区域包含：当前现象、形成原因、交易意义、注意事项
// - 自动模式下，到达特征点时自动弹出，0.5秒后自动关闭
// - 手动模式下，需要用户点击关闭
// - 悬停模式下，鼠标离开时自动关闭
// - 支持动画过渡效果
```

---

### 1.4 PlayControl.vue（播放控制面板）

```typescript
// Props
interface Props {
  /** 播放状态 */
  playbackState: {
    isPlaying: boolean;
    currentFrame: number;
    totalFrames: number;
    speed: 0.5 | 1 | 2 | 5;  // 播放速度倍数
    isLooping: boolean;
  };
  
  /** 是否启用单步模式 */
  stepMode: boolean;
}

// Events
interface Emits {
  /** 播放/暂停切换 */
  (e: 'play-pause', playing: boolean): void;
  
  /** 单步前进/后退 */
  (e: 'step', direction: 'forward' | 'backward'): void;
  
  /** 跳转到指定帧 */
  (e: 'seek', frame: number): void;
  
  /** 速度更改 */
  (e: 'speed-change', speed: Props['playbackState']['speed']): void;
  
  /** 循环模式切换 */
  (e: 'loop-toggle', looping: boolean): void;
}

// 契约要求
// - 播放/暂停按钮：圆形，直径40px
// - 单步按钮：前进/后退，一次一根K线
// - 进度条：可拖拽，显示当前进度
// - 速度选择器：0.5x, 1x, 2x, 5x
// - 循环开关：开启后播放完自动重播
// - 快捷键支持：空格播放/暂停，左右箭头单步
```

---

### 1.5 SubIndicatorToggle.vue（子指标开关）

```typescript
// Props
interface Props {
  /** 子指标配置 */
  indicators: Array<{
    id: keyof MacdInfoPanelProps['subIndicatorVisibility'];
    name: string;
    description: string;
    icon: string;
    color: string;  // 图表显示颜色
    defaultVisible: boolean;
  }>;
  
  /** 当前可见性状态 */
  visibility: MacdInfoPanelProps['subIndicatorVisibility'];
}

// Events
interface Emits {
  /** 可见性更改事件 */
  (e: 'visibility-change', changes: Partial<Props['visibility']>): void;
}

// 契约要求
// - 每个开关包含：图标、标签、复选框
// - 复选框样式：圆形，直径20px
// - 开关状态与图表显示实时同步
// - 支持批量开关（全选/全不选）
// - 颜色与图表显示颜色一致
```

---

### 1.6 CaseLibrary.vue（实战案例库）

```typescript
// Props
interface Props {
  /** 案例列表 */
  cases: Array<{
    id: string;
    name: string;
    description: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    estimatedDuration: string;  // 如"5分钟"
    thumbnail?: string;  // 缩略图URL
    completed?: boolean; // 用户是否已完成学习
  }>;
  
  /** 当前选中案例ID */
  activeCaseId: string | null;
  
  /** 案例分类 */
  categories?: Array<{
    id: string;
    name: string;
    caseIds: string[];
  }>;
}

// Events
interface Emits {
  /** 案例选择事件 */
  (e: 'case-select', caseId: string): void;
  
  /** 分类筛选事件 */
  (e: 'category-select', categoryId: string | null): void;
}

// 契约要求
// - 网格布局：案例卡片280px × 180px
// - 卡片显示：案例名称、难度标识、预计时长、缩略图
// - 选中状态高亮显示
// - 支持分类筛选
// - 支持搜索过滤（可选）
```

---

## 2. 数据流契约

```
用户操作流程：
1. 用户点击案例库中的案例
   ↓
   CaseLibrary 触发 'case-select'
   ↓
   App 加载对应案例数据
   ↓
   MacdChartContainer 接收新数据并重置

2. 用户点击播放按钮
   ↓
   PlayControl 触发 'play-pause'
   ↓
   AnimationEngine 开始逐帧播放
   ↓
   每帧更新 currentFrame
   ↓
   MacdChartContainer 更新图表显示
   ↓
   到达特征点时，FeatureCards 自动弹出

3. 用户调整参数
   ↓
   MacdInfoPanel 触发 'parameter-change'
   ↓
   MACD计算器重新计算指标
   ↓
   MacdChartContainer 更新图表显示

4. 用户切换子指标可见性
   ↓
   SubIndicatorToggle 触发 'visibility-change'
   ↓
   MacdChartContainer 更新图表显示
```

---

## 3. 状态管理契约

### MacdStore (Pinia)

```typescript
interface MacdState {
  /** 当前教学案例 */
  currentCase: TeachingCase | null;
  
  /** 当前播放状态 */
  playback: {
    isPlaying: boolean;
    currentFrame: number;
    totalFrames: number;
    speed: 0.5 | 1 | 2 | 5;
    isLooping: boolean;
  };
  
  /** 子指标可见性 */
  subIndicatorVisibility: {
    difLine: boolean;
    deaLine: boolean;
    macdHistogram: boolean;
    zeroAxis: boolean;
    priceLabels: boolean;
  };
  
  /** MACD参数 */
  parameters: {
    fastPeriod: number;
    slowPeriod: number;
    signalPeriod: number;
  };
  
  /** 当前特征点 */
  currentFeature: Feature | null;
  
  /** 案例库 */
  caseLibrary: {
    cases: CaseSummary[];
    activeCaseId: string | null;
    activeCategoryId: string | null;
    loading: boolean;
  };
}

interface MacdActions {
  // 案例管理
  loadCase(caseId: string): Promise<void>;
  unloadCurrentCase(): void;
  
  // 播放控制
  play(): void;
  pause(): void;
  stepForward(): void;
  stepBackward(): void;
  seek(frame: number): void;
  setSpeed(speed: MacdState['playback']['speed']): void;
  toggleLooping(): void;
  
  // 参数控制
  updateParameters(params: Partial<MacdState['parameters']>): void;
  updateSubIndicatorVisibility(visibility: Partial<MacdState['subIndicatorVisibility']>): void;
  
  // 特征点导航
  goToNextFeature(): void;
  goToPreviousFeature(): void;
}

interface MacdGetters {
  // 计算属性
  currentFeatureIndex: number;
  totalFeatures: number;
  progressPercentage: number;
  normalizedIndicators: NormalizedIndicatorData;
  
  // 过滤
  visibleCases: CaseSummary[];
  currentCaseFeatures: Feature[];
  nextFeature: Feature | null;
  previousFeature: Feature | null;
}
```

---

## 4. 样式契约

### 布局变量

```css
:root {
  /* MACD专用颜色约定 */
  --macd-color-dif-line: #2563EB;      /* 蓝色 */
  --macd-color-dea-line: #F59E0B;      /* 橙色 */
  --macd-color-macd-positive: #10B981; /* 绿色（正柱） */
  --macd-color-macd-negative: #EF4444; /* 红色（负柱） */
  --macd-color-golden-cross: #FFD700;  /* 金色（金叉标注） */
  --macd-color-dead-cross: #EF4444;    /* 红色（死叉标注） */
  --macd-color-zero-axis: #9CA3AF;     /* 灰色（零轴） */
  
  /* 布局尺寸 */
  --macd-info-panel-width: 360px;      /* 30% of 1200px */
  --macd-chart-container-width: 840px; /* 70% of 1200px */
  --macd-chart-height: 400px;
  --macd-feature-card-height: 120px;
  --macd-case-card-width: 280px;
  --macd-case-card-height: 180px;
  
  /* 控制元素 */
  --macd-play-button-size: 40px;
  --macd-toggle-size: 20px;
}

/* MACD图表专用类 */
.macd-chart-container {
  display: grid;
  grid-template-rows: auto 1fr;
  gap: 16px;
}

.macd-kline-chart {
  height: var(--macd-chart-height);
  border-bottom: 1px solid var(--color-border);
}

.macd-indicator-chart {
  height: 200px;
}

.feature-card {
  position: absolute;
  width: 300px;
  min-height: var(--macd-feature-card-height);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  z-index: 100;
  padding: 16px;
}

.case-card {
  width: var(--macd-case-card-width);
  height: var(--macd-case-card-height);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.2s ease;
}

.case-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}
```

---

## 5. 响应式契约

| 断点 | 左侧信息面板 | 右侧图表区 | 案例库 |
|------|-------------|-----------|--------|
| ≥1200px（桌面端） | 固定360px（30%） | 固定840px（70%） | 3列网格 |
| 768-1199px（平板端） | 折叠为抽屉 | 全宽 | 2列网格 |
| <768px（移动端） | 隐藏，可通过菜单打开 | 全宽 | 1列堆叠 |

**移动端适配**：
- 播放控制面板改为底部固定工具栏
- 特征卡片改为全屏模态框
- 子指标开关改为下拉菜单

**水印规范**：
- 文本："模拟数据，仅供教学使用"
- 位置：图表右下角
- 可见性：始终可见
- 样式：半透明白色文字，不遮挡重要图表信息

---

## 6. 事件契约

| 事件名 | 发起组件 | 参数 | 说明 |
|--------|----------|------|------|
| `case-select` | CaseLibrary | `caseId: string` | 选择教学案例 |
| `play-pause` | PlayControl | `playing: boolean` | 播放/暂停切换 |
| `step` | PlayControl | `direction: 'forward' \| 'backward'` | 单步前进/后退 |
| `seek` | PlayControl | `frame: number` | 跳转到指定帧 |
| `speed-change` | PlayControl | `speed: 0.5 \| 1 \| 2 \| 5` | 更改播放速度 |
| `parameter-change` | MacdInfoPanel | `params: {fastPeriod?, slowPeriod?, signalPeriod?}` | 更改MACD参数 |
| `subindicator-change` | MacdInfoPanel/SubIndicatorToggle | `visibility: Partial<SubIndicatorVisibility>` | 更改子指标可见性 |
| `feature-hover` | MacdChartContainer | `feature: Feature \| null` | 鼠标悬停在特征点上 |
| `chart-click` | MacdChartContainer | `position: {x: number, y: number}` | 图表区域点击 |

---

## 7. 性能契约

| 指标 | 目标值 | 测量方式 |
|------|--------|----------|
| 图表初始渲染时间 | < 100ms | `performance.measure()` |
| 动画播放帧率 | ≥ 30 FPS | `requestAnimationFrame`计时 |
| 案例切换时间 | < 300ms | 从点击到图表更新的时间差 |
| 单步播放响应延迟 | < 50ms | 点击按钮到图表更新的时间差 |
| 内存使用增长 | < 5MB/案例 | Chrome DevTools Memory面板 |
| 指标计算时间 | < 10ms (120根K线) | `console.time()` |

**优化要求**：
- 使用Web Worker进行MACD指标计算
- 图表数据使用TypedArray存储
- 实现视口渲染，只渲染可见区域
- 使用`requestAnimationFrame`进行动画
- 避免强制同步布局

---

## 8. 可访问性契约

**标准**：符合 WCAG 2.1 AA

| 特性 | 要求 | 实现方式 |
|------|------|----------|
| 键盘导航 | 全功能键盘操作 | 添加`tabindex`和键盘事件 |
| 屏幕阅读器 | 正确朗读状态变化 | 使用`aria-live`区域 |
| 颜色对比度 | ≥ 4.5:1 | 使用WCAG合规颜色（MACD图表颜色符合对比度要求） |
| 焦点管理 | 逻辑焦点顺序 | 合理的`tabindex`顺序 |
| 缩放支持 | 支持200%缩放 | 使用相对单位（rem, %） |
| 减少动画 | 提供关闭动画选项 | 遵循`prefers-reduced-motion` |

**ARIA属性**：
- `aria-label`：所有图标按钮
- `aria-describedby`：复杂控件的描述
- `aria-live="polite"`：播放状态变化
- `aria-current="page"`：当前选中案例

---

## 9. 错误处理契约

| 错误类型 | 处理方式 | 用户反馈 |
|----------|----------|----------|
| 数据加载失败 | 重试3次，然后**降级到本地缓存数据** | 显示错误提示，提供重试按钮 |
| 图表渲染失败 | 回退到SVG图表 | 显示降级提示，功能受限 |
| 动画播放卡顿 | 自动降低帧率 | 显示性能警告，建议关闭其他标签 |
| 内存不足 | 主动清理缓存 | 提示用户重新加载页面 |
| 网络断开/错误 | 使用**本地缓存数据**，Service Worker缓存静态资源 | 显示离线模式提示，继续使用缓存数据 |

**错误恢复策略**：
1. 本地存储最近成功加载的案例
2. Service Worker缓存静态数据
3. 降级到简化数据版本
4. 用户操作历史记录

**错误边界**：
- 每个图表组件实现错误边界
- 状态管理操作包装在try-catch中
- 用户操作错误提供友好提示

---

## 10. 测试契约

### 组件测试要求

```typescript
// 示例：PlayControl组件测试契约
describe('PlayControl.vue', () => {
  it('应在点击时触发play-pause事件', async () => {});
  it('应在播放状态变化时更新按钮图标', async () => {});
  it('应响应空格键播放/暂停', async () => {});
  it('应响应左右箭头单步', async () => {});
  it('应在拖拽进度条时触发seek事件', async () => {});
});

// 示例：MacdChartContainer组件测试契约
describe('MacdChartContainer.vue', () => {
  it('应在接收到新数据时重新渲染图表', async () => {});
  it('应根据子指标可见性状态显示/隐藏指标', async () => {});
  it('应高亮当前帧的K线', async () => {});
  it('应在到达特征点时显示标注', async () => {});
});
```

**测试覆盖率目标**：
- 核心计算模块：100%
- 组件逻辑：>90%
- 用户交互：>80%
- 性能关键路径：100%

---

## 宪法合规性验证清单

- [ ] **性能优先渲染**：所有性能指标符合契约要求
- [ ] **数据真实性**：模拟数据标注水印，无未来函数
- [ ] **教学优先UX**：新手引导完整，教学逻辑清晰
- [ ] **图表生命周期安全**：图表实例正确管理，无内存泄漏
- [ ] **类型安全+可观察性**：TypeScript严格模式，错误边界处理
- [ ] **强制技术栈**：使用指定技术栈，无违规引入

---

**版本**：1.0 | **创建日期**：2026-04-18 | **更新日期**：2026-04-18
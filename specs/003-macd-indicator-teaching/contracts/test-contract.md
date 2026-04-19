# 003 - MACD指标教学页面测试契约

---

## 概述

本契约定义了MACD指标教学页面的测试策略、测试覆盖范围和验收标准，确保功能完整性、性能达标和宪法合规性。

---

## 1. 测试策略契约

### 1.1 测试金字塔

```
E2E测试 (10%)
├── 完整教学流程测试
├── 用户交互路径测试
└── 性能验收测试

集成测试 (30%)
├── 组件间交互测试
├── 数据流验证测试
└── 动画播放流程测试

单元测试 (60%)
├── 核心计算模块测试 (100%)
├── 组件逻辑测试 (>90%)
├── 工具函数测试 (>95%)
└── 状态管理测试 (>90%)
```

### 1.2 测试环境

| 环境 | 用途 | 配置要求 |
|------|------|----------|
| 开发环境 | 单元测试、组件测试 | Node.js 20+, Chrome 120+ |
| CI/CD环境 | 集成测试、E2E测试 | 与生产一致的环境配置 |
| 性能测试环境 | 性能验收测试 | **M1 MacBook Pro + Chrome 最新版**，专用服务器，无其他负载 |
| 浏览器兼容性测试 | 跨浏览器验证 | Chrome 90+, Firefox 88+, Safari 14+ |

### 1.3 测试数据

```typescript
// 测试数据契约
interface TestDataContract {
  // 基础测试数据
  basicCase: TeachingCaseData;  // 标准金叉案例
  edgeCases: TeachingCaseData[]; // 边界情况案例
  errorCases: any[];            // 错误数据案例
  
  // 性能测试数据
  largeDataCase: TeachingCaseData; // 大数据量案例（500+ K线）
  stressTestData: TeachingCaseData; // 压力测试数据
  
  // 教学有效性测试数据
  teachingValidationCases: {
    caseId: string;
    expectedTeachingPoints: string[];
    validationCriteria: string[];
  }[];
}
```

---

## 2. 单元测试契约

### 2.1 核心计算模块测试

```typescript
// MACD计算器测试契约
describe('MACD Calculator', () => {
  it('应正确计算12日EMA', () => {});
  it('应正确计算26日EMA', () => {});
  it('应正确计算DIF线', () => {});
  it('应正确计算DEA信号线', () => {});
  it('应正确计算MACD柱', () => {});
  it('应处理数据不足的情况', () => {});
  it('应处理边界条件（单条数据）', () => {});
  it('应保持计算精度（小数点后4位）', () => {});
  it('应无未来函数', () => {});
  it('应满足性能要求（120根K线 < 10ms）', () => {});
});

// 数据标准化测试契约
describe('Data Normalization', () => {
  it('应正确标准化价格数据', () => {});
  it('应保持价格相对关系', () => {});
  it('应正确标准化MACD柱数据', () => {});
  it('应保持柱体正负对称', () => {});
});

// 数据验证测试契约
describe('Data Validation', () => {
  it('应验证K线数据完整性', () => {});
  it('应检测价格逻辑错误', () => {});
  it('应验证指标计算准确性', () => {});
  it('应检测未来函数', () => {});
  it('应验证特征点位置', () => {});
});
```

### 2.2 组件单元测试

```typescript
// MacdInfoPanel组件测试契约
describe('MacdInfoPanel.vue', () => {
  it('应正确显示MACD定义和公式', () => {});
  it('应正确响应参数更改事件', () => {});
  it('应正确响应子指标可见性更改', () => {});
  it('应在移动端正确折叠', () => {});
});

// PlayControl组件测试契约
describe('PlayControl.vue', () => {
  it('应正确触发播放/暂停事件', () => {});
  it('应正确触发单步前进/后退事件', () => {});
  it('应正确触发跳转事件', () => {});
  it('应正确触发速度更改事件', () => {});
  it('应响应空格键播放/暂停', () => {});
  it('应响应左右箭头单步', () => {});
  it('应在进度条拖拽时触发seek事件', () => {});
});

// MacdChartContainer组件测试契约
describe('MacdChartContainer.vue', () => {
  it('应在接收到新数据时重新渲染图表', () => {});
  it('应根据子指标可见性状态显示/隐藏指标', () => {});
  it('应高亮当前帧的K线', () => {});
  it('应在到达特征点时显示标注', () => {});
  it('应正确处理图表点击事件', () => {});
  it('应在图表渲染失败时显示降级内容', () => {});
});
```

### 2.3 状态管理测试

```typescript
// MacdStore测试契约
describe('MacdStore', () => {
  it('应正确加载案例数据', () => {});
  it('应正确更新播放状态', () => {});
  it('应正确更新MACD参数', () => {});
  it('应正确更新子指标可见性', () => {});
  it('应正确导航特征点', () => {});
  it('应正确计算衍生状态', () => {});
  it('应处理数据加载错误', () => {});
  it('应保持状态一致性', () => {});
});
```

---

## 3. 集成测试契约

### 3.1 数据流集成测试

```typescript
// 案例加载流程测试
describe('Case Loading Flow', () => {
  it('应从CaseLibrary点击到图表更新的完整流程', () => {});
  it('应处理案例加载失败的情况', () => {});
  it('应保持UI状态与数据同步', () => {});
});

// 动画播放流程测试
describe('Animation Playback Flow', () => {
  it('应从播放控制到图表动画的完整流程', () => {});
  it('应正确处理单步播放', () => {});
  it('应正确处理跳转播放', () => {});
  it('应正确处理循环播放', () => {});
  it('应在播放过程中同步特征点卡片', () => {});
});

// 参数更新流程测试
describe('Parameter Update Flow', () => {
  it('应从参数更改到图表重绘的完整流程', () => {});
  it('应正确处理参数验证', () => {});
  it('应保持参数与计算结果一致性', () => {});
});
```

### 3.2 组件交互测试

```typescript
// 组件间通信测试
describe('Component Communication', () => {
  it('应确保MacdInfoPanel与MacdChartContainer数据同步', () => {});
  it('应确保PlayControl与AnimationEngine状态同步', () => {});
  it('应确保FeatureCards与MacdChartContainer位置同步', () => {});
  it('应确保SubIndicatorToggle与图表显示同步', () => {});
});
```

---

## 4. E2E测试契约

### 4.1 用户流程测试

```typescript
// 完整教学流程测试
describe('Complete Teaching Flow', () => {
  it('应完成标准金叉案例的完整学习', async () => {
    // 1. 选择标准金叉案例
    // 2. 查看理论讲解
    // 3. 播放动画演示
    // 4. 查看特征点说明
    // 5. 完成案例学习
  });
  
  it('应支持跨案例学习', async () => {
    // 1. 完成标准金叉案例
    // 2. 切换到顶背离案例
    // 3. 继续学习
  });
  
  it('应支持个性化学习路径', async () => {
    // 1. 调整MACD参数
    // 2. 切换子指标可见性
    // 3. 自定义播放速度
    // 4. 验证学习效果
  });
});
```

### 4.2 用户体验测试

```typescript
// 响应式设计测试
describe('Responsive Design', () => {
  it('应在桌面端正常显示 (≥1200px)', async () => {});
  it('应在平板端正常显示 (768-1199px)', async () => {});
  it('应在移动端正常显示 (<768px)', async () => {});
  it('应支持横竖屏切换', async () => {});
});

// 可访问性测试（WCAG 2.1 AA）
describe('Accessibility', () => {
  it('应支持键盘导航', async () => {});
  it('应支持屏幕阅读器', async () => {});
  it('应满足颜色对比度要求 (≥4.5:1)', async () => {});
  it('应支持减少动画偏好', async () => {});
});

// 错误处理测试
describe('Error Handling', () => {
  it('网络错误时应降级到本地缓存数据', async () => {});
  it('应显示离线模式提示', async () => {});
  it('数据加载失败时应提供重试机制', async () => {});
  it('图表渲染失败时应回退到SVG图表', async () => {});
});

// 浏览器兼容性测试
describe('Browser Compatibility', () => {
  it('应在 Chrome 90+ 正常显示', async () => {});
  it('应在 Firefox 88+ 正常显示', async () => {});
  it('应在 Safari 14+ 正常显示', async () => {});
  it('不支持的浏览器应显示友好提示', async () => {});
});
```

---

## 5. 性能测试契约

### 5.1 性能指标测试

```typescript
// 性能验收测试（测试环境：M1 MacBook Pro + Chrome 最新版）
describe('Performance Acceptance', () => {
  it('图表初始渲染时间应 < 100ms', async () => {
    // 测量方式：performance.measure()
  });
  
  it('动画播放帧率应 ≥ 30 FPS', async () => {
    // 测量环境：M1 MacBook Pro + Chrome 最新版
    // 测量方式：requestAnimationFrame计时
  });
  
  it('案例切换时间应 < 300ms', async () => {
    // 测量方式：从点击到图表更新的时间差
  });
  
  it('单步播放响应延迟应 < 50ms', async () => {
    // 测量方式：点击按钮到图表更新的时间差
  });
  
  it('内存使用增长应 < 5MB/案例', async () => {
    // 测量方式：Chrome DevTools Memory面板
  });
});
```

### 5.2 压力测试

```typescript
// 大数据量测试
describe('Stress Test', () => {
  it('应处理500+ K线数据', async () => {});
  it('应处理连续案例切换', async () => {});
  it('应处理长时间动画播放', async () => {});
  it('应处理并发用户操作', async () => {});
});
```

---

## 6. 宪法合规性测试

### 6.1 宪法v1.0合规测试

```typescript
// 性能优先渲染测试
describe('Performance-First Rendering', () => {
  it('应符合所有性能指标', () => {});
  it('应使用视口渲染策略', () => {});
  it('应启用硬件加速', () => {});
});

// 数据真实性测试
describe('Data Authenticity', () => {
  it('所有模拟数据应标注水印（"模拟数据，仅供教学使用"）', () => {});
  it('水印应在图表右下角显示', () => {});
  it('应无未来函数', () => {});
  it('应使用中性教学语言', () => {});
});

// 教学优先UX测试
describe('Teaching-First UX', () => {
  it('应支持渐进复杂度', () => {});
  it('应包含视觉焦点引导', () => {});
  it('应提供新手引导', () => {});
});

// 图表生命周期安全测试
describe('Chart Lifecycle Safety', () => {
  it('应正确管理图表实例', () => {});
  it('应在组件卸载时清理资源', () => {});
  it('应使用setData批量更新', () => {});
});

// 类型安全+可观察性测试
describe('Type Safety + Observability', () => {
  it('应启用严格TypeScript配置', () => {});
  it('应定义性能标记', () => {});
  it('应实现图表错误边界', () => {});
});
```

---

## 7. 测试覆盖率契约

### 7.1 覆盖率目标

| 模块类型 | 覆盖率目标 | 测量工具 |
|----------|------------|----------|
| 核心计算模块 | 100% | Vitest + Istanbul |
| 组件逻辑 | >90% | Vitest + Vue Test Utils |
| 用户交互 | >80% | Playwright |
| 性能关键路径 | 100% | 自定义性能测试 |
| 宪法合规性 | 100% | 手动验收测试 |

### 7.2 覆盖率报告

```typescript
// 覆盖率报告要求
interface CoverageReportContract {
  lines: number;          // 行覆盖率
  statements: number;     // 语句覆盖率
  branches: number;       // 分支覆盖率
  functions: number;      // 函数覆盖率
  uncoveredLines: string[]; // 未覆盖行列表
  criticalUncovered: string[]; // 关键未覆盖项
}
```

---

## 8. 测试自动化契约

### 8.1 CI/CD流水线

```
Git Push/Pull Request
  ↓
  代码质量检查 (ESLint, TypeScript)
  ↓
  单元测试 (Vitest)
  ↓
  集成测试 (Vitest + Vue Test Utils)
  ↓
  E2E测试 (Playwright)
  ↓
  性能测试 (自定义脚本)
  ↓
  宪法合规性检查 (手动/自动)
  ↓
  部署
```

### 8.2 测试执行频率

| 测试类型 | 执行频率 | 触发条件 |
|----------|----------|----------|
| 单元测试 | 每次提交 | Git hook (pre-commit) |
| 集成测试 | 每次PR | CI流水线 |
| E2E测试 | 每日 | 定时任务 |
| 性能测试 | 每周 | 定时任务 |
| 宪法合规性测试 | 每次发布 | 手动验收 |

---

## 9. 测试数据管理契约

### 9.1 测试数据分类

```typescript
// 测试数据目录结构
tests/
├── data/
│   ├── unit/          # 单元测试数据
│   │   ├── macd/
│   │   │   ├── basic-case.json
│   │   │   └── edge-cases.json
│   ├── integration/   # 集成测试数据
│   │   └── teaching-flow.json
│   ├── e2e/          # E2E测试数据
│   │   └── user-scenarios.json
│   └── performance/  # 性能测试数据
│       └── stress-test.json
```

### 9.2 测试数据验证

```typescript
// 测试数据必须通过验证
function validateTestData(data: any): ValidationResult {
  // 1. 数据格式验证
  // 2. 教学逻辑验证
  // 3. 性能影响评估
  // 4. 宪法合规性检查
}
```

---

## 10. 缺陷管理契约

### 10.1 缺陷分类

| 缺陷等级 | 响应时间 | 修复时间 | 测试要求 |
|----------|----------|----------|----------|
| P0 - 阻塞性缺陷 | 2小时内 | 24小时内 | 全量回归测试 |
| P1 - 严重缺陷 | 4小时内 | 48小时内 | 相关模块回归测试 |
| P2 - 一般缺陷 | 1个工作日内 | 1周内 | 最小化回归测试 |
| P3 - 轻微缺陷 | 3个工作日内 | 2周内 | 单元测试覆盖 |

### 10.2 缺陷验收标准

```typescript
// 缺陷修复验收标准
interface DefectAcceptanceCriteria {
  isFixed: boolean;           // 缺陷已修复
  hasRegression: boolean;     // 无回归问题
  testCoverage: number;       // 测试覆盖率达标
  performanceImpact: 'none' | 'low' | 'medium' | 'high'; // 性能影响评估
  constitutionCompliant: boolean; // 宪法合规性
}
```

---

**版本**：1.0 | **创建日期**：2026-04-18 | **更新日期**：2026-04-18
# Quickstart: Project Foundation Setup

## 1) Preconditions
- Node.js 20+
- npm 10+ (or pnpm 9+)
- Git working branch: `001-setup-chart-foundation`

## 2) Initialize and install
```bash
npm create vite@latest . -- --template vue-ts
npm install
npm install lightweight-charts pinia
npm install -D unocss @unocss/reset vite-plugin-inspect vitest @vue/test-utils playwright
```

## 3) Wire core tooling
1. 在 `vite.config.ts` 接入 UnoCSS 插件与基础构建优化参数。
2. 在 `main.ts` 初始化 Pinia，并注册全局样式入口。
3. 新建 `src/components/charts/KLineChart.vue`，接入 Lightweight Charts 最小示例。

## 4) Apply compliance baseline
1. 在图表区域渲染水印：`模拟数据，仅供教学使用`。
2. 在页面底部固定风险提示：`市场有风险，投资需谨慎`。
3. 检查文案不存在“推荐/买入/必涨”等词汇。

## 5) Validate
```bash
npm run typecheck
npm run build
npm run test
```

## 6) Performance spot-check
1. 使用 Performance API 输出 `chart_initialization`、`data_loading`、`frame_update`。
2. 本地检查目标：
   - 首屏加载 < 2s
   - 图表初始化（1万条）< 100ms
   - 交互延迟 < 50ms
   - 滚动/缩放接近 60 FPS

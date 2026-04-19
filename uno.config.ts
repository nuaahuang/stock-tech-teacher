import { defineConfig, presetUno, presetAttributify, presetIcons } from 'unocss'

// 侧边栏菜单项使用的所有图标
const sidebarIcons = [
  'i-carbon-chart-line',
  'i-carbon-trending-up',
  'i-carbon-wave-sine',
  'i-carbon-location',
  'i-carbon-pulse',
  'i-carbon-activity',
  'i-carbon-arrows-horizontal',
  'i-carbon-data-vis-4',
  'i-carbon-bar-chart-horizontal',
  'i-carbon-chart-area',
  'i-carbon-chart-mix',
  'i-carbon-chart-curve',
  'i-carbon-scale',
  'i-carbon-chart-gauge',
  'i-carbon-chart-step',
  'i-carbon-star',
  'i-carbon-tool-kit',
  'i-carbon-arrow-up',
  'i-carbon-cycle',
  'i-carbon-shape-triangle',
  'i-carbon-flag',
  'i-carbon-chevron-up',
  'i-carbon-arrow-down-line',
  'i-carbon-arrow-up-line',
  'i-carbon-user-profile',
  'i-carbon-chart-distribution',
  'i-carbon-center-circle',
  'i-carbon-vertical-align-middle',
  'i-carbon-calculator',
  'i-carbon-currency-dollar',
  'i-carbon-shopping-cart',
  'i-carbon-grow',
  'i-carbon-increase-level',
  'i-carbon-performance',
  'i-carbon-document-risk',
  'i-carbon-tree-view-alt',
  'i-carbon-pen-tool-fountain',
  'i-carbon-segment',
  'i-carbon-center-square',
  'i-carbon-route-alt',
  'i-carbon-exchange'
]

export default defineConfig({
  presets: [
    presetUno(),
    presetAttributify(),
    presetIcons({
      scale: 1.2,
      extraProperties: {
        'display': 'inline-block',
        'vertical-align': 'middle',
      },
    }),
  ],
  safelist: [...sidebarIcons],
  theme: {
    colors: {
      primary: {
        50: '#f0f9ff',
        100: '#e0f2fe',
        200: '#bae6fd',
        300: '#7dd3fc',
        400: '#38bdf8',
        500: '#0ea5e9',
        600: '#0284c7',
        700: '#0369a1',
        800: '#075985',
        900: '#0c4a6e',
      },
      chart: {
        bullish: '#26a69a',
        bearish: '#ef5350',
        volume: '#808080',
      }
    }
  },
  shortcuts: {
    'btn': 'px-4 py-2 rounded-lg font-medium transition-colors',
    'btn-primary': 'btn bg-primary-500 text-white hover:bg-primary-600',
  }
})

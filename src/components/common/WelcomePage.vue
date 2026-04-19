<script setup lang="ts">
// 欢迎页组件 - 精致卡片式设计
const features = [
  {
    icon: 'i-carbon-chart-line',
    title: '技术指标',
    desc: 'MACD、MA、RSI 等核心指标深度解析与实战应用',
  },
  {
    icon: 'i-carbon-shapes',
    title: 'K线形态',
    desc: '锤子线、吞没形态等经典形态识别技巧',
  },
  {
    icon: 'i-carbon-piggy-bank',
    title: '筹码分析',
    desc: '成本分布与资金流向的深度解读方法',
  },
  {
    icon: 'i-carbon-document',
    title: '缠论中枢',
    desc: '分型、笔、线段与中枢的系统化学习路径',
  },
];
</script>

<template>
  <div class="welcome-page">
    <!-- Hero 区域 -->
    <div class="welcome-hero">
      <div class="welcome-icon-wrapper">
        <span class="welcome-icon"><span i-carbon-chart-candlestick></span></span>
      </div>

      <h1 class="welcome-title">股票技术教学平台</h1>
      
      <p class="welcome-subtitle">
        通过交互式图表和实战案例，系统掌握技术分析方法。
        从左侧选择您感兴趣的知识领域开始学习。
      </p>
    </div>

    <!-- 功能卡片 -->
    <div class="welcome-section-title">核心学习模块</div>
    
    <div class="welcome-features">
      <div
        v-for="feature in features"
        :key="feature.title"
        class="welcome-feature-card"
      >
        <div class="welcome-feature-icon">
          <span :class="[feature.icon]"></span>
        </div>
        <div class="welcome-feature-title">{{ feature.title }}</div>
        <div class="welcome-feature-desc">{{ feature.desc }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.welcome-icon {
  color: var(--color-primary);
}
</style>

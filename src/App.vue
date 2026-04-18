<script setup lang="ts">
import { onMounted } from 'vue'
import RiskDisclaimer from './components/common/RiskDisclaimer.vue'
import SimulationWatermark from './components/common/SimulationWatermark.vue'

onMounted(() => {
  performance.mark('app-mounted')
})
</script>

<template>
  <div class="app-container">
    <RiskDisclaimer />
    <header class="app-header">
      <h1>股票技术教学平台</h1>
      <p class="subtitle">Stock Technical Analysis Teaching Platform</p>
    </header>
    <main class="app-main">
      <div class="welcome-section">
        <h2>欢迎使用金融可视化教学系统</h2>
        <p>本系统仅提供模拟数据用于教学目的</p>
      </div>
    </main>
    <SimulationWatermark />
  </div>
</template>

<style scoped>
.app-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  color: #e0e0e0;
  padding: 1rem;
  position: relative;
}

.app-header {
  text-align: center;
  padding: 2rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.app-header h1 {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: #888;
  font-size: 0.875rem;
}

.app-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 0;
}

.welcome-section {
  text-align: center;
  padding: 4rem 2rem;
}

.welcome-section h2 {
  font-size: 1.5rem;
  margin-bottom: 1rem;
}

.welcome-section p {
  color: #888;
}
</style>

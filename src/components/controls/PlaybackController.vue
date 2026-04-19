<script setup lang="ts">
import { computed } from 'vue'
import { usePlayerStore } from '@/stores/player.store'

const playerStore = usePlayerStore()

const speeds = [0.5, 1, 2, 4, 8]

const isPlaying = computed(() => playerStore.isPlaying)
const currentSpeed = computed(() => playerStore.playbackSpeed)

function togglePlay() {
  if (isPlaying.value) {
    playerStore.pause()
  } else {
    playerStore.play()
  }
}

function setSpeed(speed: number) {
  playerStore.setSpeed(speed as any)
}

function skipBack() {
  playerStore.previous()
}

function skipForward() {
  playerStore.next()
}

function stop() {
  playerStore.stop()
}
</script>

<template>
  <div class="playback-controller">
    <div class="controls">
      <button class="control-btn" @click="skipBack" title="后退">
        ⏮
      </button>
      <button class="control-btn play-btn" @click="togglePlay">
        {{ isPlaying ? '⏸' : '▶' }}
      </button>
      <button class="control-btn" @click="skipForward" title="前进">
        ⏭
      </button>
      <button class="control-btn" @click="stop" title="停止">
        ⏹
      </button>
    </div>
    <div class="speed-selector">
      <span class="speed-label">速度:</span>
      <button
        v-for="speed in speeds"
        :key="speed"
        :class="['speed-btn', { active: currentSpeed === speed }]"
        @click="setSpeed(speed)"
      >
        {{ speed }}x
      </button>
    </div>
  </div>
</template>

<style scoped>
.playback-controller {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 1rem;
  background: var(--color-surface-container-lowest, #FFFFFF);
  border-radius: 8px;
  box-shadow: 0 8px 24px -4px rgba(25, 28, 30, 0.06);
}

.controls {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.control-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: var(--color-surface-container-high, #E6E8EB);
  color: var(--color-text-secondary, #44474E);
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.control-btn:hover {
  background: var(--color-surface-container-highest, #D1D3D6);
}

.play-btn {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #0049DB, #2962FF);
  color: #FFFFFF;
  font-size: 1.25rem;
  box-shadow: 0 2px 8px rgba(0, 73, 219, 0.2);
}

.play-btn:hover {
  box-shadow: 0 4px 12px rgba(0, 73, 219, 0.3);
  transform: translateY(-1px);
}

.speed-selector {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.speed-label {
  font-size: 0.75rem;
  color: var(--color-text-muted, #6B7280);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.speed-btn {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  border: none;
  background: transparent;
  color: var(--color-text-muted, #6B7280);
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.2s;
}

.speed-btn:hover {
  background: var(--color-surface-container-high, #E6E8EB);
  color: var(--color-text-primary, #191C1E);
}

.speed-btn.active {
  background: rgba(0, 73, 219, 0.08);
  color: #0049DB;
  font-weight: 500;
}
</style>

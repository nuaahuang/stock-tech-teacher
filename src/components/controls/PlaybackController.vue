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
  background: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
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
  background: rgba(255, 255, 255, 0.1);
  color: #e0e0e0;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.control-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.play-btn {
  width: 48px;
  height: 48px;
  background: #2196f3;
  font-size: 1.25rem;
}

.play-btn:hover {
  background: #1976d2;
}

.speed-selector {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.speed-label {
  font-size: 0.875rem;
  color: #888;
}

.speed-btn {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  border: none;
  background: transparent;
  color: #888;
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.2s;
}

.speed-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #e0e0e0;
}

.speed-btn.active {
  background: rgba(30, 144, 255, 0.2);
  color: #2196f3;
}
</style>

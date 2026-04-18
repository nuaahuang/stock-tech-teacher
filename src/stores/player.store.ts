import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type PlaybackSpeed = 0.5 | 1 | 2 | 4 | 8

export const usePlayerStore = defineStore('player', () => {
  const isPlaying = ref(false)
  const currentIndex = ref(0)
  const playbackSpeed = ref<PlaybackSpeed>(1)
  const autoPlay = ref(false)

  const progress = computed(() => ({
    current: currentIndex.value,
    percentage: 0,
  }))

  function play() {
    isPlaying.value = true
    performance.mark('player-play')
  }

  function pause() {
    isPlaying.value = false
    performance.mark('player-pause')
  }

  function stop() {
    isPlaying.value = false
    currentIndex.value = 0
    performance.mark('player-stop')
  }

  function setIndex(index: number) {
    currentIndex.value = index
  }

  function next() {
    currentIndex.value++
  }

  function previous() {
    if (currentIndex.value > 0) {
      currentIndex.value--
    }
  }

  function setSpeed(speed: PlaybackSpeed) {
    playbackSpeed.value = speed
  }

  function toggleAutoPlay() {
    autoPlay.value = !autoPlay.value
  }

  return {
    isPlaying,
    currentIndex,
    playbackSpeed,
    autoPlay,
    progress,
    play,
    pause,
    stop,
    setIndex,
    next,
    previous,
    setSpeed,
    toggleAutoPlay,
  }
})

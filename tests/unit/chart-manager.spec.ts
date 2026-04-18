import { describe, it, expect, beforeEach } from 'vitest'
import { chartManager } from '@/core/charts/manager'

describe('Chart Manager Tests', () => {
  beforeEach(() => {
    chartManager.clearAll()
  })

  describe('Chart Lifecycle', () => {
    it('should track chart count correctly', () => {
      expect(chartManager.getChartCount()).toBe(0)
    })

    it('should check if chart exists', () => {
      expect(chartManager.hasChart('test-id')).toBe(false)
    })
  })

  describe('Chart Removal', () => {
    it('should handle removal of non-existent chart', () => {
      expect(() => chartManager.removeChart('non-existent')).not.toThrow()
    })
  })
})

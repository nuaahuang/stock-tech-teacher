import { describe, it, expect } from 'vitest'
import { generateMockCandlestickData } from '@/core/data/generator'
import { normalizeCandlestickData, calculatePriceChange } from '@/core/data/normalizer'

describe('Build Pipeline Tests', () => {
  describe('Data Normalization', () => {
    it('should normalize candlestick data correctly', () => {
      const data = generateMockCandlestickData({ bars: 10 })
      const normalized = normalizeCandlestickData(data)

      expect(normalized.prices).toHaveLength(10)
      expect(normalized.volumes).toHaveLength(10)
      expect(normalized.timestamps).toHaveLength(10)
    })

    it('should calculate price changes correctly', () => {
      const data = generateMockCandlestickData({ bars: 5 })
      const { changes, percentages } = calculatePriceChange(data)

      expect(changes).toHaveLength(4)
      expect(percentages).toHaveLength(4)

      changes.forEach(change => {
        expect(typeof change).toBe('number')
      })
    })
  })
})

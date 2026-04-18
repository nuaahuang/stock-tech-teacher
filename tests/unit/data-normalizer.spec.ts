import { describe, it, expect } from 'vitest'
import { convertToLineData, calculatePriceChange } from '@/core/data/normalizer'
import { generateMockCandlestickData } from '@/core/data/generator'

describe('Data Normalizer Tests', () => {
  describe('Line Data Conversion', () => {
    it('should convert close prices to line data', () => {
      const data = generateMockCandlestickData({ bars: 5 })
      const lineData = convertToLineData(data, 'close')

      expect(lineData).toHaveLength(5)
      expect(lineData[0]).toHaveProperty('time')
      expect(lineData[0]).toHaveProperty('value')
    })

    it('should convert open prices to line data', () => {
      const data = generateMockCandlestickData({ bars: 3 })
      const lineData = convertToLineData(data, 'open')

      expect(lineData).toHaveLength(3)
    })
  })

  describe('Price Change Calculation', () => {
    it('should calculate price changes for all periods', () => {
      const data = generateMockCandlestickData({ bars: 10 })
      const { changes, percentages } = calculatePriceChange(data)

      expect(changes).toHaveLength(9)
      expect(percentages).toHaveLength(9)
    })
  })
})

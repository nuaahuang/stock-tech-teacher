import { describe, it, expect, beforeAll } from 'vitest'
import { generateMockCandlestickData } from '@/core/data/generator'
import { validateCandlestickData } from '@/core/data/validator'

describe('Project Initialization Tests', () => {
  beforeAll(() => {
    expect(process.env.NODE_ENV).toBe('test')
  })

  describe('Data Generation', () => {
    it('should generate candlestick data with correct structure', () => {
      const data = generateMockCandlestickData({ bars: 10 })

      expect(data).toHaveLength(10)
      expect(data[0]).toHaveProperty('time')
      expect(data[0]).toHaveProperty('open')
      expect(data[0]).toHaveProperty('high')
      expect(data[0]).toHaveProperty('low')
      expect(data[0]).toHaveProperty('close')
      expect(data[0]).toHaveProperty('volume')
    })

    it('should generate data with positive prices', () => {
      const data = generateMockCandlestickData({ bars: 50 })

      data.forEach(candle => {
        expect(candle.open).toBeGreaterThan(0)
        expect(candle.high).toBeGreaterThan(0)
        expect(candle.low).toBeGreaterThan(0)
        expect(candle.close).toBeGreaterThan(0)
      })
    })
  })

  describe('Data Validation', () => {
    it('should validate correct candlestick data', () => {
      const data = generateMockCandlestickData({ bars: 20 })
      const result = validateCandlestickData(data)

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should reject invalid high/low relationships', () => {
      const invalidData = [
        {
          time: '2024-01-01',
          open: 100,
          high: 90,
          low: 110,
          close: 95,
          volume: 1000,
        },
      ]

      const result = validateCandlestickData(invalidData)

      expect(result.valid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
    })
  })
})

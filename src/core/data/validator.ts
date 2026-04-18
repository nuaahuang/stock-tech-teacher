import type { CandlestickData } from '../charts/types'

export interface ValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
}

export function validateCandlestickData(data: CandlestickData[]): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (!data || data.length === 0) {
    errors.push('数据数组为空')
    return { valid: false, errors, warnings }
  }

  for (let i = 0; i < data.length; i++) {
    const candle = data[i]

    if (typeof candle.time !== 'string') {
      errors.push(`索引 ${i}: 时间格式无效`)
    }

    if (typeof candle.open !== 'number' || isNaN(candle.open)) {
      errors.push(`索引 ${i}: 开盘价无效`)
    }

    if (typeof candle.high !== 'number' || isNaN(candle.high)) {
      errors.push(`索引 ${i}: 最高价无效`)
    }

    if (typeof candle.low !== 'number' || isNaN(candle.low)) {
      errors.push(`索引 ${i}: 最低价无效`)
    }

    if (typeof candle.close !== 'number' || isNaN(candle.close)) {
      errors.push(`索引 ${i}: 收盘价无效`)
    }

    if (candle.high < candle.low) {
      errors.push(`索引 ${i}: 最高价(${candle.high})不能低于最低价(${candle.low})`)
    }

    if (candle.high < candle.open) {
      errors.push(`索引 ${i}: 最高价(${candle.high})不能低于开盘价(${candle.open})`)
    }

    if (candle.high < candle.close) {
      errors.push(`索引 ${i}: 最高价(${candle.high})不能低于收盘价(${candle.close})`)
    }

    if (candle.low > candle.open) {
      errors.push(`索引 ${i}: 最低价(${candle.low})不能高于开盘价(${candle.open})`)
    }

    if (candle.low > candle.close) {
      errors.push(`索引 ${i}: 最低价(${candle.low})不能高于收盘价(${candle.close})`)
    }

    if (candle.open <= 0 || candle.close <= 0 || candle.high <= 0 || candle.low <= 0) {
      errors.push(`索引 ${i}: 价格必须为正数`)
    }

    if (candle.open > 1000000 || candle.close > 1000000 || candle.high > 1000000 || candle.low > 1000000) {
      warnings.push(`索引 ${i}: 价格异常高，请确认数据来源`)
    }

    if (i > 0) {
      const prevCandle = data[i - 1]
      const priceGap = Math.abs(candle.open - prevCandle.close) / prevCandle.close
      if (priceGap > 0.5) {
        warnings.push(`索引 ${i}: 与前一K线价格跳空超过50%，请检查数据连续性`)
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

export function validateTimeSequence(data: CandlestickData[]): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  for (let i = 1; i < data.length; i++) {
    const prevTime = new Date(data[i - 1].time)
    const currTime = new Date(data[i].time)

    if (currTime <= prevTime) {
      errors.push(`索引 ${i}: 时间顺序错误 (${data[i].time} <= ${data[i - 1].time})`)
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

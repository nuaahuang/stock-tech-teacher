import type { IChartApi } from 'lightweight-charts'
import type { ChartConfig, ChartInstance } from './types'

class ChartManager {
  private charts: Map<string, ChartInstance> = new Map()
  private chartInstances: Map<string, IChartApi> = new Map()

  addChart(id: string, chart: IChartApi, config: ChartConfig): void {
    const instance: ChartInstance = {
      id,
      type: 'candlestick',
      config,
      createdAt: new Date(),
    }

    this.charts.set(id, instance)
    this.chartInstances.set(id, chart)

    performance.mark(`chart-${id}-added`)
  }

  getChart(id: string): IChartApi | undefined {
    return this.chartInstances.get(id)
  }

  getChartInfo(id: string): ChartInstance | undefined {
    return this.charts.get(id)
  }

  removeChart(id: string): void {
    const chart = this.chartInstances.get(id)
    if (chart) {
      performance.mark(`chart-${id}-removal-start`)
      chart.remove()
      performance.mark(`chart-${id}-removal-end`)
      performance.measure(`chart-${id}-removal`, `chart-${id}-removal-start`, `chart-${id}-removal-end`)
    }

    this.charts.delete(id)
    this.chartInstances.delete(id)
  }

  hasChart(id: string): boolean {
    return this.chartInstances.has(id)
  }

  clearAll(): void {
    performance.mark('chart-manager-clear-start')

    for (const [id, chart] of this.chartInstances) {
      chart.remove()
      this.charts.delete(id)
    }

    this.chartInstances.clear()

    performance.mark('chart-manager-clear-end')
    performance.measure('chart-manager-clear', 'chart-manager-clear-start', 'chart-manager-clear-end')
  }

  getChartCount(): number {
    return this.chartInstances.size
  }

  updateConfig(id: string, config: Partial<ChartConfig>): boolean {
    const instance = this.charts.get(id)
    if (!instance) return false

    this.charts.set(id, {
      ...instance,
      config: { ...instance.config, ...config },
    })

    return true
  }
}

export const chartManager = new ChartManager()

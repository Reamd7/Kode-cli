/**
 * API 调用成本和时间追踪模块
 *
 * 跟踪 LLM API 调用的成本、API 响应时间和实际运行时间。
 * 提供成本汇总和时间格式化功能,并在会话结束时保存统计信息。
 *
 * @remarks
 * 此模块使用全局状态来累计成本和时间信息。
 * 不要在此添加更多状态变量(见代码注释)。
 */

import chalk from 'chalk'
import { useEffect } from 'react'
import { formatDuration } from './utils/format'
import {
  getCurrentProjectConfig,
  saveCurrentProjectConfig,
} from '@utils/config'
import { SESSION_ID } from './utils/log'

/** 成本和时间追踪状态 */
// ⚠️ 不要在此添加更多状态,否则 Boris 会诅咒你!
const STATE: {
  /** 累计的 API 调用总成本(美元) */
  totalCost: number
  /** 累计的 API 响应总时间(毫秒) */
  totalAPIDuration: number
  /** 会话开始时间戳 */
  startTime: number
} = {
  totalCost: 0,
  totalAPIDuration: 0,
  startTime: Date.now(),
}

/**
 * 添加 API 调用成本和时间到总计
 *
 * 每次完成 API 调用后,应调用此函数更新累计统计数据。
 *
 * @param cost - 本次 API 调用的成本(美元)
 * @param duration - 本次 API 调用的响应时间(毫秒)
 */
export function addToTotalCost(cost: number, duration: number): void {
  STATE.totalCost += cost
  STATE.totalAPIDuration += duration
}

/**
 * 获取累计的总成本
 *
 * @returns 累计的 API 调用总成本(美元)
 */
export function getTotalCost(): number {
  return STATE.totalCost
}

/**
 * 获取会话的总运行时间
 *
 * @returns 从会话开始到当前的实际运行时间(毫秒)
 */
export function getTotalDuration(): number {
  return Date.now() - STATE.startTime
}

/**
 * 获取累计的 API 响应总时间
 *
 * @returns 累计的 API 响应总时间(毫秒)
 */
export function getTotalAPIDuration(): number {
  return STATE.totalAPIDuration
}

/**
 * 格式化成本显示
 *
 * 根据成本大小自动选择合适的小数位数:
 * - 成本 > $0.50: 显示 2 位小数
 * - 成本 ≤ $0.50: 显示 4 位小数
 *
 * @param cost - 要格式化的成本值(美元)
 * @returns 格式化后的成本字符串(带 $ 符号)
 */
function formatCost(cost: number): string {
  return `$${cost > 0.5 ? round(cost, 100).toFixed(2) : cost.toFixed(4)}`
}

/**
 * 格式化总成本和时间统计信息
 *
 * 生成包含总成本、API 响应时间和实际运行时间的格式化字符串,
 * 使用灰色(chalk.grey)以降低视觉干扰。
 *
 * @returns 格式化的统计信息字符串,包含三行:
 *   - Total cost: 总成本
 *   - Total duration (API): API 响应总时间
 *   - Total duration (wall): 实际运行总时间
 */
export function formatTotalCost(): string {
  return chalk.grey(
    `Total cost: ${formatCost(STATE.totalCost)}
Total duration (API): ${formatDuration(STATE.totalAPIDuration)}
Total duration (wall): ${formatDuration(getTotalDuration())}`,
  )
}

/**
 * React Hook: 在进程退出时自动输出成本汇总
 *
 * 注册进程退出事件处理器,在程序退出时:
 * 1. 输出格式化的成本和时间统计信息
 * 2. 将最后的统计数据保存到项目配置中
 *
 * @remarks
 * - 使用 useEffect 确保仅在组件挂载时注册一次
 * - 组件卸载时会自动清理事件监听器
 * - 保存的数据包括: 成本、API 时间、实际时间、会话 ID
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   useCostSummary()  // 注册退出时的成本汇总
 *   return <div>...</div>
 * }
 * ```
 */
export function useCostSummary(): void {
  useEffect(() => {
    const f = () => {
      process.stdout.write('\n' + formatTotalCost() + '\n')

      // 将最后的成本和时长保存到项目配置
      const projectConfig = getCurrentProjectConfig()
      saveCurrentProjectConfig({
        ...projectConfig,
        lastCost: STATE.totalCost,
        lastAPIDuration: STATE.totalAPIDuration,
        lastDuration: getTotalDuration(),
        lastSessionId: SESSION_ID,
      })
    }
    process.on('exit', f)
    return () => {
      process.off('exit', f)
    }
  }, [])
}

/**
 * 四舍五入数字到指定精度
 *
 * @param number - 要四舍五入的数字
 * @param precision - 精度因子(例如 100 表示保留 2 位小数)
 * @returns 四舍五入后的数字
 */
function round(number: number, precision: number): number {
  return Math.round(number * precision) / precision
}

/**
 * 重置追踪状态(仅用于测试)
 *
 * 在测试环境中重置所有累计统计数据,使每个测试用例
 * 都有干净的初始状态。
 *
 * @throws {Error} 如果在非测试环境(NODE_ENV !== 'test')中调用
 *
 * @remarks
 * 此函数仅应在测试代码中使用,用于隔离测试用例之间的状态。
 */
export function resetStateForTests(): void {
  if (process.env.NODE_ENV !== 'test') {
    throw new Error('resetStateForTests can only be called in tests')
  }
  STATE.startTime = Date.now()
  STATE.totalCost = 0
  STATE.totalAPIDuration = 0
}

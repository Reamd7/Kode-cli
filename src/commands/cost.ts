/**
 * Cost 命令模块
 *
 * 提供当前会话的成本统计功能。
 * 显示 API 调用的总费用和持续时间。
 *
 * @module commands/cost
 */

import type { Command } from '@commands'
import { formatTotalCost } from '@costTracker'

const cost = {
  type: 'local',
  name: 'cost',
  description: 'Show the total cost and duration of the current session',
  isEnabled: true,
  isHidden: false,
  async call() {
    return formatTotalCost()
  },
  userFacingName() {
    return 'cost'
  },
} satisfies Command

export default cost

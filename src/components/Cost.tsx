/**
 * Cost 成本显示组件
 *
 * 显示API请求的成本和持续时间。
 * 仅在调试模式下显示。
 *
 * 主要功能:
 * - 显示美元成本
 * - 显示持续时间
 * - 调试模式控制
 *
 * @module components/Cost
 */

import * as React from 'react'
import { Box, Text } from 'ink'

/** 成本组件的属性类型 */
type Props = {
  /** 成本（美元） */
  costUSD: number
  /** 持续时间（毫秒） */
  durationMs: number
  /** 是否显示调试信息 */
  debug: boolean
}

/** 成本显示组件 - 显示请求的成本和持续时间（仅在调试模式下） */
export function Cost({ costUSD, durationMs, debug }: Props): React.ReactNode {
  if (!debug) {
    return null
  }

  const durationInSeconds = (durationMs / 1000).toFixed(1)
  return (
    <Box flexDirection="column" minWidth={23} width={23}>
      <Text dimColor>
        Cost: ${costUSD.toFixed(4)} ({durationInSeconds}s)
      </Text>
    </Box>
  )
}

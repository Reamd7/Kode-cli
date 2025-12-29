/**
 * Token Warning 组件
 *
 * 提供上下文 token 使用量警告。
 * 当 token 使用量超过阈值时显示警告消息。
 *
 * 主要功能:
 * - 显示警告阈值(60%)
 * - 显示错误阈值(80%)
 * - 使用不同颜色标识警告级别
 *
 * @module components/TokenWarning
 */

import { Box, Text } from 'ink'
import * as React from 'react'
import { getTheme } from '@utils/theme'

type Props = {
  tokenUsage: number
}

const MAX_TOKENS = 190_000
export const WARNING_THRESHOLD = MAX_TOKENS * 0.6
const ERROR_THRESHOLD = MAX_TOKENS * 0.8

export function TokenWarning({ tokenUsage }: Props): React.ReactNode {
  const theme = getTheme()

  if (tokenUsage < WARNING_THRESHOLD) {
    return null
  }

  const isError = tokenUsage >= ERROR_THRESHOLD

  return (
    <Box flexDirection="row">
      <Text color={isError ? theme.error : theme.warning}>
        Context low (
        {Math.max(0, 100 - Math.round((tokenUsage / MAX_TOKENS) * 100))}%
        remaining) &middot; Run /compact to compact & continue
      </Text>
    </Box>
  )
}

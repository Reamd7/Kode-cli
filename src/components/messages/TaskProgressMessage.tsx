/**
 * Task Progress Message 任务进度消息组件
 *
 * 显示任务执行的进度信息。
 * 包括代理类型、状态和工具使用计数。
 *
 * 主要功能:
 * - 显示代理类型
 * - 显示当前状态
 * - 显示工具使用数量
 *
 * @module components/messages/TaskProgressMessage
 */

import React from 'react'
import { Box, Text } from 'ink'
import { getTheme } from '@utils/theme'

interface Props {
  agentType: string
  status: string
  toolCount?: number
}

export function TaskProgressMessage({ agentType, status, toolCount }: Props) {
  const theme = getTheme()
  
  return (
    <Box flexDirection="column" marginTop={1}>
      <Box flexDirection="row">
        <Text color={theme.kode}>⎯ </Text>
        <Text color={theme.text} bold>
          [{agentType}]
        </Text>
        <Text color={theme.secondaryText}> {status}</Text>
      </Box>
      {toolCount && toolCount > 0 && (
        <Box marginLeft={3}>
          <Text color={theme.secondaryText}>
            Tools used: {toolCount}
          </Text>
        </Box>
      )}
    </Box>
  )
}

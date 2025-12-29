/**
 * User Prompt Message 用户提示消息组件
 *
 * 显示用户的原始提示输入。
 * 以简洁的格式展示用户的主要请求。
 *
 * 主要功能:
 * - 显示用户提示文本
 * - 处理终端宽度
 * - 简洁的消息格式
 *
 * @module components/messages/UserPromptMessage
 */

import React from 'react'
import { TextBlockParam } from '@anthropic-ai/sdk/resources/index.mjs'
import { Box, Text } from 'ink'
import { getTheme } from '@utils/theme'
import { logError } from '@utils/log'
import { useTerminalSize } from '@hooks/useTerminalSize'

type Props = {
  addMargin: boolean
  param: TextBlockParam
}

export function UserPromptMessage({
  addMargin,
  param: { text },
}: Props): React.ReactNode {
  const { columns } = useTerminalSize()
  if (!text) {
    logError('No content found in user prompt message')
    return null
  }

  return (
    <Box flexDirection="row" marginTop={addMargin ? 1 : 0} width="100%">
      <Box minWidth={2} width={2}>
        <Text color={getTheme().secondaryText}>&gt;</Text>
      </Box>
      <Box flexDirection="column" width={columns - 4}>
        <Text color={getTheme().secondaryText} wrap="wrap">
          {text}
        </Text>
      </Box>
    </Box>
  )
}

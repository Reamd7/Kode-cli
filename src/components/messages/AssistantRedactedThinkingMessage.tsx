/**
 * Assistant Redacted Thinking Message 助手编辑思考消息组件
 *
 * 显示助手正在思考的占位消息。
 * 用于思考内容被隐藏时的提示。
 *
 * @module components/messages/AssistantRedactedThinkingMessage
 */

import React from 'react'
import { Box, Text } from 'ink'
import { getTheme } from '@utils/theme'

type Props = {
  addMargin: boolean
}

export function AssistantRedactedThinkingMessage({
  addMargin = false,
}: Props): React.ReactNode {
  return (
    <Box marginTop={addMargin ? 1 : 0}>
      <Text color={getTheme().secondaryText} italic>
        ✻ Thinking…
      </Text>
    </Box>
  )
}

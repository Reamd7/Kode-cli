/**
 * User Bash Input Message 用户Bash输入消息组件
 *
 * 显示用户执行Bash命令的输入。
 * 提取并显示bash-input标签内容。
 *
 * @module components/messages/UserBashInputMessage
 */

import { Box, Text } from 'ink'
import * as React from 'react'
import { extractTag } from '@utils/messages'
import { getTheme } from '@utils/theme'
import { TextBlockParam } from '@anthropic-ai/sdk/resources/index.mjs'

type Props = {
  addMargin: boolean
  param: TextBlockParam
}

export function UserBashInputMessage({
  param: { text },
  addMargin,
}: Props): React.ReactNode {
  const input = extractTag(text, 'bash-input')
  if (!input) {
    return null
  }
  return (
    <Box flexDirection="column" marginTop={addMargin ? 1 : 0} width="100%">
      <Box>
        <Text color={getTheme().bashBorder}>!</Text>
        <Text color={getTheme().secondaryText}> {input}</Text>
      </Box>
    </Box>
  )
}

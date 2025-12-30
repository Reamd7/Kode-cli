/**
 * Message Response 消息响应组件
 *
 * 显示助手响应消息,带有缩进和标识符。
 * 为对话消息提供统一的视觉格式。
 *
 * @module components/MessageResponse
 */

/**
 * Message Response 消息响应组件
 *
 * 显示助手响应消息,带有缩进和标识符。
 * 为对话消息提供统一的视觉格式。
 *
 * @module components/MessageResponse
 */

import { Box, Text } from 'ink'
import * as React from 'react'

/** 消息响应组件的属性类型 */
type Props = {
  /** 子节点内容 */
  children: React.ReactNode
}

/** 消息响应组件 - 显示带有缩进的助手响应消息 */
export function MessageResponse({ children }: Props): React.ReactNode {
  return (
    <Box flexDirection="row" height={1} overflow="hidden">
      <Text>{'  '}⎿ &nbsp;</Text>
      {children}
    </Box>
  )
}

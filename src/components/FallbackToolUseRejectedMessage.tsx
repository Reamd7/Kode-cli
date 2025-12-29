/**
 * Fallback Tool Use Rejected Message 工具使用拒绝回退消息组件
 *
 * 显示工具使用被拒绝时的回退消息。
 * 提示用户可以告诉系统不同的操作方式。
 *
 * @module components/FallbackToolUseRejectedMessage
 */

import * as React from 'react'
import { getTheme } from '@utils/theme'
import { Text } from 'ink'
import { PRODUCT_NAME } from '@constants/product'

export function FallbackToolUseRejectedMessage(): React.ReactNode {
  return (
    <Text>
      &nbsp;&nbsp;⎿ &nbsp;
      <Text color={getTheme().error}>
        No (tell {PRODUCT_NAME} what to do differently)
      </Text>
    </Text>
  )
}

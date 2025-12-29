/**
 * Press Enter To Continue 按键继续提示组件
 *
 * 显示"按 Enter 继续"的提示信息。
 * 用于需要用户确认的场景。
 *
 * @module components/PressEnterToContinue
 */

import * as React from 'react'
import { getTheme } from '@utils/theme'
import { Text } from 'ink'

export function PressEnterToContinue(): React.ReactNode {
  return (
    <Text color={getTheme().permission}>
      Press <Text bold>Enter</Text> to continue…
    </Text>
  )
}

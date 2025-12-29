/**
 * Tool Use Loader 工具使用加载器组件
 *
 * 提供工具执行时的加载动画。
 * 显示工具使用的当前状态(正常、错误、未解决)。
 *
 * 主要功能:
 * - 显示加载动画
 * - 根据状态改变颜色
 * - 支持闪烁动画
 * - 响应式状态更新
 *
 * @module components/ToolUseLoader
 */

import { Box, Text } from 'ink'
import React from 'react'
import { useInterval } from '@hooks/useInterval'
import { getTheme } from '@utils/theme'
import { BLACK_CIRCLE } from '@constants/figures'

type Props = {
  isError: boolean
  isUnresolved: boolean
  shouldAnimate: boolean
}

export function ToolUseLoader({
  isError,
  isUnresolved,
  shouldAnimate,
}: Props): React.ReactNode {
  const [isVisible, setIsVisible] = React.useState(true)

  useInterval(() => {
    if (!shouldAnimate) {
      return
    }
    // To avoid flickering when the tool use confirm is visible, we set the loader to be visible
    // when the tool use confirm is visible.
    setIsVisible(_ => !_)
  }, 600)

  const color = isUnresolved
    ? getTheme().secondaryText
    : isError
      ? getTheme().error
      : getTheme().success

  return (
    <Box minWidth={2}>
      <Text color={color}>{isVisible ? BLACK_CIRCLE : '  '}</Text>
    </Box>
  )
}

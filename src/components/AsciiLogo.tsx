/**
 * ASCII Logo 组件
 *
 * 显示产品名称的 ASCII 艺术标志。
 * 使用主题色渲染品牌标识。
 *
 * @module components/AsciiLogo
 */

import { Box, Text } from 'ink'
import React from 'react'
import { getTheme } from '@utils/theme'
import { ASCII_LOGO } from '@constants/product'

export function AsciiLogo(): React.ReactNode {
  const theme = getTheme()
  return (
    <Box flexDirection="column" alignItems="flex-start">
      <Text color={theme.kode}>{ASCII_LOGO}</Text>
    </Box>
  )
}

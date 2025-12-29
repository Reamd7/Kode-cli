/**
 * Cost Threshold Dialog 组件
 *
 * 提供成本阈值提醒对话框。
 * 当会话费用达到阈值时显示,提供监控成本的选项。
 *
 * 主要功能:
 * - 显示当前会话费用
 * - 提供成本监控指导
 * - 支持设置成本阈值
 *
 * @module components/CostThresholdDialog
 */

import { Box, Text, useInput } from 'ink'
import React from 'react'
import { Select } from './CustomSelect/select'
import { getTheme } from '@utils/theme'
import Link from './Link'

interface Props {
  onDone: () => void
}

export function CostThresholdDialog({ onDone }: Props): React.ReactNode {
  // Handle Ctrl+C, Ctrl+D and Esc
  useInput((input, key) => {
    if ((key.ctrl && (input === 'c' || input === 'd')) || key.escape) {
      onDone()
    }
  })

  return (
    <Box
      flexDirection="column"
      borderStyle="round"
      padding={1}
      borderColor={getTheme().secondaryBorder}
    >
      <Box marginBottom={1} flexDirection="column">
        <Text bold>
          You&apos;ve spent $5 on AI model API calls this session.
        </Text>
        <Text>Learn more about monitoring your AI usage costs:</Text>
        <Link url="https://github.com/anthropics/claude-code/docs/cost-monitoring" />
      </Box>
      <Box>
        <Select
          options={[
            {
              value: 'ok',
              label: 'Got it, thanks!',
            },
          ]}
          onChange={onDone}
        />
      </Box>
    </Box>
  )
}

/**
 * Todo Item 待办事项组件
 *
 * 显示单个待办事项的详细信息。
 * 包括状态图标、优先级图标和事项描述。
 *
 * 主要功能:
 * - 显示待办事项状态(完成/进行中/待处理)
 * - 显示优先级图标
 * - 支持嵌套子项
 *
 * @module components/TodoItem
 */

import React from 'react'
import { Box, Text } from 'ink'
import type { TodoItem as TodoItemType } from '@utils/todoStorage'

export interface TodoItemProps {
  todo: TodoItemType
  children?: React.ReactNode
}

export const TodoItem: React.FC<TodoItemProps> = ({ todo, children }) => {
  const statusIconMap = {
    completed: '✅',
    in_progress: '🔄',
    pending: '⏸️',
  }

  const statusColorMap = {
    completed: '#008000',
    in_progress: '#FFA500', 
    pending: '#FFD700',
  }

  const priorityIconMap = {
    high: '🔴',
    medium: '🟡',
    low: '🟢',
  }

  const icon = statusIconMap[todo.status]
  const color = statusColorMap[todo.status]
  const priorityIcon = todo.priority ? priorityIconMap[todo.priority] : ''

  return (
    <Box flexDirection="row" gap={1}>
      <Text color={color}>{icon}</Text>
      {priorityIcon && <Text>{priorityIcon}</Text>}
      <Text 
        color={color}
        strikethrough={todo.status === 'completed'}
        bold={todo.status === 'in_progress'}
      >
        {todo.content}
      </Text>
      {children}
    </Box>
  )
}
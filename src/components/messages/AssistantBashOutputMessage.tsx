/**
 * Assistant Bash Output Message 助手Bash输出消息组件
 *
 * 显示助手执行Bash命令的输出结果。
 * 复用BashTool的结果消息组件。
 *
 * @module components/messages/AssistantBashOutputMessage
 */

import * as React from 'react'
import BashToolResultMessage from '@tools/BashTool/BashToolResultMessage'
import { extractTag } from '@utils/messages'

export function AssistantBashOutputMessage({
  content,
  verbose,
}: {
  content: string
  verbose?: boolean
}): React.ReactNode {
  const stdout = extractTag(content, 'bash-stdout') ?? ''
  const stderr = extractTag(content, 'bash-stderr') ?? ''
  const stdoutLines = stdout.split('\n').length
  const stderrLines = stderr.split('\n').length
  return (
    <BashToolResultMessage
      content={{ stdout, stdoutLines, stderr, stderrLines }}
      verbose={!!verbose}
    />
  )
}

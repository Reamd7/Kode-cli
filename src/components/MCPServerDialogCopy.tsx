/**
 * MCP Server Dialog Copy MCP服务器对话框说明组件
 *
 * 显示MCP服务器的说明文本和文档链接。
 * 提供关于MCP服务器功能和权限的详细信息。
 *
 * @module components/MCPServerDialogCopy
 */

import React from 'react'
import { Text } from 'ink'
import Link from 'ink-link'
import { PRODUCT_NAME, PRODUCT_COMMAND } from '@constants/product'

export function MCPServerDialogCopy(): React.ReactNode {
  return (
    <>
      <Text>
        MCP servers provide additional functionality to {PRODUCT_NAME}. They may
        execute code, make network requests, or access system resources via tool
        calls. All tool calls will require your explicit approval before
        execution. For more information, see{' '}
        <Link url="https://docs.anthropic.com/s/claude-code-mcp">
          MCP documentation
        </Link>
      </Text>

      <Text dimColor>
        Remember: You can always change these choices later by running `
        {PRODUCT_COMMAND} mcp reset-mcprc-choices`
      </Text>
    </>
  )
}

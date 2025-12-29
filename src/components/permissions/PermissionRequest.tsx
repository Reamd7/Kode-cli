/**
 * Permission Request 权限请求组件
 *
 * 根据工具类型显示相应的权限请求界面。
 * 支持文件编辑、文件写入、Bash命令等不同权限请求。
 *
 * 主要功能:
 * - 识别工具类型
 * - 分发到专门的权限请求组件
 * - 处理用户授权决定
 * - 保存权限设置
 *
 * @module components/permissions/PermissionRequest
 */

import { useInput } from 'ink'
import * as React from 'react'
import { Tool } from '@tool'
import { AssistantMessage } from '@query'
import { FileEditTool } from '@tools/FileEditTool/FileEditTool'
import { FileWriteTool } from '@tools/FileWriteTool/FileWriteTool'
import { BashTool } from '@tools/BashTool/BashTool'
import { FileEditPermissionRequest } from './FileEditPermissionRequest/FileEditPermissionRequest'
import { BashPermissionRequest } from './BashPermissionRequest/BashPermissionRequest'
import { FallbackPermissionRequest } from './FallbackPermissionRequest'
import { useNotifyAfterTimeout } from '@hooks/useNotifyAfterTimeout'
import { FileWritePermissionRequest } from './FileWritePermissionRequest/FileWritePermissionRequest'
import { type CommandSubcommandPrefixResult } from '@utils/commands'
import { FilesystemPermissionRequest } from './FilesystemPermissionRequest/FilesystemPermissionRequest'
import { NotebookEditTool } from '@tools/NotebookEditTool/NotebookEditTool'
import { GlobTool } from '@tools/GlobTool/GlobTool'
import { GrepTool } from '@tools/GrepTool/GrepTool'
import { LSTool } from '@tools/lsTool/lsTool'
import { FileReadTool } from '@tools/FileReadTool/FileReadTool'
import { NotebookReadTool } from '@tools/NotebookReadTool/NotebookReadTool'
import { PRODUCT_NAME } from '@constants/product'

/** 根据工具类型返回对应的权限请求组件 */
function permissionComponentForTool(tool: Tool) {
  switch (tool) {
    case FileEditTool:
      return FileEditPermissionRequest
    case FileWriteTool:
      return FileWritePermissionRequest
    case BashTool:
      return BashPermissionRequest
    case GlobTool:
    case GrepTool:
    case LSTool:
    case FileReadTool:
    case NotebookReadTool:
    case NotebookEditTool:
      return FilesystemPermissionRequest
    default:
      return FallbackPermissionRequest
  }
}

/** 权限请求组件的属性类型 */
export type PermissionRequestProps = {
  /** 工具使用确认信息 */
  toolUseConfirm: ToolUseConfirm
  /** 完成回调函数 */
  onDone(): void
  /** 是否显示详细信息 */
  verbose: boolean
}

/** 获取工具使用确认的前缀命令 */
export function toolUseConfirmGetPrefix(
  toolUseConfirm: ToolUseConfirm,
): string | null {
  return (
    (toolUseConfirm.commandPrefix &&
      !(toolUseConfirm.commandPrefix as any).commandInjectionDetected &&
      (toolUseConfirm.commandPrefix as any).commandPrefix) ||
    null
  )
}

/** 工具使用确认类型 */
export type ToolUseConfirm = {
  /** 助手消息 */
  assistantMessage: AssistantMessage
  /** 工具 */
  tool: Tool
  /** 描述信息 */
  description: string
  /** 输入参数 */
  input: { [key: string]: unknown }
  /** 命令前缀 */
  commandPrefix: CommandSubcommandPrefixResult | null
  // TODO: 从ToolUseConfirm中移除riskScore
  /** 风险评分 */
  riskScore: number | null
  /** 中止回调 */
  onAbort(): void
  /** 允许回调 */
  onAllow(type: 'permanent' | 'temporary'): void
  /** 拒绝回调 */
  onReject(): void
}

// TODO: 将此函数移至Tool.renderPermissionRequest
/** 权限请求组件 - 根据工具类型显示相应的权限请求界面 */
export function PermissionRequest({
  toolUseConfirm,
  onDone,
  verbose,
}: PermissionRequestProps): React.ReactNode {
  // Handle Ctrl+C
  useInput((input, key) => {
    if (key.ctrl && input === 'c') {
      onDone()
      toolUseConfirm.onReject()
    }
  })

  const toolName = toolUseConfirm.tool.userFacingName?.() || 'Tool'
  useNotifyAfterTimeout(
    `${PRODUCT_NAME} needs your permission to use ${toolName}`,
  )

  const PermissionComponent = permissionComponentForTool(toolUseConfirm.tool)

  return (
    <PermissionComponent
      toolUseConfirm={toolUseConfirm}
      onDone={onDone}
      verbose={verbose}
    />
  )
}

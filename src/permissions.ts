/**
 * 权限系统模块
 * 控制工具访问权限,确保用户对文件修改和命令执行有控制权
 *
 * 权限检查流程:
 * 1. 检查是否启用安全模式(safeMode)
 * 2. 检查工具是否需要权限
 * 3. 检查工具是否在允许列表中
 * 4. 对于 BashTool,检查命令前缀和子命令权限
 * 5. 对于文件编辑工具,检查会话级权限
 */

import type { CanUseToolFn } from './hooks/useCanUseTool'
import { Tool, ToolUseContext } from './Tool'
import { BashTool, inputSchema } from './tools/BashTool/BashTool'
import { FileEditTool } from './tools/FileEditTool/FileEditTool'
import { FileWriteTool } from './tools/FileWriteTool/FileWriteTool'
import { NotebookEditTool } from './tools/NotebookEditTool/NotebookEditTool'
import { getCommandSubcommandPrefix, splitCommand } from './utils/commands'
import {
  getCurrentProjectConfig,
  saveCurrentProjectConfig,
} from '@utils/config'
import { AbortError } from './utils/errors'
import { logError } from './utils/log'
import { grantWritePermissionForOriginalDir } from './utils/permissions/filesystem'
import { getCwd } from './utils/state'
import { PRODUCT_NAME } from './constants/product'

/**
 * 安全命令集合
 * 这些命令被认为是安全的,无需权限检查即可执行
 */
const SAFE_COMMANDS = new Set([
  'git status',
  'git diff',
  'git log',
  'git branch',
  'pwd',
  'tree',
  'date',
  'which',
])

/**
 * 检查 Bash 命令是否有精确匹配的权限
 *
 * @param tool - 工具实例
 * @param command - 要执行的命令
 * @param allowedTools - 允许的工具列表
 * @returns 是否有权限
 */
export const bashToolCommandHasExactMatchPermission = (
  tool: Tool,
  command: string,
  allowedTools: string[],
): boolean => {
  // 安全命令直接放行
  if (SAFE_COMMANDS.has(command)) {
    return true
  }
  // 首先检查精确匹配
  if (allowedTools.includes(getPermissionKey(tool, { command }, null))) {
    return true
  }
  // 检查命令是否与已批准的前缀精确匹配
  if (allowedTools.includes(getPermissionKey(tool, { command }, command))) {
    return true
  }
  return false
}

/**
 * 检查 Bash 命令是否有权限(包括前缀匹配)
 *
 * @param tool - 工具实例
 * @param command - 要执行的命令
 * @param prefix - 命令前缀(如 "git", "npm" 等)
 * @param allowedTools - 允许的工具列表
 * @returns 是否有权限
 */
export const bashToolCommandHasPermission = (
  tool: Tool,
  command: string,
  prefix: string | null,
  allowedTools: string[],
): boolean => {
  // 首先检查精确匹配
  if (bashToolCommandHasExactMatchPermission(tool, command, allowedTools)) {
    return true
  }
  return allowedTools.includes(getPermissionKey(tool, { command }, prefix))
}

/**
 * 检查 Bash 工具是否有权限
 * 包括精确匹配、前缀匹配和子命令权限检查
 *
 * @param tool - 工具实例
 * @param command - 要执行的命令
 * @param context - 工具使用上下文
 * @param allowedTools - 允许的工具列表
 * @param getCommandSubcommandPrefixFn - 获取命令前缀的函数
 * @returns 权限检查结果
 */
export const bashToolHasPermission = async (
  tool: Tool,
  command: string,
  context: ToolUseContext,
  allowedTools: string[],
  getCommandSubcommandPrefixFn = getCommandSubcommandPrefix,
): Promise<PermissionResult> => {
  // 精确匹配的命令可以跳过前缀检查
  if (bashToolCommandHasExactMatchPermission(tool, command, allowedTools)) {
    return { result: true }
  }

  const subCommands = splitCommand(command).filter(_ => {
    // Denim 喜欢添加这个,我们将其过滤掉以避免每次都提示用户
    if (_ === `cd ${getCwd()}`) {
      return false
    }
    return true
  })
  const commandSubcommandPrefix = await getCommandSubcommandPrefixFn(
    command,
    context.abortController.signal,
  )
  if (context.abortController.signal.aborted) {
    throw new AbortError()
  }

  if (commandSubcommandPrefix === null) {
    // 如果前缀查询失败(如网络错误),采用保守策略并请求用户批准
    // 这不同于 `fullCommandPrefix.commandPrefix === null`,后者表示未检测到前缀
    return {
      result: false,
      message: `${PRODUCT_NAME} requested permissions to use ${tool.name}, but you haven't granted it yet.`,
    }
  }

  if (commandSubcommandPrefix.commandInjectionDetected) {
    // 对于可能的命令注入,仅允许精确匹配
    if (bashToolCommandHasExactMatchPermission(tool, command, allowedTools)) {
      return { result: true }
    } else {
      return {
        result: false,
        message: `${PRODUCT_NAME} requested permissions to use ${tool.name}, but you haven't granted it yet.`,
      }
    }
  }

  // 如果只有一个命令,无需处理子命令
  if (subCommands.length < 2) {
    if (
      bashToolCommandHasPermission(
        tool,
        command,
        commandSubcommandPrefix.commandPrefix,
        allowedTools,
      )
    ) {
      return { result: true }
    } else {
      return {
        result: false,
        message: `${PRODUCT_NAME} requested permissions to use ${tool.name}, but you haven't granted it yet.`,
      }
    }
  }
  // 检查所有子命令是否都有权限
  if (
    subCommands.every(subCommand => {
      const prefixResult =
        commandSubcommandPrefix.subcommandPrefixes.get(subCommand)
      if (prefixResult === undefined || prefixResult.commandInjectionDetected) {
        // 如果前缀结果缺失或检测到命令注入,始终请求权限
        return false
      }
      const hasPermission = bashToolCommandHasPermission(
        tool,
        subCommand,
        prefixResult ? prefixResult.commandPrefix : null,
        allowedTools,
      )
      return hasPermission
    })
  ) {
    return { result: true }
  }
  return {
    result: false,
    message: `${PRODUCT_NAME} requested permissions to use ${tool.name}, but you haven't granted it yet.`,
  }
}

/**
 * 权限检查结果类型
 */
type PermissionResult = { result: true } | { result: false; message: string }

/**
 * 检查工具是否有使用权限
 * 这是权限系统的主要入口点
 *
 * @param tool - 要检查的工具
 * @param input - 工具输入参数
 * @param context - 工具使用上下文
 * @param _assistantMessage - 助手消息(未使用)
 * @returns 权限检查结果
 */
export const hasPermissionsToUseTool: CanUseToolFn = async (
  tool,
  input,
  context,
  _assistantMessage,
): Promise<PermissionResult> => {
  // 如果未启用安全模式,允许所有工具(默认允许)
  if (!context.options.safeMode) {
    return { result: true }
  }

  if (context.abortController.signal.aborted) {
    throw new AbortError()
  }

  // 检查工具是否需要权限
  try {
    if (!tool.needsPermissions(input as never)) {
      return { result: true }
    }
  } catch (e) {
    logError(`Error checking permissions: ${e}`)
    return { result: false, message: 'Error checking permissions' }
  }

  const projectConfig = getCurrentProjectConfig()
  const allowedTools = projectConfig.allowedTools ?? []
  // BashTool 的特殊处理:允许通用命令而不在 UI 中暴露它们
  if (tool === BashTool && allowedTools.includes(BashTool.name)) {
    return { result: true }
  }

  // TODO: 将此移至工具定义中(读取工具已完成!)
  switch (tool) {
    // 对于 bash 工具,分别检查每个子命令的权限
    case BashTool: {
      // 类型已经由工具验证,
      // 所以我们可以安全地解析输入(而不是 safeParse)
      const { command } = inputSchema.parse(input)
      return await bashToolHasPermission(tool, command, context, allowedTools)
    }
    // 对于文件编辑工具,检查仅会话权限
    case FileEditTool:
    case FileWriteTool:
    case NotebookEditTool: {
      // 类型已经由工具验证,
      // 所以我们可以安全地传入
      if (!tool.needsPermissions(input)) {
        return { result: true }
      }
      return {
        result: false,
        message: `${PRODUCT_NAME} requested permissions to use ${tool.name}, but you haven't granted it yet.`,
      }
    }
    // 对于其他工具,检查持久权限
    default: {
      const permissionKey = getPermissionKey(tool, input, null)
      if (allowedTools.includes(permissionKey)) {
        return { result: true }
      }

      return {
        result: false,
        message: `${PRODUCT_NAME} requested permissions to use ${tool.name}, but you haven't granted it yet.`,
      }
    }
  }
}

/**
 * 保存工具权限
 * 将工具权限添加到项目配置中
 *
 * @param tool - 要授权的工具
 * @param input - 工具输入参数
 * @param prefix - 命令前缀(用于 BashTool)
 */
export async function savePermission(
  tool: Tool,
  input: { [k: string]: unknown },
  prefix: string | null,
): Promise<void> {
  const key = getPermissionKey(tool, input, prefix)

  // 对于文件编辑工具,仅在内存中存储写权限
  if (
    tool === FileEditTool ||
    tool === FileWriteTool ||
    tool === NotebookEditTool
  ) {
    grantWritePermissionForOriginalDir()
    return
  }

  // 对于其他工具,在磁盘上存储权限
  const projectConfig = getCurrentProjectConfig()
  if (projectConfig.allowedTools.includes(key)) {
    return
  }

  projectConfig.allowedTools.push(key)
  projectConfig.allowedTools.sort()

  saveCurrentProjectConfig(projectConfig)
}

/**
 * 生成权限键
 * 用于标识工具权限的唯一键
 *
 * @param tool - 工具实例
 * @param input - 工具输入参数
 * @param prefix - 命令前缀
 * @returns 权限键字符串
 */
function getPermissionKey(
  tool: Tool,
  input: { [k: string]: unknown },
  prefix: string | null,
): string {
  switch (tool) {
    case BashTool:
      if (prefix) {
        return `${BashTool.name}(${prefix}:*)`
      }
      return `${BashTool.name}(${BashTool.renderToolUseMessage(input as never)})`
    default:
      return tool.name
  }
}

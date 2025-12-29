/**
 * Approved Tools 命令模块
 *
 * 管理项目级别批准的工具列表,控制哪些工具可以被代理使用。
 * 提供列出、添加和移除批准工具的功能。
 *
 * 主要功能:
 * - list: 列出当前项目批准的所有工具
 * - add: 将工具添加到批准列表
 * - remove: 从批准列表中移除工具
 *
 * @module commands/approvedTools
 */

import {
  ProjectConfig,
  getCurrentProjectConfig as getCurrentProjectConfigDefault,
  saveCurrentProjectConfig as saveCurrentProjectConfigDefault,
} from '@utils/config'

export type ProjectConfigHandler = {
  getCurrentProjectConfig: () => ProjectConfig
  saveCurrentProjectConfig: (config: ProjectConfig) => void
}

// Default config handler using the real implementation
const defaultConfigHandler: ProjectConfigHandler = {
  getCurrentProjectConfig: getCurrentProjectConfigDefault,
  saveCurrentProjectConfig: saveCurrentProjectConfigDefault,
}

/**
 * Handler for the 'approved-tools list' command
 */
export function handleListApprovedTools(
  cwd: string,
  projectConfigHandler: ProjectConfigHandler = defaultConfigHandler,
): string {
  const projectConfig = projectConfigHandler.getCurrentProjectConfig()
  return `Allowed tools for ${cwd}:\n${projectConfig.allowedTools.join('\n')}`
}

/**
 * Handler for the 'approved-tools remove' command
 */
export function handleRemoveApprovedTool(
  tool: string,
  projectConfigHandler: ProjectConfigHandler = defaultConfigHandler,
): { success: boolean; message: string } {
  const projectConfig = projectConfigHandler.getCurrentProjectConfig()
  const originalToolCount = projectConfig.allowedTools.length
  const updatedAllowedTools = projectConfig.allowedTools.filter(t => t !== tool)

  if (originalToolCount !== updatedAllowedTools.length) {
    projectConfig.allowedTools = updatedAllowedTools
    projectConfigHandler.saveCurrentProjectConfig(projectConfig)
    return {
      success: true,
      message: `Removed ${tool} from the list of approved tools`,
    }
  } else {
    return {
      success: false,
      message: `${tool} was not in the list of approved tools`,
    }
  }
}

/**
 * Refresh Commands 命令模块
 *
 * 提供自定义命令重新加载功能,从文件系统刷新自定义命令缓存。
 * 无需重启应用即可更新自定义命令列表。
 *
 * 主要功能:
 * - 清除自定义命令缓存
 * - 强制重新扫描文件系统
 * - 显示刷新后的命令统计
 * - 提供项目级和用户级命令计数
 *
 * @module commands/refreshCommands
 */

import { Command } from '@commands'
import { reloadCustomCommands } from '@services/customCommands'
import { getCommands } from '@commands'
const refreshCommands = {
  type: 'local',
  name: 'refresh-commands',
  description: 'Reload custom commands from filesystem',
  isEnabled: true,
  isHidden: false,
  async call(_, context) {
    try {
      // Clear custom commands cache to force filesystem rescan
      reloadCustomCommands()

      // Clear the main commands cache to ensure full reload
      // This ensures that changes to custom commands are reflected in the main command list
      getCommands.cache.clear?.()

      // Reload commands to get updated count and validate the refresh
      const commands = await getCommands()
      const customCommands = commands.filter(
        cmd => cmd.name.startsWith('project:') || cmd.name.startsWith('user:'),
      )

      // Provide detailed feedback about the refresh operation
      return `✅ Commands refreshed successfully!

Custom commands reloaded: ${customCommands.length}
- Project commands: ${customCommands.filter(cmd => cmd.name.startsWith('project:')).length}
- User commands: ${customCommands.filter(cmd => cmd.name.startsWith('user:')).length}

Use /help to see updated command list.`
    } catch (error) {
      console.error('Failed to refresh commands:', error)
      return '❌ Failed to refresh commands. Check console for details.'
    }
  },
  userFacingName() {
    return 'refresh-commands'
  },
} satisfies Command

export default refreshCommands

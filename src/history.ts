/**
 * 命令历史记录管理模块
 *
 * 管理用户在 REPL 中输入的命令历史记录,
 * 支持历史记录的获取、添加和持久化存储。
 */

import {
  getCurrentProjectConfig,
  saveCurrentProjectConfig,
} from '@utils/config'

/** 历史记录最大保存条数 */
const MAX_HISTORY_ITEMS = 100

/**
 * 获取命令历史记录
 *
 * 从项目配置中读取已保存的命令历史记录列表。
 * 历史记录按时间倒序排列(最新的命令在前)。
 *
 * @returns 命令历史记录数组,如果没有历史记录则返回空数组
 */
export function getHistory(): string[] {
  return getCurrentProjectConfig().history ?? []
}

/**
 * 添加命令到历史记录
 *
 * 将用户输入的命令添加到历史记录的开头。
 * 如果命令与历史记录中的第一条相同,则不重复添加。
 * 历史记录会自动截断到最大条数(MAX_HISTORY_ITEMS)。
 *
 * @param command - 要添加到历史记录的命令字符串
 *
 * @remarks
 * - 命令会被添加到历史记录的开头(索引 0)
 * - 重复命令(与第一条相同)不会重复添加
 * - 超过最大条数时,最旧的命令会被移除
 * - 历史记录会自动保存到项目配置中
 */
export function addToHistory(command: string): void {
  const projectConfig = getCurrentProjectConfig()
  const history = projectConfig.history ?? []

  // 如果命令与历史记录中的第一条相同,则不重复添加
  if (history[0] === command) {
    return
  }

  // 将新命令添加到历史记录开头
  history.unshift(command)
  saveCurrentProjectConfig({
    ...projectConfig,
    history: history.slice(0, MAX_HISTORY_ITEMS),
  })
}

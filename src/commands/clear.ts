/**
 * Clear 命令模块
 *
 * 提供清除对话历史和重置状态的功能。
 * 清空消息缓存、上下文缓存和工作目录,释放上下文窗口空间。
 *
 * 主要功能:
 * - 清空所有对话消息
 * - 清除上下文和代码风格缓存
 * - 重置工作目录到原始路径
 * - 重置系统提醒和文件新鲜度会话
 *
 * @module commands/clear
 */

import { Command } from '@commands'
import { getMessagesSetter } from '@messages'
import { getContext } from '@context'
import { getCodeStyle } from '@utils/style'
import { clearTerminal } from '@utils/terminal'
import { getOriginalCwd, setCwd } from '@utils/state'
import { Message } from '@query'
import { resetReminderSession } from '@services/systemReminder'
import { resetFileFreshnessSession } from '@services/fileFreshness'

/** 清除对话历史 - 清空消息、缓存和重置状态 */
export async function clearConversation(context: {
  setForkConvoWithMessagesOnTheNextRender: (
    forkConvoWithMessages: Message[],
  ) => void
}) {
  await clearTerminal()
  getMessagesSetter()([])
  context.setForkConvoWithMessagesOnTheNextRender([])
  getContext.cache.clear?.()
  getCodeStyle.cache.clear?.()
  await setCwd(getOriginalCwd())

  // 重置提醒和文件新鲜度会话以清理状态
  resetReminderSession()
  resetFileFreshnessSession()
}

/** 清除命令对象 */
const clear = {
  type: 'local',
  name: 'clear',
  description: 'Clear conversation history and free up context',
  isEnabled: true,
  isHidden: false,
  /** 命令调用函数 - 执行清除操作 */
  async call(_, context) {
    clearConversation(context)
    return ''
  },
  /** 返回用户可见的命令名称 */
  userFacingName() {
    return 'clear'
  },
} satisfies Command

export default clear

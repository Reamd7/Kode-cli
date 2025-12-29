/**
 * Resume 命令模块
 *
 * 提供恢复历史对话功能,从保存的对话日志中选择并恢复之前的会话。
 * 加载并显示可用的历史对话列表供用户选择。
 *
 * 主要功能:
 * - 加载历史对话列表
 * - 显示对话选择界面
 * - 恢复选定的对话上下文
 * - 保留命令、工具和详细选项
 *
 * @module commands/resume
 */

import * as React from 'react'
import type { Command } from '@commands'
import { ResumeConversation } from '@screens/ResumeConversation'
import { render } from 'ink'
import { CACHE_PATHS, loadLogList } from '@utils/log'

export default {
  type: 'local-jsx',
  name: 'resume',
  description: 'Resume a previous conversation',
  isEnabled: true,
  isHidden: false,
  userFacingName() {
    return 'resume'
  },
  async call(onDone, context) {
    const { commands = [], tools = [], verbose = false } = context.options || {}
    const logs = await loadLogList(CACHE_PATHS.messages())
    render(
      <ResumeConversation
        commands={commands}
        context={{ unmount: onDone }}
        logs={logs}
        tools={tools}
        verbose={verbose}
      />,
    )
    // This return is here for type only
    return null
  },
} satisfies Command

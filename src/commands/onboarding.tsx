/**
 * Onboarding 命令模块
 *
 * 提供用户入门流程,引导用户完成初始配置。
 * 包括模型选择、主题设置等初始配置选项。
 *
 * 主要功能:
 * - 启动入门流程界面
 * - 设置默认主题为深色模式
 * - 引导用户完成首次配置
 * - 完成后清除对话状态
 *
 * @module commands/onboarding
 */

import * as React from 'react'
import type { Command } from '@commands'
import { Onboarding } from '@components/Onboarding'
import { clearTerminal } from '@utils/terminal'
import { getGlobalConfig, saveGlobalConfig } from '@utils/config'
import { clearConversation } from './clear'

export default {
  type: 'local-jsx',
  name: 'onboarding',
  description: 'Run through the onboarding flow',
  isEnabled: true,
  isHidden: false,
  async call(onDone, context) {
    await clearTerminal()
    const config = getGlobalConfig()
    saveGlobalConfig({
      ...config,
      theme: 'dark',
    })

    return (
      <Onboarding
        onDone={async () => {
          clearConversation(context)
          onDone()
        }}
      />
    )
  },
  userFacingName() {
    return 'onboarding'
  },
} satisfies Command

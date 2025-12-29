/**
 * Logout 命令模块
 *
 * 提供用户登出功能,清除 Anthropic 账户认证信息。
 * 重置会话状态并退出应用。
 *
 * 主要功能:
 * - 清除 OAuth 账户信息
 * - 重置入门完成状态
 * - 清除已批准的 API 密钥响应
 * - 退出应用
 *
 * @module commands/logout
 */

import * as React from 'react'
import type { Command } from '@commands'
import { getGlobalConfig, saveGlobalConfig } from '@utils/config'
import { clearTerminal } from '@utils/terminal'
import { Text } from 'ink'

export default {
  type: 'local-jsx',
  name: 'logout',
  description: 'Sign out from your Anthropic account',
  isEnabled: true,
  isHidden: false,
  async call() {
    await clearTerminal()

    const config = getGlobalConfig()

    config.oauthAccount = undefined
    config.hasCompletedOnboarding = false

    if (config.customApiKeyResponses?.approved) {
      config.customApiKeyResponses.approved = []
    }

    saveGlobalConfig(config)

    const message = (
      <Text>Successfully logged out from your Anthropic account.</Text>
    )

    setTimeout(() => {
      process.exit(0)
    }, 200)

    return message
  },
  userFacingName() {
    return 'logout'
  },
} satisfies Command

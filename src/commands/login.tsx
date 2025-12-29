/**
 * Login 命令模块
 *
 * 提供用户登录功能,使用 OAuth 流程认证 Anthropic 账户。
 * 支持账户切换,登录成功后清除当前对话。
 *
 * 主要功能:
 * - 启动控制台 OAuth 流程
 * - 验证 Anthropic 账户
 * - 支持账户切换
 * - 登录后重置对话状态
 *
 * @module commands/login
 */

import * as React from 'react'
import type { Command } from '@commands'
import { ConsoleOAuthFlow } from '@components/ConsoleOAuthFlow'
import { clearTerminal } from '@utils/terminal'
import { isLoggedInToAnthropic } from '@utils/auth'
import { useExitOnCtrlCD } from '@hooks/useExitOnCtrlCD'
import { Box, Text } from 'ink'
import { clearConversation } from './clear'

export default () =>
  ({
    type: 'local-jsx',
    name: 'login',
    description: isLoggedInToAnthropic()
      ? 'Switch Anthropic accounts'
      : 'Sign in with your Anthropic account',
    isEnabled: true,
    isHidden: false,
    async call(onDone, context) {
      await clearTerminal()
      return (
        <Login
          onDone={async () => {
            clearConversation(context)
            onDone()
          }}
        />
      )
    },
    userFacingName() {
      return 'login'
    },
  }) satisfies Command

function Login(props: { onDone: () => void }) {
  const exitState = useExitOnCtrlCD(props.onDone)
  return (
    <Box flexDirection="column">
      <ConsoleOAuthFlow onDone={props.onDone} />
      <Box marginLeft={3}>
        <Text dimColor>
          {exitState.pending ? (
            <>Press {exitState.keyName} again to exit</>
          ) : (
            ''
          )}
        </Text>
      </Box>
    </Box>
  )
}

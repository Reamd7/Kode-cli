/**
 * User Text Message 用户文本消息组件
 *
 * 显示用户的文本输入消息。
 * 根据消息类型分发到相应的子组件。
 *
 * 主要功能:
 * - 识别消息类型(koding/bash/command/prompt)
 * - 分发到专门的渲染组件
 * - 过滤空消息
 *
 * @module components/messages/UserTextMessage
 */

import { TextBlockParam } from '@anthropic-ai/sdk/resources/index.mjs'
import { UserBashInputMessage } from './UserBashInputMessage'
import { UserKodingInputMessage } from './UserKodingInputMessage'
import { UserCommandMessage } from './UserCommandMessage'
import { UserPromptMessage } from './UserPromptMessage'
import * as React from 'react'
import { NO_CONTENT_MESSAGE } from '@services/claude'

type Props = {
  addMargin: boolean
  param: TextBlockParam
}

export function UserTextMessage({ addMargin, param }: Props): React.ReactNode {
  if (param.text.trim() === NO_CONTENT_MESSAGE) {
    return null
  }

  // Koding inputs!
  if (param.text.includes('<koding-input>')) {
    return <UserKodingInputMessage addMargin={addMargin} param={param} />
  }

  // Bash inputs!
  if (param.text.includes('<bash-input>')) {
    return <UserBashInputMessage addMargin={addMargin} param={param} />
  }

  // Slash commands/
  if (
    param.text.includes('<command-name>') ||
    param.text.includes('<command-message>')
  ) {
    return <UserCommandMessage addMargin={addMargin} param={param} />
  }

  // User prompts>
  return <UserPromptMessage addMargin={addMargin} param={param} />
}

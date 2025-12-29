/**
 * Message 消息组件
 *
 * 统一的消息渲染组件,根据消息类型分发到相应的子组件。
 * 处理用户消息、助手消息、工具使用和工具结果消息。
 *
 * 主要功能:
 * - 根据消息类型渲染对应组件
 * - 处理文本、图片、文档等不同内容块
 * - 处理工具使用和工具结果
 * - 处理思考块
 * - 错误处理和日志记录
 *
 * @module components/Message
 */

import { Box } from 'ink'
import * as React from 'react'
import type { AssistantMessage, Message, UserMessage } from '@query'
import type {
  ContentBlock,
  DocumentBlockParam,
  ImageBlockParam,
  TextBlockParam,
  ThinkingBlockParam,
  ToolResultBlockParam,
  ToolUseBlockParam,
} from '@anthropic-ai/sdk/resources/index.mjs'
import { Tool } from '@tool'
import { logError } from '@utils/log'
import { UserToolResultMessage } from './messages/UserToolResultMessage/UserToolResultMessage'
import { AssistantToolUseMessage } from './messages/AssistantToolUseMessage'
import { AssistantTextMessage } from './messages/AssistantTextMessage'
import { UserTextMessage } from './messages/UserTextMessage'
import { NormalizedMessage } from '@utils/messages'
import { AssistantThinkingMessage } from './messages/AssistantThinkingMessage'
import { AssistantRedactedThinkingMessage } from './messages/AssistantRedactedThinkingMessage'
import { useTerminalSize } from '@hooks/useTerminalSize'

/** 消息组件的属性类型 */
type Props = {
  /** 用户消息或助手消息 */
  message: UserMessage | AssistantMessage
  /** 标准化的消息列表 */
  messages: NormalizedMessage[]
  /** TODO: 找到一种方法移除此属性，将间距留给使用者处理 */
  addMargin: boolean
  /** 可用的工具列表 */
  tools: Tool[]
  /** 是否显示详细信息 */
  verbose: boolean
  /** 是否显示调试信息 */
  debug: boolean
  /** 出错的工具使用ID集合 */
  erroredToolUseIDs: Set<string>
  /** 进行中的工具使用ID集合 */
  inProgressToolUseIDs: Set<string>
  /** 未解析的工具使用ID集合 */
  unresolvedToolUseIDs: Set<string>
  /** 是否启用动画 */
  shouldAnimate: boolean
  /** 是否显示点号 */
  shouldShowDot: boolean
  /** 可选的宽度值 */
  width?: number | string
}

/** 消息渲染组件 - 根据消息类型渲染用户消息或助手消息 */
export function Message({
  message,
  messages,
  addMargin,
  tools,
  verbose,
  debug,
  erroredToolUseIDs,
  inProgressToolUseIDs,
  unresolvedToolUseIDs,
  shouldAnimate,
  shouldShowDot,
  width,
}: Props): React.ReactNode {
  // Assistant message
  if (message.type === 'assistant') {
    return (
      <Box flexDirection="column" width="100%">
        {message.message.content.map((_, index) => (
          <AssistantMessage
            key={index}
            param={_}
            costUSD={message.costUSD}
            durationMs={message.durationMs}
            addMargin={addMargin}
            tools={tools}
            debug={debug}
            options={{ verbose }}
            erroredToolUseIDs={erroredToolUseIDs}
            inProgressToolUseIDs={inProgressToolUseIDs}
            unresolvedToolUseIDs={unresolvedToolUseIDs}
            shouldAnimate={shouldAnimate}
            shouldShowDot={shouldShowDot}
            width={width}
          />
        ))}
      </Box>
    )
  }

  // User message
  // TODO: normalize upstream
  const content =
    typeof message.message.content === 'string'
      ? [{ type: 'text', text: message.message.content } as TextBlockParam]
      : message.message.content
  return (
    <Box flexDirection="column" width="100%">
      {content.map((_, index) => (
        <UserMessage
          key={index}
          message={message}
          messages={messages}
          addMargin={addMargin}
          tools={tools}
          param={_ as TextBlockParam}
          options={{ verbose }}
        />
      ))}
    </Box>
  )
}

/** 用户消息渲染组件 - 处理文本和工具结果类型的用户消息 */
function UserMessage({
  message,
  messages,
  addMargin,
  tools,
  param,
  options: { verbose },
}: {
  /** 用户消息对象 */
  message: UserMessage
  /** 消息列表 */
  messages: Message[]
  /** 是否添加外边距 */
  addMargin: boolean
  /** 可用工具列表 */
  tools: Tool[]
  /** 消息参数块 */
  param:
    | TextBlockParam
    | DocumentBlockParam
    | ImageBlockParam
    | ToolUseBlockParam
    | ToolResultBlockParam
  /** 选项配置 */
  options: {
    verbose: boolean
  }
  /** React键值 */
  key?: React.Key
}): React.ReactNode {
  const { columns } = useTerminalSize()
  switch (param.type) {
    case 'text':
      return <UserTextMessage addMargin={addMargin} param={param} />
    case 'tool_result':
      return (
        <UserToolResultMessage
          param={param}
          message={message}
          messages={messages}
          tools={tools}
          verbose={verbose}
          width={columns - 5}
        />
      )
  }
}

/** 助手消息渲染组件 - 处理工具使用、文本、思考等类型的助手消息 */
function AssistantMessage({
  param,
  costUSD,
  durationMs,
  addMargin,
  tools,
  debug,
  options: { verbose },
  erroredToolUseIDs,
  inProgressToolUseIDs,
  unresolvedToolUseIDs,
  shouldAnimate,
  shouldShowDot,
  width,
}: {
  /** 消息参数块 */
  param:
    | ContentBlock
    | TextBlockParam
    | ImageBlockParam
    | ThinkingBlockParam
    | ToolUseBlockParam
    | ToolResultBlockParam
  /** 成本（美元） */
  costUSD: number
  /** 持续时间（毫秒） */
  durationMs: number
  /** 是否添加外边距 */
  addMargin: boolean
  /** 可用工具列表 */
  tools: Tool[]
  /** 是否显示调试信息 */
  debug: boolean
  /** 选项配置 */
  options: {
    verbose: boolean
  }
  /** 出错的工具使用ID集合 */
  erroredToolUseIDs: Set<string>
  /** 进行中的工具使用ID集合 */
  inProgressToolUseIDs: Set<string>
  /** 未解析的工具使用ID集合 */
  unresolvedToolUseIDs: Set<string>
  /** 是否启用动画 */
  shouldAnimate: boolean
  /** 是否显示点号 */
  shouldShowDot: boolean
  /** 可选的宽度值 */
  width?: number | string
  /** React键值 */
  key?: React.Key
}): React.ReactNode {
  switch (param.type) {
    case 'tool_use':
      return (
        <AssistantToolUseMessage
          param={param}
          costUSD={costUSD}
          durationMs={durationMs}
          addMargin={addMargin}
          tools={tools}
          debug={debug}
          verbose={verbose}
          erroredToolUseIDs={erroredToolUseIDs}
          inProgressToolUseIDs={inProgressToolUseIDs}
          unresolvedToolUseIDs={unresolvedToolUseIDs}
          shouldAnimate={shouldAnimate}
          shouldShowDot={shouldShowDot}
        />
      )
    case 'text':
      return (
        <AssistantTextMessage
          param={param}
          costUSD={costUSD}
          durationMs={durationMs}
          debug={debug}
          addMargin={addMargin}
          shouldShowDot={shouldShowDot}
          verbose={verbose}
          width={width}
        />
      )
    case 'redacted_thinking':
      return <AssistantRedactedThinkingMessage addMargin={addMargin} />
    case 'thinking':
      return <AssistantThinkingMessage addMargin={addMargin} param={param} />
    default:
      logError(`Unable to render message type: ${param.type}`)
      return null
  }
}

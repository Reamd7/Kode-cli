/**
 * 对话和消息类型定义
 *
 * 定义对话系统中使用的消息类型和结构,包括用户消息、助手消息和进度消息。
 *
 * @module types/conversation
 */

// Type definitions for conversation and message functionality
// Used by debugLogger and other conversation-related utilities

import { UUID } from 'crypto'
import type { MessageParam } from '@anthropic-ai/sdk/resources/index.mjs'
import type { Message as APIAssistantMessage } from '@anthropic-ai/sdk/resources/index.mjs'

/**
 * 消息基础接口
 *
 * 对话系统中使用的消息联合类型,匹配 query.ts 中的 Message 类型。
 */
export type Message = UserMessage | AssistantMessage | ProgressMessage

/**
 * 用户消息结构
 */
export interface UserMessage {
  message: MessageParam
  type: 'user'
  uuid: UUID
  toolUseResult?: any // FullToolUseResult type
  options?: {
    isKodingRequest?: boolean
    kodingContext?: string
  }
}

/**
 * Assistant message structure
 */
export interface AssistantMessage {
  costUSD: number
  durationMs: number
  message: APIAssistantMessage
  type: 'assistant'
  uuid: UUID
  isApiErrorMessage?: boolean
}

/**
 * Progress message structure for tool execution
 */
export interface ProgressMessage {
  content: AssistantMessage
  normalizedMessages: any[] // NormalizedMessage type
  siblingToolUseIDs: Set<string>
  tools: any[] // Tool type
  toolUseID: string
  type: 'progress'
  uuid: UUID
}
/**
 * Token 计数工具模块
 *
 * 提供计算消息 Token 使用量的功能。
 *
 * @module utils/tokens
 */

import { Message } from '@query'
import { SYNTHETIC_ASSISTANT_MESSAGES } from './messages'

/**
 * 计算消息的总 Token 数量
 *
 * @param messages - 消息数组
 * @returns Token 总数
 */
export function countTokens(messages: Message[]): number {
  let i = messages.length - 1
  while (i >= 0) {
    const message = messages[i]
    if (
      message?.type === 'assistant' &&
      'usage' in message.message &&
      !(
        message.message.content[0]?.type === 'text' &&
        SYNTHETIC_ASSISTANT_MESSAGES.has(message.message.content[0].text)
      )
    ) {
      const { usage } = message.message
      return (
        usage.input_tokens +
        (usage.cache_creation_input_tokens ?? 0) +
        (usage.cache_read_input_tokens ?? 0) +
        usage.output_tokens
      )
    }
    i--
  }
  return 0
}

/**
 * 计算缓存的 Token 数量
 *
 * @param messages - 消息数组
 * @returns 缓存的 Token 数量
 */
export function countCachedTokens(messages: Message[]): number {
  let i = messages.length - 1
  while (i >= 0) {
    const message = messages[i]
    if (message?.type === 'assistant' && 'usage' in message.message) {
      const { usage } = message.message
      return (
        (usage.cache_creation_input_tokens ?? 0) +
        (usage.cache_read_input_tokens ?? 0)
      )
    }
    i--
  }
  return 0
}

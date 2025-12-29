/**
 * 消息上下文管理器模块
 * 为上下文受限的模型提供智能消息截断功能
 *
 * 功能:
 * - 多种消息保留策略(最近消息、重要消息、智能压缩、自动紧凑)
 * - Token 计数和消息重要性评估
 * - 对话历史压缩和摘要生成
 */

import { Message } from '@query'
import type { UUID } from '@kode-types/common'
import { countTokens } from './tokens'
import crypto from 'crypto'

/**
 * 消息保留策略接口
 * 定义不同的消息截断和保留策略
 */
export interface MessageRetentionStrategy {
  /** 策略类型 */
  type:
    | 'preserve_recent' // 保留最近的消息
    | 'preserve_important' // 保留重要的消息
    | 'smart_compression' // 智能压缩
    | 'auto_compact' // 自动紧凑
  /** 最大 token 数量 */
  maxTokens: number
  /** 保留的消息数量 */
  preserveCount?: number
  /** 重要性阈值 */
  importanceThreshold?: number
}

/**
 * 消息截断结果接口
 */
export interface MessageTruncationResult {
  /** 截断后的消息列表 */
  truncatedMessages: Message[]
  /** 移除的消息数量 */
  removedCount: number
  /** 保留的 token 数量 */
  preservedTokens: number
  /** 使用的策略 */
  strategy: string
  /** 摘要说明 */
  summary?: string
}

/**
 * 消息上下文管理器类
 * 实现多种策略来保留重要的对话内容
 */
export class MessageContextManager {
  /**
   * 根据策略和 token 限制智能截断消息
   * @param messages - 要截断的消息列表
   * @param strategy - 消息保留策略
   * @returns 截断结果
   */
  async truncateMessages(
    messages: Message[],
    strategy: MessageRetentionStrategy,
  ): Promise<MessageTruncationResult> {
    switch (strategy.type) {
      case 'preserve_recent':
        return this.preserveRecentMessages(messages, strategy)
      case 'preserve_important':
        return this.preserveImportantMessages(messages, strategy)
      case 'smart_compression':
        return this.smartCompressionStrategy(messages, strategy)
      case 'auto_compact':
        return this.autoCompactStrategy(messages, strategy)
      default:
        return this.preserveRecentMessages(messages, strategy)
    }
  }

  /**
   * 策略 1: 保留最近的消息
   * @param messages - 消息列表
   * @param strategy - 保留策略
   * @returns 截断结果
   */
  private preserveRecentMessages(
    messages: Message[],
    strategy: MessageRetentionStrategy,
  ): MessageTruncationResult {
    const preserveCount =
      strategy.preserveCount || this.estimateMessageCount(strategy.maxTokens)
    const truncatedMessages = messages.slice(-preserveCount)
    const removedCount = messages.length - truncatedMessages.length

    return {
      truncatedMessages,
      removedCount,
      preservedTokens: countTokens(truncatedMessages),
      strategy: `Preserved last ${preserveCount} messages`,
      summary:
        removedCount > 0
          ? `Removed ${removedCount} older messages to fit context window`
          : 'No messages removed',
    }
  }

  /**
   * 策略 2: 保留重要的消息(错误、用户查询、最近上下文)
   * @param messages - 消息列表
   * @param strategy - 保留策略
   * @returns 截断结果
   */
  private preserveImportantMessages(
    messages: Message[],
    strategy: MessageRetentionStrategy,
  ): MessageTruncationResult {
    const importantMessages: Message[] = []
    const recentMessages: Message[] = []

    // 始终保留最后几条消息以保持上下文连续性
    const recentCount = Math.min(5, messages.length)
    recentMessages.push(...messages.slice(-recentCount))

    // 识别重要消息(错误、工具失败、用户决策)
    for (let i = 0; i < messages.length - recentCount; i++) {
      const message = messages[i]
      if (this.isImportantMessage(message)) {
        importantMessages.push(message)
      }
    }

    // 合并并去重
    const combinedMessages = [
      ...importantMessages,
      ...recentMessages.filter(
        msg => !importantMessages.some(imp => this.messagesEqual(imp, msg)),
      ),
    ]

    // 按原始顺序排序
    const truncatedMessages = combinedMessages.sort((a, b) => {
      const aIndex = messages.indexOf(a)
      const bIndex = messages.indexOf(b)
      return aIndex - bIndex
    })

    const removedCount = messages.length - truncatedMessages.length

    return {
      truncatedMessages,
      removedCount,
      preservedTokens: countTokens(truncatedMessages),
      strategy: `Preserved ${importantMessages.length} important + ${recentMessages.length} recent messages`,
      summary: `Kept critical errors, user decisions, and recent context (${removedCount} messages archived)`,
    }
  }

  /**
   * 策略 3: 智能压缩并生成摘要
   * @param messages - 消息列表
   * @param strategy - 保留策略
   * @returns 截断结果
   */
  private async smartCompressionStrategy(
    messages: Message[],
    strategy: MessageRetentionStrategy,
  ): Promise<MessageTruncationResult> {
    const recentCount = Math.min(10, Math.floor(messages.length * 0.3))
    const recentMessages = messages.slice(-recentCount)
    const olderMessages = messages.slice(0, -recentCount)

    // 创建较旧消息的摘要
    const summary = this.createMessagesSummary(olderMessages)

    // 创建摘要消息
    const summaryMessage: Message = {
      type: 'assistant',
      message: {
        role: 'assistant',
        content: [
          {
            type: 'text',
            text: `[CONVERSATION SUMMARY - ${olderMessages.length} messages compressed]\n\n${summary}\n\n[END SUMMARY - Recent context follows...]`,
          },
        ],
      },
      costUSD: 0,
      durationMs: 0,
      uuid: crypto.randomUUID() as UUID
    }

    const truncatedMessages = [summaryMessage, ...recentMessages]

    return {
      truncatedMessages,
      removedCount: olderMessages.length,
      preservedTokens: countTokens(truncatedMessages),
      strategy: `Compressed ${olderMessages.length} messages + preserved ${recentCount} recent`,
      summary: `Created intelligent summary of conversation history`,
    }
  }

  /**
   * 策略 4: 使用现有的自动紧凑机制
   * @param messages - 消息列表
   * @param strategy - 保留策略
   * @returns 截断结果
   */
  private async autoCompactStrategy(
    messages: Message[],
    strategy: MessageRetentionStrategy,
  ): Promise<MessageTruncationResult> {
    // 这将与现有的 autoCompactCore.ts 集成
    // 目前,回退到 preserve_recent
    return this.preserveRecentMessages(messages, strategy)
  }

  /**
   * 辅助方法: 估算适合 token 预算的消息数量
   * @param maxTokens - 最大 token 数量
   * @returns 估算的消息数量
   */
  private estimateMessageCount(maxTokens: number): number {
    const avgTokensPerMessage = 150 // 保守估计
    return Math.max(3, Math.floor(maxTokens / avgTokensPerMessage))
  }

  /**
   * 辅助方法: 判断消息是否重要
   * @param message - 要判断的消息
   * @returns 是否是重要消息
   */
  private isImportantMessage(message: Message): boolean {
    if (message.type === 'user') return true // 用户消息始终重要

    if (message.type === 'assistant') {
      const content = message.message.content
      if (Array.isArray(content)) {
        const textContent = content
          .filter(c => c.type === 'text')
          .map(c => c.text)
          .join(' ')
          .toLowerCase()

        // 如果包含错误关键词则标记为重要
        return (
          textContent.includes('error') ||
          textContent.includes('failed') ||
          textContent.includes('warning') ||
          textContent.includes('critical') ||
          textContent.includes('issue')
        )
      }
    }

    return false
  }

  /**
   * 辅助方法: 检查两条消息是否相等
   * @param a - 消息 A
   * @param b - 消息 B
   * @returns 是否相等
   */
  private messagesEqual(a: Message, b: Message): boolean {
    return JSON.stringify(a) === JSON.stringify(b)
  }

  /**
   * 辅助方法: 创建消息序列的摘要
   * @param messages - 消息列表
   * @returns 摘要字符串
   */
  private createMessagesSummary(messages: Message[]): string {
    const userMessages = messages.filter(m => m.type === 'user').length
    const assistantMessages = messages.filter(
      m => m.type === 'assistant',
    ).length
    const toolUses = messages.filter(
      m =>
        m.type === 'assistant' &&
        Array.isArray(m.message.content) &&
        m.message.content.some(c => c.type === 'tool_use'),
    ).length

    const topics: string[] = []

    // 从用户消息中提取关键主题
    messages.forEach(msg => {
      if (msg.type === 'user' && Array.isArray(msg.message.content)) {
        const text = msg.message.content
          .filter(c => c.type === 'text')
          .map(c => c.text)
          .join(' ')

        // 简单的关键词提取(可以用 NLP 增强)
        if (text.includes('error') || text.includes('bug'))
          topics.push('debugging')
        if (text.includes('implement') || text.includes('create'))
          topics.push('implementation')
        if (text.includes('explain') || text.includes('understand'))
          topics.push('explanation')
        if (text.includes('fix') || text.includes('solve'))
          topics.push('problem-solving')
      }
    })

    const uniqueTopics = [...new Set(topics)]

    return `Previous conversation included ${userMessages} user messages and ${assistantMessages} assistant responses, with ${toolUses} tool invocations. Key topics: ${uniqueTopics.join(', ') || 'general discussion'}.`
  }
}

/**
 * 工厂函数: 创建适当的保留策略
 * @param targetContextLength - 目标上下文长度
 * @param currentTokens - 当前 token 数量
 * @param userPreference - 用户偏好 ('aggressive' | 'balanced' | 'conservative')
 * @returns 消息保留策略
 */
export function createRetentionStrategy(
  targetContextLength: number,
  currentTokens: number,
  userPreference: 'aggressive' | 'balanced' | 'conservative' = 'balanced',
): MessageRetentionStrategy {
  const maxTokens = Math.floor(targetContextLength * 0.7) // 为新对话留出空间

  switch (userPreference) {
    case 'aggressive':
      return {
        type: 'preserve_recent',
        maxTokens,
        preserveCount: Math.max(3, Math.floor(maxTokens / 200)),
      }
    case 'conservative':
      return {
        type: 'smart_compression',
        maxTokens,
      }
    case 'balanced':
    default:
      return {
        type: 'preserve_important',
        maxTokens,
        preserveCount: Math.max(5, Math.floor(maxTokens / 150)),
      }
  }
}

/**
 * 对话恢复模块
 *
 * 提供从日志文件加载和反序列化对话消息的功能。
 *
 * @module utils/conversationRecovery
 */

import fs from 'fs/promises'
import { logError } from './log'
import { Tool } from '@tool'

/**
 * 从日志文件加载消息
 *
 * @param logPath - 日志文件路径
 * @param tools - 用于反序列化工具使用的可用工具
 * @returns 反序列化后的消息数组
 */
export async function loadMessagesFromLog(
  logPath: string,
  tools: Tool[],
): Promise<any[]> {
  try {
    const content = await fs.readFile(logPath, 'utf-8')
    const messages = JSON.parse(content)
    return deserializeMessages(messages, tools)
  } catch (error) {
    logError(`Failed to load messages from ${logPath}: ${error}`)
    throw new Error(`Failed to load messages from log: ${error}`)
  }
}

/**
 * 从保存格式反序列化消息,重新连接工具引用
 *
 * @param messages - 序列化的消息数组
 * @param tools - 可用于重新连接的工具
 * @returns 重新连接工具引用后的反序列化消息
 */
export function deserializeMessages(messages: any[], tools: Tool[]): any[] {
  // Map of tool names to actual tool instances for reconnection
  const toolMap = new Map(tools.map(tool => [tool.name, tool]))

  return messages.map(message => {
    // Deep clone the message to avoid mutation issues
    const clonedMessage = JSON.parse(JSON.stringify(message))

    // If the message has tool calls, reconnect them to actual tool instances
    if (clonedMessage.toolCalls) {
      clonedMessage.toolCalls = clonedMessage.toolCalls.map((toolCall: any) => {
        // Reconnect tool reference if it exists
        if (toolCall.tool && typeof toolCall.tool === 'string') {
          const actualTool = toolMap.get(toolCall.tool)
          if (actualTool) {
            toolCall.tool = actualTool
          }
        }
        return toolCall
      })
    }

    return clonedMessage
  })
}

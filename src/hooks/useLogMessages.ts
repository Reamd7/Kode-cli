/**
 * useLogMessages 日志记录Hook
 *
 * 提供消息日志记录功能。
 * 将对话消息持久化到日志文件。
 *
 * 主要功能:
 * - 记录消息到日志文件
 * - 过滤progress类型消息
 * - 响应消息变化
 *
 * @module hooks/useLogMessages
 */

import { useEffect } from 'react'
import { type Message } from '@query'
import { overwriteLog, getMessagesPath } from '@utils/log'

export function useLogMessages(
  messages: Message[],
  messageLogName: string,
  forkNumber: number,
): void {
  useEffect(() => {
    overwriteLog(
      getMessagesPath(messageLogName, forkNumber, 0),
      messages.filter(_ => _.type !== 'progress'),
    )
  }, [messages, messageLogName, forkNumber])
}

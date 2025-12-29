/**
 * Permission Request Logging Hooks 权限请求日志记录Hook
 *
 * 记录权限请求的一元分析日志。
 * 用于跟踪和分析权限请求模式。
 *
 * 主要功能:
 * - 记录权限请求事件
 * - 处理异步语言名称解析
 * - 支持不同的完成类型
 *
 * @module components/permissions/hooks
 */

import { useEffect } from 'react'
import { logUnaryEvent, CompletionType } from '@utils/unaryLogging'
import { ToolUseConfirm } from '@components/permissions/PermissionRequest'
import { env } from '@utils/env'
 

type UnaryEventType = {
  completion_type: CompletionType
  language_name: string | Promise<string>
}

/**
 * Logs permission request events via unary logging.
 * Can handle either a string or Promise<string> for language_name.
 */
export function usePermissionRequestLogging(
  toolUseConfirm: ToolUseConfirm,
  unaryEvent: UnaryEventType,
): void {
  useEffect(() => {
    

    // Handle string or Promise language name
    const languagePromise = Promise.resolve(unaryEvent.language_name)

    // Log unary event once language is resolved
    languagePromise.then(language => {
      logUnaryEvent({
        completion_type: unaryEvent.completion_type,
        event: 'response',
        metadata: {
          language_name: language,
          message_id: toolUseConfirm.assistantMessage.message.id,
          platform: env.platform,
        },
      })
    })
  }, [toolUseConfirm, unaryEvent])
}

/**
 * Permission Utilities 权限工具函数
 *
 * 提供权限请求相关的工具函数。
 * 包括日志记录和辅助函数。
 *
 * @module components/permissions/utils
 */

import { env } from '@utils/env'
import { CompletionType, logUnaryEvent } from '@utils/unaryLogging'
import { ToolUseConfirm } from './PermissionRequest'

export function logUnaryPermissionEvent(
  completion_type: CompletionType,
  {
    assistantMessage: {
      message: { id: message_id },
    },
  }: ToolUseConfirm,
  event: 'accept' | 'reject',
): void {
  logUnaryEvent({
    completion_type,
    event,
    metadata: {
      language_name: 'none',
      message_id,
      platform: env.platform,
    },
  })
}

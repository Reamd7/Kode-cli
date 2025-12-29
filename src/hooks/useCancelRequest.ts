/**
 * useCancelRequest 取消请求Hook
 *
 * 提供Esc键取消请求的功能。
 * 中止当前正在进行的API请求。
 *
 * 主要功能:
 * - 监听Esc按键
 * - 取消工具使用确认
 * - 取消二元反馈
 * - 触发取消回调
 *
 * @module hooks/useCancelRequest
 */

import { useInput } from 'ink'
import { ToolUseConfirm } from '@components/permissions/PermissionRequest'
import { BinaryFeedbackContext } from '@screens/REPL'
import type { SetToolJSXFn } from '@tool'

export function useCancelRequest(
  setToolJSX: SetToolJSXFn,
  setToolUseConfirm: (toolUseConfirm: ToolUseConfirm | null) => void,
  setBinaryFeedbackContext: (bfContext: BinaryFeedbackContext | null) => void,
  onCancel: () => void,
  isLoading: boolean,
  isMessageSelectorVisible: boolean,
  abortSignal?: AbortSignal,
) {
  useInput((_, key) => {
    if (!key.escape) {
      return
    }
    if (abortSignal?.aborted) {
      return
    }
    if (!abortSignal) {
      return
    }
    if (!isLoading) {
      return
    }
    if (isMessageSelectorVisible) {
      // Esc closes the message selector
      return
    }
  
    setToolJSX(null)
    setToolUseConfirm(null)
    setBinaryFeedbackContext(null)
    onCancel()
  })
}

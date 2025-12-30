/**
 * 一元日志记录模块
 *
 * 提供特定操作的日志记录功能。
 *
 * @module utils/unaryLogging
 */

 
/** 补全类型 */
export type CompletionType =
  | 'str_replace_single'
  | 'write_file_single'
  | 'tool_use_single'

/** 日志事件类型 */
type LogEvent = {
  completion_type: CompletionType
  event: 'accept' | 'reject' | 'response'
  metadata: {
    language_name: string
    message_id: string
    platform: string
  }
}

/**
 * 记录一元日志事件
 *
 * @param event - 日志事件对象
 */
export function logUnaryEvent(event: LogEvent): void {
  // intentionally no-op
}

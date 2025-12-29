/**
 * Notifier 通知服务模块
 *
 * 提供跨平台的通知发送功能。
 * 支持 iTerm2、终端铃声等通知方式。
 *
 * 主要功能:
 * - 发送iTerm2通知
 * - 发送终端铃声
 * - 支持通知频道配置
 * - 错误处理
 *
 * @module services/notifier
 */

import { getGlobalConfig } from '@utils/config'

export type NotificationOptions = {
  message: string
  title?: string
}

function sendITerm2Notification({ message, title }: NotificationOptions): void {
  const displayString = title ? `${title}:\n${message}` : message
  try {
    process.stdout.write(`\x1b]9;\n\n${displayString}\x07`)
  } catch {
    // Ignore errors
  }
}

function sendTerminalBell(): void {
  process.stdout.write('\x07')
}

export async function sendNotification(
  notif: NotificationOptions,
): Promise<void> {
  const channel = getGlobalConfig().preferredNotifChannel
  switch (channel) {
    case 'iterm2':
      sendITerm2Notification(notif)
      break
    case 'terminal_bell':
      sendTerminalBell()
      break
    case 'iterm2_with_bell':
      sendITerm2Notification(notif)
      sendTerminalBell()
      break
    case 'notifications_disabled':
      // Do nothing
      break
  }
}

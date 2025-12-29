/**
 * Listen 命令模块
 *
 * 提供语音识别功能(仅 macOS),将语音转换为文本输入。
 * 使用系统自带的听写功能,支持免手动输入。
 *
 * 主要功能:
 * - 通过 AppleScript 激活系统听写
 * - 自动将语音转换为文本
 * - 仅在 macOS 的 iTerm 或 Terminal 中可用
 *
 * @module commands/listen
 */

import { Command } from '@commands'
import { logError } from '@utils/log'
import { execFileNoThrow } from '@utils/execFileNoThrow'

const isEnabled =
  process.platform === 'darwin' &&
  ['iTerm.app', 'Apple_Terminal'].includes(process.env.TERM_PROGRAM || '')

const listen: Command = {
  type: 'local',
  name: 'listen',
  description: 'Activates speech recognition and transcribes speech to text',
  isEnabled: isEnabled,
  isHidden: isEnabled,
  userFacingName() {
    return 'listen'
  },
  async call(_, { abortController }) {
    // Start dictation using AppleScript
    const script = `tell application "System Events" to tell ¬
(the first process whose frontmost is true) to tell ¬
menu bar 1 to tell ¬
menu bar item "Edit" to tell ¬
menu "Edit" to tell ¬
menu item "Start Dictation" to ¬
if exists then click it`

    const { stderr, code } = await execFileNoThrow(
      'osascript',
      ['-e', script],
      abortController.signal,
    )

    if (code !== 0) {
      logError(`Failed to start dictation: ${stderr}`)
      return 'Failed to start dictation'
    }
    return 'Dictation started. Press esc to stop.'
  },
}

export default listen

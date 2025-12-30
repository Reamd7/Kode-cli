/**
 * Release Notes 命令模块
 *
 * 提供版本发布说明查看功能。
 * 显示当前版本或指定版本的更新内容。
 *
 * 主要功能:
 * - 显示当前版本的发布说明
 * - 支持查看特定历史版本的说明
 * - 格式化显示更新内容列表
 *
 * @module commands/release-notes
 */

import { MACRO } from '@constants/macros'
/**
 * Release Notes 命令模块
 *
 * 显示版本发布说明。
 *
 * @module commands/release-notes
 */

import type { Command } from '@commands'
import { RELEASE_NOTES } from '@constants/releaseNotes'

const releaseNotes: Command = {
  description: 'Show release notes for the current or specified version',
  isEnabled: false,
  isHidden: false,
  name: 'release-notes',
  userFacingName() {
    return 'release-notes'
  },
  type: 'local',
  async call(args) {
    const currentVersion = MACRO.VERSION

    // If a specific version is requested, show that version's notes
    const requestedVersion = args ? args.trim() : currentVersion

    // Get the requested version's notes
    const notes = RELEASE_NOTES[requestedVersion]

    if (!notes || notes.length === 0) {
      return `No release notes available for version ${requestedVersion}.`
    }

    const header = `Release notes for version ${requestedVersion}:`
    const formattedNotes = notes.map(note => `• ${note}`).join('\n')

    return `${header}\n\n${formattedNotes}`
  },
}

export default releaseNotes

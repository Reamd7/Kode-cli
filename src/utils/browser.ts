/**
 * 浏览器工具模块
 *
 * 提供在默认浏览器中打开 URL 的跨平台功能。
 *
 * @module utils/browser
 */

import { execFileNoThrow } from './execFileNoThrow'

/**
 * 在默认浏览器中打开 URL
 *
 * 根据操作系统平台使用相应的命令 (Windows: start, macOS: open, Linux: xdg-open)。
 *
 * @param url - 要打开的 URL
 * @returns 是否成功打开
 */
export async function openBrowser(url: string): Promise<boolean> {
  const platform = process.platform
  const command =
    platform === 'win32' ? 'start' : platform === 'darwin' ? 'open' : 'xdg-open'

  try {
    const { code } = await execFileNoThrow(command, [url])
    return code === 0
  } catch (_) {
    return false
  }
}

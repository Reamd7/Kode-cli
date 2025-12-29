/**
 * 格式化工具模块
 *
 * 提供文本换行、时间持续时间和数字格式化功能。
 *
 * @module utils/format
 */

/**
 * 将文本按指定宽度换行
 *
 * 处理多平面 UTF-8 字符(如表情符号)的正确计数。
 *
 * @param text - 要换行的文本
 * @param width - 每行的最大宽度
 * @returns 换行后的文本行数组
 */
export function wrapText(text: string, width: number): string[] {
  const lines: string[] = []
  let currentLine = ''

  for (const char of text) {
    // Important: we need the spread to properly count multi-plane UTF-8 characters (eg. 𑚖)
    if ([...currentLine].length < width) {
      currentLine += char
    } else {
      lines.push(currentLine)
      currentLine = char
    }
  }

  if (currentLine) lines.push(currentLine)
  return lines
}

/**
 * 格式化时间持续时间
 *
 * 将毫秒转换为人类可读的时间格式(如 "1h 30m 45.5s")。
 *
 * @param ms - 持续时间(毫秒)
 * @returns 格式化的时间字符串
 */
export function formatDuration(ms: number): string {
  if (ms < 60000) {
    return `${(ms / 1000).toFixed(1)}s`
  }

  const hours = Math.floor(ms / 3600000)
  const minutes = Math.floor((ms % 3600000) / 60000)
  const seconds = ((ms % 60000) / 1000).toFixed(1)

  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`
  }
  return `${seconds}s`
}

/**
 * 格式化数字为紧凑形式
 *
 * 将大数字转换为紧凑格式(如 1321 => "1.3k")。
 *
 * @param number - 要格式化的数字
 * @returns 紧凑格式的数字字符串
 */
export function formatNumber(number: number): string {
  return new Intl.NumberFormat('en', {
    notation: 'compact',
    maximumFractionDigits: 1,
  })
    .format(number) // eg. "1321" => "1.3K"
    .toLowerCase() // eg. "1.3K" => "1.3k"
}

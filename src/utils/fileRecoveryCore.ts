/**
 * 文件恢复核心模块
 *
 * 提供在上下文压缩后选择和读取重要文件以恢复开发上下文的功能。
 *
 * @module utils/fileRecoveryCore
 */

import { readTextContent } from './file'
import { fileFreshnessService } from '@services/fileFreshness'

/**
 * 自动压缩功能的文件恢复配置
 * 这些限制确保恢复的文件不会淹没压缩后的上下文
 */
const MAX_FILES_TO_RECOVER = 5
const MAX_TOKENS_PER_FILE = 10_000
const MAX_TOTAL_FILE_TOKENS = 50_000

/**
 * 选择并读取最近访问的文件用于上下文恢复
 *
 * 在自动压缩期间,此函数通过以下方式保留开发上下文:
 * - 基于最近访问模式选择文件
 * - 强制 token 预算以防止上下文膨胀
 * - 截断大文件同时保留必要内容
 *
 * @returns 包含路径、内容、token 数和截断标志的文件数据数组
 */
export async function selectAndReadFiles(): Promise<
  Array<{
    path: string
    content: string
    tokens: number
    truncated: boolean
  }>
> {
  const importantFiles =
    fileFreshnessService.getImportantFiles(MAX_FILES_TO_RECOVER)
  const results = []
  let totalTokens = 0

  for (const fileInfo of importantFiles) {
    try {
      const { content } = readTextContent(fileInfo.path)
      const estimatedTokens = Math.ceil(content.length * 0.25)

      // Apply per-file token limit to prevent any single file from dominating context
      let finalContent = content
      let truncated = false

      if (estimatedTokens > MAX_TOKENS_PER_FILE) {
        const maxChars = Math.floor(MAX_TOKENS_PER_FILE / 0.25)
        finalContent = content.substring(0, maxChars)
        truncated = true
      }

      const finalTokens = Math.min(estimatedTokens, MAX_TOKENS_PER_FILE)

      // Enforce total token budget to maintain auto-compact effectiveness
      if (totalTokens + finalTokens > MAX_TOTAL_FILE_TOKENS) {
        break
      }

      totalTokens += finalTokens
      results.push({
        path: fileInfo.path,
        content: finalContent,
        tokens: finalTokens,
        truncated,
      })
    } catch (error) {
      // Skip files that cannot be read, don't let one failure stop the process
      console.error(`Failed to read file for recovery: ${fileInfo.path}`, error)
    }
  }

  return results
}

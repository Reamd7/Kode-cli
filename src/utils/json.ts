/**
 * JSON 解析工具模块
 *
 * 提供安全的 JSON 解析功能,解析失败时返回 null 而不抛出异常。
 *
 * @module utils/json
 */

import { logError } from './log'

/**
 * 安全解析 JSON 字符串
 *
 * 解析失败时记录错误并返回 null,不会抛出异常。
 *
 * @param json - 要解析的 JSON 字符串
 * @returns 解析后的对象,解析失败返回 null
 */
export function safeParseJSON(json: string | null | undefined): unknown {
  if (!json) {
    return null
  }
  try {
    return JSON.parse(json)
  } catch (e) {
    logError(e)
    return null
  }
}

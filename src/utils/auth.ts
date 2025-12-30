/**
 * 认证状态检查模块
 *
 * 提供 Anthropic API 认证相关的状态检查功能。
 *
 * @module utils/auth
 */

import { USE_BEDROCK, USE_VERTEX } from './model'
import { getGlobalConfig } from './config'

/**
 * 检查是否启用 Anthropic 认证
 *
 * @returns 是否启用 Anthropic 认证
 */
export function isAnthropicAuthEnabled(): boolean {
  return false
  // return !(USE_BEDROCK || USE_VERTEX)
}

/**
 * 检查是否已登录 Anthropic
 *
 * @returns 是否已登录
 */
export function isLoggedInToAnthropic(): boolean {
  return false
  // const config = getGlobalConfig()
  // return !!config.primaryApiKey
}

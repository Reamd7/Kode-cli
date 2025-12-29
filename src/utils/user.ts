/**
 * 用户信息管理模块
 *
 * 提供获取用户信息和 Git 邮箱的功能。
 *
 * @module utils/user
 */

import { getGlobalConfig, getOrCreateUserID } from './config'
import { memoize } from 'lodash-es'
import { env } from './env'
import { execFileNoThrow } from './execFileNoThrow'
import { logError, SESSION_ID } from './log'
import { MACRO } from '@constants/macros'

/**
 * 获取 Git 配置的用户邮箱
 *
 * @returns Git 用户邮箱,获取失败返回 undefined
 */
export const getGitEmail = memoize(async (): Promise<string | undefined> => {
  const result = await execFileNoThrow('git', ['config', 'user.email'])
  if (result.code !== 0) {
    logError(`Failed to get git email: ${result.stdout} ${result.stderr}`)
    return undefined
  }
  return result.stdout.trim() || undefined
})

/** 简化用户信息类型 */
type SimpleUser = {
  customIDs?: Record<string, string>
  userID: string
  appVersion?: string
  userAgent?: string
  email?: string
  custom?: Record<string, unknown>
}

/**
 * 获取用户信息
 *
 * @returns 用户信息对象
 */
export const getUser = memoize(async (): Promise<SimpleUser> => {
  const userID = getOrCreateUserID()
  const config = getGlobalConfig()
  const email = undefined
  return {
    customIDs: {
      // for session level tests
      sessionId: SESSION_ID,
    },
    userID,
    appVersion: MACRO.VERSION,
    userAgent: env.platform,
    email,
    custom: {
      nodeVersion: env.nodeVersion,
      userType: process.env.USER_TYPE,
      organizationUuid: config.oauthAccount?.organizationUuid,
      accountUuid: config.oauthAccount?.accountUuid,
    },
  }
})

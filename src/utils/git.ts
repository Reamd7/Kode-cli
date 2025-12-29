/**
 * Git 版本控制工具模块
 *
 * 提供检测 Git 仓库状态和获取 Git 信息的工具函数。
 *
 * @module utils/git
 */

import { memoize } from 'lodash-es'
import { execFileNoThrow } from './execFileNoThrow'

/**
 * 检测当前目录是否在 Git 仓库中
 *
 * @returns 是否在 Git 工作树内
 */
export const getIsGit = memoize(async (): Promise<boolean> => {
  const { code } = await execFileNoThrow('git', [
    'rev-parse',
    '--is-inside-work-tree',
  ])
  return code === 0
})

/**
 * 获取当前 HEAD 提交的哈希值
 *
 * @returns Git commit hash
 */
export const getHead = async (): Promise<string> => {
  const { stdout } = await execFileNoThrow('git', ['rev-parse', 'HEAD'])
  return stdout.trim()
}

/**
 * 获取当前分支名称
 *
 * @returns 分支名称
 */
export const getBranch = async (): Promise<string> => {
  const { stdout } = await execFileNoThrow(
    'git',
    ['rev-parse', '--abbrev-ref', 'HEAD'],
    undefined,
    undefined,
    false,
  )
  return stdout.trim()
}

/**
 * 获取远程仓库 URL
 *
 * @returns origin 远程 URL,不存在则返回 null
 */
export const getRemoteUrl = async (): Promise<string | null> => {
  // This might fail if there is no remote called origin
  const { stdout, code } = await execFileNoThrow(
    'git',
    ['remote', 'get-url', 'origin'],
    undefined,
    undefined,
    false,
  )
  return code === 0 ? stdout.trim() : null
}

/**
 * 检测当前 HEAD 是否存在于远程
 *
 * @returns 是否有远程分支跟踪
 */
export const getIsHeadOnRemote = async (): Promise<boolean> => {
  const { code } = await execFileNoThrow(
    'git',
    ['rev-parse', '@{u}'],
    undefined,
    undefined,
    false,
  )
  return code === 0
})

/**
 * 检测工作目录是否干净(无未提交修改)
 *
 * @returns 是否无未提交的修改
 */
export const getIsClean = async (): Promise<boolean> => {
  const { stdout } = await execFileNoThrow(
    'git',
    ['status', '--porcelain'],
    undefined,
    undefined,
    false,
  )
  return stdout.trim().length === 0
}

/** Git 仓库状态接口 */
export interface GitRepoState {
  commitHash: string
  branchName: string
  remoteUrl: string | null
  isHeadOnRemote: boolean
  isClean: boolean
}

/**
 * 获取完整的 Git 仓库状态
 *
 * @returns Git 仓库状态对象,非 Git 目录返回 null
 */
export async function getGitState(): Promise<GitRepoState | null> {
  try {
    const [commitHash, branchName, remoteUrl, isHeadOnRemote, isClean] =
      await Promise.all([
        getHead(),
        getBranch(),
        getRemoteUrl(),
        getIsHeadOnRemote(),
        getIsClean(),
      ])

    return {
      commitHash,
      branchName,
      remoteUrl,
      isHeadOnRemote,
      isClean,
    }
  } catch (_) {
    // Fail silently - git state is best effort
    return null
  }
}

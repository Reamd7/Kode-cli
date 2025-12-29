/**
 * 全局状态管理模块
 *
 * 管理工作目录等全局状态。警告:请勿在此添加更多状态!
 *
 * @module utils/state
 */

import { cwd } from 'process'
import { PersistentShell } from './PersistentShell'

// DO NOT ADD MORE STATE HERE OR BORIS WILL CURSE YOU
/** 全局状态对象 */
const STATE: {
  originalCwd: string
} = {
  originalCwd: cwd(),
}

/**
 * 设置当前工作目录
 *
 * @param cwd - 新的工作目录路径
 */
export async function setCwd(cwd: string): Promise<void> {
  await PersistentShell.getInstance().setCwd(cwd)
}

/**
 * 设置原始工作目录
 *
 * @param cwd - 原始工作目录路径
 */
export function setOriginalCwd(cwd: string): void {
  STATE.originalCwd = cwd
}

/**
 * 获取原始工作目录
 *
 * @returns 原始工作目录路径
 */
export function getOriginalCwd(): string {
  return STATE.originalCwd
}

/**
 * 获取当前工作目录
 *
 * @returns 当前工作目录路径
 */
export function getCwd(): string {
  return PersistentShell.getInstance().pwd()
}

/**
 * 安全的子进程执行模块
 *
 * 提供不会抛出异常的子进程执行功能,确保错误情况也能正常处理。
 *
 * @module utils/execFileNoThrow
 */

import { execFile } from 'child_process'
import { getCwd } from './state'
import { logError } from './log'

const MS_IN_SECOND = 1000
const SECONDS_IN_MINUTE = 60

/**
 * 执行子进程命令但永不抛出异常
 *
 * 包装 Node.js 的 execFile 函数,确保无论执行成功或失败都返回结果,
 * 不会抛出未捕获的异常。
 *
 * @param file - 要执行的命令文件
 * @param args - 命令参数数组
 * @param abortSignal - 可选的中止信号
 * @param timeout - 超时时间(毫秒),默认 10 分钟
 * @param preserveOutputOnError - 错误时是否保留输出,默认 true
 * @returns 包含 stdout、stderr 和退出码的 Promise
 */
export function execFileNoThrow(
  file: string,
  args: string[],
  abortSignal?: AbortSignal,
  timeout = 10 * SECONDS_IN_MINUTE * MS_IN_SECOND,
  preserveOutputOnError = true,
): Promise<{ stdout: string; stderr: string; code: number }> {
  return new Promise(resolve => {
    try {
      execFile(
        file,
        args,
        {
          maxBuffer: 1_000_000,
          signal: abortSignal,
          timeout,
          cwd: getCwd(),
        },
        (error, stdout, stderr) => {
          if (error) {
            if (preserveOutputOnError) {
              const errorCode = typeof error.code === 'number' ? error.code : 1
              resolve({
                stdout: stdout || '',
                stderr: stderr || '',
                code: errorCode,
              })
            } else {
              resolve({ stdout: '', stderr: '', code: 1 })
            }
          } else {
            resolve({ stdout, stderr, code: 0 })
          }
        },
      )
    } catch (error) {
      logError(error)
      resolve({ stdout: '', stderr: '', code: 1 })
    }
  })
}

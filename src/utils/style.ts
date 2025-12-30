/**
 * 代码风格指南模块
 *
 * 提供获取项目代码风格指南的功能,从项目根目录向上搜索 .kode.json 文件。
 *
 * @module utils/style
 */

import { existsSync, readFileSync } from 'fs'
import { join, parse, dirname } from 'path'
import { memoize } from 'lodash-es'
import { getCwd } from './state'
import { PROJECT_FILE } from '@constants/product'

const STYLE_PROMPT =
  'The codebase follows strict style guidelines shown below. All code changes must strictly adhere to these guidelines to maintain consistency and quality.'

/**
 * 获取代码风格指南
 *
 * 从当前目录向上搜索所有 .kode.json 文件并合并其内容。
 *
 * @returns 代码风格指南字符串
 */
export const getCodeStyle = memoize((): string => {
  const styles: string[] = []
  let currentDir = getCwd()

  while (currentDir !== parse(currentDir).root) {
    const stylePath = join(currentDir, PROJECT_FILE)
    if (existsSync(stylePath)) {
      styles.push(
        `Contents of ${stylePath}:\n\n${readFileSync(stylePath, 'utf-8')}`,
      )
    }
    currentDir = dirname(currentDir)
  }

  if (styles.length === 0) {
    return ''
  }

  return `${STYLE_PROMPT}\n\n${styles.reverse().join('\n\n')}`
})

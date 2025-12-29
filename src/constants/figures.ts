/**
 * Figures 符号常量定义
 *
 * 定义UI中使用的符号字符。
 * 根据平台选择合适的符号显示。
 *
 * @module constants/figures
 */

import { env } from '@utils/env'

// The former is better vertically aligned, but isn't usually supported on Windows/Linux
export const BLACK_CIRCLE = env.platform === 'macos' ? '⏺' : '●'

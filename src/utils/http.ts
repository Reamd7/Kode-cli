/**
 * HTTP 工具常量和辅助函数
 *
 * 提供 HTTP 请求相关的常量定义,包括 User Agent。
 *
 * @module utils/http
 */

import { MACRO } from '@constants/macros'
import { PRODUCT_COMMAND } from '@constants/product'

// WARNING: We rely on `claude-cli` in the user agent for log filtering.
// Please do NOT change this without making sure that logging also gets updated!
/** HTTP User-Agent 头部值 */
export const USER_AGENT = `${PRODUCT_COMMAND}/${MACRO.VERSION} (${process.env.USER_TYPE})`

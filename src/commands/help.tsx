/**
 * Help 命令模块
 *
 * 提供帮助信息显示功能。
 * 显示所有可用命令及其使用说明。
 *
 * @module commands/help
 */

import { Command } from '@commands'
import { Help } from '@components/Help'
import * as React from 'react'

/** 帮助命令对象 */
const help = {
  /** 命令类型 */
  type: 'local-jsx',
  /** 命令名称 */
  name: 'help',
  /** 命令描述 */
  description: 'Show help and available commands',
  /** 是否启用 */
  isEnabled: true,
  /** 是否隐藏 */
  isHidden: false,
  /** 命令调用函数 - 显示帮助界面 */
  async call(onDone, context) {
    return <Help commands={context.options?.commands || []} onClose={onDone} />
  },
  /** 返回用户可见的命令名称 */
  userFacingName() {
    return 'help'
  },
} satisfies Command

export default help

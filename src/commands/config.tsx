/**
 * Config 命令模块
 *
 * 提供配置面板访问功能。
 * 打开全局配置设置界面。
 *
 * @module commands/config
 */

import { Command } from '@commands'
import { Config } from '@components/Config'
import * as React from 'react'

/** 配置命令对象 */
const config = {
  /** 命令类型 */
  type: 'local-jsx',
  /** 命令名称 */
  name: 'config',
  /** 命令描述 */
  description: 'Open config panel',
  /** 是否启用 */
  isEnabled: true,
  /** 是否隐藏 */
  isHidden: false,
  /** 命令调用函数 - 显示配置面板 */
  async call(onDone) {
    return <Config onClose={onDone} />
  },
  /** 返回用户可见的命令名称 */
  userFacingName() {
    return 'config'
  },
} satisfies Command

export default config

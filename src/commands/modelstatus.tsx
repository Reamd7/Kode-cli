/**
 * Model Status 命令模块
 *
 * 提供当前模型配置和状态显示功能。
 * 展示活动的模型配置、API 端点和模型指针信息。
 *
 * 主要功能:
 * - 显示当前模型配置
 * - 显示模型状态信息
 * - 支持别名: ms, model-status
 *
 * @module commands/modelstatus
 */

import React from 'react'
import type { Command } from '@commands'
import { ModelStatusDisplay } from '@components/ModelStatusDisplay'

const modelstatus: Command = {
  name: 'modelstatus',
  description: 'Display current model configuration and status',
  aliases: ['ms', 'model-status'],
  isEnabled: true,
  isHidden: false,
  userFacingName() {
    return 'modelstatus'
  },
  type: 'local-jsx',
  call(onDone) {
    return Promise.resolve(<ModelStatusDisplay onClose={onDone} />)
  },
}

export default modelstatus

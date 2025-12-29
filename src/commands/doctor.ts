/**
 * Doctor 命令模块
 *
 * 提供系统健康检查功能,诊断安装和配置问题。
 * 检查依赖项、配置文件、API 密钥等关键组件的状态。
 *
 * 主要功能:
 * - 检查环境配置
 * - 验证 API 密钥有效性
 * - 检查项目配置文件
 * - 提供修复建议
 *
 * @module commands/doctor
 */

import React from 'react'
import type { Command } from '@commands'
import { Doctor } from '@screens/Doctor'
import { PRODUCT_NAME } from '@constants/product'

const doctor: Command = {
  name: 'doctor',
  description: `Checks the health of your ${PRODUCT_NAME} installation`,
  isEnabled: true,
  isHidden: false,
  userFacingName() {
    return 'doctor'
  },
  type: 'local-jsx',
  call(onDone) {
    const element = React.createElement(Doctor, {
      onDone,
      doctorMode: true,
    })
    return Promise.resolve(element)
  },
}

export default doctor

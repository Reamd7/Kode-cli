/**
 * Bug 命令模块
 *
 * 提供提交反馈和错误报告的命令界面。
 * 允许用户向项目团队提交关于产品的反馈、错误报告或功能建议。
 *
 * @module commands/bug
 */

import { Command } from '@commands'
import { Bug } from '@components/Bug'
import * as React from 'react'
import { PRODUCT_NAME } from '@constants/product'

const bug = {
  type: 'local-jsx',
  name: 'bug',
  description: `Submit feedback about ${PRODUCT_NAME}`,
  isEnabled: true,
  isHidden: false,
  async call(onDone) {
    return <Bug onDone={onDone} />
  },
  userFacingName() {
    return 'bug'
  },
} satisfies Command

export default bug

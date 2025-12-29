/**
 * Model 命令模块
 *
 * 提供模型配置功能。
 * 允许用户更改 AI 提供商和模型设置。
 *
 * @module commands/model
 */

import React from 'react'
import { render } from 'ink'
import { ModelConfig } from '@components/ModelConfig'
import { enableConfigs } from '@utils/config'
import { triggerModelConfigChange } from '@messages'

/** 命令帮助信息 */
export const help = 'Change your AI provider and model settings'
/** 命令描述 */
export const description = 'Change your AI provider and model settings'
/** 是否启用命令 */
export const isEnabled = true
/** 是否隐藏命令 */
export const isHidden = false
/** 命令名称 */
export const name = 'model'
/** 命令类型 */
export const type = 'local-jsx'

/** 返回用户可见的命令名称 */
export function userFacingName(): string {
  return name
}

/** 命令调用函数 - 显示模型配置界面 */
export async function call(
  onDone: (result?: string) => void,
  context: any,
): Promise<React.ReactNode> {
  const { abortController } = context
  enableConfigs()
  abortController?.abort?.()
  return (
    <ModelConfig
      onClose={() => {
        // Force ModelManager reload to ensure UI sync - wait for completion before closing
        import('@utils/model').then(({ reloadModelManager }) => {
          reloadModelManager()
          // 🔧 Critical fix: Trigger global UI refresh after model config changes
          // This ensures PromptInput component detects ModelManager singleton state changes
          triggerModelConfigChange()
          // Only close after reload is complete to ensure UI synchronization
          onDone()
        })
      }}
    />
  )
}

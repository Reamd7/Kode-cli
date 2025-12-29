/**
 * CLI 命令系统模块
 * 提供命令注册、查找和管理功能
 */

import React from 'react'
import bug from './commands/bug'
import clear from './commands/clear'
import compact from './commands/compact'
import config from './commands/config'
import cost from './commands/cost'
import ctx_viz from './commands/ctx_viz'
import doctor from './commands/doctor'
import help from './commands/help'
import init from './commands/init'
import listen from './commands/listen'
import login from './commands/login'
import logout from './commands/logout'
import mcp from './commands/mcp'
import * as model from './commands/model'
import modelstatus from './commands/modelstatus'
import onboarding from './commands/onboarding'
import pr_comments from './commands/pr_comments'
import refreshCommands from './commands/refreshCommands'
import releaseNotes from './commands/release-notes'
import review from './commands/review'
import terminalSetup from './commands/terminalSetup'
import { Tool, ToolUseContext } from './Tool'
import resume from './commands/resume'
import agents from './commands/agents'
import { getMCPCommands } from './services/mcpClient'
import { loadCustomCommands } from './services/customCommands'
import type { MessageParam } from '@anthropic-ai/sdk/resources/index.mjs'
import { memoize } from 'lodash-es'
import type { Message } from './query'
import { isAnthropicAuthEnabled } from './utils/auth'

/**
 * 提示型命令类型
 * 生成提示消息并发送给 LLM 的命令
 */
type PromptCommand = {
  type: 'prompt'
  /** 进度显示消息 */
  progressMessage: string
  /** 参数名称列表 */
  argNames?: string[]
  /**
   * 根据命令参数生成提示消息
   * @param args - 命令参数字符串
   * @returns 消息参数数组
   */
  getPromptForCommand(args: string): Promise<MessageParam[]>
}

/**
 * 本地命令类型
 * 在本地执行的命令,返回字符串结果
 */
type LocalCommand = {
  type: 'local'
  /**
   * 执行命令
   * @param args - 命令参数字符串
   * @param context - 命令执行上下文
   * @param context.options - 可用选项(命令列表、工具列表、模型)
   * @param context.abortController - 中止控制器
   * @param context.setForkConvoWithMessagesOnTheNextRender - 设置派生对话的回调
   * @returns 执行结果字符串
   */
  call(
    args: string,
    context: {
      options: {
        commands: Command[]
        tools: Tool[]
        slowAndCapableModel: string
      }
      abortController: AbortController
      setForkConvoWithMessagesOnTheNextRender: (
        forkConvoWithMessages: Message[],
      ) => void
    },
  ): Promise<string>
}

/**
 * 本地 JSX 命令类型
 * 返回 React 组件作为命令结果的命令
 */
type LocalJSXCommand = {
  type: 'local-jsx'
  /**
   * 执行命令并返回 React 组件
   * @param onDone - 完成回调函数
   * @param context - 工具使用上下文
   * @returns React 节点
   */
  call(
    onDone: (result?: string) => void,
    context: ToolUseContext & {
      setForkConvoWithMessagesOnTheNextRender: (
        forkConvoWithMessages: Message[],
      ) => void
    },
  ): Promise<React.ReactNode>
}

/**
 * 命令联合类型
 * 表示所有类型的 CLI 命令
 */
export type Command = {
  /** 命令描述,用于向用户说明命令用途 */
  description: string
  /** 命令是否启用 */
  isEnabled: boolean
  /** 命令是否在帮助中隐藏 */
  isHidden: boolean
  /** 命令名称(不带 / 前缀) */
  name: string
  /** 命令别名列表 */
  aliases?: string[]
  /**
   * 获取面向用户的命令名称(带 / 前缀)
   * @returns 命令名称字符串,如 "/model"
   */
  userFacingName(): string
} & (PromptCommand | LocalCommand | LocalJSXCommand)

/** 仅内部使用的命令列表,不对外暴露 */
const INTERNAL_ONLY_COMMANDS = [ctx_viz, resume, listen]

/**
 * 声明为函数以确保在调用 getCommands 时才执行,
 * 因为底层函数需要从配置读取,而配置在模块初始化时不可用
 */
const COMMANDS = memoize((): Command[] => [
  agents,
  clear,
  compact,
  config,
  cost,
  doctor,
  help,
  init,
  mcp,
  model,
  modelstatus,
  onboarding,
  pr_comments,
  refreshCommands,
  releaseNotes,
  bug,
  review,
  terminalSetup,
  ...(isAnthropicAuthEnabled() ? [logout, login()] : []),
  ...INTERNAL_ONLY_COMMANDS,
])

/**
 * 获取所有可用命令列表
 * 包括内置命令、MCP 命令和自定义命令
 * @returns 启用的命令列表
 */
export const getCommands = memoize(async (): Promise<Command[]> => {
  const [mcpCommands, customCommands] = await Promise.all([
    getMCPCommands(),
    loadCustomCommands(),
  ])

  return [...mcpCommands, ...customCommands, ...COMMANDS()].filter(
    _ => _.isEnabled,
  )
})

/**
 * 检查命令是否存在
 * @param commandName - 命令名称(可带 / 前缀或不带)
 * @param commands - 命令列表
 * @returns 命令是否存在
 */
export function hasCommand(commandName: string, commands: Command[]): boolean {
  return commands.some(
    _ => _.userFacingName() === commandName || _.aliases?.includes(commandName),
  )
}

/**
 * 根据名称获取命令
 * @param commandName - 命令名称(可带 / 前缀或不带)
 * @param commands - 命令列表
 * @returns 命令对象
 * @throws {ReferenceError} 如果命令不存在
 */
export function getCommand(commandName: string, commands: Command[]): Command {
  const command = commands.find(
    _ => _.userFacingName() === commandName || _.aliases?.includes(commandName),
  ) as Command | undefined
  if (!command) {
    throw ReferenceError(
      `Command ${commandName} not found. Available commands: ${commands
        .map(_ => {
          const name = _.userFacingName()
          return _.aliases ? `${name} (aliases: ${_.aliases.join(', ')})` : name
        })
        .join(', ')}`,
    )
  }

  return command
}

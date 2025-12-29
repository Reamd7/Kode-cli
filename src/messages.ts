/**
 * 全局消息状态管理模块
 *
 * 提供 REPL 消息状态的跨组件访问机制。
 * 允许组件获取和设置消息列表,以及触发模型配置变更时的 UI 刷新。
 *
 * @remarks
 * 此模块使用全局变量来存储消息的 getter 和 setter,
 * 使得不直接访问 React 状态的模块也能操作消息。
 */

import React from 'react'
import type { Message } from './query'

/** 获取当前消息列表的函数类型 */
let getMessages: () => Message[] = () => []

/** 设置消息列表的 React setState 函数类型 */
let setMessages: React.Dispatch<React.SetStateAction<Message[]>> = () => {}

/**
 * 设置消息列表的 getter 函数
 *
 * 允许外部模块注册一个函数来获取当前的消息列表。
 * 通常在 REPL 组件的初始化时调用。
 *
 * @param getter - 返回当前消息列表的函数
 *
 * @remarks
 * - 此函数使得非 React 组件也能访问当前消息状态
 * - 主要用于工具和服务层需要读取消息列表的场景
 * - getter 函数应该返回最新的消息数组
 */
export function setMessagesGetter(getter: () => Message[]) {
  getMessages = getter
}

/**
 * 获取已注册的消息 getter 函数
 *
 * 返回之前通过 setMessagesGetter 注册的函数。
 *
 * @returns 返回当前消息列表的函数
 */
export function getMessagesGetter(): () => Message[] {
  return getMessages
}

/**
 * 设置消息列表的 setter 函数
 *
 * 允许外部模块注册一个函数来更新消息列表。
 * 通常在 REPL 组件的初始化时调用。
 *
 * @param setter - React 的 setState 函数,用于更新消息列表
 *
 * @remarks
 * - 此函数使得非 React 组件也能更新消息状态
 * - 主要用于工具和服务层需要修改消息列表的场景
 * - setter 应该是 React.useState 返回的 dispatch 函数
 */
export function setMessagesSetter(
  setter: React.Dispatch<React.SetStateAction<Message[]>>,
) {
  setMessages = setter
}

/**
 * 获取已注册的消息 setter 函数
 *
 * 返回之前通过 setMessagesSetter 注册的函数。
 *
 * @returns 更新消息列表的 React setState 函数
 */
export function getMessagesSetter(): React.Dispatch<
  React.SetStateAction<Message[]>
> {
  return setMessages
}

// ========== 模型配置变更的全局 UI 刷新机制 ==========

/** 模型配置变更时的回调函数 */
let onModelConfigChange: (() => void) | null = null

/**
 * 设置模型配置变更的处理器
 *
 * 注册一个回调函数,当模型配置发生变更时会被调用。
 * 通常在 REPL 组件中注册,用于触发 UI 刷新。
 *
 * @param handler - 模型配置变更时要调用的回调函数
 *
 * @remarks
 * - 此机制用于在模型配置更改后刷新 UI
 * - 例如: 用户切换模型后需要更新提示信息
 * - 一次只能注册一个处理器,新的会覆盖旧的
 */
export function setModelConfigChangeHandler(handler: () => void) {
  onModelConfigChange = handler
}

/**
 * 触发模型配置变更事件
 *
 * 调用已注册的模型配置变更处理器(如果存在)。
 * 通常在修改模型配置后调用,以通知 UI 刷新。
 *
 * @remarks
 * - 如果没有注册处理器,此函数不执行任何操作
 * - 常见调用场景:
 *   - 用户通过 /model 命令切换模型
 *   - 用户通过配置面板修改模型设置
 *
 * @example
 * ```typescript
 * // 修改模型配置后触发 UI 刷新
 * updateModelConfig(newConfig)
 * triggerModelConfigChange()
 * ```
 */
export function triggerModelConfigChange() {
  if (onModelConfigChange) {
    onModelConfigChange()
  }
}

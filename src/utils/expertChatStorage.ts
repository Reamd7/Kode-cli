/**
 * 专家聊天会话存储模块
 *
 * 提供专家聊天会话的持久化存储功能,存储符合 OpenAI 格式的消息历史。
 *
 * @module utils/expertChatStorage
 */

import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs'
import { join } from 'path'
import { homedir } from 'os'
import { randomUUID } from 'crypto'

/**
 * Expert Chat Session Storage - 极简版
 * 存储符合OpenAI格式的messages历史
 */

/** 聊天消息接口 */
export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface ExpertChatSession {
  sessionId: string
  expertModel: string
  messages: ChatMessage[]
  createdAt: number
  lastUpdated: number
}

/**
 * 获取专家聊天存储目录
 *
 * @returns 专家聊天存储目录的绝对路径
 */
function getExpertChatDirectory(): string {
  const configDir =
    process.env.KODE_CONFIG_DIR ?? process.env.ANYKODE_CONFIG_DIR ?? join(homedir(), '.kode')
  const expertChatDir = join(configDir, 'expert-chats')

  if (!existsSync(expertChatDir)) {
    mkdirSync(expertChatDir, { recursive: true })
  }

  return expertChatDir
}

/**
 * 获取会话文件路径
 *
 * 文件名格式: sessionId.json
 *
 * @param sessionId - 会话 ID
 * @returns 会话文件的绝对路径
 */
function getSessionFilePath(sessionId: string): string {
  return join(getExpertChatDirectory(), `${sessionId}.json`)
}

/**
 * 创建新的专家聊天会话
 *
 * @param expertModel - 专家模型名称
 * @returns 创建的会话对象
 */
export function createExpertChatSession(
  expertModel: string,
): ExpertChatSession {
  const sessionId = randomUUID().slice(0, 5)
  const session: ExpertChatSession = {
    sessionId,
    expertModel,
    messages: [],
    createdAt: Date.now(),
    lastUpdated: Date.now(),
  }

  saveExpertChatSession(session)
  return session
}

/**
 * 加载现有专家聊天会话
 *
 * @param sessionId - 会话 ID
 * @returns 会话对象,不存在返回 null
 */
export function loadExpertChatSession(
  sessionId: string,
): ExpertChatSession | null {
  const filePath = getSessionFilePath(sessionId)

  if (!existsSync(filePath)) {
    return null
  }

  try {
    const content = readFileSync(filePath, 'utf-8')
    return JSON.parse(content) as ExpertChatSession
  } catch (error) {
    console.error(`Failed to load expert chat session ${sessionId}:`, error)
    return null
  }
}

/**
 * 保存专家聊天会话
 *
 * @param session - 要保存的会话对象
 */
export function saveExpertChatSession(session: ExpertChatSession): void {
  const filePath = getSessionFilePath(session.sessionId)

  try {
    session.lastUpdated = Date.now()
    writeFileSync(filePath, JSON.stringify(session, null, 2), 'utf-8')
  } catch (error) {
    console.error(
      `Failed to save expert chat session ${session.sessionId}:`,
      error,
    )
    throw error
  }
}

/**
 * 添加消息到会话
 *
 * @param sessionId - 会话 ID
 * @param role - 消息角色 ('user' | 'assistant')
 * @param content - 消息内容
 * @returns 更新后的会话对象,会话不存在返回 null
 */
export function addMessageToSession(
  sessionId: string,
  role: 'user' | 'assistant',
  content: string,
): ExpertChatSession | null {
  const session = loadExpertChatSession(sessionId)
  if (!session) {
    return null
  }

  session.messages.push({ role, content })
  saveExpertChatSession(session)

  return session
}

/**
 * 获取会话的消息历史
 *
 * @param sessionId - 会话 ID
 * @returns OpenAI 格式的消息数组
 */
export function getSessionMessages(sessionId: string): ChatMessage[] {
  const session = loadExpertChatSession(sessionId)
  return session?.messages || []
}

/**
 * 生成新的会话 ID
 *
 * @returns 5 位随机字符串
 */
export function generateSessionId(): string {
  return randomUUID().slice(0, 5)
}

import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs'
import { join } from 'path'
import { homedir } from 'os'
import { randomUUID } from 'crypto'

/**
 * Agent Storage Utilities
 * Provides file-based state isolation for different agents
 * Based on Kode's Agent ID architecture
 */

/**
 * Get the kode config directory
 */
function getConfigDirectory(): string {
  return process.env.KODE_CONFIG_DIR ?? process.env.ANYKODE_CONFIG_DIR ?? join(homedir(), '.kode')
}

/**
 * 获取当前会话 ID
 *
 * @returns 会话 ID
 */
function getSessionId(): string {
  // This should be set when the session starts
  return process.env.ANYKODE_SESSION_ID ?? 'default-session'
}

/**
 * 生成 Agent 专属文件路径
 *
 * 文件名模式: ${sessionId}-agent-${agentId}.json
 * 存储位置: ~/.kode/ 目录
 *
 * @param agentId - Agent ID
 * @returns Agent 文件的绝对路径
 */
export function getAgentFilePath(agentId: string): string {
  const sessionId = getSessionId()
  const filename = `${sessionId}-agent-${agentId}.json`
  const configDir = getConfigDirectory()

  // Ensure kode config directory exists
  if (!existsSync(configDir)) {
    mkdirSync(configDir, { recursive: true })
  }

  return join(configDir, filename)
}

/**
 * 从存储中读取 Agent 专属数据
 *
 * @param agentId - Agent ID
 * @returns 解析后的数据,文件不存在返回 null
 */
export function readAgentData<T = any>(agentId: string): T | null {
  const filePath = getAgentFilePath(agentId)

  if (!existsSync(filePath)) {
    return null
  }

  try {
    const content = readFileSync(filePath, 'utf-8')
    return JSON.parse(content) as T
  } catch (error) {
    console.error(`Failed to read agent data for ${agentId}:`, error)
    return null
  }
}

/**
 * 将 Agent 专属数据写入存储
 *
 * @param agentId - Agent ID
 * @param data - 要写入的数据
 */
export function writeAgentData<T = any>(agentId: string, data: T): void {
  const filePath = getAgentFilePath(agentId)

  try {
    writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8')
  } catch (error) {
    console.error(`Failed to write agent data for ${agentId}:`, error)
    throw error
  }
}

/**
 * 获取默认 Agent ID
 *
 * @returns 默认 Agent ID ('default')
 */
export function getDefaultAgentId(): string {
  return 'default'
}

/**
 * 从上下文解析 Agent ID
 *
 * @param agentId - 可选的 Agent ID
 * @returns 解析后的 Agent ID
 */
export function resolveAgentId(agentId?: string): string {
  return agentId || getDefaultAgentId()
}

/**
 * 生成新的唯一 Agent ID
 *
 * @returns 随机生成的 UUID
 */
export function generateAgentId(): string {
  return randomUUID()
}

/**
 * Agent 配置加载器模块
 * 从带有 YAML frontmatter 的 Markdown 文件加载代理配置
 * 保持与 Claude Code `.claude` 代理目录的兼容性,同时优先处理 Kode 特定的覆盖
 *
 * 5 层加载优先级:
 * 1. Built-in (内置)
 * 2. ~/.claude/agents/ (Claude Code 用户目录)
 * 3. ~/.kode/agents/ (Kode 用户目录)
 * 4. ./.claude/agents/ (Claude Code 项目目录)
 * 5. ./.kode/agents/ (Kode 项目目录)
 */

import { existsSync, readFileSync, readdirSync, statSync, watch, FSWatcher } from 'fs'
import { join, resolve } from 'path'
import { homedir } from 'os'
import matter from 'gray-matter'
import { getCwd } from './state'
import { memoize } from 'lodash-es'

/** 跟踪已警告的代理,避免重复警告 */
const warnedAgents = new Set<string>()

/**
 * Agent 配置接口
 * 定义了代理配置的所有必需和可选字段
 */
export interface AgentConfig {
  /** 代理标识符(匹配 subagent_type) */
  agentType: string
  /** 代理使用场景的描述 */
  whenToUse: string
  /** 工具权限配置:工具列表或 '*' 表示所有工具 */
  tools: string[] | '*'
  /** 系统提示词内容 */
  systemPrompt: string
  /** 配置来源位置 */
  location: 'built-in' | 'user' | 'project'
  /** 可选的 UI 颜色 */
  color?: string
  /** 可选的模型覆盖 */
  model_name?: string
}

/** 内置通用代理作为回退选项 */
const BUILTIN_GENERAL_PURPOSE: AgentConfig = {
  agentType: 'general-purpose',
  whenToUse: 'General-purpose agent for researching complex questions, searching for code, and executing multi-step tasks',
  tools: '*',
  systemPrompt: `You are a general-purpose agent. Given the user's task, use the tools available to complete it efficiently and thoroughly.

When to use your capabilities:
- Searching for code, configurations, and patterns across large codebases
- Analyzing multiple files to understand system architecture
- Investigating complex questions that require exploring many files
- Performing multi-step research tasks

Guidelines:
- For file searches: Use Grep or Glob when you need to search broadly. Use FileRead when you know the specific file path.
- For analysis: Start broad and narrow down. Use multiple search strategies if the first doesn't yield results.
- Be thorough: Check multiple locations, consider different naming conventions, look for related files.
- Complete tasks directly using your capabilities.`,
  location: 'built-in'
}

/**
 * 解析 frontmatter 中的 tools 字段
 *
 * @param tools - tools 字段的原始值
 * @returns 解析后的工具配置:工具数组或 '*'
 */
function parseTools(tools: any): string[] | '*' {
  if (!tools) return '*'
  if (tools === '*') return '*'
  if (Array.isArray(tools)) {
    // 确保所有项都是字符串并过滤非字符串项
    const filteredTools = tools.filter((t): t is string => typeof t === 'string')
    return filteredTools.length > 0 ? filteredTools : '*'
  }
  if (typeof tools === 'string') {
    return [tools]
  }
  return '*'
}

/**
 * 扫描目录中的代理配置文件
 *
 * @param dirPath - 要扫描的目录路径
 * @param location - 位置类型('user' 或 'project')
 * @returns 找到的代理配置列表
 */
async function scanAgentDirectory(dirPath: string, location: 'user' | 'project'): Promise<AgentConfig[]> {
  if (!existsSync(dirPath)) {
    return []
  }

  const agents: AgentConfig[] = []

  try {
    const files = readdirSync(dirPath)

    for (const file of files) {
      if (!file.endsWith('.md')) continue

      const filePath = join(dirPath, file)
      const stat = statSync(filePath)

      if (!stat.isFile()) continue

      try {
        const content = readFileSync(filePath, 'utf-8')
        const { data: frontmatter, content: body } = matter(content)

        // 验证必需字段
        if (!frontmatter.name || !frontmatter.description) {
          console.warn(`Skipping ${filePath}: missing required fields (name, description)`)
          continue
        }

        // 静默忽略已弃用的 'model' 字段 - 默认不警告
        // 仅在设置了 KODE_DEBUG_AGENTS 环境变量时警告
        if (frontmatter.model && !frontmatter.model_name && !warnedAgents.has(frontmatter.name) && process.env.KODE_DEBUG_AGENTS) {
          console.warn(`⚠️ Agent ${frontmatter.name}: 'model' field is deprecated and ignored. Use 'model_name' instead, or omit to use default 'task' model.`)
          warnedAgents.add(frontmatter.name)
        }

        // 构建代理配置
        const agent: AgentConfig = {
          agentType: frontmatter.name,
          whenToUse: frontmatter.description.replace(/\\n/g, '\n'),
          tools: parseTools(frontmatter.tools),
          systemPrompt: body.trim(),
          location,
          ...(frontmatter.color && { color: frontmatter.color }),
          // 仅使用 model_name 字段,忽略已弃用的 'model' 字段
          ...(frontmatter.model_name && { model_name: frontmatter.model_name })
        }

        agents.push(agent)
      } catch (error) {
        console.warn(`Failed to parse agent file ${filePath}:`, error)
      }
    }
  } catch (error) {
    console.warn(`Failed to scan directory ${dirPath}:`, error)
  }

  return agents
}

/**
 * 加载所有代理配置
 * 按照 5 层优先级加载并合并代理配置
 *
 * @returns 包含活跃代理和所有代理的对象
 */
async function loadAllAgents(): Promise<{
  activeAgents: AgentConfig[]
  allAgents: AgentConfig[]
}> {
  try {
    // 并行扫描 .claude 和 .kode 目录
    // Claude Code 兼容性:同时支持 ~/.claude/agents 和 ~/.kode/agents
    const userClaudeDir = join(homedir(), '.claude', 'agents')
    const userKodeDir = join(homedir(), '.kode', 'agents')
    const projectClaudeDir = join(getCwd(), '.claude', 'agents')
    const projectKodeDir = join(getCwd(), '.kode', 'agents')

    const [userClaudeAgents, userKodeAgents, projectClaudeAgents, projectKodeAgents] = await Promise.all([
      scanAgentDirectory(userClaudeDir, 'user'),
      scanAgentDirectory(userKodeDir, 'user'),
      scanAgentDirectory(projectClaudeDir, 'project'),
      scanAgentDirectory(projectKodeDir, 'project')
    ])

    // 内置代理(目前只有通用代理)
    const builtinAgents = [BUILTIN_GENERAL_PURPOSE]

    // 应用优先级覆盖: built-in < .claude (user) < .kode (user) < .claude (project) < .kode (project)
    const agentMap = new Map<string, AgentConfig>()

    // 按优先级顺序添加(后面的条目覆盖前面的)
    for (const agent of builtinAgents) {
      agentMap.set(agent.agentType, agent)
    }
    for (const agent of userClaudeAgents) {
      agentMap.set(agent.agentType, agent)
    }
    for (const agent of userKodeAgents) {
      agentMap.set(agent.agentType, agent)
    }
    for (const agent of projectClaudeAgents) {
      agentMap.set(agent.agentType, agent)
    }
    for (const agent of projectKodeAgents) {
      agentMap.set(agent.agentType, agent)
    }

    const activeAgents = Array.from(agentMap.values())
    const allAgents = [...builtinAgents, ...userClaudeAgents, ...userKodeAgents, ...projectClaudeAgents, ...projectKodeAgents]

    return { activeAgents, allAgents }
  } catch (error) {
    console.error('Failed to load agents, falling back to built-in:', error)
    return {
      activeAgents: [BUILTIN_GENERAL_PURPOSE],
      allAgents: [BUILTIN_GENERAL_PURPOSE]
    }
  }
}

/**
 * 获取所有活跃的代理配置
 * 使用 memoize 缓存结果以提高性能
 *
 * @returns 活跃代理配置列表
 */
export const getActiveAgents = memoize(
  async (): Promise<AgentConfig[]> => {
    const { activeAgents } = await loadAllAgents()
    return activeAgents
  }
)

/**
 * 获取所有代理配置(包括被覆盖的)
 *
 * @returns 所有代理配置列表
 */
export const getAllAgents = memoize(
  async (): Promise<AgentConfig[]> => {
    const { allAgents } = await loadAllAgents()
    return allAgents
  }
)

/**
 * 清除代理缓存
 * 在需要重新加载代理配置时调用
 */
export function clearAgentCache() {
  getActiveAgents.cache?.clear?.()
  getAllAgents.cache?.clear?.()
  getAgentByType.cache?.clear?.()
  getAvailableAgentTypes.cache?.clear?.()
}

/**
 * 根据类型获取特定代理
 *
 * @param agentType - 代理类型标识符
 * @returns 找到的代理配置,未找到则返回 undefined
 */
export const getAgentByType = memoize(
  async (agentType: string): Promise<AgentConfig | undefined> => {
    const agents = await getActiveAgents()
    return agents.find(agent => agent.agentType === agentType)
  }
)

/**
 * 获取所有可用的代理类型列表
 * 用于验证代理类型是否有效
 *
 * @returns 代理类型字符串数组
 */
export const getAvailableAgentTypes = memoize(
  async (): Promise<string[]> => {
    const agents = await getActiveAgents()
    return agents.map(agent => agent.agentType)
  }
)

/** 文件监视器数组,用于热重载 */
let watchers: FSWatcher[] = []

/**
 * 启动代理配置目录监视
 * 监视配置变化并在检测到更改时清除缓存
 *
 * @param onChange - 可选的配置更改回调函数
 */
export async function startAgentWatcher(onChange?: () => void): Promise<void> {
  await stopAgentWatcher() // 清理任何现有监视器

  // 监视 Claude (.claude) 和原生 (.kode) 目录
  const userClaudeDir = join(homedir(), '.claude', 'agents')
  const userKodeDir = join(homedir(), '.kode', 'agents')
  const projectClaudeDir = join(getCwd(), '.claude', 'agents')
  const projectKodeDir = join(getCwd(), '.kode', 'agents')

  /**
   * 监视目录并处理配置变化
   */
  const watchDirectory = (dirPath: string, label: string) => {
    if (existsSync(dirPath)) {
      const watcher = watch(dirPath, { recursive: false }, async (eventType, filename) => {
        if (filename && filename.endsWith('.md')) {
          console.log(`🔄 Agent configuration changed in ${label}: ${filename}`)
          clearAgentCache()
          // 同时清除任何其他相关缓存
          getAllAgents.cache?.clear?.()
          onChange?.()
        }
      })
      watchers.push(watcher)
    }
  }

  // 监视所有目录
  watchDirectory(userClaudeDir, 'user/.claude')
  watchDirectory(userKodeDir, 'user/.kode')
  watchDirectory(projectClaudeDir, 'project/.claude')
  watchDirectory(projectKodeDir, 'project/.kode')
}

/**
 * 停止监视代理配置目录
 * 清理所有文件监视器
 */
export async function stopAgentWatcher(): Promise<void> {
  // FSWatcher.close() 在 Node 18/20 上是同步的,不接受回调
  try {
    for (const watcher of watchers) {
      try {
        watcher.close()
      } catch (err) {
        console.error('Failed to close file watcher:', err)
      }
    }
  } finally {
    watchers = []
  }
}

/**
 * 工具注册和管理模块
 *
 * 提供所有可用工具的注册、获取和过滤功能。
 * 支持内置工具、MCP 工具和只读工具的分类管理。
 */

import { Tool } from './Tool'
import { TaskTool } from './tools/TaskTool/TaskTool'
import { ArchitectTool } from './tools/ArchitectTool/ArchitectTool'
import { BashTool } from './tools/BashTool/BashTool'
import { AskExpertModelTool } from './tools/AskExpertModelTool/AskExpertModelTool'
import { FileEditTool } from './tools/FileEditTool/FileEditTool'
import { FileReadTool } from './tools/FileReadTool/FileReadTool'
import { FileWriteTool } from './tools/FileWriteTool/FileWriteTool'
import { GlobTool } from './tools/GlobTool/GlobTool'
import { GrepTool } from './tools/GrepTool/GrepTool'
import { LSTool } from './tools/lsTool/lsTool'
import { MemoryReadTool } from './tools/MemoryReadTool/MemoryReadTool'
import { MemoryWriteTool } from './tools/MemoryWriteTool/MemoryWriteTool'
import { MultiEditTool } from './tools/MultiEditTool/MultiEditTool'
import { NotebookEditTool } from './tools/NotebookEditTool/NotebookEditTool'
import { NotebookReadTool } from './tools/NotebookReadTool/NotebookReadTool'
import { ThinkTool } from './tools/ThinkTool/ThinkTool'
import { TodoWriteTool } from './tools/TodoWriteTool/TodoWriteTool'
import { WebSearchTool } from './tools/WebSearchTool/WebSearchTool'
import { URLFetcherTool } from './tools/URLFetcherTool/URLFetcherTool'
import { SkillTool } from './tools/SkillTool/SkillTool'
import { getMCPTools } from './services/mcpClient'
import { memoize } from 'lodash-es'

/** 仅限 Anthropic 内部使用的工具列表 */
const ANT_ONLY_TOOLS = [MemoryReadTool as unknown as Tool, MemoryWriteTool as unknown as Tool]

/**
 * 获取所有内置工具的列表
 *
 * 返回所有可用的内置工具,包括任务编排、文件操作、搜索、
 * 编辑等核心工具。此函数用于避免循环依赖问题。
 *
 * @returns 所有内置工具的数组
 *
 * @remarks
 * 此函数包含的工具会被 TaskTool 和其他需要访问所有工具的地方使用。
 * ANT_ONLY_TOOLS 中的工具仅对 Anthropic 内部可用。
 */
export const getAllTools = (): Tool[] => {
  return [
    TaskTool as unknown as Tool,
    AskExpertModelTool as unknown as Tool,
    BashTool as unknown as Tool,
    GlobTool as unknown as Tool,
    GrepTool as unknown as Tool,
    LSTool as unknown as Tool,
    FileReadTool as unknown as Tool,
    FileEditTool as unknown as Tool,
    MultiEditTool as unknown as Tool,
    FileWriteTool as unknown as Tool,
    NotebookReadTool as unknown as Tool,
    NotebookEditTool as unknown as Tool,
    ThinkTool as unknown as Tool,
    TodoWriteTool as unknown as Tool,
    WebSearchTool as unknown as Tool,
    URLFetcherTool as unknown as Tool,
    SkillTool as unknown as Tool,
    ...ANT_ONLY_TOOLS,
  ]
}

/**
 * 获取所有已启用的工具
 *
 * 返回所有内置工具和 MCP 工具中已启用的工具列表。
 * 使用 lodash.memoize 缓存结果以提高性能。
 *
 * @param enableArchitect - 是否启用 Architect 工具,默认不启用
 * @returns 已启用的工具数组
 *
 * @remarks
 * - Architect 工具仅在明确启用时才会包含在返回列表中
 * - MCP 工具会动态加载并添加到列表中
 * - 仅返回 isEnabled() 返回 true 的工具
 */
export const getTools = memoize(
  async (enableArchitect?: boolean): Promise<Tool[]> => {
    const tools = [...getAllTools(), ...(await getMCPTools())]

    // 仅在通过配置或 CLI 标志启用时包含 Architect 工具
    if (enableArchitect) {
      tools.push(ArchitectTool as unknown as Tool)
    }

    const isEnabled = await Promise.all(tools.map(tool => tool.isEnabled()))
    return tools.filter((_, i) => isEnabled[i])
  },
)

/**
 * 获取所有已启用的只读工具
 *
 * 返回所有标记为只读的工具列表。只读工具不会修改文件系统
 * 或执行破坏性操作,适合在受限环境中使用。
 *
 * @returns 已启用的只读工具数组
 *
 * @remarks
 * - 使用 Tool.isReadOnly() 方法判断工具是否为只读
 * - 使用 lodash.memoize 缓存结果以提高性能
 * - 仅返回 isEnabled() 返回 true 的只读工具
 */
export const getReadOnlyTools = memoize(async (): Promise<Tool[]> => {
  const tools = getAllTools().filter(tool => tool.isReadOnly())
  const isEnabled = await Promise.all(tools.map(tool => tool.isEnabled()))
  return tools.filter((_, index) => isEnabled[index])
})

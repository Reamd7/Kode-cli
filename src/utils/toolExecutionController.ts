/**
 * 工具执行控制器模块
 *
 * 管理基于并发安全性和依赖关系的工具执行。
 *
 * @module utils/toolExecutionController
 */

import { ToolUseBlock } from '@anthropic-ai/sdk/resources/index.mjs'
import type { Tool } from '@tool'

/** 工具执行分组 */
export interface ToolExecutionGroup {
  concurrent: ToolUseBlock[]
  sequential: ToolUseBlock[]
}

/**
 * 工具执行控制器
 *
 * 根据并发安全性和依赖关系管理工具执行。
 */
export class ToolExecutionController {
  private tools: Tool[]

  constructor(tools: Tool[]) {
    this.tools = tools
  }

  /**
   * 将工具分组为并发和顺序执行组
   *
   * @param toolUseMessages - 工具使用消息数组
   * @returns 工具执行分组数组
   */
  groupToolsForExecution(
    toolUseMessages: ToolUseBlock[],
  ): ToolExecutionGroup[] {
    const groups: ToolExecutionGroup[] = []
    let currentGroup: ToolExecutionGroup = { concurrent: [], sequential: [] }

    for (const toolUse of toolUseMessages) {
      const tool = this.findTool(toolUse.name)

      if (!tool) {
        // Unknown tool, execute sequentially for safety
        this.flushCurrentGroup(groups, currentGroup)
        currentGroup = { concurrent: [], sequential: [toolUse] }
        continue
      }

      if (tool.isConcurrencySafe()) {
        // Safe for concurrent execution
        currentGroup.concurrent.push(toolUse)
      } else {
        // Must be executed sequentially
        this.flushCurrentGroup(groups, currentGroup)
        currentGroup = { concurrent: [], sequential: [toolUse] }
      }
    }

    // Flush the last group
    this.flushCurrentGroup(groups, currentGroup)

    return groups.filter(
      group => group.concurrent.length > 0 || group.sequential.length > 0,
    )
  }

  /**
   * 检查是否所有工具都可以并发执行
   *
   * @param toolUseMessages - 工具使用消息数组
   * @returns 是否可以并发执行
   */
  canExecuteConcurrently(toolUseMessages: ToolUseBlock[]): boolean {
    return toolUseMessages.every(msg => {
      const tool = this.findTool(msg.name)
      return tool?.isConcurrencySafe() ?? false
    })
  }

  /**
   * 获取工具并发安全状态
   *
   * @param toolName - 工具名称
   * @returns 工具并发信息
   */
  getToolConcurrencyInfo(toolName: string): {
    found: boolean
    isConcurrencySafe: boolean
    isReadOnly: boolean
  } {
    const tool = this.findTool(toolName)

    if (!tool) {
      return { found: false, isConcurrencySafe: false, isReadOnly: false }
    }

    return {
      found: true,
      isConcurrencySafe: tool.isConcurrencySafe(),
      isReadOnly: tool.isReadOnly(),
    }
  }

  /**
   * 分析工具执行计划并提供建议
   *
   * @param toolUseMessages - 工具使用消息数组
   * @returns 执行计划分析结果
   */
  analyzeExecutionPlan(toolUseMessages: ToolUseBlock[]): {
    canOptimize: boolean
    concurrentCount: number
    sequentialCount: number
    groups: ToolExecutionGroup[]
    recommendations: string[]
  } {
    const groups = this.groupToolsForExecution(toolUseMessages)
    const concurrentCount = groups.reduce(
      (sum, g) => sum + g.concurrent.length,
      0,
    )
    const sequentialCount = groups.reduce(
      (sum, g) => sum + g.sequential.length,
      0,
    )

    const recommendations: string[] = []

    if (concurrentCount > 1) {
      recommendations.push(
        `${concurrentCount} tools can run concurrently for better performance`,
      )
    }

    if (sequentialCount > 1) {
      recommendations.push(
        `${sequentialCount} tools must run sequentially for safety`,
      )
    }

    if (groups.length > 1) {
      recommendations.push(
        `Execution will be divided into ${groups.length} groups`,
      )
    }

    return {
      canOptimize: concurrentCount > 1,
      concurrentCount,
      sequentialCount,
      groups,
      recommendations,
    }
  }

  private findTool(name: string): Tool | undefined {
    return this.tools.find(t => t.name === name)
  }

  private flushCurrentGroup(
    groups: ToolExecutionGroup[],
    currentGroup: ToolExecutionGroup,
  ): void {
    if (
      currentGroup.concurrent.length > 0 ||
      currentGroup.sequential.length > 0
    ) {
      groups.push({ ...currentGroup })
      currentGroup.concurrent = []
      currentGroup.sequential = []
    }
  }
}

/**
 * 创建工具执行控制器
 *
 * @param tools - 工具数组
 * @returns 工具执行控制器实例
 */
export function createToolExecutionController(
  tools: Tool[],
): ToolExecutionController {
  return new ToolExecutionController(tools)
}

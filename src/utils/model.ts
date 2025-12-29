/**
 * 模型管理模块
 * 提供统一的模型配置、选择和切换功能
 *
 * 功能:
 * - 支持多个 AI 模型配置 (Anthropic, OpenAI, Bedrock, Vertex 等)
 * - 模型指针系统 (main, task, reasoning, quick)
 * - 模型上下文兼容性分析
 * - 模型动态切换
 */

import { memoize } from 'lodash-es'

import { logError } from './log'
import {
  getGlobalConfig,
  ModelProfile,
  ModelPointerType,
  saveGlobalConfig,
} from './config'

/** 使用 Bedrock 环境标志 */
export const USE_BEDROCK = !!process.env.CLAUDE_CODE_USE_BEDROCK
/** 使用 Vertex 环境标志 */
export const USE_VERTEX = !!process.env.CLAUDE_CODE_USE_VERTEX

/**
 * 模型配置接口
 * 定义不同平台的默认模型
 */
export interface ModelConfig {
  /** Bedrock 平台默认模型 */
  bedrock: string
  /** Vertex 平台默认模型 */
  vertex: string
  /** 第一方平台默认模型 */
  firstParty: string
}

/** 默认模型配置 */
const DEFAULT_MODEL_CONFIG: ModelConfig = {
  bedrock: 'us.anthropic.claude-3-7-sonnet-20250219-v1:0',
  vertex: 'claude-3-7-sonnet@20250219',
  firstParty: 'claude-sonnet-4-20250514',
}

/**
 * 从默认值获取模型配置
 */
async function getModelConfig(): Promise<ModelConfig> {
  return DEFAULT_MODEL_CONFIG
}

/**
 * 获取慢速但能力强的模型
 * 使用 ModelManager 进行正确的模型解析
 */
export const getSlowAndCapableModel = memoize(async (): Promise<string> => {
  const config = await getGlobalConfig()

  // 使用 ModelManager 进行正确的模型解析
  const modelManager = new ModelManager(config)
  const model = modelManager.getMainAgentModel()

  if (model) {
    return model
  }

  // 最终回退到默认模型
  const modelConfig = await getModelConfig()
  if (USE_BEDROCK) return modelConfig.bedrock
  if (USE_VERTEX) return modelConfig.vertex
  return modelConfig.firstParty
})

/**
 * 检查是否使用默认的慢速强能力模型
 */
export async function isDefaultSlowAndCapableModel(): Promise<boolean> {
  return (
    !process.env.ANTHROPIC_MODEL ||
    process.env.ANTHROPIC_MODEL === (await getSlowAndCapableModel())
  )
}

/**
 * 获取特定 Vertex 模型的区域
 * 首先检查硬编码的特定模型环境变量,
 * 然后回退到 CLOUD_ML_REGION 环境变量或默认区域
 */
export function getVertexRegionForModel(
  model: string | undefined,
): string | undefined {
  if (model?.startsWith('claude-3-5-haiku')) {
    return process.env.VERTEX_REGION_CLAUDE_3_5_HAIKU
  } else if (model?.startsWith('claude-3-5-sonnet')) {
    return process.env.VERTEX_REGION_CLAUDE_3_5_SONNET
  } else if (model?.startsWith('claude-3-7-sonnet')) {
    return process.env.VERTEX_REGION_CLAUDE_3_7_SONNET
  }
}

/**
 * 综合模型管理器类
 * 用于集中化模型选择和管理
 * 提供清晰的接口供应用程序使用
 */
export class ModelManager {
  /** 配置对象(使用 any 处理遗留属性) */
  private config: any
  /** 模型配置列表 */
  private modelProfiles: ModelProfile[]

  constructor(config: any) {
    this.config = config
    this.modelProfiles = config.modelProfiles || []
  }

  /**
   * 获取当前终端模型(用于交互式 CLI 会话)
   * @returns 当前终端模型名称,未找到则返回 null
   */
  getCurrentModel(): string | null {
    // 使用新 ModelProfile 系统的 main 指针
    const mainModelName = this.config.modelPointers?.main
    if (mainModelName) {
      const profile = this.findModelProfile(mainModelName)
      if (profile && profile.isActive) {
        return profile.modelName
      }
    }

    // 回退到主代理模型
    return this.getMainAgentModel()
  }

  /**
   * 获取主代理默认模型(用于非终端模式和 MCP 调用)
   * @returns 主代理模型名称,未找到则返回 null
   */
  getMainAgentModel(): string | null {
    // 使用新 ModelProfile 系统的 main 指针
    const mainModelName = this.config.modelPointers?.main
    if (mainModelName) {
      const profile = this.findModelProfile(mainModelName)
      if (profile && profile.isActive) {
        return profile.modelName
      }
    }

    // 回退到第一个活跃的配置
    const activeProfile = this.modelProfiles.find(p => p.isActive)
    if (activeProfile) {
      return activeProfile.modelName
    }

    return null
  }

  /**
   * 获取任务工具默认模型(用于 Task 工具子代理)
   * @returns 任务工具模型名称,未找到则返回 null
   */
  getTaskToolModel(): string | null {
    // 使用新 ModelProfile 系统的 task 指针
    const taskModelName = this.config.modelPointers?.task
    if (taskModelName) {
      const profile = this.findModelProfile(taskModelName)
      if (profile && profile.isActive) {
        return profile.modelName
      }
    }

    // 回退到主代理模型
    return this.getMainAgentModel()
  }

  /**
   * 切换到下一个可用模型,带有简单的上下文溢出处理
   * 如果目标模型无法处理当前上下文,显示警告并在延迟后回退
   *
   * @param currentContextTokens - 当前对话 token 数量用于验证
   * @returns 包含模型名称和上下文状态信息的对象
   */
  switchToNextModelWithContextCheck(currentContextTokens: number = 0): {
    success: boolean
    modelName: string | null
    previousModelName: string | null
    contextOverflow: boolean
    usagePercentage: number
  } {
    // 使用所有配置的模型,而不仅仅是活跃的
    const allProfiles = this.getAllConfiguredModels()
    if (allProfiles.length === 0) {
      return {
        success: false,
        modelName: null,
        previousModelName: null,
        contextOverflow: false,
        usagePercentage: 0,
      }
    }

    // 按 createdAt 排序以获得一致的循环顺序(不使用 lastUsed)
    // 使用 lastUsed 会导致顺序每次都改变,阻止正确的循环
    allProfiles.sort((a, b) => {
      return a.createdAt - b.createdAt // 最旧的优先以保持顺序一致
    })

    const currentMainModelName = this.config.modelPointers?.main
    const currentModel = currentMainModelName
      ? this.findModelProfile(currentMainModelName)
      : null
    const previousModelName = currentModel?.name || null

    if (!currentMainModelName) {
      // 没有当前主模型,选择第一个可用的(如果需要则激活)
      const firstModel = allProfiles[0]
      if (!firstModel.isActive) {
        firstModel.isActive = true
      }
      this.setPointer('main', firstModel.modelName)
      this.updateLastUsed(firstModel.modelName)

      const analysis = this.analyzeContextCompatibility(
        firstModel,
        currentContextTokens,
      )
      return {
        success: true,
        modelName: firstModel.name,
        previousModelName: null,
        contextOverflow: !analysis.compatible,
        usagePercentage: analysis.usagePercentage,
      }
    }

    // 在所有模型中查找当前模型索引
    const currentIndex = allProfiles.findIndex(
      p => p.modelName === currentMainModelName,
    )
    if (currentIndex === -1) {
      // 当前模型未找到,选择第一个可用的(如果需要则激活)
      const firstModel = allProfiles[0]
      if (!firstModel.isActive) {
        firstModel.isActive = true
      }
      this.setPointer('main', firstModel.modelName)
      this.updateLastUsed(firstModel.modelName)

      const analysis = this.analyzeContextCompatibility(
        firstModel,
        currentContextTokens,
      )
      return {
        success: true,
        modelName: firstModel.name,
        previousModelName,
        contextOverflow: !analysis.compatible,
        usagePercentage: analysis.usagePercentage,
      }
    }

    // 检查是否只有一个模型可用
    if (allProfiles.length === 1) {
      return {
        success: false,
        modelName: null,
        previousModelName,
        contextOverflow: false,
        usagePercentage: 0,
      }
    }

    // 获取循环中的下一个模型(从所有模型中)
    const nextIndex = (currentIndex + 1) % allProfiles.length
    const nextModel = allProfiles[nextIndex]

    // 如果模型尚未激活,则激活它
    const wasInactive = !nextModel.isActive
    if (!nextModel.isActive) {
      nextModel.isActive = true
    }

    // 分析下一个模型的上下文兼容性
    const analysis = this.analyzeContextCompatibility(
      nextModel,
      currentContextTokens,
    )

    // 始终切换到下一个模型,但返回上下文状态
    this.setPointer('main', nextModel.modelName)
    this.updateLastUsed(nextModel.modelName)

    // 如果我们激活了新模型,则保存配置
    if (wasInactive) {
      this.saveConfig()
    }

    return {
      success: true,
      modelName: nextModel.name,
      previousModelName,
      contextOverflow: !analysis.compatible,
      usagePercentage: analysis.usagePercentage,
    }
  }

  /**
   * UI 组件的简单模型切换(兼容接口)
   * @param currentContextTokens - 当前对话 token 数量用于验证
   * @returns PromptInput 组件的兼容接口
   */
  switchToNextModel(currentContextTokens: number = 0): {
    success: boolean
    modelName: string | null
    blocked?: boolean
    message?: string
  } {
    // 使用增强的上下文检查方法以保持一致性
    const result = this.switchToNextModelWithContextCheck(currentContextTokens)

    if (!result.success) {
      const allModels = this.getAllConfiguredModels()
      if (allModels.length === 0) {
        return {
          success: false,
          modelName: null,
          blocked: false,
          message: '❌ No models configured. Use /model to add models.',
        }
      } else if (allModels.length === 1) {
        return {
          success: false,
          modelName: null,
          blocked: false,
          message: `⚠️ Only one model configured (${allModels[0].modelName}). Use /model to add more models for switching.`,
        }
      }
    }

    // 将详细结果转换为简单接口
    const currentModel = this.findModelProfile(this.config.modelPointers?.main)
    const allModels = this.getAllConfiguredModels()
    const currentIndex = allModels.findIndex(m => m.modelName === currentModel?.modelName)
    const totalModels = allModels.length

    return {
      success: result.success,
      modelName: result.modelName,
      blocked: result.contextOverflow,
      message: result.success
        ? result.contextOverflow
          ? `⚠️ Context usage: ${result.usagePercentage.toFixed(1)}% - ${result.modelName}`
          : `✅ Switched to ${result.modelName} (${currentIndex + 1}/${totalModels})${currentModel?.provider ? ` [${currentModel.provider}]` : ''}`
        : `❌ Failed to switch models`,
    }
  }

  /**
   * 回退到上一个模型(当上下文溢出需要回滚时使用)
   * @param previousModelName - 要回退到的模型名称
   * @returns 是否成功回退
   */
  revertToPreviousModel(previousModelName: string): boolean {
    const previousModel = this.modelProfiles.find(
      p => p.name === previousModelName && p.isActive,
    )
    if (!previousModel) {
      return false
    }

    this.setPointer('main', previousModel.modelName)
    this.updateLastUsed(previousModel.modelName)
    return true
  }

  /**
   * 增强的上下文验证,具有不同的严重性级别
   * @param model - 要分析的模型配置
   * @param contextTokens - 上下文 token 数量
   * @returns 兼容性分析结果
   */
  analyzeContextCompatibility(
    model: ModelProfile,
    contextTokens: number,
  ): {
    compatible: boolean
    severity: 'safe' | 'warning' | 'critical'
    usagePercentage: number
    recommendation: string
  } {
    const usableContext = Math.floor(model.contextLength * 0.8) // 保留 20% 用于输出
    const usagePercentage = (contextTokens / usableContext) * 100

    if (usagePercentage <= 70) {
      return {
        compatible: true,
        severity: 'safe',
        usagePercentage,
        recommendation: 'Full context preserved',
      }
    } else if (usagePercentage <= 90) {
      return {
        compatible: true,
        severity: 'warning',
        usagePercentage,
        recommendation: 'Context usage high, consider compression',
      }
    } else {
      return {
        compatible: false,
        severity: 'critical',
        usagePercentage,
        recommendation: 'Auto-compression or message truncation required',
      }
    }
  }

  /**
   * 切换到下一个模型并增强上下文分析
   * @param currentContextTokens - 当前对话 token 数量
   * @returns 切换结果和上下文分析
   */
  switchToNextModelWithAnalysis(currentContextTokens: number = 0): {
    modelName: string | null
    contextAnalysis: ReturnType<typeof this.analyzeContextCompatibility> | null
    requiresCompression: boolean
    estimatedTokensAfterSwitch: number
  } {
    const result = this.switchToNextModel(currentContextTokens)

    if (!result.success || !result.modelName) {
      return {
        modelName: null,
        contextAnalysis: null,
        requiresCompression: false,
        estimatedTokensAfterSwitch: 0,
      }
    }

    const newModel = this.getModel('main')
    if (!newModel) {
      return {
        modelName: result.modelName,
        contextAnalysis: null,
        requiresCompression: false,
        estimatedTokensAfterSwitch: currentContextTokens,
      }
    }

    const analysis = this.analyzeContextCompatibility(
      newModel,
      currentContextTokens,
    )

    return {
      modelName: result.modelName,
      contextAnalysis: analysis,
      requiresCompression: analysis.severity === 'critical',
      estimatedTokensAfterSwitch: currentContextTokens,
    }
  }

  /**
   * 检查模型是否可以处理给定的上下文大小(遗留方法)
   * @param model - 要检查的模型配置
   * @param contextTokens - 上下文 token 数量
   * @returns 是否可以处理
   */
  canModelHandleContext(model: ModelProfile, contextTokens: number): boolean {
    const analysis = this.analyzeContextCompatibility(model, contextTokens)
    return analysis.compatible
  }

  /**
   * 查找第一个可以处理给定上下文大小的模型
   * @param models - 要搜索的模型列表
   * @param contextTokens - 上下文 token 数量
   * @returns 找到的模型配置,未找到则返回 null
   */
  findModelWithSufficientContext(
    models: ModelProfile[],
    contextTokens: number,
  ): ModelProfile | null {
    return (
      models.find(model => this.canModelHandleContext(model, contextTokens)) ||
      null
    )
  }

  /**
   * 不同上下文的统一模型获取器
   * @param contextType - 上下文类型
   * @returns 模型名称
   */
  getModelForContext(
    contextType: 'terminal' | 'main-agent' | 'task-tool',
  ): string | null {
    switch (contextType) {
      case 'terminal':
        return this.getCurrentModel()
      case 'main-agent':
        return this.getMainAgentModel()
      case 'task-tool':
        return this.getTaskToolModel()
      default:
        return this.getMainAgentModel()
    }
  }

  /**
   * 获取所有活跃的模型配置
   * @returns 活跃的模型配置列表
   */
  getActiveModelProfiles(): ModelProfile[] {
    return this.modelProfiles.filter(p => p.isActive)
  }

  /**
   * 检查是否配置了任何模型
   * @returns 是否有配置的模型
   */
  hasConfiguredModels(): boolean {
    return this.getActiveModelProfiles().length > 0
  }

  // 新的模型指针系统方法

  /**
   * 通过指针类型获取模型 (main, task, reasoning, quick)
   * @param pointer - 模型指针类型
   * @returns 模型配置
   */
  getModel(pointer: ModelPointerType): ModelProfile | null {
    const pointerId = this.config.modelPointers?.[pointer]
    if (!pointerId) {
      return this.getDefaultModel()
    }

    const profile = this.findModelProfile(pointerId)
    return profile && profile.isActive ? profile : this.getDefaultModel()
  }

  /**
   * 通过指针类型获取模型名称
   * @param pointer - 模型指针类型
   * @returns 模型名称
   */
  getModelName(pointer: ModelPointerType): string | null {
    const profile = this.getModel(pointer)
    return profile ? profile.modelName : null
  }

  /**
   * 获取推理模型(带有回退)
   * @returns 推理模型名称
   */
  getReasoningModel(): string | null {
    return this.getModelName('reasoning') || this.getModelName('main')
  }

  /**
   * 获取快速模型(带有回退)
   * @returns 快速模型名称
   */
  getQuickModel(): string | null {
    return (
      this.getModelName('quick') ||
      this.getModelName('task') ||
      this.getModelName('main')
    )
  }

  /**
   * 添加新的模型配置并进行重复验证
   * @param config - 模型配置(不包含 createdAt 和 isActive)
   * @returns 新添加的模型名称
   */
  async addModel(
    config: Omit<ModelProfile, 'createdAt' | 'isActive'>,
  ): Promise<string> {
    // 检查重复的 modelName(实际模型标识符)
    const existingByModelName = this.modelProfiles.find(
      p => p.modelName === config.modelName,
    )
    if (existingByModelName) {
      throw new Error(
        `Model with modelName '${config.modelName}' already exists: ${existingByModelName.name}`,
      )
    }

    // 检查重复的友好名称
    const existingByName = this.modelProfiles.find(p => p.name === config.name)
    if (existingByName) {
      throw new Error(`Model with name '${config.name}' already exists`)
    }

    const newModel: ModelProfile = {
      ...config,
      createdAt: Date.now(),
      isActive: true,
    }

    this.modelProfiles.push(newModel)

    // 如果这是第一个模型,将所有指针设置为它
    if (this.modelProfiles.length === 1) {
      this.config.modelPointers = {
        main: config.modelName,
        task: config.modelName,
        reasoning: config.modelName,
        quick: config.modelName,
      }
      this.config.defaultModelName = config.modelName
    } else {
      // 对于第一个之后的任何新模型,将其设置为主指针
      if (!this.config.modelPointers) {
        this.config.modelPointers = {
          main: config.modelName,
          task: '',
          reasoning: '',
          quick: '',
        }
      } else {
        this.config.modelPointers.main = config.modelName
      }
    }

    this.saveConfig()
    return config.modelName
  }

  /**
   * 设置模型指针分配
   * @param pointer - 指针类型
   * @param modelName - 模型名称
   */
  setPointer(pointer: ModelPointerType, modelName: string): void {
    if (!this.findModelProfile(modelName)) {
      throw new Error(`Model '${modelName}' not found`)
    }

    if (!this.config.modelPointers) {
      this.config.modelPointers = {
        main: '',
        task: '',
        reasoning: '',
        quick: '',
      }
    }

    this.config.modelPointers[pointer] = modelName
    this.saveConfig()
  }

  /**
   * 获取所有活跃的模型用于指针分配
   * @returns 活跃的模型配置列表
   */
  getAvailableModels(): ModelProfile[] {
    return this.modelProfiles.filter(p => p.isActive)
  }

  /**
   * 获取所有配置的模型(包括活跃和非活跃)用于切换
   * @returns 所有模型配置列表
   */
  getAllConfiguredModels(): ModelProfile[] {
    return this.modelProfiles
  }

  /**
   * 获取所有可用的模型名称(modelName 字段) - 仅活跃
   * @returns 模型名称数组
   */
  getAllAvailableModelNames(): string[] {
    return this.getAvailableModels().map(p => p.modelName)
  }

  /**
   * 获取所有配置的模型名称(包括活跃和非活跃)
   * @returns 模型名称数组
   */
  getAllConfiguredModelNames(): string[] {
    return this.getAllConfiguredModels().map(p => p.modelName)
  }

  /**
   * 调试方法以获取详细的模型切换信息
   * @returns 模型切换调试信息
   */
  getModelSwitchingDebugInfo(): {
    totalModels: number
    activeModels: number
    inactiveModels: number
    currentMainModel: string | null
    availableModels: Array<{
      name: string
      modelName: string
      provider: string
      isActive: boolean
      lastUsed?: number
    }>
    modelPointers: Record<string, string | undefined>
  } {
    const availableModels = this.getAvailableModels()
    const currentMainModelName = this.config.modelPointers?.main

    return {
      totalModels: this.modelProfiles.length,
      activeModels: availableModels.length,
      inactiveModels: this.modelProfiles.length - availableModels.length,
      currentMainModel: currentMainModelName || null,
      availableModels: this.modelProfiles.map(p => ({
        name: p.name,
        modelName: p.modelName,
        provider: p.provider,
        isActive: p.isActive,
        lastUsed: p.lastUsed,
      })),
      modelPointers: this.config.modelPointers || {},
    }
  }

  /**
   * 移除模型配置
   * @param modelName - 要移除的模型名称
   */
  removeModel(modelName: string): void {
    this.modelProfiles = this.modelProfiles.filter(
      p => p.modelName !== modelName,
    )

    // 清理引用已删除模型的指针
    if (this.config.modelPointers) {
      Object.keys(this.config.modelPointers).forEach(pointer => {
        if (
          this.config.modelPointers[pointer as ModelPointerType] === modelName
        ) {
          this.config.modelPointers[pointer as ModelPointerType] =
            this.config.defaultModelName || ''
        }
      })
    }

    this.saveConfig()
  }

  /**
   * 获取默认模型配置
   * @returns 默认模型配置
   */
  private getDefaultModel(): ModelProfile | null {
    if (this.config.defaultModelId) {
      const profile = this.findModelProfile(this.config.defaultModelId)
      if (profile && profile.isActive) {
        return profile
      }
    }
    return this.modelProfiles.find(p => p.isActive) || null
  }

  /**
   * 保存配置更改
   */
  private saveConfig(): void {
    const updatedConfig = {
      ...this.config,
      modelProfiles: this.modelProfiles,
    }
    saveGlobalConfig(updatedConfig)
  }

  /**
   * 当没有配置特定模型时获取回退模型
   * @returns 回退模型名称
   */
  async getFallbackModel(): Promise<string> {
    const modelConfig = await getModelConfig()
    if (USE_BEDROCK) return modelConfig.bedrock
    if (USE_VERTEX) return modelConfig.vertex
    return modelConfig.firstParty
  }

  /**
   * 统一的模型解析方法:支持指针、model ID 和真实模型名称
   * @param modelParam - 可以是模型指针 ('main', 'task', etc.)、内部model ID 或真实模型名称 ('gpt-4o', 'claude-3-5-sonnet')
   * @returns ModelProfile 或 null
   */
  resolveModel(modelParam: string | ModelPointerType): ModelProfile | null {
    // 首先检查是否是模型指针
    if (['main', 'task', 'reasoning', 'quick'].includes(modelParam)) {
      const pointerId =
        this.config.modelPointers?.[modelParam as ModelPointerType]
      if (pointerId) {
        // pointerId 可能是内部ID或真实模型名称,尝试两种查找方式
        let profile = this.findModelProfile(pointerId) // 按内部ID查找
        if (!profile) {
          profile = this.findModelProfileByModelName(pointerId) // 按真实模型名查找
        }
        if (profile && profile.isActive) {
          return profile
        }
      }
      // 指针无效时,尝试 fallback 到默认模型
      return this.getDefaultModel()
    }

    // 不是指针,尝试多种查找方式
    // 1. 尝试按内部 model ID 查找
    let profile = this.findModelProfile(modelParam)
    if (profile && profile.isActive) {
      return profile
    }

    // 2. 尝试按真实模型名称查找
    profile = this.findModelProfileByModelName(modelParam)
    if (profile && profile.isActive) {
      return profile
    }

    // 3. 尝试按友好名称查找
    profile = this.findModelProfileByName(modelParam)
    if (profile && profile.isActive) {
      return profile
    }

    // 所有查找方式都失败,尝试 fallback 到默认模型
    return this.getDefaultModel()
  }

  /**
   * 解析模型参数并返回完整信息
   * @param modelParam - 模型参数(指针、ID 或名称)
   * @returns 解析结果
   */
  resolveModelWithInfo(modelParam: string | ModelPointerType): {
    success: boolean
    profile: ModelProfile | null
    error?: string
  } {
    const isPointer = ['main', 'task', 'reasoning', 'quick'].includes(
      modelParam,
    )

    if (isPointer) {
      const pointerId =
        this.config.modelPointers?.[modelParam as ModelPointerType]
      if (!pointerId) {
        return {
          success: false,
          profile: null,
          error: `Model pointer '${modelParam}' is not configured. Use /model to set up models.`,
        }
      }

      // pointerId 可能是内部ID或真实模型名称
      let profile = this.findModelProfile(pointerId)
      if (!profile) {
        profile = this.findModelProfileByModelName(pointerId)
      }

      if (!profile) {
        return {
          success: false,
          profile: null,
          error: `Model pointer '${modelParam}' points to invalid model '${pointerId}'. Use /model to reconfigure.`,
        }
      }

      if (!profile.isActive) {
        return {
          success: false,
          profile: null,
          error: `Model '${profile.name}' (pointed by '${modelParam}') is inactive. Use /model to activate it.`,
        }
      }

      return {
        success: true,
        profile,
      }
    } else {
      // 直接的 model ID 或模型名称,尝试多种查找方式
      let profile = this.findModelProfile(modelParam)
      if (!profile) {
        profile = this.findModelProfileByModelName(modelParam)
      }
      if (!profile) {
        profile = this.findModelProfileByName(modelParam)
      }

      if (!profile) {
        return {
          success: false,
          profile: null,
          error: `Model '${modelParam}' not found. Use /model to add models.`,
        }
      }

      if (!profile.isActive) {
        return {
          success: false,
          profile: null,
          error: `Model '${profile.name}' is inactive. Use /model to activate it.`,
        }
      }

      return {
        success: true,
        profile,
      }
    }
  }

  // 私有辅助方法

  /** 按内部 ID 查找模型配置 */
  private findModelProfile(modelName: string): ModelProfile | null {
    return this.modelProfiles.find(p => p.modelName === modelName) || null
  }

  /** 按真实模型名称查找模型配置 */
  private findModelProfileByModelName(modelName: string): ModelProfile | null {
    return this.modelProfiles.find(p => p.modelName === modelName) || null
  }

  /** 按友好名称查找模型配置 */
  private findModelProfileByName(name: string): ModelProfile | null {
    return this.modelProfiles.find(p => p.name === name) || null
  }

  /** 更新模型最后使用时间 */
  private updateLastUsed(modelName: string): void {
    const profile = this.findModelProfile(modelName)
    if (profile) {
      profile.lastUsed = Date.now()
    }
  }
}

// 全局 ModelManager 实例以避免配置读/写竞争条件
let globalModelManager: ModelManager | null = null

/**
 * 获取全局 ModelManager 实例(单例模式以修复竞争条件)
 * @returns 全局模型管理器实例
 */
export const getModelManager = (): ModelManager => {
  try {
    if (!globalModelManager) {
      const config = getGlobalConfig()
      if (!config) {
        console.warn(
          'No global config available, creating ModelManager with empty config',
        )
        globalModelManager = new ModelManager({
          modelProfiles: [],
          modelPointers: { main: '', task: '', reasoning: '', quick: '' },
        })
      } else {
        globalModelManager = new ModelManager(config)
      }
    }
    return globalModelManager
  } catch (error) {
    console.error('Error creating ModelManager:', error)
    // 返回带有空配置的回退 ModelManager
    return new ModelManager({
      modelProfiles: [],
      modelPointers: { main: '', task: '', reasoning: '', quick: '' },
    })
  }
}

/**
 * 强制重新加载全局 ModelManager 实例
 * 在配置更改时使用以确保新数据
 */
export const reloadModelManager = (): void => {
  globalModelManager = null
  // 强制创建带有新配置的新实例
  getModelManager()
}

/**
 * 获取快速模型用于快速操作
 * @returns 快速模型名称
 */
export const getQuickModel = (): string => {
  const manager = getModelManager()
  const quickModel = manager.getModel('quick')
  return quickModel?.modelName || 'quick' // 如果模型未解析则返回指针
}

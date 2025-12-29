import { z } from 'zod'
import * as React from 'react'

/**
 * 设置工具 JSX 内容的函数类型
 * 用于工具向 UI 层传递 React 组件进行渲染
 */
export type SetToolJSXFn = (jsx: {
  jsx: React.ReactNode | null      // 要渲染的 JSX 内容
  shouldHidePromptInput: boolean    // 是否隐藏提示输入框
} | null) => void

/**
 * 工具调用上下文接口
 * 在工具执行时传递的上下文信息,包含消息 ID、代理 ID、安全模式设置等
 */
export interface ToolUseContext {
  /** 关联的消息 ID */
  messageId: string | undefined
  /** 代理 ID (可选) */
  agentId?: string
  /** 是否启用安全模式 */
  safeMode?: boolean
  /** 中断控制器,用于取消长时间运行的工具 */
  abortController: AbortController
  /** 文件读取时间戳缓存,用于检测文件变化 */
  readFileTimestamps: { [filePath: string]: number }
  /** 可选的额外配置选项 */
  options?: {
    commands?: any[]                // 可用命令列表
    tools?: any[]                   // 可用工具列表
    verbose?: boolean               // 是否启用详细输出
    slowAndCapableModel?: string    // 慢速但强大的模型名称
    safeMode?: boolean              // 安全模式标志
    forkNumber?: number             // 分支编号
    messageLogName?: string         // 消息日志名称
    maxThinkingTokens?: any         // 最大思考 token 数
    isKodingRequest?: boolean       // 是否 Koding 请求
    kodingContext?: string          // Koding 上下文
    isCustomCommand?: boolean       // 是否自定义命令
  }
  /** GPT-5 Responses API 状态管理 */
  responseState?: {
    previousResponseId?: string     // 上一个响应 ID
    conversationId?: string         // 会话 ID
  }
}

/**
 * 扩展的工具调用上下文
 * 包含设置 JSX 的函数
 */
export interface ExtendedToolUseContext extends ToolUseContext {
  /** 设置工具 JSX 内容的回调函数 */
  setToolJSX: SetToolJSXFn
}

/**
 * 验证结果接口
 * 用于工具输入参数验证的结果返回
 */
export interface ValidationResult {
  /** 验证是否通过 */
  result: boolean
  /** 验证失败时的错误消息 */
  message?: string
  /** 错误代码 */
  errorCode?: number
  /** 额外的元数据 */
  meta?: any
}

/**
 * 工具接口 - Kode 可扩展工具系统的核心抽象
 * 定义了所有工具必须实现的标准契约
 *
 * @template TInput - 输入参数的 Zod schema 类型
 * @template TOutput - 工具执行的返回值类型
 */
export interface Tool<
  TInput extends z.ZodObject<any> = z.ZodObject<any>,
  TOutput = any,
> {
  /** 工具名称标识符,在所有工具中必须唯一 */
  name: string

  /** 工具描述,可以是同步字符串或异步函数 */
  description?: string | (() => Promise<string>)

  /** 输入参数验证 schema (使用 Zod 定义) */
  inputSchema: TInput

  /** 输入参数的 JSON Schema 表示 (可选) */
  inputJSONSchema?: Record<string, unknown>

  /** 获取工具提示词,用于 AI 理解工具用途 */
  prompt: (options?: { safeMode?: boolean }) => Promise<string>

  /** 用户友好的显示名称函数 (可选) */
  userFacingName?: () => string

  /** 缓存的描述,用于适配器同步访问 */
  cachedDescription?: string

  /** 检查工具是否启用 */
  isEnabled: () => Promise<boolean>

  /** 检查工具是否只读 (不修改系统状态) */
  isReadOnly: () => boolean

  /** 检查工具是否可以并发执行 */
  isConcurrencySafe: () => boolean

  /** 检查工具执行是否需要用户权限 */
  needsPermissions: (input?: z.infer<TInput>) => boolean

  /** 验证输入参数 (可选) */
  validateInput?: (
    input: z.infer<TInput>,
    context?: ToolUseContext,
  ) => Promise<ValidationResult>

  /** 渲染结果给 AI 助手 */
  renderResultForAssistant: (output: TOutput) => string | any[]

  /** 渲染工具使用消息 (显示给用户) */
  renderToolUseMessage: (
    input: z.infer<TInput>,
    options: { verbose: boolean },
  ) => string

  /** 渲染工具使用拒绝消息 (可选) */
  renderToolUseRejectedMessage?: (...args: any[]) => React.ReactElement

  /** 渲染工具结果消息 (可选) */
  renderToolResultMessage?: (output: TOutput) => React.ReactElement

  /**
   * 工具执行方法 (核心)
   * 返回异步生成器,产生进度更新和最终结果
   *
   * @param input - 验证后的输入参数
   * @param context - 工具调用上下文
   * @returns 异步生成器,产生 result 或 progress 类型的消息
   */
  call: (
    input: z.infer<TInput>,
    context: ToolUseContext,
  ) => AsyncGenerator<
    | { type: 'result'; data: TOutput; resultForAssistant?: string }
    | { type: 'progress'; content: any; normalizedMessages?: any[]; tools?: any[] },
    void,
    unknown
  >
}

/**
 * 同步获取工具描述
 * 适配器代码无法等待异步描述,因此使用缓存或回退值
 *
 * @param tool - 工具实例
 * @returns 工具描述字符串
 */
export function getToolDescription(tool: Tool): string {
  // 首先尝试缓存描述 (由工具初始化时填充)
  if (tool.cachedDescription) {
    return tool.cachedDescription
  }

  // 然后尝试字符串描述
  if (typeof tool.description === 'string') {
    return tool.description
  }

  // 最后,如果描述是异步函数,使用回退名称
  return `Tool: ${tool.name}`
}

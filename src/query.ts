import {
  Message as APIAssistantMessage,
  MessageParam,
  ToolUseBlock,
} from '@anthropic-ai/sdk/resources/index.mjs'
import type { UUID } from './types/common'
import type { Tool, ToolUseContext } from './Tool'
import {
  messagePairValidForBinaryFeedback,
  shouldUseBinaryFeedback,
} from '@components/binary-feedback/utils'
import { CanUseToolFn } from './hooks/useCanUseTool'
import {
  formatSystemPromptWithContext,
  queryLLM,
  queryModel,
} from '@services/claude'
import { emitReminderEvent } from '@services/systemReminder'
import { all } from '@utils/generators'
import { logError } from '@utils/log'
import {
  debug as debugLogger,
  markPhase,
  getCurrentRequest,
  logUserFriendly,
} from './utils/debugLogger'
import { getModelManager } from '@utils/model'
import {
  createAssistantMessage,
  createProgressMessage,
  createToolResultStopMessage,
  createUserMessage,
  FullToolUseResult,
  INTERRUPT_MESSAGE,
  INTERRUPT_MESSAGE_FOR_TOOL_USE,
  NormalizedMessage,
  normalizeMessagesForAPI,
} from '@utils/messages'
import { createToolExecutionController } from '@utils/toolExecutionController'
import { BashTool } from '@tools/BashTool/BashTool'
import { getCwd } from './utils/state'
import { checkAutoCompact } from './utils/autoCompactCore'

/**
 * 查询函数使用的扩展工具调用上下文
 * 包含工具执行所需的完整配置信息
 */
interface ExtendedToolUseContext extends ToolUseContext {
  /** 中断控制器 */
  abortController: AbortController
  /** 配置选项 */
  options: {
    commands: any[]                  // 可用命令列表
    forkNumber: number               // 分支编号
    messageLogName: string           // 消息日志名称
    tools: Tool[]                    // 可用工具列表
    verbose: boolean                 // 详细输出标志
    safeMode: boolean                // 安全模式
    maxThinkingTokens: number        // 最大思考 token 数
    isKodingRequest?: boolean        // 是否 Koding 请求
    model?: string | import('./utils/config').ModelPointerType  // 模型选择
  }
  /** 文件读取时间戳缓存 */
  readFileTimestamps: { [filename: string]: number }
  /** 设置工具 JSX */
  setToolJSX: (jsx: any) => void
  /** 请求 ID (可选) */
  requestId?: string
}

/** 响应类型 - 包含成本和响应内容 */
export type Response = { costUSD: number; response: string }

/**
 * 用户消息类型
 * 表示用户发送给 AI 的消息,包含原始消息内容和可选的工具执行结果
 */
export type UserMessage = {
  /** 原始消息参数 */
  message: MessageParam
  /** 消息类型标识 */
  type: 'user'
  /** 唯一标识符 */
  uuid: UUID
  /** 可选的工具执行结果 */
  toolUseResult?: FullToolUseResult
  /** 可选的额外选项 */
  options?: {
    isKodingRequest?: boolean       // 是否 Koding 请求
    kodingContext?: string          // Koding 上下文
    isCustomCommand?: boolean       // 是否自定义命令
    commandName?: string            // 命令名称
    commandArgs?: string            // 命令参数
  }
}

/**
 * AI 助手消息类型
 * 表示 AI 返回的响应消息,包含成本、时长和消息内容
 */
export type AssistantMessage = {
  /** 成本 (美元) */
  costUSD: number
  /** 执行时长 (毫秒) */
  durationMs: number
  /** API 返回的消息内容 */
  message: APIAssistantMessage
  /** 消息类型标识 */
  type: 'assistant'
  /** 唯一标识符 */
  uuid: UUID
  /** 是否为 API 错误消息 */
  isApiErrorMessage?: boolean
  /** GPT-5 Responses API 状态管理的响应 ID */
  responseId?: string
}

/**
 * 二元反馈结果类型
 * 用于处理 AI 模型生成两个响应进行比较的场景
 */
export type BinaryFeedbackResult =
  | { message: AssistantMessage | null; shouldSkipPermissionCheck: false }
  | { message: AssistantMessage; shouldSkipPermissionCheck: true }

/**
 * 进度消息类型
 * 表示长时间运行的工具执行的中间进度更新
 */
export type ProgressMessage = {
  /** 进度内容 (助手消息) */
  content: AssistantMessage
  /** 标准化的消息列表 */
  normalizedMessages: NormalizedMessage[]
  /** 关联的兄弟工具调用 ID 集合 */
  siblingToolUseIDs: Set<string>
  /** 可用工具列表 */
  tools: Tool[]
  /** 关联的工具调用 ID */
  toolUseID: string
  /** 消息类型标识 */
  type: 'progress'
  /** 唯一标识符 */
  uuid: UUID
}

/** 消息联合类型 - 可以是用户消息、助手消息或进度消息 */
export type Message = UserMessage | AssistantMessage | ProgressMessage

/** 最大工具并发数 */
const MAX_TOOL_USE_CONCURRENCY = 10

/**
 * 带二元反馈的查询
 * 用于比较两个 AI 响质量的特殊场景
 *
 * @param toolUseContext - 工具调用上下文
 * @param getAssistantResponse - 获取助手响应的函数
 * @param getBinaryFeedbackResponse - 获取二元反馈响应的函数 (可选)
 * @returns 二元反馈结果,如果用户取消则返回 null
 */
async function queryWithBinaryFeedback(
  toolUseContext: ExtendedToolUseContext,
  getAssistantResponse: () => Promise<AssistantMessage>,
  getBinaryFeedbackResponse?: (
    m1: AssistantMessage,
    m2: AssistantMessage,
  ) => Promise<BinaryFeedbackResult>,
): Promise<BinaryFeedbackResult> {
  if (
    process.env.USER_TYPE !== 'ant' ||
    !getBinaryFeedbackResponse ||
    !(await shouldUseBinaryFeedback())
  ) {
    const assistantMessage = await getAssistantResponse()
    if (toolUseContext.abortController.signal.aborted) {
      return { message: null, shouldSkipPermissionCheck: false }
    }
    return { message: assistantMessage, shouldSkipPermissionCheck: false }
  }
  const [m1, m2] = await Promise.all([
    getAssistantResponse(),
    getAssistantResponse(),
  ])
  if (toolUseContext.abortController.signal.aborted) {
    return { message: null, shouldSkipPermissionCheck: false }
  }
  if (m2.isApiErrorMessage) {
    // If m2 is an error, we might as well return m1, even if it's also an error --
    // the UI will display it as an error as it would in the non-feedback path.
    return { message: m1, shouldSkipPermissionCheck: false }
  }
  if (m1.isApiErrorMessage) {
    return { message: m2, shouldSkipPermissionCheck: false }
  }
  if (!messagePairValidForBinaryFeedback(m1, m2)) {
    return { message: m1, shouldSkipPermissionCheck: false }
  }
  return await getBinaryFeedbackResponse(m1, m2)
}

/**
 * 思考块规则说明:
 *
 * 思考块规则复杂而重要,需要深入理解才能正确处理:
 *
 * 1. 包含 thinking 或 redacted_thinking 块的消息必须属于 max_thinking_length > 0 的查询
 * 2. thinking 块不能是块中的最后一条消息
 * 3. thinking 块必须在助手轨迹期间保留 (单轮,或如果包含 tool_use 块则还包括后续的 tool_result 和助手消息)
 *
 * 务必遵守这些规则,否则会陷入整整一天的调试和痛苦的 bug 修复中。
 */

/**
 * 核心查询函数 - 处理用户消息并返回 AI 响应
 *
 * 这是 REPL 与 LLM 交互的核心函数,负责:
 * - 处理消息历史和上下文
 * - 调用 LLM API
 * - 执行工具调用
 * - 处理进度更新
 *
 * @param messages - 消息历史记录
 * @param systemPrompt - 系统提示词数组
 * @param context - 项目上下文信息
 * @param canUseTool - 检查工具是否可用的函数
 * @param toolUseContext - 工具调用上下文
 * @param getBinaryFeedbackResponse - 可选的二元反馈响应函数
 * @returns 异步生成器,产生消息 (用户消息、助手消息或进度消息)
 */
export async function* query(
  messages: Message[],
  systemPrompt: string[],
  context: { [k: string]: string },
  canUseTool: CanUseToolFn,
  toolUseContext: ExtendedToolUseContext,
  getBinaryFeedbackResponse?: (
    m1: AssistantMessage,
    m2: AssistantMessage,
  ) => Promise<BinaryFeedbackResult>,
): AsyncGenerator<Message, void> {
  const currentRequest = getCurrentRequest()

  markPhase('QUERY_INIT')

  // Auto-compact check
  const { messages: processedMessages, wasCompacted } = await checkAutoCompact(
    messages,
    toolUseContext,
  )
  if (wasCompacted) {
    messages = processedMessages
  }

  markPhase('SYSTEM_PROMPT_BUILD')
  
  const { systemPrompt: fullSystemPrompt, reminders } =
    formatSystemPromptWithContext(systemPrompt, context, toolUseContext.agentId)

  // Emit session startup event
  emitReminderEvent('session:startup', {
    agentId: toolUseContext.agentId,
    messages: messages.length,
    timestamp: Date.now(),
  })

  // Inject reminders into the latest user message
  if (reminders && messages.length > 0) {
    // Find the last user message
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i]
      if (msg?.type === 'user') {
        const lastUserMessage = msg as UserMessage
        messages[i] = {
          ...lastUserMessage,
          message: {
            ...lastUserMessage.message,
            content:
              typeof lastUserMessage.message.content === 'string'
                ? reminders + lastUserMessage.message.content
                : [
                    ...(Array.isArray(lastUserMessage.message.content)
                      ? lastUserMessage.message.content
                      : []),
                    { type: 'text', text: reminders },
                  ],
          },
        }
        break
      }
    }
  }

  markPhase('LLM_PREPARATION')

  function getAssistantResponse() {
    return queryLLM(
      normalizeMessagesForAPI(messages),
      fullSystemPrompt,
      toolUseContext.options.maxThinkingTokens,
      toolUseContext.options.tools,
      toolUseContext.abortController.signal,
      {
        safeMode: toolUseContext.options.safeMode ?? false,
        model: toolUseContext.options.model || 'main',
        prependCLISysprompt: true,
        toolUseContext: toolUseContext,
      },
    )
  }

  const result = await queryWithBinaryFeedback(
    toolUseContext,
    getAssistantResponse,
    getBinaryFeedbackResponse,
  )

  // If request was cancelled, return immediately with interrupt message  
  if (toolUseContext.abortController.signal.aborted) {
    yield createAssistantMessage(INTERRUPT_MESSAGE)
    return
  }

  if (result.message === null) {
    yield createAssistantMessage(INTERRUPT_MESSAGE)
    return
  }

  const assistantMessage = result.message
  const shouldSkipPermissionCheck = result.shouldSkipPermissionCheck

  yield assistantMessage

  // @see https://docs.anthropic.com/en/docs/build-with-claude/tool-use
  // Note: stop_reason === 'tool_use' is unreliable -- it's not always set correctly
  const toolUseMessages = assistantMessage.message.content.filter(
    _ => _.type === 'tool_use',
  )

  // If there's no more tool use, we're done
  if (!toolUseMessages.length) {
    return
  }

  const toolResults: UserMessage[] = []
  
  // Simple concurrency check like original system
  const canRunConcurrently = toolUseMessages.every(msg =>
    toolUseContext.options.tools.find(t => t.name === msg.name)?.isReadOnly(),
  )

  if (canRunConcurrently) {
    for await (const message of runToolsConcurrently(
      toolUseMessages,
      assistantMessage,
      canUseTool,
      toolUseContext,
      shouldSkipPermissionCheck,
    )) {
      yield message
      // progress messages are not sent to the server, so don't need to be accumulated for the next turn
      if (message.type === 'user') {
        toolResults.push(message)
      }
    }
  } else {
    for await (const message of runToolsSerially(
      toolUseMessages,
      assistantMessage,
      canUseTool,
      toolUseContext,
      shouldSkipPermissionCheck,
    )) {
      yield message
      // progress messages are not sent to the server, so don't need to be accumulated for the next turn
      if (message.type === 'user') {
        toolResults.push(message)
      }
    }
  }

  if (toolUseContext.abortController.signal.aborted) {
    yield createAssistantMessage(INTERRUPT_MESSAGE_FOR_TOOL_USE)
    return
  }

  // Sort toolResults to match the order of toolUseMessages
  const orderedToolResults = toolResults.sort((a, b) => {
    const aIndex = toolUseMessages.findIndex(
      tu => tu.id === (a.message.content[0] as ToolUseBlock).id,
    )
    const bIndex = toolUseMessages.findIndex(
      tu => tu.id === (b.message.content[0] as ToolUseBlock).id,
    )
    return aIndex - bIndex
  })

  // Recursive query

  try {
    yield* await query(
      [...messages, assistantMessage, ...orderedToolResults],
      systemPrompt,
      context,
      canUseTool,
      toolUseContext,
      getBinaryFeedbackResponse,
    )
  } catch (error) {
    // Re-throw the error to maintain the original behavior
    throw error
  }
}

/**
 * 并发运行多个工具
 * 当所有工具都是只读时可以安全地并发执行
 *
 * @param toolUseMessages - 工具调用块列表
 * @param assistantMessage - 关联的助手消息
 * @param canUseTool - 检查工具是否可用的函数
 * @param toolUseContext - 工具调用上下文
 * @param shouldSkipPermissionCheck - 是否跳过权限检查
 * @returns 异步生成器,产生消息
 */
async function* runToolsConcurrently(
  toolUseMessages: ToolUseBlock[],
  assistantMessage: AssistantMessage,
  canUseTool: CanUseToolFn,
  toolUseContext: ExtendedToolUseContext,
  shouldSkipPermissionCheck?: boolean,
): AsyncGenerator<Message, void> {
  yield* all(
    toolUseMessages.map(toolUse =>
      runToolUse(
        toolUse,
        new Set(toolUseMessages.map(_ => _.id)),
        assistantMessage,
        canUseTool,
        toolUseContext,
        shouldSkipPermissionCheck,
      ),
    ),
    MAX_TOOL_USE_CONCURRENCY,
  )
}

/**
 * 串行运行多个工具
 * 当任何工具不是只读时必须串行执行以确保安全性
 *
 * @param toolUseMessages - 工具调用块列表
 * @param assistantMessage - 关联的助手消息
 * @param canUseTool - 检查工具是否可用的函数
 * @param toolUseContext - 工具调用上下文
 * @param shouldSkipPermissionCheck - 是否跳过权限检查
 * @returns 异步生成器,产生消息
 */
async function* runToolsSerially(
  toolUseMessages: ToolUseBlock[],
  assistantMessage: AssistantMessage,
  canUseTool: CanUseToolFn,
  toolUseContext: ExtendedToolUseContext,
  shouldSkipPermissionCheck?: boolean,
): AsyncGenerator<Message, void> {
  for (const toolUse of toolUseMessages) {
    yield* runToolUse(
      toolUse,
      new Set(toolUseMessages.map(_ => _.id)),
      assistantMessage,
      canUseTool,
      toolUseContext,
      shouldSkipPermissionCheck,
    )
  }
}

/**
 * 运行单个工具调用
 * 这是工具执行的入口函数,负责查找工具、验证输入、检查权限并执行工具
 *
 * @param toolUse - 工具调用块
 * @param siblingToolUseIDs - 兄弟工具调用 ID 集合
 * @param assistantMessage - 关联的助手消息
 * @param canUseTool - 检查工具是否可用的函数
 * @param toolUseContext - 工具调用上下文
 * @param shouldSkipPermissionCheck - 是否跳过权限检查
 * @returns 异步生成器,产生消息
 */
export async function* runToolUse(
  toolUse: ToolUseBlock,
  siblingToolUseIDs: Set<string>,
  assistantMessage: AssistantMessage,
  canUseTool: CanUseToolFn,
  toolUseContext: ExtendedToolUseContext,
  shouldSkipPermissionCheck?: boolean,
): AsyncGenerator<Message, void> {
  const currentRequest = getCurrentRequest()

  // 🔍 Debug: 工具调用开始
  debugLogger.flow('TOOL_USE_START', {
    toolName: toolUse.name,
    toolUseID: toolUse.id,
    inputSize: JSON.stringify(toolUse.input).length,
    siblingToolCount: siblingToolUseIDs.size,
    shouldSkipPermissionCheck: !!shouldSkipPermissionCheck,
    requestId: currentRequest?.id,
  })

  logUserFriendly(
    'TOOL_EXECUTION',
    {
      toolName: toolUse.name,
      action: 'Starting',
      target: toolUse.input ? Object.keys(toolUse.input).join(', ') : '',
    },
    currentRequest?.id,
  )


  

  const toolName = toolUse.name
  const tool = toolUseContext.options.tools.find(t => t.name === toolName)

  // Check if the tool exists
  if (!tool) {
    debugLogger.error('TOOL_NOT_FOUND', {
      requestedTool: toolName,
      availableTools: toolUseContext.options.tools.map(t => t.name),
      toolUseID: toolUse.id,
      requestId: currentRequest?.id,
    })

    

    yield createUserMessage([
      {
        type: 'tool_result',
        content: `Error: No such tool available: ${toolName}`,
        is_error: true,
        tool_use_id: toolUse.id,
      },
    ])
    return
  }

  const toolInput = toolUse.input as { [key: string]: string }

  debugLogger.flow('TOOL_VALIDATION_START', {
    toolName: tool.name,
    toolUseID: toolUse.id,
    inputKeys: Object.keys(toolInput),
    requestId: currentRequest?.id,
  })

  try {
    // 🔧 Check for cancellation before starting tool execution
    if (toolUseContext.abortController.signal.aborted) {
      debugLogger.flow('TOOL_USE_CANCELLED_BEFORE_START', {
        toolName: tool.name,
        toolUseID: toolUse.id,
        abortReason: 'AbortController signal',
        requestId: currentRequest?.id,
      })

      

      const message = createUserMessage([
        createToolResultStopMessage(toolUse.id),
      ])
      yield message
      return
    }

    // Track if any progress messages were yielded
    let hasProgressMessages = false
    
    for await (const message of checkPermissionsAndCallTool(
      tool,
      toolUse.id,
      siblingToolUseIDs,
      toolInput,
      toolUseContext,
      canUseTool,
      assistantMessage,
      shouldSkipPermissionCheck,
    )) {
      // 🔧 Check for cancellation during tool execution
      if (toolUseContext.abortController.signal.aborted) {
        debugLogger.flow('TOOL_USE_CANCELLED_DURING_EXECUTION', {
          toolName: tool.name,
          toolUseID: toolUse.id,
          hasProgressMessages,
          abortReason: 'AbortController signal during execution',
          requestId: currentRequest?.id,
        })

        // If we yielded progress messages but got cancelled, yield a cancellation result
        if (hasProgressMessages && message.type === 'progress') {
          yield message // yield the last progress message first
        }
        
        // Always yield a tool result message for cancellation to clear UI state
        const cancelMessage = createUserMessage([
          createToolResultStopMessage(toolUse.id),
        ])
        yield cancelMessage
        return
      }

      if (message.type === 'progress') {
        hasProgressMessages = true
      }
      
      yield message
    }
  } catch (e) {
    logError(e)
    
    // 🔧 Even on error, ensure we yield a tool result to clear UI state
    const errorMessage = createUserMessage([
      {
        type: 'tool_result',
        content: `Tool execution failed: ${e instanceof Error ? e.message : String(e)}`,
        is_error: true,
        tool_use_id: toolUse.id,
      },
    ])
    yield errorMessage
  }
}

/**
 * 标准化工具输入
 * 特殊处理某些工具的输入参数 (目前仅处理 BashTool)
 *
 * TODO: 将此函数泛化到所有工具
 *
 * @param tool - 工具实例
 * @param input - 原始输入参数
 * @returns 标准化后的输入参数
 */
export function normalizeToolInput(
  tool: Tool,
  input: { [key: string]: boolean | string | number },
): { [key: string]: boolean | string | number } {
  switch (tool) {
    case BashTool: {
      const { command, timeout } = BashTool.inputSchema.parse(input) // already validated upstream, won't throw
      return {
        command: command.replace(`cd ${getCwd()} && `, ''),
        ...(timeout ? { timeout } : {}),
      }
    }
    default:
      return input
  }
}

/**
 * 检查权限并调用工具
 * 处理工具执行前的所有验证步骤:
 * - 输入参数验证
 * - 权限检查
 * - 工具调用执行
 *
 * @param tool - 工具实例
 * @param toolUseID - 工具调用 ID
 * @param siblingToolUseIDs - 兄弟工具调用 ID 集合
 * @param input - 输入参数
 * @param context - 工具调用上下文
 * @param canUseTool - 检查工具是否可用的函数
 * @param assistantMessage - 关联的助手消息
 * @param shouldSkipPermissionCheck - 是否跳过权限检查
 * @returns 异步生成器,产生用户消息或进度消息
 */
async function* checkPermissionsAndCallTool(
  tool: Tool,
  toolUseID: string,
  siblingToolUseIDs: Set<string>,
  input: { [key: string]: boolean | string | number },
  context: ToolUseContext,
  canUseTool: CanUseToolFn,
  assistantMessage: AssistantMessage,
  shouldSkipPermissionCheck?: boolean,
): AsyncGenerator<UserMessage | ProgressMessage, void> {
  // Validate input types with zod
  // (surprisingly, the model is not great at generating valid input)
  const isValidInput = tool.inputSchema.safeParse(input)
  if (!isValidInput.success) {
    // Create a more helpful error message for common cases
    let errorMessage = `InputValidationError: ${isValidInput.error.message}`
    
    // Special handling for the "View" tool (FileReadTool) being called with empty parameters
    if (tool.name === 'View' && Object.keys(input).length === 0) {
      errorMessage = `Error: The View tool requires a 'file_path' parameter to specify which file to read. Please provide the absolute path to the file you want to view. For example: {"file_path": "/path/to/file.txt"}`
    }
    
    
    yield createUserMessage([
      {
        type: 'tool_result',
        content: errorMessage,
        is_error: true,
        tool_use_id: toolUseID,
      },
    ])
    return
  }

  const normalizedInput = normalizeToolInput(tool, input)

  // Validate input values. Each tool has its own validation logic
  const isValidCall = await tool.validateInput?.(
    normalizedInput as never,
    context,
  )
  if (isValidCall?.result === false) {
    yield createUserMessage([
      {
        type: 'tool_result',
        content: isValidCall!.message,
        is_error: true,
        tool_use_id: toolUseID,
      },
    ])
    return
  }

  // Check whether we have permission to use the tool,
  // and ask the user for permission if we don't
  const permissionResult = shouldSkipPermissionCheck
    ? ({ result: true } as const)
    : await canUseTool(tool, normalizedInput, context, assistantMessage)
  if (permissionResult.result === false) {
    yield createUserMessage([
      {
        type: 'tool_result',
        content: permissionResult.message,
        is_error: true,
        tool_use_id: toolUseID,
      },
    ])
    return
  }

  // Call the tool
  try {
    const generator = tool.call(normalizedInput as never, context)
    for await (const result of generator) {
      switch (result.type) {
        case 'result':
          
          yield createUserMessage(
            [
              {
                type: 'tool_result',
                content: result.resultForAssistant || String(result.data),
                tool_use_id: toolUseID,
              },
            ],
            {
              data: result.data,
              resultForAssistant: result.resultForAssistant || String(result.data),
            },
          )
          return
        case 'progress':
          
          yield createProgressMessage(
            toolUseID,
            siblingToolUseIDs,
            result.content,
            result.normalizedMessages || [],
            result.tools || [],
          )
          break
      }
    }
  } catch (error) {
    const content = formatError(error)
    logError(error)
    
    yield createUserMessage([
      {
        type: 'tool_result',
        content,
        is_error: true,
        tool_use_id: toolUseID,
      },
    ])
  }
}

/**
 * 格式化错误消息
 * 将错误对象转换为用户友好的字符串表示
 *
 * @param error - 错误对象
 * @returns 格式化后的错误消息
 */
function formatError(error: unknown): string {
  if (!(error instanceof Error)) {
    return String(error)
  }
  const parts = [error.message]
  if ('stderr' in error && typeof error.stderr === 'string') {
    parts.push(error.stderr)
  }
  if ('stdout' in error && typeof error.stdout === 'string') {
    parts.push(error.stdout)
  }
  const fullMessage = parts.filter(Boolean).join('\n')
  if (fullMessage.length <= 10000) {
    return fullMessage
  }
  const halfLength = 5000
  const start = fullMessage.slice(0, halfLength)
  const end = fullMessage.slice(-halfLength)
  return `${start}\n\n... [${fullMessage.length - 10000} characters truncated] ...\n\n${end}`
}

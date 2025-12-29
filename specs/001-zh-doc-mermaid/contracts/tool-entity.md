# Tool Entity Contract

**Entity**: Tool (工具)
**Source File**: `src/Tool.ts`
**Generated**: 2025-12-29

## 接口定义

```typescript
export interface Tool<
  TInput extends z.ZodObject<any> = z.ZodObject<any>,
  TOutput = any,
> {
  // 工具名称标识符
  name: string

  // 工具描述 (同步或异步)
  description?: string | (() => Promise<string>)

  // 输入参数验证 schema (使用 Zod)
  inputSchema: TInput

  // 输入参数的 JSON Schema 表示
  inputJSONSchema?: Record<string, unknown>

  // 获取工具提示词
  prompt: (options?: { safeMode?: boolean }) => Promise<string>

  // 用户友好的显示名称
  userFacingName?: () => string

  // 缓存的描述 (用于同步访问)
  cachedDescription?: string

  // 检查工具是否启用
  isEnabled: () => Promise<boolean>

  // 检查工具是否只读
  isReadOnly: () => boolean

  // 检查工具是否并发安全
  isConcurrencySafe: () => boolean

  // 检查工具是否需要权限
  needsPermissions: (input?: z.infer<TInput>) => boolean

  // 验证输入参数
  validateInput?: (
    input: z.infer<TInput>,
    context?: ToolUseContext,
  ) => Promise<ValidationResult>

  // 渲染结果给 AI 助手
  renderResultForAssistant: (output: TOutput) => string | any[]

  // 渲染工具使用消息
  renderToolUseMessage: (
    input: z.infer<TInput>,
    options: { verbose: boolean },
  ) => string

  // 渲染工具使用拒绝消息
  renderToolUseRejectedMessage?: (...args: any[]) => React.ReactElement

  // 渲染工具结果消息
  renderToolResultMessage?: (output: TOutput) => React.ReactElement

  // 工具执行方法 (核心)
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
```

## 上下文接口

```typescript
export interface ToolUseContext {
  messageId: string | undefined
  agentId?: string
  safeMode?: boolean
  abortController: AbortController
  readFileTimestamps: { [filePath: string]: number }
  options?: {
    commands?: any[]
    tools?: any[]
    verbose?: boolean
    slowAndCapableModel?: string
    safeMode?: boolean
    forkNumber?: number
    messageLogName?: string
    maxThinkingTokens?: any
    isKodingRequest?: boolean
    kodingContext?: string
    isCustomCommand?: boolean
  }
  responseState?: {
    previousResponseId?: string
    conversationId?: string
  }
}
```

## 验证规则

1. **名称唯一性**: `name` 必须在所有工具中唯一
2. **Schema 要求**: `inputSchema` 必须是 Zod 对象
3. **返回类型**: `call` 方法必须返回 `AsyncGenerator`
4. **权限检查**: 如果工具修改文件或执行命令,必须返回 `true` for `needsPermissions`

## 实现示例

具体工具实现见 `src/tools/` 目录:
- `FileReadTool` - 文件读取
- `BashTool` - Bash 命令执行
- `GrepTool` - 代码搜索
- `TaskTool` - 任务编排

## 关键约束

- 所有工具必须实现完整的 Tool 接口
- 工具不能直接修改代码结构
- 工具执行必须是异步的 (使用 AsyncGenerator)

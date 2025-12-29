# Tool (工具) 实体文档

**源文件**: `src/Tool.ts`
**最后更新**: 2025-12-29

## 导航 (Navigation)

### 分形层次导航
- [↑ 概览层: 架构概览](../overview.md) - 查看系统整体架构
- [↑ 概览层: 领域模型总览](../domain-models.md) - 查看所有核心实体
- [→ 模块层: 其他实体](../domain-models.md#实体文档) - 浏览其他实体文档
- [→ 细节层: 源文件](../../src/Tool.ts) - 查看代码实现

### 相关实体
- [Message 实体](./message.md) - 消息类型和 ToolUseBlock
- [Permission 实体](./permission.md) - 权限检查流程
- [Agent 实体](./agent.md) - 代理工具配置

### 相关流程
- [消息流转流程](../workflows/message-flow.md) - 工具调用时序
- [权限检查流程](../workflows/permission-check.md) - 权限验证决策树

## 概述

Tool 是 Kode 系统中的核心抽象,定义了所有工具必须实现的标准契约。工具是可执行操作的基本单元,每个工具都遵循统一的接口规范。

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

## ToolUseContext

工具调用上下文,传递给工具的 `call` 方法:

```typescript
export interface ToolUseContext {
  messageId: string | undefined          // 关联的消息 ID
  agentId?: string                       // 代理 ID
  safeMode?: boolean                     // 是否安全模式
  abortController: AbortController       // 中断控制器
  readFileTimestamps: { [filePath: string]: number }  // 文件时间戳缓存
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

## 属性说明

| 属性 | 类型 | 必需 | 描述 |
|------|------|------|------|
| `name` | `string` | 是 | 工具的唯一标识符,用于调用和显示 |
| `description` | `string \| function` | 否 | 工具功能描述,可以是同步字符串或异步函数 |
| `inputSchema` | `ZodObject` | 是 | 使用 Zod 定义的输入参数验证 schema |
| `inputJSONSchema` | `Record` | 否 | 输入参数的 JSON Schema 表示 |
| `call` | `AsyncGenerator` | 是 | 工具执行方法,返回异步生成器 |
| `isEnabled` | `function` | 是 | 检查工具是否启用 |
| `isReadOnly` | `function` | 是 | 检查工具是否只读(不修改系统状态) |
| `isConcurrencySafe` | `function` | 是 | 检查工具是否可以并发执行 |
| `needsPermissions` | `function` | 是 | 检查工具执行是否需要用户权限 |
| `cachedDescription` | `string` | 否 | 缓存的描述,用于同步访问 |

## 核心方法

### call(input, context)

工具的核心执行方法。

**参数**:
- `input`: 验证后的输入参数 (从 `inputSchema` 解析)
- `context`: 工具调用上下文

**返回**: `AsyncGenerator` - 异步生成器,产生两种类型的事件:
- `{ type: 'result', data, resultForAssistant }` - 最终结果
- `{ type: 'progress', content, ... }` - 进度更新

**示例**:
```typescript
async function* call(input, context) {
  yield { type: 'progress', content: '正在处理...' }
  const result = await doWork(input)
  yield { type: 'result', data: result }
}
```

### prompt(options)

获取工具的系统提示词,用于 AI 理解工具用途。

**参数**:
- `options.safeMode?: boolean` - 是否安全模式

**返回**: `Promise<string>` - 工具提示词

## 验证规则

1. **名称唯一性**: `name` 必须在所有工具中唯一
2. **Schema 要求**: `inputSchema` 必须是 Zod 对象
3. **返回类型**: `call` 方法必须返回 `AsyncGenerator`
4. **权限检查**: 如果工具修改文件或执行命令,`needsPermissions` 必须返回 `true`

## 工具实例

项目中的具体工具实现位于 `src/tools/` 目录:

| 工具名称 | 目录 | 功能 |
|---------|------|------|
| **FileReadTool** | `tools/FileReadTool/` | 读取文件内容 |
| **WriteTool** | `tools/WriteTool/` | 写入文件 |
| **EditTool** | `tools/EditTool/` | 编辑文件(字符串替换) |
| **BashTool** | `tools/BashTool/` | 执行 Bash 命令 |
| **GrepTool** | `tools/GrepTool/` | 搜索代码内容 |
| **GlobTool** | `tools/GlobTool/` | 文件模式匹配 |
| **TaskTool** | `tools/TaskTool/` | 任务编排和子代理管理 |
| **ArchitectTool** | `tools/ArchitectTool/` | 架构规划 |
| **MemoryReadTool** | `tools/MemoryReadTool/` | 读取持久化内存 |
| **MemoryWriteTool** | `tools/MemoryWriteTool/` | 写入持久化内存 |
| **AskUserQuestionTool** | `tools/AskUserQuestionTool/` | 向用户提问 |

## 模块层 - Tool 类图

```mermaid
classDiagram
    class Tool {
        <<interface>>
        +string name
        +string|function description
        +ZodObject inputSchema
        +Record inputJSONSchema
        +string cachedDescription
        +prompt(options?) Promise~string~
        +userFacingName() string
        +isEnabled() Promise~boolean~
        +isReadOnly() boolean
        +isConcurrencySafe() boolean
        +needsPermissions(input?) boolean
        +validateInput(input, context) Promise~ValidationResult~
        +renderResultForAssistant(output) string
        +renderToolUseMessage(input, options) string
        +call(input, context) AsyncGenerator
    }

    class ToolUseContext {
        +string messageId
        +string agentId
        +boolean safeMode
        +AbortController abortController
        +Record readFileTimestamps
        +Options options
        +ResponseState responseState
    }

    class ValidationResult {
        +boolean valid
        +string error
    }

    class ToolResult {
        +string type
        +any data
        +string resultForAssistant
    }

    class ProgressEvent {
        +string type
        +any content
        +NormalizedMessage[] normalizedMessages
        +Tool[] tools
    }

    Tool --> ToolUseContext : 使用
    Tool --> ValidationResult : 返回
    Tool --> ToolResult : 产生
    Tool --> ProgressEvent : 产生
    ToolUseContext --> AbortController : 包含
```

**说明**:
- `Tool` 是核心接口,定义所有工具必须实现的方法
- `ToolUseContext` 提供工具调用时的上下文信息
- `call` 方法返回异步生成器,可产生 `ToolResult` 或 `ProgressEvent`

## 实体转换关系

```mermaid
graph LR
    ToolUseBlock[ToolUseBlock] -->|调用| Tool[Tool]
    Tool -->|需要| Permission[Permission检查]
    Permission -->|批准| ToolCall[Tool.call]
    ToolCall -->|返回| ToolResult[ToolResult]
    ToolResult -->|更新| ProgressMessage[ProgressMessage]
    ToolResult -->|转换为| UserMessage[UserMessage]
```

### 转换说明

1. **ToolUseBlock → Tool**: AI 决定调用工具,生成 ToolUseBlock
2. **Tool → Permission**: 工具执行前需要权限检查
3. **Permission → Tool.call**: 权限批准后执行工具
4. **Tool.call → ToolResult**: 工具返回执行结果
5. **ToolResult → ProgressMessage**: 长时间操作产生进度更新
6. **ToolResult → UserMessage**: 最终结果转换为用户消息

## 关系

```mermaid
graph LR
    ToolUseBlock[ToolUseBlock] -->|调用| Tool[Tool]
    Tool -->|需要| Permission[Permission检查]
    Tool -->|返回| ToolResult[ToolResult]
    ToolResult -->|更新| ProgressMessage[ProgressMessage]
    Agent[Agent] -->|配置| Tool
```

## 状态转换

Tool 是无状态的,每次调用都是独立的。但可以通过 `ToolUseContext.readFileTimestamps` 跟踪文件变化。

## 使用场景

1. **文件操作**: FileReadTool、WriteTool、EditTool
2. **代码搜索**: GrepTool、GlobTool
3. **命令执行**: BashTool
4. **任务编排**: TaskTool 启动子代理
5. **用户交互**: AskUserQuestionTool

## 相关文档

- [Permission 实体](./permission.md) - 权限检查流程
- [Message 实体](./message.md) - 消息类型和 ToolUseBlock
- [Agent 实体](./agent.md) - 代理工具配置
- [消息流转流程](../workflows/message-flow.md) - 工具调用时序

## 源文件链接

- [src/Tool.ts](../../src/Tool.ts) - 工具接口定义

# Message (消息) 实体文档

**源文件**: `src/query.ts`
**最后更新**: 2025-12-29

## 导航 (Navigation)

### 分形层次导航
- [↑ 概览层: 架构概览](../overview.md) - 查看系统整体架构
- [↑ 概览层: 领域模型总览](../domain-models.md) - 查看所有核心实体
- [→ 模块层: 其他实体](../domain-models.md#实体文档) - 浏览其他实体文档
- [→ 细节层: 源文件](../../src/query.ts) - 查看代码实现

### 相关实体
- [Tool 实体](./tool.md) - 工具接口和执行
- [Context 实体](./context.md) - 项目上下文
- [Permission 实体](./permission.md) - 权限检查

### 相关流程
- [消息流转流程](../workflows/message-flow.md) - 详细时序图
- [权限检查流程](../workflows/permission-check.md) - 权限验证

## 概述

Message 是 REPL 与 LLM 之间通信的核心载体。Kode 定义了三种消息类型:UserMessage(用户消息)、AssistantMessage(AI 助手消息)和 ProgressMessage(进度消息)。

## 消息类型

### UserMessage (用户消息)

```typescript
export type UserMessage = {
  message: MessageParam           // 原始消息内容
  type: 'user'                    // 类型标识
  uuid: UUID                      // 唯一标识符
  toolUseResult?: FullToolUseResult  // 工具执行结果(可选)
  options?: {
    isKodingRequest?: boolean     // 是否 Koding 请求
    kodingContext?: string        // Koding 上下文
    isCustomCommand?: boolean     // 是否自定义命令
    commandName?: string          // 命令名称
    commandArgs?: string          // 命令参数
  }
}
```

**用途**: 表示用户的输入,包含原始消息内容和可选的工具执行结果。

### AssistantMessage (助手消息)

```typescript
export type AssistantMessage = {
  costUSD: number                 // 成本(美元)
  durationMs: number              // 执行时长(毫秒)
  message: APIAssistantMessage    // API 返回的消息
  type: 'assistant'               // 类型标识
  uuid: UUID                      // 唯一标识符
  isApiErrorMessage?: boolean     // 是否 API 错误消息
  responseId?: string             // GPT-5 Responses API 状态
}
```

**用途**: 表示 AI 助手的响应,包含成本、时长和消息内容。消息中可能包含 `ToolUseBlock`,指示需要调用工具。

### ProgressMessage (进度消息)

```typescript
export type ProgressMessage = {
  content: AssistantMessage       // 进度内容
  normalizedMessages: NormalizedMessage[]  // 标准化消息列表
  siblingToolUseIDs: Set<string>  // 关联的工具调用 ID
  tools: Tool[]                   // 可用工具列表
  toolUseID: string               // 关联的工具调用 ID
  type: 'progress'                // 类型标识
  uuid: UUID                      // 唯一标识符
}
```

**用途**: 表示长时间运行操作的进度更新,关联到特定的 `ToolUseBlock`。

## 模块层 - Message 类型层次结构

```mermaid
classDiagram
    class Message {
        <<abstract>>
        +string type
        +UUID uuid
    }

    class UserMessage {
        +string type = 'user'
        +UUID uuid
        +MessageParam message
        +FullToolUseResult toolUseResult
        +Options options
    }

    class AssistantMessage {
        +string type = 'assistant'
        +UUID uuid
        +number costUSD
        +number durationMs
        +APIAssistantMessage message
        +boolean isApiErrorMessage
        +string responseId
    }

    class ProgressMessage {
        +string type = 'progress'
        +UUID uuid
        +AssistantMessage content
        +NormalizedMessage[] normalizedMessages
        +Set~string~ siblingToolUseIDs
        +Tool[] tools
        +string toolUseID
    }

    class MessageParam {
        +string role
        +string|Array content
    }

    class APIAssistantMessage {
        +string role
        +Array content
        +ToolUseBlock[] tool_use_blocks
    }

    class ToolUseBlock {
        +string id
        +string name
        +Record input
    }

    class FullToolUseResult {
        +string toolUseId
        +string content
        +boolean isError
    }

    class Options {
        +boolean isKodingRequest
        +string kodingContext
        +boolean isCustomCommand
        +string commandName
        +string commandArgs
    }

    Message <|-- UserMessage : 继承
    Message <|-- AssistantMessage : 继承
    Message <|-- ProgressMessage : 继承
    UserMessage --> MessageParam : 包含
    UserMessage --> FullToolUseResult : 可选包含
    UserMessage --> Options : 可选包含
    AssistantMessage --> APIAssistantMessage : 包含
    AssistantMessage --> ToolUseBlock : 可包含
    ProgressMessage --> AssistantMessage : 包含
    ProgressMessage --> Tool : 引用
    APIAssistantMessage --> ToolUseBlock : 包含
```

**说明**:
- `Message` 是抽象基类,定义所有消息的通用属性
- `UserMessage` 表示用户输入,可包含工具执行结果
- `AssistantMessage` 表示 AI 响应,可包含工具调用指令
- `ProgressMessage` 表示长时间操作的进度更新

## 消息流转

```mermaid
graph LR
    UserMessage[UserMessage<br/>用户消息] --> Query[query处理]
    Context[Context<br/>上下文] --> Query
    Query --> LLM[LLM API]
    LLM --> AssistantMessage[AssistantMessage<br/>助手消息]
    AssistantMessage -->|包含| ToolUseBlock[ToolUseBlock<br/>工具调用]
    ToolUseBlock --> Permission[Permission<br/>权限检查]
    Permission --> Tool[Tool.call]
    Tool --> ToolResult[ToolResult<br/>工具结果]
    ToolResult -.可选.-> ProgressMessage[ProgressMessage<br/>进度消息]
    ToolResult --> FinalMessage[最终AssistantMessage]
```

## ToolUseBlock

`ToolUseBlock` 是 `AssistantMessage` 中包含的工具调用指令:

```typescript
interface ToolUseBlock {
  id: string                      // 工具调用 ID
  name: string                    // 工具名称
  input: Record<string, unknown>  // 工具输入参数
}
```

**示例**:
```json
{
  "id": "toolu_01A1B2C3",
  "name": "FileReadTool",
  "input": { "file_path": "/path/to/file.ts" }
}
```

## ToolResult

工具执行后返回的结果:

```typescript
type ToolResult = {
  toolUseId: string               // 关联的工具调用 ID
  content: string                 // 结果内容
  isError?: boolean               // 是否错误
}
```

## 消息生命周期

```mermaid
stateDiagram-v2
    [*] --> 用户输入: 用户在 REPL 输入

    用户输入 --> UserMessage: createUserMessage()
    UserMessage --> 查询处理: query() 调用

    查询处理 --> 添加上下文: getContext()
    添加上下文 --> LLM 请求: queryLLM()

    LLM 请求 --> AssistantMessage: AI 响应

    AssistantMessage --> 检查工具调用: content 中有 tool_use?

    检查工具调用 --> 无工具调用: 没有 ToolUseBlock
    检查工具调用 --> 有工具调用: 包含 ToolUseBlock

    无工具调用 --> [*]: 返回最终响应

    有工具调用 --> 权限检查: hasPermissionsToUseTool()

    权限检查 --> 权限批准: 用户批准 / 已授权
    权限检查 --> 权限拒绝: 用户拒绝 / 未授权

    权限拒绝 --> 错误消息: 创建 tool_result (is_error)
    错误消息 --> LLM 请求: 递归 query()

    权限批准 --> 工具执行: Tool.call()

    工具执行 --> 产生进度: result.type === 'progress'
    工具执行 --> 工具完成: result.type === 'result'

    产生进度 --> ProgressMessage: createProgressMessage()
    ProgressMessage --> 工具执行: 继续执行

    工具完成 --> ToolResult: createUserMessage(含 tool_result)
    ToolResult --> 查询处理: 递归 query()

    查询处理 --> AssistantMessage: 下一轮响应
    AssistantMessage --> [*]: 对话完成

    note right of 用户输入
        开始: 用户输入文本
    end note

    note right of 权限检查
        分支点: 批准或拒绝
        影响后续流程
    end note

    note right of 工具执行
        可能产生多个
        ProgressMessage
    end note
```

## 验证规则

1. **UUID 要求**: 每个消息必须有唯一的 UUID
2. **成本跟踪**: `AssistantMessage` 必须包含 `costUSD` 和 `durationMs`
3. **类型标识**: 每个消息必须有明确的 `type` 字段
4. **工具关联**: `ProgressMessage` 必须关联到 `toolUseID`

## 使用场景

### 场景 1: 正常对话

```
UserMessage → AssistantMessage
```

简单对话,不涉及工具调用。

### 场景 2: 单次工具调用

```
UserMessage → AssistantMessage (含 ToolUseBlock)
           → ToolResult
           → AssistantMessage (最终响应)
```

AI 调用一次工具并返回结果。

### 场景 3: 多次工具调用

```
UserMessage → AssistantMessage (含多个 ToolUseBlock)
           → ToolResult (工具1)
           → ToolResult (工具2)
           → ...
           → AssistantMessage (最终响应)
```

AI 顺序或并行调用多个工具。

### 场景 4: 带进度的工具调用

```
UserMessage → AssistantMessage (含 ToolUseBlock)
           → ProgressMessage (进度更新 1)
           → ProgressMessage (进度更新 2)
           → ...
           → ToolResult (最终结果)
           → AssistantMessage (最终响应)
```

长时间运行的工具产生中间进度更新。

## 关系

```mermaid
graph TB
    UserMessage[UserMessage] -->|flows_to| AssistantMessage[AssistantMessage]
    AssistantMessage -->|contains| ToolUseBlock[ToolUseBlock]
    ToolUseBlock -->|produces| ToolResult[ToolResult]
    ToolResult -->|updates| ProgressMessage[ProgressMessage]
    ProgressMessage -->|continues| AssistantMessage
    Context[Context] -->|included_in| UserMessage
```

## 相关函数

### createUserMessage(message, options?)

创建用户消息。

### createAssistantMessage(message, costUSD, durationMs)

创建助手消息。

### createProgressMessage(content, toolUseID, ...)

创建进度消息。

### normalizeMessagesForAPI(messages)

标准化消息列表用于 API 调用。

## 相关文档

- [Tool 实体](./tool.md) - 工具接口和执行
- [Context 实体](./context.md) - 项目上下文
- [消息流转流程](../workflows/message-flow.md) - 详细时序图
- [权限检查流程](../workflows/permission-check.md) - 权限验证

## 源文件链接

- [src/query.ts](../../src/query.ts) - 消息类型定义和 query 函数
- [src/messages.ts](../../src/messages.ts) - 消息工具函数

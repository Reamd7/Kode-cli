# 消息流转流程文档

**最后更新**: 2025-12-29

## 导航 (Navigation)

### 分形层次导航
- [↑ 概览层: 架构概览](../overview.md) - 查看系统整体架构
- [↑ 概览层: 领域模型总览](../domain-models.md) - 查看所有核心实体
- [→ 模块层: 其他流程](../README.md#流程文档-workflows) - 浏览其他流程文档
- [→ 模块层: 实体文档](../entities/) - 查看实体详细文档

### 相关实体
- [Message 实体](../entities/message.md) - 消息类型定义
- [Tool 实体](../entities/tool.md) - 工具接口
- [Permission 实体](../entities/permission.md) - 权限检查
- [Context 实体](../entities/context.md) - 项目上下文

### 相关流程
- [权限检查流程](./permission-check.md) - 权限验证决策树
- [Agent 加载流程](./agent-loading.md) - 代理加载流程

## 概述

本文档详细描述了 Kode 系统中消息的流转过程,从用户输入到 AI 响应的完整生命周期。

## 消息流转序列图

```mermaid
sequenceDiagram
    autonumber
    participant User as 用户
    participant REPL as REPL
    participant Query as query()
    participant LLM as LLM API
    participant Permission as 权限检查
    participant Tool as 工具

    User->>REPL: 输入消息
    REPL->>Query: UserMessage
    Query->>Query: 格式化系统提示词
    Query->>LLM: 发送请求 (消息 + 系统提示词)

    LLM-->>Query: AssistantMessage

    alt AI 决定调用工具
        AssistantMessage->>Query: 包含 ToolUseBlock
        Query->>Permission: hasPermissionsToUseTool()

        alt 安全命令/已授权
            Permission-->>Query: 批准
            Query->>Tool: Tool.call(input, context)

            alt 长时间运行工具
                Tool-->>Query: ProgressMessage (进度更新)
                Query-->>REPL: 显示进度
                Tool-->>Query: 更多 ProgressMessage
            end

            Tool-->>Query: ToolResult
            Query->>Query: 创建 UserMessage (含 ToolResult)
            Query->>LLM: 递归 query()
            LLM-->>Query: AssistantMessage (最终)
        else 用户未授权
            Permission-->>Query: 请求用户批准
            User->>Permission: 批准/拒绝

            alt 用户批准
                Permission->>Permission: savePermission()
                Permission-->>Query: 批准
                Query->>Tool: Tool.call(input, context)
                Tool-->>Query: ToolResult
                Query->>Query: 创建 UserMessage (含 ToolResult)
                Query->>LLM: 递归 query()
                LLM-->>Query: AssistantMessage (最终)
            else 用户拒绝
                Permission-->>Query: 拒绝
                Query->>Query: 创建错误 ToolResult
                Query->>LLM: 发送请求 (含错误)
                LLM-->>Query: AssistantMessage
            end
        end
    else AI 不调用工具
        Query-->>REPL: 返回 AssistantMessage
    end

    Query-->>REPL: 最终 AssistantMessage
    REPL-->>User: 显示结果
```

### 序列图说明

**参与者**:
- **用户**: 在 REPL 中输入命令和消息
- **REPL**: 交互式终端界面,处理用户输入和结果显示
- **query()**: 消息查询处理函数,协调整个流转过程
- **LLM API**: Claude/OpenAI 等 AI 模型接口
- **权限检查**: 验证工具调用权限的系统
- **工具**: 被调用的具体工具 (FileRead, Bash 等)

**关键步骤**:
1. 用户输入消息到 REPL
2. REPL 调用 query() 处理消息
3. query() 格式化系统提示词并发送到 LLM
4. LLM 返回 AssistantMessage,可能包含 ToolUseBlock
5. 如果包含工具调用,检查权限
6. 权限通过后执行工具,可选产生进度更新
7. 工具结果封装为 UserMessage 并递归调用 query()
8. 最终 AssistantMessage 返回给用户显示

## 消息流转状态机

```mermaid
stateDiagram-v2
    [*] --> UserMessage: 用户输入
    UserMessage --> QueryProcessing: query() 调用

    QueryProcessing --> AddContext: 添加项目上下文
    AddContext --> LLMRequest: 发送到 LLM

    LLMRequest --> AssistantMessage: AI 响应
    AssistantMessage --> CheckToolUse: 检查是否有工具调用

    CheckToolUse --> NoToolUse: 无工具调用
    CheckToolUse --> HasToolUse: 包含 ToolUseBlock

    NoToolUse --> [*]: 返回结果

    HasToolUse --> PermissionCheck: 检查权限
    PermissionCheck --> PermissionDenied: 用户拒绝
    PermissionCheck --> PermissionApproved: 用户批准

    PermissionDenied --> ErrorMessage: 创建错误消息
    ErrorMessage --> LLMRequest: 重新发送请求

    PermissionApproved --> ToolExecution: 执行工具
    ToolExecution --> ProgressUpdate: 进度更新 (可选)
    ProgressUpdate --> ToolExecution: 继续
    ToolExecution --> ToolResult: 工具完成
    ToolResult --> CreateUserMessage: 创建 UserMessage
    CreateUserMessage --> QueryProcessing: 递归 query()
```

## 详细步骤

### 1. 用户输入阶段

```typescript
// 用户在 REPL 中输入
UserInput: "帮我读取 package.json"

// 创建 UserMessage
const userMessage: UserMessage = {
  message: { role: 'user', content: '帮我读取 package.json' },
  type: 'user',
  uuid: generateUUID(),
}
```

### 2. 上下文注入阶段

```typescript
// 获取项目上下文
const context = await getContext()
// 返回: { gitStatus, directoryStructure, codeStyle, readme, ... }

// 格式化系统提示词
const fullSystemPrompt = formatSystemPromptWithContext(
  systemPrompt,
  context,
  agentId
)
```

### 3. LLM 请求阶段

```typescript
// 调用 LLM API
const assistantMessage = await queryLLM(
  normalizeMessagesForAPI(messages),
  fullSystemPrompt,
  maxThinkingTokens,
  tools,
  abortSignal
)
```

### 4. 工具调用检测

```typescript
// 检查 AssistantMessage 是否包含 ToolUseBlock
const toolUseMessages = assistantMessage.message.content.filter(
  content => content.type === 'tool_use'
)

if (toolUseMessages.length > 0) {
  // 需要执行工具
}
```

### 5. 权限检查阶段

```typescript
// 检查工具权限
const permissionResult = await canUseTool(
  tool,
  input,
  context,
  assistantMessage
)

if (!permissionResult.result) {
  // 权限被拒绝,返回错误
  yield createUserMessage([{
    type: 'tool_result',
    content: permissionResult.message,
    is_error: true,
    tool_use_id: toolUse.id
  }])
  return
}
```

### 6. 工具执行阶段

```typescript
// 执行工具
const generator = tool.call(input, context)

// 处理工具返回的生成器
for await (const result of generator) {
  if (result.type === 'progress') {
    // 产生进度更新
    yield createProgressMessage(...)
  } else if (result.type === 'result') {
    // 产生最终结果
    yield createUserMessage([{
      type: 'tool_result',
      content: result.data,
      tool_use_id: toolUse.id
    }])
  }
}
```

### 7. 递归查询

```typescript
// 将工具结果添加到消息历史,然后递归调用 query
yield* query(
  [...messages, assistantMessage, toolResultMessage],
  systemPrompt,
  context,
  canUseTool,
  toolUseContext
)
```

## 关键数据结构

### UserMessage

```typescript
type UserMessage = {
  message: MessageParam           // 原始消息内容
  type: 'user'
  uuid: UUID
  toolUseResult?: FullToolUseResult  // 工具执行结果
}
```

### AssistantMessage

```typescript
type AssistantMessage = {
  costUSD: number
  durationMs: number
  message: APIAssistantMessage    // 可能包含 ToolUseBlock
  type: 'assistant'
  uuid: UUID
}
```

### ToolUseBlock

```typescript
type ToolUseBlock = {
  id: string                      // 工具调用 ID
  name: string                    // 工具名称
  input: Record<string, unknown>  // 工具输入
}
```

## 并发与串行执行

### 并发执行

当所有工具都是只读时,可以并发执行以提高性能:

```typescript
if (toolUseMessages.every(msg => isReadOnlyTool(msg.name))) {
  // 并发执行
  yield* runToolsConcurrently(toolUseMessages, ...)
}
```

```mermaid
graph LR
    A[AssistantMessage] --> B[Tool1 并发]
    A --> C[Tool2 并发]
    A --> D[Tool3 并发]
    B --> E[收集结果]
    C --> E
    D --> E
    E --> F[递归查询]
```

### 串行执行

当任何工具不是只读时,必须串行执行:

```typescript
else {
  // 串行执行
  yield* runToolsSerially(toolUseMessages, ...)
}
```

```mermaid
graph LR
    A[AssistantMessage] --> B[Tool1]
    B --> C[Tool2]
    C --> D[Tool3]
    D --> E[递归查询]
```

## 错误处理

### 工具不存在

```typescript
if (!tool) {
  yield createUserMessage([{
    type: 'tool_result',
    content: `Error: No such tool available: ${toolName}`,
    is_error: true,
    tool_use_id: toolUse.id
  }])
}
```

### 输入验证失败

```typescript
const isValidInput = tool.inputSchema.safeParse(input)
if (!isValidInput.success) {
  yield createUserMessage([{
    type: 'tool_result',
    content: `InputValidationError: ${isValidInput.error.message}`,
    is_error: true,
    tool_use_id: toolUseID
  }])
}
```

### 权限被拒绝

```typescript
if (permissionResult.result === false) {
  yield createUserMessage([{
    type: 'tool_result',
    content: permissionResult.message,
    is_error: true,
    tool_use_id: toolUseID
  }])
}
```

## 相关文档

- [Message 实体](../entities/message.md) - 消息类型定义
- [Tool 实体](../entities/tool.md) - 工具接口
- [Permission 实体](../entities/permission.md) - 权限检查
- [权限检查流程](./permission-check.md) - 权限验证详细流程

## 源文件链接

- [src/query.ts](../../src/query.ts) - 消息处理核心逻辑

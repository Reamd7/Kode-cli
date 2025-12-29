# Message Entity Contract

**Entity**: Message (消息)
**Source File**: `src/query.ts`
**Generated**: 2025-12-29

## 类型定义

```typescript
// 用户消息
export type UserMessage = {
  message: MessageParam
  type: 'user'
  uuid: UUID
  toolUseResult?: FullToolUseResult
  options?: {
    isKodingRequest?: boolean
    kodingContext?: string
    isCustomCommand?: boolean
    commandName?: string
    commandArgs?: string
  }
}

// AI 助手消息
export type AssistantMessage = {
  costUSD: number
  durationMs: number
  message: APIAssistantMessage
  type: 'assistant'
  uuid: UUID
  isApiErrorMessage?: boolean
  responseId?: string
}

// 进度消息
export type ProgressMessage = {
  content: AssistantMessage
  normalizedMessages: NormalizedMessage[]
  siblingToolUseIDs: Set<string>
  tools: Tool[]
  toolUseID: string
  type: 'progress'
  uuid: UUID
}
```

## 消息流转

```
UserMessage → query() → AssistantMessage
                      ↓
                 ToolUseBlock
                      ↓
                 Tool.call()
                      ↓
                 ToolResult
                      ↓
            ProgressMessage (可选)
                      ↓
                 AssistantMessage (最终)
```

## 验证规则

1. **UUID 要求**: 每个消息必须有唯一的 UUID
2. **成本跟踪**: AssistantMessage 必须包含 `costUSD` 和 `durationMs`
3. **类型标识**: 每个消息必须有明确的 `type` 字段
4. **工具关联**: ProgressMessage 必须关联到 `toolUseID`

## 关键约束

- UserMessage 和 AssistantMessage 必须成对出现
- ToolUseBlock 必须包含在 AssistantMessage 中
- ProgressMessage 只能用于长时间运行的操作

## 使用场景

1. **正常对话**: UserMessage → AssistantMessage
2. **工具使用**: UserMessage → AssistantMessage (含 ToolUseBlock) → ToolResult
3. **进度更新**: UserMessage → AssistantMessage (含 ToolUseBlock) → ProgressMessage → AssistantMessage

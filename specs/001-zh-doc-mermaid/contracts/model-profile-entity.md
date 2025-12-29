# ModelProfile/ModelManager Entity Contract

**Entity**: ModelProfile / ModelManager (模型配置/管理)
**Source File**: `src/utils/model.ts`
**Generated**: 2025-12-29

## ModelProfile 接口

```typescript
export interface ModelProfile {
  // 模型名称 (如 "claude-sonnet-4-20250514")
  modelName: string

  // 提供商 (anthropic, openai, etc.)
  provider: string

  // API 密钥
  apiKey: string

  // 是否激活
  isActive: boolean

  // API 端点 (可选)
  baseURL?: string

  // 上下文窗口大小 (可选)
  maxTokens?: number
}
```

## ModelManager 类

```typescript
export class ModelManager {
  constructor(config: any)

  // 获取当前终端模型
  getCurrentModel(): string | null

  // 获取主代理模型
  getMainAgentModel(): string | null

  // 获取任务工具模型
  getTaskToolModel(): string | null

  // 查找模型配置
  findModelProfile(modelName: string): ModelProfile | undefined
}
```

## 模型指针 (Model Pointers)

```typescript
type ModelPointerType = 'main' | 'task' | 'reasoning' | 'quick'

interface ModelPointers {
  main?: string      // 默认主对话模型
  task?: string      // TaskTool 默认模型
  reasoning?: string // 推理模型
  quick?: string     // 快速响应模型
}
```

## 配置示例

```json
{
  "modelProfiles": [
    {
      "modelName": "claude-sonnet-4-20250514",
      "provider": "anthropic",
      "apiKey": "sk-ant-...",
      "isActive": true
    }
  ],
  "modelPointers": {
    "main": "claude-sonnet-4-20250514",
    "task": "claude-sonnet-4-20250514"
  }
}
```

## 验证规则

1. **指针有效性**: 每个指针必须指向存在的 ModelProfile
2. **激活模型**: 至少有一个 `isActive: true` 的配置
3. **唯一性**: `modelName` 在配置中必须唯一

## 关键约束

- 模型切换在运行时进行,无需重启
- 配置存储在 `~/.kode.json` 中
- 不支持配置热加载 (需要重启 REPL)

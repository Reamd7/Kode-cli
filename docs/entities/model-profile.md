# ModelProfile / ModelManager (模型配置/管理) 实体文档

**源文件**: `src/utils/model.ts`
**最后更新**: 2025-12-29

## 导航 (Navigation)

### 分形层次导航
- [↑ 概览层: 架构概览](../overview.md) - 查看系统整体架构
- [↑ 概览层: 领域模型总览](../domain-models.md) - 查看所有核心实体
- [→ 模块层: 其他实体](../domain-models.md#实体文档) - 浏览其他实体文档
- [→ 细节层: 源文件](../../src/utils/model.ts) - 查看代码实现

### 相关实体
- [Agent 实体](./agent.md) - 代理模型配置
- [Tool 实体](./tool.md) - 工具接口

### 相关流程
- [Agent 加载流程](../workflows/agent-loading.md) - 模型选择和加载

## 概述

ModelManager 管理多个 AI 模型的配置和切换,支持不同用途使用不同模型。通过模型指针 (model pointers) 可以为不同场景指定默认模型。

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

模型指针为不同用途指定默认模型:

```typescript
type ModelPointerType = 'main' | 'task' | 'reasoning' | 'quick'

interface ModelPointers {
  main?: string      // 默认主对话模型
  task?: string      // TaskTool 默认模型
  reasoning?: string // 推理模型
  quick?: string     // 快速响应模型
}
```

### 指针用途

| 指针 | 用途 | 默认值 |
|------|------|--------|
| `main` | REPL 主对话模型 | 第一个激活的模型 |
| `task` | TaskTool 子代理模型 | 继承 main |
| `reasoning` | 复杂推理任务模型 | 继承 main |
| `quick` | 快速响应模型 | 继承 main |

## 模块层 - Model 配置架构

```mermaid
classDiagram
    class ModelProfile {
        +string modelName
        +string provider
        +string apiKey
        +boolean isActive
        +string baseURL
        +number maxTokens
    }

    class ModelManager {
        +ModelProfile[] profiles
        +ModelPointers pointers
        +getCurrentModel() string
        +getMainAgentModel() string
        +getTaskToolModel() string
        +findModelProfile(name) ModelProfile
        -resolvePointer(pointer) string
    }

    class ModelPointers {
        +string main
        +string task
        +string reasoning
        +string quick
    }

    class ModelPointerType {
        <<enumeration>>
        MAIN
        TASK
        REASONING
        QUICK
    }

    class Provider {
        <<enumeration>>
        ANTHROPIC
        OPENAI
        OPENAI_COMPATIBLE
    }

    ModelManager --> ModelProfile : 管理
    ModelManager --> ModelPointers : 包含
    ModelPointers --> ModelPointerType : 定义
    ModelProfile --> Provider : 使用
    TaskTool --> ModelManager : 使用
    Command --> ModelManager : 修改
    Agent --> ModelManager : 可选覆盖
```

**说明**:
- `ModelProfile` 定义单个模型的完整配置
- `ModelManager` 管理多个模型配置和模型指针
- `ModelPointers` 为不同场景指定默认模型
- `Provider` 枚举支持的 AI 提供商类型

## 配置示例

```json
{
  "modelProfiles": [
    {
      "modelName": "claude-sonnet-4-20250514",
      "provider": "anthropic",
      "apiKey": "sk-ant-xxx",
      "isActive": true
    },
    {
      "modelName": "claude-opus-4-20250514",
      "provider": "anthropic",
      "apiKey": "sk-ant-yyy",
      "isActive": true
    },
    {
      "modelName": "gpt-4o",
      "provider": "openai",
      "apiKey": "sk-openai-zzz",
      "isActive": true
    }
  ],
  "modelPointers": {
    "main": "claude-sonnet-4-20250514",
    "task": "claude-sonnet-4-20250514",
    "reasoning": "claude-opus-4-20250514",
    "quick": "gpt-4o"
  }
}
```

## 配置存储位置

| 配置类型 | 路径 | 优先级 |
|---------|------|--------|
| 全局配置 | `~/.kode.json` | 低 |
| 项目配置 | `./.kode.json` | 高 |

项目配置覆盖全局配置。

## 模型切换流程

```mermaid
graph TB
    User[用户输入 /model] --> Command[/model 命令]
    Command --> ModelManager[ModelManager]
    ModelManager --> Display[显示可用模型列表]
    Display --> User
    User -->|选择模型| Command
    Command --> Update[更新 main 指针]
    Update --> Save[保存配置]
    Save --> REPL[REPL 使用新模型]
```

## 模型选择逻辑

```typescript
// 1. 明确指定模型
query({ model: "claude-opus-4-20250514" })

// 2. 使用模型指针
query({ model: "reasoning" })  // 使用 reasoning 指针指向的模型

// 3. 默认使用 main 指针
query()
```

## 验证规则

1. **指针有效性**: 每个指针必须指向存在的 `ModelProfile`
2. **激活模型**: 至少有一个 `isActive: true` 的配置
3. **唯一性**: `modelName` 在配置中必须唯一

## 关系

```mermaid
graph LR
    ModelManager[ModelManager] -->|管理| ModelProfile[ModelProfile]
    ModelManager -->|提供| TaskTool[TaskTool]
    Command[Command] -->|修改| ModelManager
    Agent[Agent] -->|可选覆盖| ModelManager
```

## 支持的提供商

| 提供商 | provider 值 | 示例模型 |
|--------|------------|----------|
| Anthropic | `anthropic` | claude-sonnet-4-20250514, claude-opus-4-20250514 |
| OpenAI | `openai` | gpt-4o, gpt-4-turbo |
| OpenAI 兼容 | `openai-compatible` | 各种兼容 API |

## 使用场景

### 场景 1: 日常开发

使用快速且经济的模型:
```json
{
  "modelPointers": {
    "main": "claude-sonnet-4-20250514"
  }
}
```

### 场景 2: 复杂推理

使用强大的推理模型:
```json
{
  "modelPointers": {
    "main": "claude-sonnet-4-20250514",
    "reasoning": "claude-opus-4-20250514"
  }
}
```

### 场景 3: 成本优化

不同用途使用不同成本的模型:
```json
{
  "modelPointers": {
    "main": "claude-sonnet-4-20250514",
    "task": "claude-haiku-4-20250514",
    "quick": "gpt-4o-mini"
  }
}
```

## 相关命令

| 命令 | 功能 |
|------|------|
| `/model` | 切换当前对话模型 |
| `/config` | 打开配置面板编辑模型 |

## 相关文档

- [Agent 实体](./agent.md) - 代理模型覆盖
- [Command 实体](./command.md) - 命令系统
- [术语表](../glossary.md) - 模型相关术语

## 源文件链接

- [src/utils/model.ts](../../src/utils/model.ts) - 模型管理器实现
- [src/commands/model.tsx](../../src/commands/model.tsx) - /model 命令实现

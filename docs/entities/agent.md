# Agent (代理) 实体文档

**源文件**: `src/utils/agentLoader.ts`
**最后更新**: 2025-12-29

## 导航 (Navigation)

### 分形层次导航
- [↑ 概览层: 架构概览](../overview.md) - 查看系统整体架构
- [↑ 概览层: 领域模型总览](../domain-models.md) - 查看所有核心实体
- [→ 模块层: 其他实体](../domain-models.md#实体文档) - 浏览其他实体文档
- [→ 细节层: 源文件](../../src/utils/agentLoader.ts) - 查看代码实现

### 相关实体
- [ModelProfile 实体](./model-profile.md) - 模型配置和指针
- [Tool 实体](./tool.md) - 工具接口
- [Command 实体](./command.md) - 命令系统

### 相关流程
- [Agent 加载流程](../workflows/agent-loading.md) - 详细加载流程
- [消息流转流程](../workflows/message-flow.md) - 代理调用时序

## 概述

Agent 是具有特定用途和工具配置的 AI 助手,用于处理特定类型的任务。代理配置通过 Markdown 文件定义,支持 5 层优先级加载系统。

## AgentConfig 接口

```typescript
export interface AgentConfig {
  // 代理类型标识符 (用于 subagent_type 参数)
  agentType: string

  // 使用场景描述
  whenToUse: string

  // 工具权限列表 ('*' 表示所有工具)
  tools: string[] | '*'

  // 系统提示词内容
  systemPrompt: string

  // 配置来源
  location: 'built-in' | 'user' | 'project'

  // 可选: UI 颜色
  color?: string

  // 可选: 模型覆盖
  model_name?: string
}
```

## 5 层加载优先级

代理配置按以下优先级加载,高优先级覆盖低优先级:

```mermaid
graph TB
    P1[1. Built-in<br/>内置通用代理] -->|最低| P2[2. ~/.claude/agents/<br/>Claude Code 用户目录]
    P2 --> P3[3. ~/.kode/agents/<br/>Kode 用户目录]
    P3 --> P4[4. ./.claude/agents/<br/>Claude Code 项目目录]
    P4 -->|最高| P5[5. ./.kode/agents/<br/>Kode 项目目录]
```

**规则**: 后加载的代理配置会覆盖先加载的相同 `agentType`。

## 模块层 - Agent 配置结构

```mermaid
classDiagram
    class AgentConfig {
        +string agentType
        +string whenToUse
        +string[]|'*' tools
        +string systemPrompt
        +Location location
        +string color
        +string model_name
    }

    class Location {
        <<enumeration>>
        BUILT_IN
        USER
        PROJECT
    }

    class AgentLoader {
        +Map~string,AgentConfig[] cache
        +loadAgents() Promise~AgentConfig[]~
        -scanDirectory(path) Promise~AgentConfig[]~
        -parseAgentFile(path) AgentConfig
        -mergeAgents(agents) AgentConfig[]
    }

    class AgentDirectory {
        <<enumeration>>
        BUILT_IN
        CLAUDE_USER
        KODE_USER
        CLAUDE_PROJECT
        KODE_PROJECT
    }

    class TaskTool {
        +AgentConfig[] agents
        +invokeAgent(agentType, input)
    }

    AgentConfig --> Location : 包含
    AgentLoader --> AgentConfig : 加载
    AgentLoader --> AgentDirectory : 扫描
    AgentLoader --> LRUCache : 缓存
    TaskTool --> AgentConfig : 使用
```

**说明**:
- `AgentConfig` 定义代理的完整配置结构
- `Location` 枚举表示配置来源 (内置/用户/项目)
- `AgentLoader` 负责从 5 层目录加载和合并配置
- `TaskTool` 使用代理配置启动子代理

## 配置文件格式

代理配置使用 Markdown 文件 + YAML frontmatter:

```markdown
---
name: general-purpose
description: 通用代理,用于研究和多步骤任务
tools: "*"
color: blue
---

You are a general-purpose agent designed to help with complex tasks...

Your capabilities include:
- Code analysis and research
- Multi-step problem solving
- Cross-file pattern matching
```

**文件名**: `<agentType>.md` (如 `general-purpose.md`)

**必需字段**:
- `name`: 代理类型标识符
- `description`: 使用场景描述

**可选字段**:
- `tools`: 工具列表或 `'*'` (默认 `'*'`)
- `color`: UI 显示颜色
- `model_name`: 模型覆盖

## 加载流程

```mermaid
sequenceDiagram
    participant TaskTool
    participant AgentLoader
    participant FileSystem
    participant Cache

    TaskTool->>AgentLoader: 请求代理列表
    AgentLoader->>Cache: 检查 LRU 缓存
    alt 缓存命中
        Cache-->>AgentLoader: 返回缓存结果
        AgentLoader-->>TaskTool: 返回代理列表
    else 缓存未命中
        AgentLoader->>FileSystem: 扫描 5 个目录
        FileSystem-->>AgentLoader: 返回所有 .md 文件
        AgentLoader->>AgentLoader: 解析 YAML frontmatter
        AgentLoader->>AgentLoader: 合并配置(高优先级覆盖低)
        AgentLoader->>Cache: 存入 LRU 缓存
        AgentLoader-->>TaskTool: 返回代理列表
    end
```

## 内置代理

### general-purpose

通用代理,用于复杂研究和多步骤任务。

```typescript
const BUILTIN_GENERAL_PURPOSE: AgentConfig = {
  agentType: 'general-purpose',
  whenToUse: 'General-purpose agent for researching complex questions, searching code, and executing multi-step tasks.',
  tools: '*',
  systemPrompt: `You are a general-purpose agent...`,
  location: 'built-in'
}
```

## 工具权限

代理的工具权限通过 `tools` 字段配置:

| 配置 | 含义 | 示例 |
|------|------|------|
| `'*'` | 所有工具 | 可以调用任何工具 |
| `['FileRead', 'Grep']` | 白名单列表 | 只能调用指定的工具 |
| `['!Bash']` | 黑名单前缀 | 不能以 Bash 开头的工具 |

## 模型覆盖

代理可以使用特定的模型,覆盖默认配置:

```yaml
---
name: code-expert
model_name: "claude-opus-4-20250514"
---
```

## 验证规则

1. **必需字段**: `name` 和 `description` 不能为空
2. **工具列表**: `tools` 必须是数组或 `'*'`
3. **文件扩展名**: 必须是 `.md`
4. **唯一性**: 同一 `agentType` 在高优先级中覆盖低优先级

## 关系

```mermaid
graph LR
    TaskTool[TaskTool] -->|启动| Agent[Agent]
    ModelManager[ModelManager] -->|模型选择| Agent
    Agent -->|配置| Tool[Tool]
    AgentLoader[AgentLoader] -->|加载| Agent
```

## 使用场景

1. **代码搜索**: 使用受限工具权限的代理
2. **架构规划**: 专用于架构设计的代理
3. **文档生成**: 专用于文档编写的代理
4. **测试编写**: 专用于测试代码生成的代理

## 缓存策略

- **缓存类型**: LRU (Least Recently Used)
- **缓存键**: 目录扫描结果
- **失效**: 文件系统 watcher 检测变化时清除

## 相关文档

- [ModelProfile 实体](./model-profile.md) - 模型配置和指针
- [Tool 实体](./tool.md) - 工具接口
- [Agent 加载流程](../workflows/agent-loading.md) - 详细加载流程

## 源文件链接

- [src/utils/agentLoader.ts](../../src/utils/agentLoader.ts) - 代理加载器实现

# Agent 加载流程文档

**最后更新**: 2025-12-29

## 导航 (Navigation)

### 分形层次导航
- [↑ 概览层: 架构概览](../overview.md) - 查看系统整体架构
- [↑ 概览层: 领域模型总览](../domain-models.md) - 查看所有核心实体
- [→ 模块层: 其他流程](../README.md#流程文档-workflows) - 浏览其他流程文档
- [→ 模块层: 实体文档](../entities/) - 查看实体详细文档

### 相关实体
- [Agent 实体](../entities/agent.md) - Agent 配置结构
- [ModelProfile 实体](../entities/model-profile.md) - 模型管理
- [Tool 实体](../entities/tool.md) - 工具接口

### 相关流程
- [消息流转流程](./message-flow.md) - 消息时序和数据流
- [权限检查流程](./permission-check.md) - 权限验证决策树

## 概述

本文档详细描述了 Kode 系统中 Agent (代理) 配置的加载流程,包括 5 层优先级扫描、配置解析和缓存机制。

## 5 层加载优先级

```mermaid
graph TB
    P1["1. Built-in (内置代理)<br/>通用代理作为回退"] -->|最低优先级| P2["2. ~/.claude/agents/<br/>Claude Code 用户目录"]
    P2 --> P3["3. ~/.kode/agents/<br/>Kode 用户目录"]
    P3 --> P4["4. ./.claude/agents/<br/>Claude Code 项目目录"]
    P4 -->|最高优先级| P5["5. ./.kode/agents/<br/>Kode 项目目录"]

    style P1 fill:#f9f,stroke:#333,stroke-width:2px
    style P5 fill:#9f9,stroke:#333,stroke-width:2px
```

**规则**: 后加载的配置会覆盖先加载的相同 `agentType`。

### 目录扫描详解

```mermaid
flowchart TD
    Start[开始加载代理] --> CheckCache{检查 LRU 缓存}
    CheckCache -->|缓存命中| ReturnCached[返回缓存结果]
    CheckCache -->|缓存未命中| ScanTier1[扫描第 1 层: Built-in]

    ScanTier1 --> Parse1[解析内置代理配置]
    Parse1 --> ScanTier2[扫描第 2 层: ~/.claude/agents/]

    ScanTier2 --> CheckDir2{目录存在?}
    CheckDir2 -->|否| ScanTier3[扫描第 3 层: ~/.kode/agents/]
    CheckDir2 -->|是| Parse2[解析 .md 文件]
    Parse2 --> Merge2[合并到 agentMap<br/>覆盖相同 agentType]
    Merge2 --> ScanTier3

    ScanTier3 --> CheckDir3{目录存在?}
    CheckDir3 -->|否| ScanTier4[扫描第 4 层: ./.claude/agents/]
    CheckDir3 -->|是| Parse3[解析 .md 文件]
    Parse3 --> Merge3[合并到 agentMap<br/>覆盖相同 agentType]
    Merge3 --> ScanTier4

    ScanTier4 --> CheckDir4{目录存在?}
    CheckDir4 -->|否| ScanTier5[扫描第 5 层: ./.kode/agents/]
    CheckDir4 -->|是| Parse4[解析 .md 文件]
    Parse4 --> Merge4[合并到 agentMap<br/>覆盖相同 agentType]
    Merge4 --> ScanTier5

    ScanTier5 --> CheckDir5{目录存在?}
    CheckDir5 -->|否| StoreCache[存储到 LRU 缓存]
    CheckDir5 -->|是| Parse5[解析 .md 文件]
    Parse5 --> Merge5[合并到 agentMap<br/>覆盖相同 agentType]
    Merge5 --> StoreCache

    StoreCache --> ReturnActive[返回活跃代理列表]
    ReturnCached --> End[结束]
    ReturnActive --> End

    style ScanTier1 fill:#e1f5fe
    style ScanTier5 fill:#e8f5e9
    style ReturnActive fill:#c8e6c9
```

## Agent 加载流程图

```mermaid
sequenceDiagram
    autonumber
    participant TaskTool as TaskTool
    participant Loader as AgentLoader
    participant Cache as LRU 缓存
    participant FS as 文件系统
    participant Parser as Frontmatter 解析器
    participant Map as agentMap

    TaskTool->>Loader: getActiveAgents()
    Loader->>Cache: 检查缓存

    alt 缓存命中
        Cache-->>Loader: 返回缓存的代理列表
        Loader-->>TaskTool: 返回代理列表
    else 缓存未命中
        Note over Loader,FS: 第 1 层: Built-in (内置)
        Loader->>Loader: 加载 BUILTIN_GENERAL_PURPOSE
        Loader->>Map: agentMap.set('general-purpose', config)

        Note over Loader,FS: 第 2 层: ~/.claude/agents/
        Loader->>FS: readdirSync(~/.claude/agents/)
        FS-->>Loader: .md 文件列表
        loop 每个 .md 文件
            Loader->>Parser: gray-matter.parse(content)
            Parser-->>Loader: { data: frontmatter, content: body }
            Loader->>Map: agentMap.set(agentType, config)
        end

        Note over Loader,FS: 第 3 层: ~/.kode/agents/
        Loader->>FS: readdirSync(~/.kode/agents/)
        FS-->>Loader: .md 文件列表
        loop 每个 .md 文件
            Loader->>Parser: gray-matter.parse(content)
            Parser-->>Loader: { data: frontmatter, content: body }
            Loader->>Map: agentMap.set(agentType, config)<br/>覆盖现有
        end

        Note over Loader,FS: 第 4 层: ./.claude/agents/
        Loader->>FS: readdirSync(./.claude/agents/)
        FS-->>Loader: .md 文件列表
        loop 每个 .md 文件
            Loader->>Parser: gray-matter.parse(content)
            Parser-->>Loader: { data: frontmatter, content: body }
            Loader->>Map: agentMap.set(agentType, config)<br/>覆盖现有
        end

        Note over Loader,FS: 第 5 层: ./.kode/agents/
        Loader->>FS: readdirSync(./.kode/agents/)
        FS-->>Loader: .md 文件列表
        loop 每个 .md 文件
            Loader->>Parser: gray-matter.parse(content)
            Parser-->>Loader: { data: frontmatter, content: body }
            Loader->>Map: agentMap.set(agentType, config)<br/>覆盖现有
        end

        Loader->>Map: Array.from(agentMap.values())
        Map-->>Loader: activeAgents[]
        Loader->>Cache: 存入 LRU 缓存
        Loader-->>TaskTool: 返回活跃代理列表
    end
```

### 流程图说明

**关键组件**:
- **TaskTool**: 任务工具,需要加载代理配置
- **AgentLoader**: 代理加载器,管理 5 层扫描和合并
- **LRU 缓存**: 使用 lodash-es memoize 缓存结果
- **文件系统**: 使用 Node.js fs 模块扫描目录
- **Frontmatter 解析器**: 使用 gray-matter 解析 Markdown + YAML
- **agentMap**: Map 数据结构,以 agentType 为键,自动覆盖

**覆盖规则**:
- 第 5 层 (./.kode/agents/) 配置优先级最高
- 第 1 层 (Built-in) 配置优先级最低
- 相同 agentType 的配置会被更高优先级覆盖

## 配置文件格式

Agent 配置使用 Markdown 文件 + YAML frontmatter:

```markdown
---
name: code-expert
description: 代码分析专家代理,用于深度代码审查和重构建议
tools: ["FileRead", "Grep", "Glob"]
color: blue
model_name: "claude-opus-4-20250514"
---

你是一个代码分析专家代理,专长于:

1. 深度代码审查
2. 重构建议
3. 性能优化建议
4. 最佳实践推荐

在分析代码时,请:
- 识别潜在的安全漏洞
- 指出代码异味
- 提供具体的改进建议
```

## 配置解析

### YAML Frontmatter 解析

```typescript
// 伪代码示例
function parseAgentFile(content: string): AgentConfig {
  // 提取 YAML frontmatter (--- ... ---)
  const yamlMatch = content.match(/^---\n(.*?)\n---/s)

  if (!yamlMatch) {
    throw new Error('Invalid agent file: missing YAML frontmatter')
  }

  // 解析 YAML
  const metadata = parseYAML(yamlMatch[1])

  // 提取系统提示词 (--- 之后的内容)
  const systemPrompt = content.replace(/^---\n.*?\n---\n/s, '')

  // 返回配置
  return {
    agentType: metadata.name,
    whenToUse: metadata.description,
    tools: metadata.tools || '*',
    systemPrompt,
    location: getLocationFromPath(filePath),
    color: metadata.color,
    model_name: metadata.model_name
  }
}
```

### 验证规则

```typescript
function validateAgentConfig(config: AgentConfig): void {
  // 检查必需字段
  if (!config.agentType) {
    throw new Error('Agent name is required')
  }

  if (!config.whenToUse) {
    throw new Error('Agent description is required')
  }

  // 检查 tools 格式
  if (config.tools !== '*' && !Array.isArray(config.tools)) {
    throw new Error('Agent tools must be "*" or an array')
  }

  // 检查 systemPrompt
  if (!config.systemPrompt || config.systemPrompt.trim().length === 0) {
    throw new Error('Agent systemPrompt is required')
  }
}
```

## 配置合并逻辑

```typescript
// 伪代码示例
let agents: Map<string, AgentConfig> = new Map()

// 按优先级顺序加载每个目录
for (const directory of directories) {
  const files = await scanDirectory(directory)

  for (const file of files) {
    const config = parseAgentFile(file)

    // 高优先级覆盖低优先级
    agents.set(config.agentType, config)
  }
}

return Array.from(agents.values())
```

## 缓存机制

### LRU 缓存

```mermaid
graph LR
    A[loadAgents 调用] --> B{缓存命中?}
    B -->|是| C[返回缓存结果]
    B -->|否| D[扫描所有目录]
    D --> E[解析所有文件]
    E --> F[合并配置]
    F --> G[存入缓存]
    G --> H[返回结果]
```

### 缓存失效

- 文件系统 watcher 检测到变化时清除缓存
- 手动重新加载时清除缓存

## 内置代理

### general-purpose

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

### 工具列表配置

| 配置 | 含义 | 示例 |
|------|------|------|
| `"*"` | 所有工具 | 可以调用任何工具 |
| `["FileRead", "Grep"]` | 白名单 | 只能调用指定工具 |
| `["!Bash"]` | 黑名单前缀 | 不能调用 Bash 开头的工具 |

### 模型覆盖

```yaml
---
name: reasoning-agent
model_name: "claude-opus-4-20250514"
---
```

## 使用示例

### TaskTool 启动子代理

```typescript
// TaskTool.tsx 中的使用
const agent = await loadAgentConfig(subagent_type)

if (!agent) {
  throw new Error(`Agent not found: ${subagent_type}`)
}

// 使用代理的配置
const messages = [
  {
    role: 'user',
    content: userMessage
  }
]

// 调用子代理
const response = await queryLLM(
  messages,
  agent.systemPrompt,
  agent.tools,
  model_name || getTaskToolModel()
)
```

### 查看可用代理

```bash
# /agents 命令
/agents

# 输出示例:
Available Agents:
- general-purpose: 通用代理,用于研究和多步骤任务
- code-expert: 代码分析专家代理
- test-writer: 测试编写代理
```

## 故障排除

### 代理未加载

1. 检查文件扩展名是否为 `.md`
2. 检查 YAML frontmatter 格式是否正确
3. 检查必需字段 `name` 和 `description` 是否存在
4. 检查文件路径是否在正确的目录中

### 配置未生效

1. 确认文件在更高优先级的目录中
2. 检查是否需要重启 REPL 以重新加载配置
3. 确认 `agentType` (name) 完全匹配

## 相关文档

- [Agent 实体](../entities/agent.md) - Agent 配置结构
- [ModelProfile 实体](../entities/model-profile.md) - 模型管理
- [TaskTool](../entities/tool.md) - 任务编排工具

## 源文件链接

- [src/utils/agentLoader.ts](../../src/utils/agentLoader.ts) - Agent 加载器实现

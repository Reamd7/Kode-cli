# 领域模型总览

**更新日期**: 2025-12-29

## 导航 (Navigation)

### 分形层次导航
- [↑ 概览层: 架构概览](./overview.md) - 查看系统整体架构
- [→ 概览层: 领域上下文边界](./bounded-contexts.md) - 查看领域边界划分
- [↓ 模块层: 实体文档](entities/) - 查看实体详细文档
- [→ 模块层: 流程文档](workflows/) - 查看流程详细文档
- [文档导航首页](./README.md) - 返回文档首页

### 按实体快速导航
- [Tool (工具)](entities/tool.md) - 工具抽象接口
- [Message (消息)](entities/message.md) - 消息类型定义
- [Agent (代理)](entities/agent.md) - 代理配置与加载
- [ModelProfile (模型配置)](entities/model-profile.md) - 模型管理
- [Permission (权限)](entities/permission.md) - 权限控制
- [Context (上下文)](entities/context.md) - 项目上下文
- [Command (命令)](entities/command.md) - CLI 命令系统

## 概述

Kode 项目包含 7 个核心领域实体。这些实体通过逆向工程从现有代码中识别而来,不涉及代码结构重构。

## 核心实体列表

| 实体 | 描述 | 源文件 | 详细文档 |
|------|------|--------|----------|
| **Tool (工具)** | 定义所有可执行操作的标准契约 | `src/Tool.ts` | [entities/tool.md](entities/tool.md) |
| **Message (消息)** | REPL 与 LLM 之间的通信载体 | `src/query.ts` | [entities/message.md](entities/message.md) |
| **Agent (代理)** | 特定用途的 AI 助手配置 | `src/utils/agentLoader.ts` | [entities/agent.md](entities/agent.md) |
| **ModelProfile/ModelManager** | AI 模型配置和管理 | `src/utils/model.ts` | [entities/model-profile.md](entities/model-profile.md) |
| **Permission (权限)** | 工具访问权限控制 | `src/permissions.ts` | [entities/permission.md](entities/permission.md) |
| **Context (上下文)** | 项目上下文信息管理 | `src/context.ts` | [entities/context.md](entities/context.md) |
| **Command (命令)** | CLI 交互命令 | `src/commands.ts` | [entities/command.md](entities/command.md) |

## 实体关系概览

### 整体实体关系图

```mermaid
graph LR
    subgraph 核心实体[核心实体 - Core Entities]
        direction TB
        Tool[Tool<br/>工具]
        Message[Message<br/>消息]
        Agent[Agent<br/>代理]
        ModelProfile[ModelProfile<br/>模型配置]
        Permission[Permission<br/>权限]
        Context[Context<br/>上下文]
        Command[Command<br/>命令]
    end

    Message -->|调用| Tool
    Message -->|携带| Context
    Agent -->|使用| Tool
    Agent -->|配置| ModelProfile
    Tool -->|需要| Permission
    Command -->|触发| ModelProfile
    Command -->|加载| Agent
    Context -->|增强| Message
    ModelProfile -->|关联| Agent

    style Tool fill:#e1f5ff
    style Message fill:#fff4e1
    style Agent fill:#e8f5e9
    style ModelProfile fill:#fce4ec
    style Permission fill:#fff3e0
    style Context fill:#f3e5f5
    style Command fill:#e0f2f1
```

### 图表导航

**从概览到模块层**:
- [Tool 实体](entities/tool.md) - 查看工具接口类图
- [Message 实体](entities/message.md) - 查看消息类型层次
- [Agent 实体](entities/agent.md) - 查看代理配置结构
- [ModelProfile 实体](entities/model-profile.md) - 查看模型配置架构
- [Permission 实体](entities/permission.md) - 查看权限系统架构
- [Context 实体](entities/context.md) - 查看上下文管理架构
- [Command 实体](entities/command.md) - 查看命令系统架构

**从概览到细节层**:
- [消息流转流程](workflows/message-flow.md) - 查看消息流转序列图
- [Agent 加载流程](workflows/agent-loading.md) - 查看 Agent 加载详细流程
- [权限检查流程](workflows/permission-check.md) - 查看权限检查决策树

### 实体层次结构

```mermaid
graph TB
    subgraph 交互层[交互层 - Interaction Layer]
        direction TB
        Message[Message<br/>消息]
        Command[Command<br/>命令]
        Context[Context<br/>上下文]
    end

    subgraph 配置层[配置层 - Configuration Layer]
        direction TB
        Agent[Agent<br/>代理]
        ModelProfile[ModelProfile<br/>模型配置]
    end

    subgraph 执行层[执行层 - Execution Layer]
        direction TB
        Tool[Tool<br/>工具]
        Permission[Permission<br/>权限]
    end

    Message -->|调用| Tool
    Command -->|触发| ModelProfile
    Command -->|加载| Agent
    Agent -->|使用| Tool
    Tool -->|需要| Permission
    Context -->|增强| Message
    ModelProfile -->|关联| Agent

    style 交互层 fill:#e1f5ff
    style 配置层 fill:#fff4e1
    style 执行层 fill:#e8f5e9
```

### 实体依赖关系

```mermaid
graph TB
    subgraph 用户侧[用户侧 - User Side]
        Command[Command<br/>命令]
        UserMessage[UserMessage<br/>用户消息]
    end

    subgraph 系统侧[系统侧 - System Side]
        Context[Context<br/>上下文]
        Agent[Agent<br/>代理]
        ModelProfile[ModelProfile<br/>模型配置]
    end

    subgraph 执行侧[执行侧 - Execution Side]
        Tool[Tool<br/>工具]
        Permission[Permission<br/>权限]
        AssistantMessage[AssistantMessage<br/>助手消息]
    end

    Command -->|选择| Agent
    UserMessage -->|结合| Context
    Context -->|传递| Agent
    Agent -->|配置| ModelProfile
    Agent -->|调用| Tool
    Tool -->|检查| Permission
    Tool -->|生成| AssistantMessage

    style 用户侧 fill:#e1f5ff
    style 系统侧 fill:#fff4e1
    style 执行侧 fill:#e8f5e9
```

### 实体关系矩阵

```mermaid
graph TB
    subgraph 实体关系矩阵[实体关系矩阵 - Entity Relationship Matrix]
        direction TB

        Tool[Tool<br/>工具]
        Message[Message<br/>消息]
        Agent[Agent<br/>代理]
        ModelProfile[ModelProfile<br/>模型配置]
        Permission[Permission<br/>权限]
        Context[Context<br/>上下文]
        Command[Command<br/>命令]

        Tool -.->|调用者| Message
        Tool -.->|使用者| Agent
        Tool -.->|控制| Permission

        Message -.->|调用| Tool
        Message -.->|携带| Context
        Message -.->|触发| Agent

        Agent -.->|使用| Tool
        Agent -.->|配置| ModelProfile
        Agent -.->|加载| Command

        ModelProfile -.->|关联| Agent
        ModelProfile -.->|选择| Command

        Permission -.->|限制| Tool

        Context -.->|增强| Message
        Context -.->|提供| Agent

        Command -.->|触发| Agent
        Command -.->|选择| ModelProfile
    end

    style Tool fill:#e1f5ff
    style Message fill:#fff4e1
    style Agent fill:#e8f5e9
    style ModelProfile fill:#fce4ec
    style Permission fill:#fff3e0
    style Context fill:#f3e5f5
    style Command fill:#e0f2f1
```

### 实体属性概览

```mermaid
graph LR
    Tool[Tool<br/>工具<br/>━━━━━━━━━<br/>name: string<br/>description: async function<br/>inputSchema: ZodSchema<br/>call: async function]

    Message[Message<br/>消息<br/>━━━━━━━━━<br/>role: 'user'|'assistant'<br/>content: string<br/>toolUse: ToolUseBlock[]<br/>toolResult: ToolResult[]]

    Agent[Agent<br/>代理<br/>━━━━━━━━━<br/>name: string<br/>description: string<br/>tools: string[]|'*'<br/>model: string<br/>systemPrompt: string]

    ModelProfile[ModelProfile<br/>模型配置<br/>━━━━━━━━━<br/>id: string<br/>name: string<br/>apiProvider: string<br/>endpoint: string<br/>capabilities: string[]]

    Permission[Permission<br/>权限<br/>━━━━━━━━━<br/>tool: string<br/>operation: string<br/>approved: boolean<br/>timestamp: number]

    Context[Context<br/>上下文<br/>━━━━━━━━━<br/>projectPath: string<br/>gitStatus: GitInfo<br/>directoryTree: TreeNode<br/>codeStyle: StyleInfo]

    Command[Command<br/>命令<br/>━━━━━━━━━<br/>name: string<br/>description: string<br/>handler: Function<br/>permissions: string[]]
```

## 核心数据流

```mermaid
graph LR
    UserMessage[UserMessage] --> Query[query处理]
    Context[Context] --> Query
    Query --> LLM[LLM API]
    LLM --> AssistantMessage[AssistantMessage]
    AssistantMessage --> ToolUse[ToolUseBlock]
    ToolUse --> Permission[Permission检查]
    Permission --> Tool[Tool执行]
    Tool --> ToolResult[ToolResult]
    ToolResult --> Progress[ProgressMessage]
```

## 实体转换关系

| 转换关系 | 描述 |
|---------|------|
| UserMessage → AssistantMessage | 消息通过 query() 处理流转 |
| AssistantMessage → ToolUseBlock | AI 决定调用工具 |
| ToolUseBlock → Permission | 执行前权限检查 |
| Permission → Tool.call() | 权限批准后执行工具 |
| Tool.call() → ToolResult | 返回工具执行结果 |
| ToolResult → ProgressMessage | 进度更新消息 |
| Context → ProjectContext | 上下文数据生成 |

## 快速导航

### 按层次浏览

- [概览层](README.md) - 返回文档首页
- [领域上下文边界](bounded-contexts.md) - 查看领域边界划分
- [实体详细文档](entities/) - 查看每个实体的详细说明
- [模块层图表](entities/) - 查看每个实体的类图和架构图
- [流程文档](workflows/) - 查看关键流程的详细说明

### 按实体浏览

- [Tool 实体](entities/tool.md) - 工具抽象接口 (含类图)
- [Message 实体](entities/message.md) - 消息类型定义 (含类型层次)
- [Agent 实体](entities/agent.md) - 代理配置与加载 (含配置结构)
- [ModelProfile 实体](entities/model-profile.md) - 模型管理 (含配置架构)
- [Permission 实体](entities/permission.md) - 权限控制 (含系统架构)
- [Context 实体](entities/context.md) - 项目上下文 (含管理架构)
- [Command 实体](entities/command.md) - CLI 命令系统 (含系统架构)

### 模块层图表说明

每个实体文档现在包含详细的模块层 Mermaid 图表:

| 实体 | 图表类型 | 说明 |
|------|---------|------|
| **Tool** | `classDiagram` | Tool 接口结构、ToolUseContext、验证和结果类型 |
| **Message** | `classDiagram` | Message 类型层次、UserMessage/AssistantMessage/ProgressMessage |
| **Agent** | `classDiagram` | AgentConfig 结构、5 层加载优先级、AgentLoader |
| **ModelProfile** | `classDiagram` | ModelProfile/ModelManager、模型指针、提供商类型 |
| **Permission** | `classDiagram` | 权限系统架构、PermissionResult、AllowedTools |
| **Context** | `classDiagram` | ProjectContext 接口、ContextManager、LRU 缓存 |
| **Command** | `classDiagram` | Command 接口、CommandRegistry、具体命令实现 |

## 相关文档

- [术语表](glossary.md) - 中英文术语对照
- [架构概览](overview.md) - 系统架构详细说明
- [快速开始](../specs/001-zh-doc-mermaid/quickstart.md) - 开发者快速上手指南

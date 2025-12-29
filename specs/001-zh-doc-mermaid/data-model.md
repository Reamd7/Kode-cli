# Data Model: 领域实体定义

**Date**: 2025-12-29
**Phase**: Phase 1 - 数据模型设计

## 概述

本文档定义了 Kode 项目中的核心领域实体。这些实体是通过逆向工程分析现有代码识别出来的,不涉及代码结构重构。

## 核心实体

### 1. Tool (工具)

**源文件**: `src/Tool.ts`

**描述**: 核心抽象,定义了所有工具必须实现的标准契约。工具是 Kode 系统中可执行操作的基本单元。

**主要属性**:
- `name: string` - 工具名称
- `description: string | (() => Promise<string>)` - 工具描述
- `inputSchema: z.ZodObject` - 输入参数的 Zod 验证 schema
- `call: (input, context) => AsyncGenerator` - 工具执行方法

**关系**:
- Tool → Permission: 工具需要权限检查才能执行
- ToolUseBlock → Tool: 消息中包含工具调用

**验证规则**:
- 所有工具必须实现 Tool 接口
- inputSchema 必须是 Zod 对象
- call 方法必须返回 AsyncGenerator

**状态转换**: 无状态

---

### 2. Message (消息)

**源文件**: `src/query.ts`

**描述**: 消息是 REPL 与 LLM 之间通信的核心载体,有三种类型。

**类型**:
- `UserMessage`: 用户消息,包含用户输入和选项
- `AssistantMessage`: AI 助手的响应消息,包含成本和时长
- `ProgressMessage`: 进度消息,用于长时间操作的进度更新

**主要属性** (UserMessage):
- `message: MessageParam` - 消息内容
- `type: 'user'` - 类型标识
- `uuid: UUID` - 唯一标识符
- `toolUseResult?: FullToolUseResult` - 工具执行结果

**主要属性** (AssistantMessage):
- `message: APIAssistantMessage` - API 返回的消息
- `type: 'assistant'` - 类型标识
- `costUSD: number` - 成本(美元)
- `durationMs: number` - 执行时长(毫秒)

**主要属性** (ProgressMessage):
- `content: AssistantMessage` - 进度内容
- `type: 'progress'` - 类型标识
- `toolUseID: string` - 关联的工具调用 ID

**关系**:
- UserMessage → AssistantMessage: 消息流转
- AssistantMessage → ToolUseBlock: 包含工具调用
- ToolUseBlock → ToolResult: 工具执行结果

**验证规则**:
- 每个消息必须有唯一的 UUID
- AssistantMessage 必须包含成本信息
- ProgressMessage 必须关联到 ToolUseBlock

**状态转换**:
```
UserMessage → AssistantMessage → ToolUseBlock → ToolResult → ProgressMessage → AssistantMessage
```

---

### 3. Agent (代理)

**源文件**: `src/utils/agentLoader.ts`

**描述**: 代理是具有特定用途和工具配置的 AI 助手,用于处理特定类型的任务。

**主要属性** (AgentConfig):
- `agentType: string` - 代理类型标识符
- `whenToUse: string` - 使用场景描述
- `tools: string[] | '*'` - 可用的工具列表
- `systemPrompt: string` - 系统提示词
- `location: 'built-in' | 'user' | 'project'` - 配置来源
- `model_name?: string` - 可选的模型覆盖

**加载优先级** (5 层):
1. Built-in (内置)
2. `~/.claude/agents/` (Claude Code 用户目录)
3. `~/.kode/agents/` (Kode 用户目录)
4. `./.claude/agents/` (Claude Code 项目目录)
5. `./.kode/agents/` (Kode 项目目录)

**关系**:
- TaskTool → Agent: TaskTool 启动子代理
- Agent → Tool: 代理有工具权限配置

**验证规则**:
- agentType 必须唯一
- tools 必须是有效的工具名称数组或 '*'
- systemPrompt 不能为空

**状态转换**: 无状态 (配置加载)

---

### 4. ModelProfile / ModelManager (模型配置/管理)

**源文件**: `src/utils/model.ts`

**描述**: 管理多个 AI 模型的配置和切换,支持不同用途使用不同模型。

**ModelProfile 属性**:
- `modelName: string` - 模型名称
- `provider: string` - 提供商 (anthropic, openai, etc.)
- `apiKey: string` - API 密钥
- `isActive: boolean` - 是否激活

**ModelManager 属性**:
- `modelProfiles: ModelProfile[]` - 所有模型配置
- `config: any` - 全局配置

**模型指针** (Model Pointers):
- `main`: 默认主对话模型
- `task`: TaskTool 使用的默认模型
- `reasoning`: 推理模型
- `quick`: 快速响应模型

**方法**:
- `getCurrentModel(): string` - 获取当前终端模型
- `getMainAgentModel(): string` - 获取主代理模型
- `getTaskToolModel(): string` - 获取任务工具模型

**关系**:
- ModelManager → ModelProfile: 管理多个配置
- TaskTool → ModelManager: 使用 task 指针选择模型

**验证规则**:
- 每个模型指针必须指向有效的 ModelProfile
- 至少有一个激活的 ModelProfile

**状态转换**: 动态切换 (运行时)

---

### 5. Permission (权限)

**源文件**: `src/permissions.ts`

**描述**: 控制工具访问权限,确保用户对文件修改和命令执行有控制权。

**主要属性**:
- `allowedTools: string[]` - 允许的工具列表
- `safeMode: boolean` - 是否启用安全模式

**方法**:
- `bashToolHasPermission(tool, command, context, allowedTools)` - Bash 工具权限检查
- `bashToolCommandHasPermission(...)` - 命令级权限检查
- `bashToolCommandHasExactMatchPermission(...)` - 精确匹配检查

**安全命令** (无需权限):
- `git status`, `git diff`, `git log`, `git branch`
- `pwd`, `tree`, `date`, `which`

**YOLO 模式**: 跳过所有权限检查 (仅用于可信环境)

**关系**:
- Tool → Permission: 工具执行前需要权限检查
- Agent → Permission: Agent 配置包含工具权限

**验证规则**:
- 文件修改操作必须获得用户批准
- 命令执行必须经过前缀检查
- YOLO 模式必须在文档中明确警告风险

**状态转换**:
```
未授权 → 权限请求 → 用户批准 → 已授权
       → 用户拒绝 → 拒绝
```

---

### 6. Context (上下文)

**源文件**: `src/context.ts`

**描述**: 管理项目上下文信息,为 AI 对话提供项目相关的背景信息。

**主要上下文项**:
- `gitStatus: string` - Git 状态信息
- `directoryStructure: string` - 目录结构快照
- `codeStyle: string` - 代码风格分析
- `claudeFiles: string` - AGENTS.md/CLAUDE.md 文件内容
- `readme: string` - README.md 内容
- `projectDocs: string` - 项目文档内容

**方法**:
- `getContext(): Promise<{[k: string]: string}>` - 获取所有上下文
- `setContext(key, value): void` - 设置上下文项
- `removeContext(key): void` - 移除上下文项

**缓存策略**:
- 使用 `lodash.memoize` 缓存结果
- 对话期间保持不变

**关系**:
- Context → Message: 上下文被添加到系统提示词中
- Context → query: 每次查询都会使用项目上下文

**验证规则**:
- 目录结构不能超过 200 行 (超过则截断)
- Git 状态不能频繁更新 (仅在开始时获取)

**状态转换**: 静态 (对话开始时生成)

---

### 7. Command (命令)

**源文件**: `src/commands.ts`, `src/commands/`

**描述**: CLI 命令系统,提供 `/model`、`/config`、`/cost`、`/agents` 等用户交互命令。

**主要命令**:
- `/model`: 切换 AI 模型
- `/config`: 打开配置面板
- `/cost`: 显示成本统计
- `/agents`: 管理代理配置
- `/clear`: 清除对话历史
- `/help`: 显示帮助信息

**属性**:
- `name: string` - 命令名称
- `handler: Function` - 命令处理函数
- `description: string` - 命令描述

**关系**:
- UserMessage → Command: 用户输入触发命令
- Command → ModelManager: `/model` 命令修改模型配置
- Command → Agent: `/agents` 命令管理代理

**验证规则**:
- 命令名称必须以 `/` 开头
- 命令必须在 REPL 中注册才能使用

**状态转换**: 无状态

---

## 实体关系图

```mermaid
erDiagram
    Tool ||--o{ Permission : requires
    Tool ||--o{ ToolUseBlock : used_in
    Message ||--o{ UserMessage : type
    Message ||--o{ AssistantMessage : type
    Message ||--o{ ProgressMessage : type
    UserMessage ||--|| AssistantMessage : flows_to
    AssistantMessage ||--o{ ToolUseBlock : contains
    ToolUseBlock ||--|| ToolResult : produces
    ToolResult ||--o{ ProgressMessage : updates
    TaskTool ||--o{ Agent : launches
    Agent ||--o{ Tool : has_access_to
    ModelManager ||--o{ ModelProfile : manages
    ModelManager ||--|| TaskTool : configured_by
    Context ||--|| Message : included_in
    Command ||--|| ModelManager : modifies
    Command ||--|| Agent : manages
```

## 领域上下文边界

```mermaid
graph TB
    subgraph 用户交互层
        REPL[REPL.tsx]
        Components[Components/]
        Command[Commands/]
    end

    subgraph 编排层
        TaskTool[TaskTool]
        ArchitectTool[ArchitectTool]
    end

    subgraph 工具执行层
        FileReadTool[FileReadTool]
        BashTool[BashTool]
        GrepTool[GrepTool]
        OtherTools[其他 20+ 工具]
    end

    subgraph 上下文层
        Context[context.ts]
    end

    subgraph 权限层
        Permission[permissions.ts]
    end

    subgraph 配置层
        ModelManager[model.ts]
        AgentLoader[agentLoader.ts]
    end

    REPL --> Command
    REPL --> Context
    Command --> ModelManager
    Command --> AgentLoader
    TaskTool --> AgentLoader
    TaskTool --> ModelManager
    TaskTool --> FileReadTool
    TaskTool --> BashTool
    FileReadTool --> Permission
    BashTool --> Permission
```

## 数据流转

```mermaid
sequenceDiagram
    participant User
    participant REPL
    participant Query
    participant LLM
    participant Tool
    participant Permission

    User->>REPL: 输入消息
    REPL->>Query: UserMessage
    Query->>Query: 添加 Context
    Query->>LLM: 发送请求
    LLM->>Query: AssistantMessage + ToolUseBlock
    Query->>Permission: 检查权限
    Permission-->>Query: 批准
    Query->>Tool: call(input, context)
    Tool-->>Query: ToolResult
    Query->>REPL: ProgressMessage
    Query->>Query: 生成响应
    Query-->>User: 显示结果
```

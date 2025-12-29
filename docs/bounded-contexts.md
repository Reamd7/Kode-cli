# 领域上下文边界

**更新日期**: 2025-12-29

## 导航 (Navigation)

### 分形层次导航
- [↑ 概览层: 架构概览](./overview.md) - 查看系统整体架构
- [→ 概览层: 领域模型总览](./domain-models.md) - 查看所有核心实体
- [↓ 模块层: 实体文档](entities/) - 查看实体详细文档
- [→ 模块层: 流程文档](workflows/) - 查看流程详细文档
- [文档导航首页](./README.md) - 返回文档首页

### 按层次快速导航
- [用户交互层](entities/command.md) - Command 实体
- [编排层](entities/agent.md) - Agent 实体
- [工具执行层](entities/tool.md) - Tool 实体
- [上下文层](entities/context.md) - Context 实体
- [权限层](entities/permission.md) - Permission 实体
- [配置层](entities/model-profile.md) - ModelProfile 实体

## 概述

Kode 项目通过代码结构自然形成了多个领域上下文边界。这些边界不是通过 DDD 重构设计的,而是从现有代码中识别出的模块组织方式。

## 上下文边界图

### 整体边界图

```mermaid
graph TB
    subgraph 用户交互层[用户交互层 - User Interaction Layer]
        direction TB
        REPL[REPL.tsx<br/>主交互界面]
        Components[Components/<br/>UI组件]
        Commands[Commands/<br/>命令处理]

        REPL --> Components
        REPL --> Commands
    end

    subgraph 编排层[编排层 - Orchestration Layer]
        direction TB
        TaskTool[TaskTool/<br/>任务编排工具]
        ArchitectTool[ArchitectTool/<br/>架构规划工具]
        MultiModel[多模型协作系统]

        TaskTool --> MultiModel
        ArchitectTool --> TaskTool
    end

    subgraph 工具执行层[工具执行层 - Tool Execution Layer]
        direction TB
        FileIO[FileReadTool/<br/>FileWriteTool/<br/>EditTool]
        SearchTools[GrepTool/<br/>GlobTool]
        ExecutionTools[BashTool/<br/>其他执行工具]
        OtherTools[MemoryReadTool/<br/>AskUserQuestionTool<br/>等20+工具]
    end

    subgraph 上下文层[上下文层 - Context Layer]
        direction TB
        Context[context.ts<br/>项目上下文管理]
        MessageContext[messageContextManager.ts<br/>消息上下文管理]
        Memory[MemoryReadTool/<br/>MemoryWriteTool<br/>持久化记忆]

        Context --> MessageContext
        MessageContext --> Memory
    end

    subgraph 权限层[权限层 - Permission Layer]
        direction TB
        Permission[permissions.ts<br/>权限控制系统]
        Sandboxing[文件路径验证<br/>沙箱执行]

        Permission --> Sandboxing
    end

    subgraph 配置层[配置层 - Configuration Layer]
        direction TB
        ModelManager[model.ts<br/>模型管理器]
        AgentLoader[agentLoader.ts<br/>代理加载器]
        Config[config.ts<br/>配置管理]

        Config --> ModelManager
        Config --> AgentLoader
    end

    subgraph 服务层[服务层 - Service Layer]
        direction TB
        ClaudeService[claude.ts<br/>Anthropic API]
        OpenAIService[openai.ts<br/>OpenAI API]
        MCPClient[mcpClient.ts<br/>MCP协议]
        AdapterFactory[modelAdapterFactory.ts<br/>模型适配器工厂]

        ClaudeService --> AdapterFactory
        OpenAIService --> AdapterFactory
        MCPClient --> AdapterFactory
    end

    用户交互层 --> 编排层
    用户交互层 --> 上下文层
    编排层 --> 配置层
    编排层 --> 工具执行层
    工具执行层 --> 权限层
    工具执行层 --> 服务层
    配置层 --> 服务层
    上下文层 --> 用户交互层

    style 用户交互层 fill:#e1f5ff
    style 编排层 fill:#fff4e1
    style 工具执行层 fill:#e8f5e9
    style 上下文层 fill:#fce4ec
    style 权限层 fill:#fff3e0
    style 配置层 fill:#f3e5f5
    style 服务层 fill:#e0f2f1
```

### 图表导航

**从概览到模块层**:
- [用户交互层详情](entities/command.md) - 查看 Command 实体文档
- [编排层详情](entities/agent.md) - 查看 Agent 实体文档
- [工具执行层详情](entities/tool.md) - 查看 Tool 实体文档
- [上下文层详情](entities/context.md) - 查看 Context 实体文档
- [权限层详情](entities/permission.md) - 查看 Permission 实体文档
- [配置层详情](entities/model-profile.md) - 查看 ModelProfile 实体文档

**从概览到细节层**:
- [消息流转流程](workflows/message-flow.md) - 查看消息流转序列图
- [Agent 加载流程](workflows/agent-loading.md) - 查看 Agent 加载详细流程
- [权限检查流程](workflows/permission-check.md) - 查看权限检查决策树

### 层次依赖关系

```mermaid
graph TB
    subgraph 表现层[表现层 - Presentation Layer]
        UILayer[用户交互层]
    end

    subgraph 业务层[业务层 - Business Layer]
        OrchLayer[编排层]
        ToolLayer[工具执行层]
    end

    subgraph 基础层[基础层 - Infrastructure Layer]
        ContextLayer[上下文层]
        PermissionLayer[权限层]
        ConfigLayer[配置层]
        ServiceLayer[服务层]
    end

    UILayer --> OrchLayer
    OrchLayer --> ToolLayer
    OrchLayer --> ConfigLayer
    ToolLayer --> PermissionLayer
    ToolLayer --> ServiceLayer
    UILayer --> ContextLayer

    style 表现层 fill:#e1f5ff
    style 业务层 fill:#fff4e1
    style 基础层 fill:#e8f5e9
```

### 详细上下文边界

```mermaid
graph TB
    subgraph 用户交互层[用户交互层 - User Interaction Layer]
        direction TB
        REPL[REPL.tsx<br/>主交互界面]
        Components[Components/<br/>UI组件]
        Commands[Commands/<br/>命令处理]

        REPL --> Components
        REPL --> Commands
    end

    subgraph 编排层[编排层 - Orchestration Layer]
        direction TB
        TaskTool[TaskTool/<br/>任务编排工具]
        ArchitectTool[ArchitectTool/<br/>架构规划工具]
    end

    subgraph 工具执行层[工具执行层 - Tool Execution Layer]
        direction TB
        FileIO[FileReadTool/<br/>FileWriteTool/<br/>EditTool]
        SearchTools[GrepTool/<br/>GlobTool]
        ExecutionTools[BashTool/<br/>其他执行工具]
        OtherTools[MemoryReadTool/<br/>AskUserQuestionTool<br/>等20+工具]
    end

    subgraph 上下文层[上下文层 - Context Layer]
        Context[context.ts<br/>项目上下文管理]
    end

    subgraph 权限层[权限层 - Permission Layer]
        Permission[permissions.ts<br/>权限控制系统]
    end

    subgraph 配置层[配置层 - Configuration Layer]
        ModelManager[model.ts<br/>模型管理器]
        AgentLoader[agentLoader.ts<br/>代理加载器]
        Config[config.ts<br/>配置管理]
    end

    subgraph 服务层[服务层 - Service Layer]
        ClaudeService[claude.ts<br/>Anthropic API]
        OpenAIService[openai.ts<br/>OpenAI API]
        MCPClient[mcpClient.ts<br/>MCP协议]
    end

    REPL --> Commands
    REPL --> Context
    Commands --> ModelManager
    Commands --> AgentLoader
    TaskTool --> AgentLoader
    TaskTool --> ModelManager
    TaskTool --> FileIO
    TaskTool --> SearchTools
    TaskTool --> ExecutionTools
    ArchitectTool --> TaskTool
    FileIO --> Permission
    ExecutionTools --> Permission
    Context --> REPL
```

## 各层职责

### 1. 用户交互层 (User Interaction Layer)

**源文件位置**:
- `src/screens/REPL.tsx` - 主交互界面
- `src/components/` - UI 组件库
- `src/commands.ts` - 命令定义
- `src/commands/` - 具体命令实现

**核心职责**:
- 处理用户输入和输出
- 提供命令行交互界面
- 管理命令注册和执行
- 显示进度和结果

**包含实体**:
- Message (消息)
- Command (命令)

**对外接口**:
- 用户输入 → UserMessage
- 命令执行 → Command handlers
- 结果显示 → UI 组件

---

### 2. 编排层 (Orchestration Layer)

**源文件位置**:
- `src/tools/TaskTool/` - 任务编排工具
- `src/tools/ArchitectTool/` - 架构规划工具

**核心职责**:
- 管理子代理的启动和生命周期
- 分配任务到合适的代理
- 协调多个工具的协作
- 管理对话上下文

**包含实体**:
- Agent (代理)
- ModelProfile (模型配置)

**对外接口**:
- 启动子代理
- 模型选择
- 任务分发

---

### 3. 工具执行层 (Tool Execution Layer)

**源文件位置**:
- `src/tools/` - 20+ 具体工具实现

**核心职责**:
- 实现具体的功能操作
- 文件 I/O (FileRead, FileWrite, Edit)
- 代码搜索 (Grep, Glob)
- 命令执行 (Bash)
- 其他专用功能

**包含实体**:
- Tool (工具) - 所有工具实现 Tool 接口

**对外接口**:
- Tool.call() - 统一的执行接口
- Tool.description - 工具描述
- Tool.inputSchema - 参数验证

---

### 4. 上下文层 (Context Layer)

**源文件位置**:
- `src/context.ts` - 上下文管理器

**核心职责**:
- 收集项目元信息
- 提供 AI 对话所需的背景
- 缓存上下文数据

**包含实体**:
- Context (上下文)

**上下文项**:
- Git 状态信息
- 目录结构快照
- 代码风格分析
- README 和项目文档

---

### 5. 权限层 (Permission Layer)

**源文件位置**:
- `src/permissions.ts` - 权限控制

**核心职责**:
- 控制工具访问权限
- 验证危险操作
- 管理允许列表

**包含实体**:
- Permission (权限)

**权限规则**:
- 文件修改需要批准
- 命令执行需要前缀匹配
- 支持安全命令白名单
- YOLO 模式跳过检查

---

### 6. 配置层 (Configuration Layer)

**源文件位置**:
- `src/utils/model.ts` - 模型管理
- `src/utils/agentLoader.ts` - 代理加载
- `src/utils/config.ts` - 配置管理

**核心职责**:
- 管理多模型配置
- 加载和缓存代理配置
- 提供配置访问接口

**包含实体**:
- ModelManager / ModelProfile
- Agent

**配置来源**:
- 全局配置 (~/.kode.json)
- 项目配置 (./.kode.json)
- 环境变量
- CLI 参数

---

### 7. 服务层 (Service Layer)

**源文件位置**:
- `src/services/claude.ts` - Anthropic API
- `src/services/openai.ts` - OpenAI API
- `src/services/mcpClient.ts` - MCP 协议

**核心职责**:
- 封装外部 API 调用
- 提供统一的模型接口
- 管理 MCP 工具扩展

**注意**: 这是技术实现层,不是业务实体层。

---

## 跨层交互

### 消息流转跨层

```mermaid
sequenceDiagram
    participant UI as 用户交互层
    participant Orch as 编排层
    participant Tool as 工具执行层
    participant Perm as 权限层
    participant Ctx as 上下文层

    UI->>Ctx: 获取项目上下文
    Ctx-->>UI: 返回上下文信息
    UI->>Orch: 发送用户消息
    Orch->>Tool: 调用工具
    Tool->>Perm: 请求权限检查
    Perm-->>Tool: 批准/拒绝
    Tool-->>Orch: 返回结果
    Orch-->>UI: 返回响应
```

### 配置流跨层

```mermaid
graph LR
    ConfigFile[配置文件] --> ConfigLayer[配置层]
    ConfigLayer --> Orchestration[编排层]
    ConfigLayer --> UserInteraction[用户交互层]

    ConfigLayer -->|模型指针| ModelSelection[模型选择]
    ConfigLayer -->|代理配置| AgentLoading[代理加载]
```

## 边界清晰度评估

| 层 | 边界清晰度 | 依赖方向 | 说明 |
|----|-----------|----------|------|
| 用户交互层 | 高 | → 编排层, → 上下文层 | 不直接访问工具执行层 |
| 编排层 | 高 | → 配置层, → 工具执行层 | 通过工具接口访问 |
| 工具执行层 | 高 | → 权限层 | 工具之间不相互依赖 |
| 上下文层 | 高 | 无 | 被动提供数据 |
| 权限层 | 高 | 无 | 横切关注点 |
| 配置层 | 高 | 无 | 被其他层读取 |
| 服务层 | 高 | 无 | 技术实现层 |

## 重构建议

当前代码结构良好,各层职责清晰。不需要进行 DDD 重构。

**保持原则**:
- 用户交互层不直接访问工具执行层
- 工具执行层之间不相互依赖
- 配置层作为基础设施被其他层读取
- 权限层作为横切关注点独立存在

## 相关文档

- [领域模型总览](domain-models.md) - 查看核心实体
- [实体详细文档](entities/) - 查看每个实体的详细说明
- [架构概览](overview.md) - 系统架构详细说明

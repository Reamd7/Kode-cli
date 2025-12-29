# 架构概览

**更新日期**: 2025-12-29

## 概述

Kode 采用**三层并行架构**设计,专为终端工作流的快速迭代而优化,同时保持与 Claude Code 代理生态系统的兼容性。这种架构实现了高性能、可扩展和安全的 AI 辅助开发体验。

## 系统架构图

```mermaid
graph TB
    subgraph 用户交互层[用户交互层 - User Interaction Layer]
        direction TB
        REPL[REPL.tsx<br/>交互式终端界面]
        Components[UI Components<br/>React组件库]
        Commands[Commands<br/>命令处理系统]

        REPL --> Components
        REPL --> Commands
    end

    subgraph 编排层[编排层 - Orchestration Layer]
        direction TB
        TaskTool[TaskTool<br/>动态代理系统]
        ModelManager[ModelManager<br/>多模型协作]
        AgentSystem[Agent System<br/>代理配置加载]

        TaskTool --> ModelManager
        TaskTool --> AgentSystem
    end

    subgraph 工具执行层[工具执行层 - Tool Execution Layer]
        direction TB
        FileTools[File Tools<br/>Read/Write/Edit]
        SearchTools[Search Tools<br/>Grep/Glob]
        ExecTools[Execution Tools<br/>Bash/其他]
        Permission[Permission System<br/>权限控制]

        FileTools --> Permission
        SearchTools --> Permission
        ExecTools --> Permission
    end

    subgraph 基础设施层[基础设施层 - Infrastructure Layer]
        direction LR
        Context[Context Manager<br/>上下文管理]
        Config[Config System<br/>配置系统]
        Services[Services<br/>API集成]

        Context --> Config
        Services --> Config
    end

    用户交互层 --> 编排层
    编排层 --> 工具执行层
    编排层 --> 基础设施层
    工具执行层 --> 基础设施层

    style 用户交互层 fill:#e1f5ff
    style 编排层 fill:#fff4e1
    style 工具执行层 fill:#e8f5e9
    style 基础设施层 fill:#f3e5f5
```

### 图表导航

**从概览到模块层**:
- [用户交互层详情](entities/command.md) - 查看 Command 实体文档
- [编排层详情](entities/agent.md) - 查看 Agent 实体文档
- [工具执行层详情](entities/tool.md) - 查看 Tool 实体文档
- [基础设施层详情](entities/model-profile.md) - 查看 ModelProfile 实体文档

**从概览到细节层**:
- [消息流转流程](workflows/message-flow.md) - 查看消息流转序列图
- [Agent 加载流程](workflows/agent-loading.md) - 查看 Agent 加载详细流程
- [权限检查流程](workflows/permission-check.md) - 查看权限检查决策树

## 架构核心特性

### 1. 三层并行架构

Kode 的三层架构实现了关注点分离和并行处理:

#### 用户交互层 (User Interaction Layer)
- **位置**: `src/screens/REPL.tsx`, `src/components/`, `src/commands/`
- **职责**:
  - 提供交互式终端界面 (使用 Ink - React for CLI)
  - 处理命令解析和用户输入
  - 实时 UI 更新和语法高亮
  - 显示执行进度和结果
- **特点**:
  - 基于 React 的组件化 UI
  - 支持热重载和快速开发迭代
  - 终端原生体验

#### 编排层 (Orchestration Layer)
- **位置**: `src/tools/TaskTool/`
- **职责**:
  - 动态代理系统,支持任务委托
  - 多模型协作和切换
  - 上下文管理和对话连续性
  - 子代理生命周期管理
- **特点**:
  - **核心创新**: 支持无限 AI 模型的智能协作
  - 运行时模型切换无需重启会话
  - 动态代理配置加载

#### 工具执行层 (Tool Execution Layer)
- **位置**: `src/tools/`
- **职责**:
  - 20+ 专用工具实现不同能力
  - 工具访问权限系统
  - MCP (Model Context Protocol) 集成
- **特点**:
  - 统一的工具接口 (Tool interface)
  - 基于 Zod 的参数验证
  - 安全的沙箱执行环境

### 2. 多模型架构

Kode 的多模型支持是其核心竞争力:

**ModelManager** (`src/utils/model.ts`):
- 统一的模型配置和切换
- 每个模型具有独立的 API 端点、认证和能力
- 模型指针 (Model Pointers): 为不同用途定义默认模型
  - main: 主要对话模型
  - task: 任务执行模型
  - reasoning: 推理模型
  - quick: 快速响应模型

**动态模型切换**:
```typescript
// 运行时切换模型
modelManager.setModel('claude-opus-4-5')
// 所有后续 AI 调用使用新模型
```

### 3. 代理系统 (Agent System)

**动态代理配置加载** (`src/utils/agentLoader.ts`):

5 层优先级系统:
1. **Built-in** (代码内嵌) - 最低优先级
2. `~/.claude/agents/` (Claude Code 用户目录兼容)
3. `~/.kode/agents/` (Kode 用户目录)
4. `./.claude/agents/` (Claude Code 项目目录兼容)
5. `./.kode/agents/` (Kode 项目目录) - 最高优先级

**代理定义格式**:
```markdown
---
name: agent-name
description: "何时使用此代理"
tools: ["FileRead", "Bash"] # 或 "*" 表示所有工具
model: model-name # 可选
---

系统提示内容...
```

**性能优化**:
- **LRU 缓存**: 避免重复文件 I/O
- **热重载**: 文件系统监控实现实时代理更新
- **并行加载**: 所有代理目录并发扫描

### 4. 工具架构

每个工具遵循一致的模式 (`src/tools/[ToolName]/`):

```
[ToolName]/
├── [ToolName].tsx    # 主工具实现 (React UI)
├── prompt.ts         # 工具特定系统提示
└── index.ts          # 工具导出
```

**工具接口**:
- `Tool.call()`: 统一的执行接口
- `Tool.description`: 工具描述 (异步函数)
- `Tool.inputSchema`: 基于 Zod 的参数验证

**权限感知执行**:
- 细粒度权限请求
- 用户批准机制
- 工具能力过滤
- 安全的文件路径验证和沙箱

### 5. 基础设施层

#### 上下文管理
- **MessageContextManager** (`src/utils/messageContextManager.ts`): 智能上下文窗口处理
- **Memory Tools** (`src/tools/MemoryReadTool/`, `src/tools/MemoryWriteTool/`): 跨会话持久化记忆
- **Project Context** (`src/context.ts`): 代码库理解和文件关系

#### 配置系统 (`src/utils/config.ts`)
**分层配置支持**:
- 全局配置 (`~/.kode.json`)
- 项目配置 (`./.kode.json`)
- 环境变量
- CLI 参数覆盖
- 多模型配置文件管理

#### 权限系统 (`src/permissions.ts`)
**安全优先的工具访问**:
- 每次工具使用的细粒度权限请求
- 文件修改和命令执行需要用户批准
- 基于代理配置的工具能力过滤
- 安全的文件路径验证和沙箱

#### 服务层
- **Anthropic Service** (`src/services/claude.ts`): Claude API 集成
- **OpenAI Service** (`src/services/openai.ts`): OpenAI 兼容模型
- **Model Adapter Factory** (`src/services/modelAdapterFactory.ts`): 统一的模型接口
- **MCP Client** (`src/services/mcpClient.ts`): Model Context Protocol 工具扩展

## 架构优势

### 1. 高性能
- 三层并行处理,避免阻塞
- LRU 缓存优化重复操作
- 异步工具描述处理
- 并行代理加载

### 2. 可扩展性
- 插件化工具系统
- 动态代理配置
- 多模型支持
- MCP 协议扩展

### 3. 安全性
- 权限系统
- 沙箱执行
- 文件路径验证
- 用户批准机制

### 4. 开发体验
- 基于 React 的 UI 组件
- TypeScript 严格模式
- 热重载支持
- 清晰的代码组织

### 5. 生态兼容
- Claude Code 兼容
- OpenAI API 兼容
- MCP 协议支持
- 多厂商模型支持

## 关键技术决策

### 为什么使用 Ink (React for CLI)?
- **组件复用**: 利用 React 生态系统的成熟模式
- **状态管理**: Hooks 和 Context 提供清晰的状态管理
- **快速开发**: 声明式 UI 比命令式更容易维护
- **终端原生**: 保留终端应用的原生体验

### 为什么支持多模型?
- **任务优化**: 不同任务适合不同模型
- **成本控制**: 可根据需求选择性价比高的模型
- **可靠性**: 避免单点故障
- **创新**: 利用各模型的优势能力

### 为什么使用动态代理加载?
- **灵活性**: 用户可定制代理行为
- **项目特定**: 每个项目可有专属代理
- **无需编码**: Markdown 配置文件即可定义代理
- **热重载**: 修改配置立即生效

### 为什么分离工具和编排?
- **单一职责**: 工具专注执行,编排专注协调
- **可测试性**: 工具可独立测试
- **可组合性**: 工具可灵活组合
- **并行执行**: 多工具可并行调用

## 开发工作流

### 添加新工具
1. 在 `src/tools/[ToolName]/` 创建目录
2. 实现遵循现有模式的 `[ToolName].tsx`
3. 添加工具特定的 `prompt.ts`
4. 在 `src/tools.ts` 注册
5. 更新代理配置中的工具权限

### 添加新命令
1. 在 `src/commands/[command].tsx` 创建命令文件
2. 实现带有 Ink UI 组件的命令逻辑
3. 在 `src/commands.ts` 注册
4. 添加到帮助系统

### 模型集成
1. 在 `src/constants/models.ts` 添加模型配置
2. 如需,在 `src/services/adapters/` 实现适配器
3. 在 `src/constants/modelCapabilities.ts` 更新模型能力
4. 使用现有工具套件测试

### 代理开发
1. 创建带有适当 YAML frontmatter 的 `.md` 文件
2. 根据范围放置在适当目录
3. 使用 `/agents` 命令测试
4. 验证工具权限正常工作

## 性能考虑

### 异步工具描述
**关键**: 工具描述是必须等待的异步函数:
```typescript
// 错误
const description = tool.description

// 正确
const description = typeof tool.description === 'function'
  ? await tool.description()
  : tool.description
```

### 代理加载性能
- **LRU 缓存**: 避免重复文件 I/O
- **文件系统监控**: 实时代理更新
- **并发扫描**: 所有代理目录并行加载

### UI 框架集成
- **Ink**: 基于 React 的终端 UI 框架
- **组件结构**: 遵循 React 模式,使用 hooks 和 context
- **终端处理**: 复杂交互的自定义输入处理

## 错误处理策略

- **优雅降级**: 加载失败时使用内置代理
- **用户友好错误**: 清晰的错误消息和建议修复
- **调试日志**: 全面的日志系统 (`src/utils/debugLogger.ts`)

## TypeScript 集成

- **严格类型**: 完整的 TypeScript 覆盖,严格模式
- **Zod Schemas**: 所有外部数据的运行时验证
- **工具类型**: 所有工具的一致 `Tool` 接口

## 分形文档导航

本文档采用**分形层次化结构**,每层都提供到相邻层的导航链接:

### 概览层 (Overview Layer) - 当前层

提供系统级的高层次视图,适合快速了解整体架构:
- [架构概览](overview.md) - 当前文档
- [领域模型总览](domain-models.md) - 核心实体列表和关系
- [领域上下文边界](bounded-contexts.md) - 领域边界划分

### 模块层 (Module Layer)

每个实体/流程的详细说明,包含 Mermaid 图表和源文件链接:

#### 实体文档 (Entities)
- [Tool (工具)](entities/tool.md) - 工具抽象接口
- [Message (消息)](entities/message.md) - 消息类型定义
- [Agent (代理)](entities/agent.md) - 代理配置与加载
- [ModelProfile (模型配置)](entities/model-profile.md) - 模型管理
- [Permission (权限)](entities/permission.md) - 权限控制
- [Context (上下文)](entities/context.md) - 项目上下文
- [Command (命令)](entities/command.md) - CLI 命令系统

#### 流程文档 (Workflows)
- [消息流转流程](workflows/message-flow.md) - 消息时序和数据流
- [Agent 加载流程](workflows/agent-loading.md) - 代理加载优先级
- [权限检查流程](workflows/permission-check.md) - 权限验证决策树

### 细节层 (Detail Layer)

源代码中的中文注释,提供实现级别的细节:
- 点击实体文档中的源文件链接可直接跳转到对应代码
- 查看函数/类级别的详细说明、参数和返回值文档
- 了解使用示例和注意事项

### 辅助文档

- [术语表](glossary.md) - 中英文术语对照
- [文档导航首页](README.md) - 返回文档首页

# Kode 项目文档

**项目**: Kode - CLI AI Coding Assistant
**分支**: 001-zh-doc-mermaid
**更新日期**: 2025-12-29

## 概述

Kode 是一个支持多模型协作的 AI 编程助手 CLI 工具。本文档采用分形层次化结构,支持从概览到细节的逐层深入。

## 分形文档导航

本文档采用**分形层次化设计**,每层都提供到相邻层的导航链接,支持逐层深入或快速跳转。

### 概览层 (Overview Layer)

提供系统级的高层次视图,适合新手快速了解整体架构:

| 文档 | 描述 | 适用场景 |
|------|------|----------|
| [架构概览](overview.md) | 系统三层架构总览,包含完整的架构图和核心特性说明 | 了解整体架构设计 |
| [领域模型总览](domain-models.md) | 核心实体列表和关系图 | 快速浏览所有实体 |
| [领域上下文边界](bounded-contexts.md) | 领域边界划分和职责说明 | 理解模块间关系 |

### 模块层 (Module Layer)

每个实体/流程的详细说明,包含 Mermaid 图表和源文件链接:

#### 实体文档 (Entities)

| 实体 | 描述 | 源文件 | 关键流程 |
|------|------|--------|----------|
| [Tool (工具)](entities/tool.md) | 工具抽象接口 | `src/Tool.ts` | 工具调用流程 |
| [Message (消息)](entities/message.md) | 消息类型定义 | `src/query.ts` | [消息流转](workflows/message-flow.md) |
| [Agent (代理)](entities/agent.md) | 代理配置与加载 | `src/utils/agentLoader.ts` | [Agent 加载](workflows/agent-loading.md) |
| [ModelProfile (模型配置)](entities/model-profile.md) | 模型管理 | `src/utils/model.ts` | 模型切换流程 |
| [Permission (权限)](entities/permission.md) | 权限控制 | `src/permissions.ts` | [权限检查](workflows/permission-check.md) |
| [Context (上下文)](entities/context.md) | 项目上下文 | `src/context.ts` | 上下文初始化 |
| [Command (命令)](entities/command.md) | CLI 命令系统 | `src/commands.ts` | 命令执行流程 |

#### 流程文档 (Workflows)

| 流程 | 描述 | 涉及实体 | 图表类型 |
|------|------|----------|----------|
| [消息流转流程](workflows/message-flow.md) | 消息时序和数据流 | Message, Tool, Permission | 序列图 |
| [Agent 加载流程](workflows/agent-loading.md) | 代理加载优先级 | Agent, ModelProfile | 流程图 |
| [权限检查流程](workflows/permission-check.md) | 权限验证决策树 | Permission, Tool | 决策树 |

### 细节层 (Detail Layer)

源代码中的中文注释,提供实现级别的细节:

- **函数/类级别**: 详细的参数说明、返回值类型、使用示例
- **代码内嵌**: 直接在源代码的 JSDoc/TSDoc 注释中
- **访问方式**: 点击实体文档中的源文件链接直接跳转

### 辅助文档

| 文档 | 描述 | 用途 |
|------|------|------|
| [术语表](glossary.md) | 中英文术语对照 | 查找术语定义 |
| [文档导航首页](README.md) | 当前文档 | 快速导航 |

### 导航路径示例

**新手入门路径**:
1. 阅读 [架构概览](overview.md) 了解整体架构
2. 查看 [领域模型总览](domain-models.md) 浏览核心实体
3. 根据需要深入 [实体文档](entities/) 和 [流程文档](workflows/)

**开发者深入路径**:
1. 从 [架构概览](overview.md) 找到感兴趣的层
2. 跳转到对应的 [实体文档](entities/) 查看详细设计
3. 通过源文件链接进入代码查看实现细节

**问题排查路径**:
1. 从 [流程文档](workflows/) 找到相关流程
2. 查看流程图中涉及的 [实体文档](entities/)
3. 通过源文件链接定位到具体代码

## 快速开始

### 5 分钟理解架构

Kode 采用**三层架构**:

```mermaid
graph LR
    User[用户] --> REPL[用户交互层<br/>REPL.tsx]
    REPL --> TaskTool[编排层<br/>TaskTool]
    TaskTool --> Tools[工具执行层<br/>FileRead/Bash/Grep等]
    Tools --> Files[文件系统]
```

### 核心实体速查

| 实体 | 作用 | 源文件 |
|------|------|--------|
| **Tool** | 工具抽象,定义可执行操作 | `src/Tool.ts` |
| **Message** | REPL 与 LLM 通信载体 | `src/query.ts` |
| **Agent** | 特定用途的 AI 助手 | `src/utils/agentLoader.ts` |
| **ModelProfile** | AI 模型配置 | `src/utils/model.ts` |
| **Permission** | 工具访问权限控制 | `src/permissions.ts` |
| **Context** | 项目上下文信息 | `src/context.ts` |
| **Command** | CLI 命令 | `src/commands.ts` |

### 消息流转概览

```mermaid
sequenceDiagram
    participant User
    participant REPL
    participant LLM
    participant Tool

    User->>REPL: 输入消息
    REPL->>LLM: 发送消息 + 上下文
    LLM->>REPL: 返回: 使用 Tool
    REPL->>Tool: 调用工具
    Tool->>REPL: 返回结果
    REPL->>User: 显示结果
```

## 分形文档结构说明

本文档采用**分形层次化设计**,每层都有相似的组织方式:

- **概览层**: 提供系统级的高层次视图,适合新手快速了解
- **模块层**: 每个实体/流程的详细说明,包含 Mermaid 图表和源文件链接
- **细节层**: 源代码中的中文注释,提供实现级别的细节

每层文档都提供到相邻层的导航链接,支持逐层深入或快速跳转。

## Mermaid 可视化图表

本项目使用 Mermaid 图表提供分形层次化的可视化展示。详细导航指南请参考 [Mermaid 分形导航](mermaid-navigation.md)。

### 三层图表结构

#### 概览层图表 (Overview Layer)
- **系统架构图**: `docs/overview.md` - 展示三层架构和各层职责
- **领域上下文边界图**: `docs/bounded-contexts.md` - 展示领域边界划分
- **实体关系总览图**: `docs/domain-models.md` - 展示核心实体关系

#### 模块层图表 (Module Layer)
- **实体类图**: `docs/entities/*.md` - 每个实体的详细类图和架构图
- **类型层次图**: 展示类型继承和实现关系
- **属性关系图**: 展示实体的属性和相互关系

#### 细节层图表 (Detail Layer)
- **序列图**: `docs/workflows/message-flow.md` - 消息流转时序图
- **流程图**: `docs/workflows/agent-loading.md` - Agent 加载流程
- **决策树**: `docs/workflows/permission-check.md` - 权限检查决策树

### 查看图表

**GitHub/GitLab**: 直接在页面中渲染
**本地开发**: 使用 VS Code 的 Markdown Preview Mermaid Support 插件
**在线编辑**: 使用 [Mermaid Live Editor](https://mermaid.live)

如果无法渲染,请参考 [Mermaid 分形导航](mermaid-navigation.md) 中的降级方案。

## 开发指南

### 添加新中文注释

所有 TypeScript 源文件都使用 JSDoc/TSDoc 格式的中文注释:

```typescript
/**
 * 工具接口定义
 * 定义了所有工具必须实现的标准契约
 */
export interface Tool<TInput extends z.ZodObject<any>, TOutput = any> {
  /** 工具名称,用于标识和调用 */
  name: string

  /**
   * 工具执行方法
   * @param input - 验证后的输入参数
   * @param context - 工具调用上下文
   * @returns 异步生成器,产生工具执行结果
   */
  call: (input: z.infer<TInput>, context: ToolUseContext) => AsyncGenerator<...>
}
```

### 更新文档

当代码变更时:
1. 更新相关函数/类的中文注释
2. 检查是否需要更新实体文档
3. 检查是否需要更新 Mermaid 图表
4. 验证文档链接有效性

### 运行验证

```bash
# 检查注释覆盖率
.specify/scripts/bash/check-coverage.sh
```

## 相关文档

- [项目规范](../specs/001-zh-doc-mermaid/spec.md) - 功能需求规范
- [实施计划](../specs/001-zh-doc-mermaid/plan.md) - 技术实施计划
- [快速开始指南](../specs/001-zh-doc-mermaid/quickstart.md) - 开发者快速上手

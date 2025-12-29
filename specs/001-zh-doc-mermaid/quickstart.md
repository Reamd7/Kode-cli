# Quick Start: 快速开始指南

**功能**: 项目中文文档增强与可视化
**Branch**: `001-zh-doc-mermaid`
**Date**: 2025-12-29

## 概述

本指南帮助开发者快速理解 Kode 项目的核心架构、领域实体和关键流程。

## 前置知识

- 熟悉 TypeScript 基本语法
- 了解 React 和 Ink (React for CLI)
- 理解 AI Agent 的基本概念
- 熟悉终端/命令行操作

## 5 分钟快速上手

### 1. 理解核心架构

Kode 采用**三层架构**:

```mermaid
graph LR
    User[用户] --> REPL[用户交互层]
    REPL --> TaskTool[编排层]
    TaskTool --> Tools[工具执行层]
    Tools --> Files[文件系统]
```

### 2. 掌握关键实体

| 实体 | 作用 | 源文件 |
|------|------|--------|
| **Tool** | 工具抽象,定义可执行操作 | `src/Tool.ts` |
| **Message** | REPL 与 LLM 通信载体 | `src/query.ts` |
| **Agent** | 特定用途的 AI 助手 | `src/utils/agentLoader.ts` |
| **ModelProfile** | AI 模型配置 | `src/utils/model.ts` |
| **Permission** | 工具访问权限控制 | `src/permissions.ts` |
| **Context** | 项目上下文信息 | `src/context.ts` |
| **Command** | CLI 命令 | `src/commands.ts` |

### 3. 理解消息流转

```mermaid
sequenceDiagram
    participant User
    participant REPL
    participant LLM
    participant Tool

    User->>REPL: 输入: "帮我读取 package.json"
    REPL->>LLM: 发送消息 + 上下文
    LLM->>REPL: 返回: 使用 FileReadTool
    REPL->>Tool: 调用 FileReadTool
    Tool->>REPL: 返回文件内容
    REPL->>User: 显示结果
```

### 4. 了解领域边界

- **用户交互层**: `src/screens/REPL.tsx` - 处理用户输入和输出
- **编排层**: `src/tools/TaskTool/` - 管理子代理和任务分发
- **工具执行层**: `src/tools/` - 20+ 具体工具实现
- **命令层**: `src/commands/` - CLI 命令处理

### 5. 启动项目

```bash
# 安装依赖
bun install

# 开发模式运行
bun run dev

# 构建分发版本
bun run build

# 运行测试
bun test
```

## 10 分钟深入

### 阅读顺序建议

1. **先读**: `src/Tool.ts` - 理解工具接口
2. **再读**: `src/screens/REPL.tsx` - 理解主流程
3. **然后**: `src/tools/TaskTool/TaskTool.tsx` - 理解任务编排
4. **最后**: `src/utils/model.ts` - 理解模型管理

### 关键流程

#### 消息处理流程

1. 用户输入 → UserMessage
2. 添加 Context (项目上下文)
3. 发送到 LLM → AssistantMessage
4. 解析 ToolUseBlock
5. 检查权限
6. 执行 Tool.call()
7. 返回 ToolResult

#### Agent 加载流程

1. 扫描 5 个目录 (优先级从高到低)
2. 解析 Markdown 文件的 YAML frontmatter
3. 验证必需字段 (name, description)
4. 缓存到 LRU
5. 返回合并后的代理列表

#### 权限检查流程

1. 检查工具是否需要权限
2. 检查是否在 allowedTools 列表中
3. 检查命令前缀是否匹配
4. 检查是否是安全命令 (git status 等)
5. 如果都不是 → 请求用户批准

## 常见问题

### Q: 如何添加新工具?

A: 在 `src/tools/` 创建新目录,实现 Tool 接口,然后在 `src/tools.ts` 中注册。

### Q: 如何添加新命令?

A: 在 `src/commands/` 创建命令文件,实现命令逻辑,然后在 `src/commands.ts` 中注册。

### Q: 如何切换 AI 模型?

A: 使用 `/model` 命令,或修改 `~/.kode.json` 中的 `modelProfiles` 和 `modelPointers`。

### Q: 如何创建自定义 Agent?

A: 在 `~/.kode/agents/` 或 `./.kode/agents/` 创建 `.md` 文件,使用 YAML frontmatter 定义配置。

## 下一步

- 阅读完整的实体文档: `docs/entities/*.md`
- 理解工作流程: `docs/workflows/*.md`
- 查看术语表: `docs/glossary.md`
- 阅读领域上下文边界图: `docs/bounded-contexts.md`

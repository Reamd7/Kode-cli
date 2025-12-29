# Context (上下文) 实体文档

**源文件**: `src/context.ts`
**最后更新**: 2025-12-29

## 导航 (Navigation)

### 分形层次导航
- [↑ 概览层: 架构概览](../overview.md) - 查看系统整体架构
- [↑ 概览层: 领域模型总览](../domain-models.md) - 查看所有核心实体
- [→ 模块层: 其他实体](../domain-models.md#实体文档) - 浏览其他实体文档
- [→ 细节层: 源文件](../../src/context.ts) - 查看代码实现

### 相关实体
- [Message 实体](./message.md) - 消息类型定义
- [Tool 实体](./tool.md) - 工具接口

### 相关流程
- [消息流转流程](../workflows/message-flow.md) - 上下文使用时序

## 概述

Context 管理项目上下文信息,为 AI 对话提供项目相关的背景信息。上下文在对话开始时生成一次,整个对话期间保持不变。

## Context 接口

```typescript
interface ProjectContext {
  [key: string]: string
}
```

## 主要方法

```typescript
// 获取所有项目上下文 (使用 lodash.memoize 缓存)
export const getContext = memoize(
  async (): Promise<ProjectContext>
)

// 设置上下文项
export function setContext(key: string, value: string): void

// 移除上下文项
export function removeContext(key: string): void
```

## 上下文项详解

### gitStatus

Git 仓库的状态信息:

```typescript
{
  branch: "feature-branch",      // 当前分支
  mainBranch: "main",            // 主分支
  status: "..."                  // 文件变更状态 (最多 200 行)
  recentCommits: "...",          // 最近 5 次提交
  userRecentCommit: "..."        // 用户的最近提交
}
```

**限制**: 超过 200 行则截断。

### directoryStructure

项目目录结构快照:

```typescript
{
  tree: "...\nsrc/\n  components/\n  tools/\n..."
}
```

- 使用 LSTool 生成
- 限制 1 秒超时
- 包含完整文件树

**限制**: 超过 200 行则截断;可通过 `dontCrawlDirectory` 配置禁用。

### codeStyle

代码风格分析:

```typescript
{
  indentation: "2 spaces",      // 缩进风格
  naming: "camelCase",           // 命名约定
  // ... 其他风格分析
}
```

基于 `src/utils/style.ts` 分析项目代码风格。

### claudeFiles

AGENTS.md 和 CLAUDE.md 文件引用:

```typescript
{
  claudeFiles: [
    "/path/to/AGENTS.md",
    "/path/to/CLAUDE.md"
  ]
}
```

- 搜索项目目录
- 返回文件路径列表
- 添加到系统提示词

### readme

README.md 内容:

```typescript
{
  readme: "# Project Name\n\n..."
}
```

- 从项目根目录读取
- 如果不存在则返回 null

### projectDocs

合并的项目文档:

```typescript
{
  projectDocs: "AGENTS.md 内容\n---\nCLAUDE.md 内容"
}
```

- AGENTS.md 内容
- CLAUDE.md 内容
- 用 `---` 分隔

## 缓存策略

使用 `lodash.memoize` 缓存:

```mermaid
graph LR
    A[首次调用 getContext] --> B[生成上下文]
    B --> C[存入缓存]
    C --> D[返回上下文]
    E[后续调用] --> F[检查缓存]
    F -->|命中| D
    F -->|未命中| B
```

## 模块层 - Context 管理架构

```mermaid
classDiagram
    class ProjectContext {
        <<interface>>
        +GitStatus gitStatus
        +DirectoryStructure directoryStructure
        +CodeStyle codeStyle
        +ClaudeFiles claudeFiles
        +ReadmeContent readme
        +ProjectDocs projectDocs
    }

    class ContextManager {
        +getContext() Promise~ProjectContext~
        +setContext(key, value) void
        +removeContext(key) void
        -generateGitStatus() GitStatus
        -generateDirectoryStructure() DirectoryStructure
        -generateCodeStyle() CodeStyle
        -findClaudeFiles() ClaudeFiles
        -readReadme() ReadmeContent
        -mergeProjectDocs() ProjectDocs
    }

    class GitStatus {
        +string branch
        +string mainBranch
        +string status
        +string recentCommits
        +string userRecentCommit
    }

    class DirectoryStructure {
        +string tree
        +boolean truncated
    }

    class CodeStyle {
        +string indentation
        +string naming
        +string conventions
    }

    class ClaudeFiles {
        +string[] files
    }

    class ReadmeContent {
        +string content
    }

    class ProjectDocs {
        +string mergedContent
    }

    class LRUCache {
        <<cache>>
        +ProjectContext cachedContext
        +get() ProjectContext
        +set(context) void
        +clear() void
    }

    ContextManager --> ProjectContext : 生成
    ContextManager --> LRUCache : 缓存
    ProjectContext --> GitStatus : 包含
    ProjectContext --> DirectoryStructure : 包含
    ProjectContext --> CodeStyle : 包含
    ProjectContext --> ClaudeFiles : 包含
    ProjectContext --> ReadmeContent : 包含
    ProjectContext --> ProjectDocs : 包含
```

**说明**:
- `ProjectContext` 接口定义所有上下文项
- `ContextManager` 负责生成和缓存上下文
- 每个上下文项 (GitStatus, DirectoryStructure 等) 都是独立生成的
- 使用 `LRUCache` 确保整个对话期间使用相同的上下文

**特点**:
- 对话开始时生成一次
- 整个对话期间保持不变
- 不支持增量更新
- 重启 REPL 后重新生成

## 上下文生成流程

```mermaid
sequenceDiagram
    participant Query
    participant Context
    participant Git
    participant FileSystem

    Query->>Context: getContext()
    Context->>Git: git status
    Git-->>Context: 返回状态
    Context->>FileSystem: 读取目录结构
    FileSystem-->>Context: 返回文件树
    Context->>FileSystem: 读取 README.md
    FileSystem-->>Context: 返回内容
    Context->>FileSystem: 查找 CLAUDE.md/AGENTS.md
    FileSystem-->>Context: 返回路径
    Context-->>Query: 返回完整上下文
```

## 验证规则

1. **目录结构限制**: 超过 200 行则截断
2. **Git 状态限制**: 超过 200 行则截断
3. **文件存在性**: 文件不存在时不报错,返回 null

## 配置选项

| 配置 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `dontCrawlDirectory` | boolean | false | 禁用目录结构生成 |

## 使用方式

上下文自动添加到系统提示词:

```typescript
const systemPrompt = `
You are Kode, an AI coding assistant.

Project Context:
${gitStatus}
${directoryStructure}
${codeStyle}
${claudeFiles}
${readme}
${projectDocs}
`
```

## 关系

```mermaid
graph LR
    Context[Context] -->|included_in| Message[Message]
    Context -->|uses| Git[Git]
    Context -->|uses| FileSystem[FileSystem]
```

## 使用场景

### 场景 1: 新项目开始

用户启动 REPL,系统自动收集项目上下文:

```bash
$ kode
# 自动收集:
# - Git 状态
# - 目录结构
# - README 内容
# - CLAUDE.md/AGENTS.md
```

### 场景 2: 代码分析

AI 使用上下文理解项目:

```
User: 帮我分析这个项目的架构
AI: [基于 gitStatus、directoryStructure、codeStyle 分析]
```

### 场景 3: 遵循项目规范

AI 使用上下文遵循项目约定:

```
User: 添加一个新的工具
AI: [基于 codeStyle 生成符合规范的代码]
```

## 性能考虑

- **生成时间**: 约 1-2 秒 (取决于项目大小)
- **内存占用**: 约 10-50KB (取决于上下文内容)
- **缓存效果**: 后续调用无延迟

## 相关文档

- [Message 实体](./message.md) - 消息类型
- [领域上下文边界](../bounded-contexts.md) - 架构层次
- [快速开始指南](../../specs/001-zh-doc-mermaid/quickstart.md) - 开发者指南

## 源文件链接

- [src/context.ts](../../src/context.ts) - 上下文管理实现

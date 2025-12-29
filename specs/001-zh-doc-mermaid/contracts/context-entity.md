# Context Entity Contract

**Entity**: Context (上下文)
**Source File**: `src/context.ts`
**Generated**: 2025-12-29

## Context 接口

```typescript
interface ProjectContext {
  [key: string]: string
}
```

## 主要方法

```typescript
// 获取所有项目上下文
export const getContext = memoize(
  async (): Promise<ProjectContext> => {
    // 返回包含以下键的对象:
    // - gitStatus: Git 状态信息
    // - directoryStructure: 目录结构
    // - codeStyle: 代码风格分析
    // - claudeFiles: AGENTS.md/CLAUDE.md 引用
    // - readme: README.md 内容
    // - projectDocs: 项目文档内容
  }
)

// 设置上下文项
export function setContext(key: string, value: string): void

// 移除上下文项
export function removeContext(key: string): void
```

## 上下文项详解

### gitStatus

Git 仓库的状态信息:
- 当前分支
- 主分支
- 文件变更状态 (最多 200 行)
- 最近 5 次提交
- 用户的最近提交

### directoryStructure

项目目录结构快照:
- 使用 LSTool 生成
- 限制 1 秒超时
- 包含完整文件树

### codeStyle

代码风格分析:
- 基于 `src/utils/style.ts`
- 分析缩进、命名约定等

### claudeFiles

AGENTS.md 和 CLAUDE.md 文件引用:
- 搜索项目目录
- 返回文件路径列表
- 添加到系统提示词

### readme

README.md 内容:
- 从项目根目录读取
- 如果不存在则返回 null

### projectDocs

合并的项目文档:
- AGENTS.md 内容
- CLAUDE.md 内容
- 用 `---` 分隔

## 缓存策略

使用 `lodash.memoize` 缓存:
- 对话开始时生成一次
- 整个对话期间保持不变
- 不支持增量更新

## 验证规则

1. **目录结构限制**: 超过 200 行则截断
2. **Git 状态限制**: 超过 200 行则截断
3. **文件存在性**: 文件不存在时不报错,返回 null

## 关键约束

- Context 在每次查询开始时获取
- 不支持运行时更新 (除非重启 REPL)
- `dontCrawlDirectory` 配置可以禁用目录结构生成

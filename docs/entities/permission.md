# Permission (权限) 实体文档

**源文件**: `src/permissions.ts`
**最后更新**: 2025-12-29

## 导航 (Navigation)

### 分形层次导航
- [↑ 概览层: 架构概览](../overview.md) - 查看系统整体架构
- [↑ 概览层: 领域模型总览](../domain-models.md) - 查看所有核心实体
- [→ 模块层: 其他实体](../domain-models.md#实体文档) - 浏览其他实体文档
- [→ 细节层: 源文件](../../src/permissions.ts) - 查看代码实现

### 相关实体
- [Tool 实体](./tool.md) - 工具接口
- [Command 实体](./command.md) - 命令系统

### 相关流程
- [权限检查流程](../workflows/permission-check.md) - 权限验证决策树
- [消息流转流程](../workflows/message-flow.md) - 权限检查时序

## 概述

Permission 控制工具访问权限,确保用户对文件修改和命令执行有控制权。系统支持安全命令白名单、前缀匹配和 YOLO 模式。

## 权限检查函数

```typescript
// 检查 Bash 工具是否有权限
export function bashToolHasPermission(
  tool: Tool,
  command: string,
  prefix: string | null,
  context: ToolUseContext,
  allowedTools: string[],
): Promise<PermissionResult>

// 检查精确匹配权限
export function bashToolCommandHasExactMatchPermission(
  tool: Tool,
  command: string,
  allowedTools: string[],
): boolean
```

## PermissionResult

```typescript
export type PermissionResult =
  | { result: true }                    // 允许
  | { result: false; message: string }  // 拒绝(带原因)
```

## 安全命令列表 (无需权限)

```typescript
const SAFE_COMMANDS = new Set([
  'git status',
  'git diff',
  'git log',
  'git branch',
  'pwd',
  'tree',
  'date',
  'which',
])
```

这些命令始终允许执行,无需用户批准。

## 权限检查流程

```mermaid
flowchart TD
    Start[工具调用] --> CheckSafe{安全命令?}
    CheckSafe -->|是| Allow[允许执行]
    CheckSafe -->|否| CheckAllowed{在 allowedTools?}
    CheckAllowed -->|否| Deny[拒绝执行]
    CheckAllowed -->|是| CheckExact{精确匹配?}
    CheckExact -->|是| Allow
    CheckExact -->|否| CheckPrefix{前缀匹配?}
    CheckPrefix -->|是| Allow
    CheckPrefix -->|否| Request[请求用户批准]
    Request --> UserDecision{用户决定}
    UserDecision -->|批准| Allow
    UserDecision -->|拒绝| Deny
```

## 模块层 - Permission 系统架构

```mermaid
classDiagram
    class PermissionSystem {
        <<system>>
        +bashToolHasPermission(tool, command, prefix, context, allowedTools) PermissionResult
        +bashToolCommandHasExactMatchPermission(tool, command, allowedTools) boolean
        +getPermissionKey(tool, input, prefix) string
        -checkSafeCommand(command) boolean
        -checkExactMatch(allowedTools, key) boolean
        -checkPrefixMatch(allowedTools, key) boolean
    }

    class PermissionResult {
        <<type>>
        +boolean result
        +string message
    }

    class AllowedTools {
        <<collection>>
        +string[] items
        +has(key) boolean
        +add(key) void
    }

    class SafeCommands {
        <<set>>
        +Set~string~ commands
        +has(command) boolean
    }

    class PermissionKey {
        <<type>>
        +string toolName
        +string input
        +string prefix
        +toString() string
    }

    class PermissionState {
        <<enum>>
        PENDING
        AUTHORIZED
        DENIED
    }

    PermissionSystem --> PermissionResult : 返回
    PermissionSystem --> AllowedTools : 检查
    PermissionSystem --> SafeCommands : 检查
    PermissionSystem --> PermissionKey : 生成
    AllowedTools --> PermissionKey : 匹配
    PermissionResult --> PermissionState : 映射
```

**说明**:
- `PermissionSystem` 核心权限检查逻辑
- `PermissionResult` 表示权限检查结果 (允许/拒绝)
- `AllowedTools` 管理已批准的工具调用列表
- `SafeCommands` 定义无需权限的安全命令
- `PermissionKey` �一标识工具调用
- `PermissionState` 枚举权限状态

## 权限键生成

```typescript
function getPermissionKey(
  tool: Tool,
  input: any,
  prefix: string | null,
): string
```

格式: `ToolName:input:prefix`

示例:
- `BashTool:git status:git`
- `FileReadTool:/path/to/file:null`

## allowedTools 结构

`allowedTools` 是一个字符串数组,包含允许的工具调用:

```typescript
[
  "BashTool:git status",           // 精确匹配
  "BashTool:git",                  // 前缀匹配
  "FileReadTool",                  // 工具级别允许
  "WriteTool:/safe/path/*",        // 路径模式
]
```

## 匹配规则

### 1. 精确匹配优先

如果 `allowedTools` 中有精确匹配,直接允许:

```typescript
allowedTools: ["BashTool:git status"]
"BashTool:git status"  // ✓ 允许
"BashTool:git log"     // ✗ 需要批准
```

### 2. 前缀匹配

如果前缀匹配,该前缀下的所有命令都允许:

```typescript
allowedTools: ["BashTool:git"]
"BashTool:git status"  // ✓ 允许
"BashTool:git log"     // ✓ 允许
"BashTool:npm install" // ✗ 需要批准
```

### 3. 工具级别

如果只有工具名,所有调用都允许:

```typescript
allowedTools: ["FileReadTool"]
"FileReadTool:/path/to/file"  // ✓ 允许
```

## YOLO 模式

当启用 YOLO 模式时:
- 跳过所有权限检查
- 所有工具调用自动批准
- **警告**: 仅在可信环境中使用

**触发方式**: 在配置中设置 `YOLO: true`

## 状态转换

```mermaid
stateDiagram-v2
    [*] --> 未授权: 工具调用请求

    未授权 --> 检查安全模式: safeMode?
    检查安全模式 --> 自动允许: !safeMode
    检查安全模式 --> 检查安全命令: safeMode == true

    检查安全命令 --> 自动允许: SAFE_COMMANDS
    检查安全命令 --> 检查已授权: 非安全命令

    检查已授权 --> 自动允许: 在 allowedTools
    检查已授权 --> 权限请求: 不在 allowedTools

    权限请求 --> 已授权: 用户批准
    权限请求 --> 拒绝: 用户拒绝

    自动允许 --> 已授权: 继续执行
    已授权 --> 工具执行: 权限通过

    工具执行 --> [*]: 执行完成
    拒绝 --> [*]: 返回错误

    note right of 未授权
        初始状态
        检查权限前
    end note

    note right of 权限请求
        显示 UI 提示
        用户选择
    end note

    note right of 已授权
        包括自动允许
        和用户批准
    end note

    note right of 拒绝
        返回错误消息
        is_error: true
    end note
```

## 验证规则

1. **默认拒绝**: 如果命令不在 `allowedTools` 中,默认请求用户批准
2. **前缀匹配**: 命令前缀匹配后,该前缀下的所有命令都被允许
3. **精确匹配优先**: 精确匹配优先于前缀匹配
4. **安全命令例外**: `SAFE_COMMANDS` 中的命令始终允许

## 关系

```mermaid
graph LR
    Tool[Tool] -->|请求| Permission[Permission]
    Permission -->|检查| AllowedTools[allowedTools]
    Permission -->|提示| User[用户]
    User -->|批准| Permission
    Permission -->|返回| Tool
```

## 使用场景

### 场景 1: 安全命令

```bash
# 无需批准
git status
pwd
date
```

### 场景 2: 文件读取

```typescript
// 首次调用需要批准
FileReadTool("/path/to/file")

// 批准后,后续相同调用自动允许
```

### 场景 3: 文件写入

```typescript
// 始终需要批准
WriteTool("/path/to/file", content)
```

### 场景 4: 命令执行

```typescript
// 前缀匹配
allowedTools: ["BashTool:git"]

// 允许所有 git 命令
BashTool("git status")    // ✓
BashTool("git log")       // ✓
BashTool("npm install")   // ✗ 需要批准
```

## 安全注意事项

1. **文件写入**: 始终需要权限
2. **命令执行**: 危险命令需要额外验证
3. **YOLO 模式**: 仅在可信环境使用
4. **权限持久化**: 权限仅在当前会话有效

## 相关文档

- [Tool 实体](./tool.md) - 工具接口
- [权限检查流程](../workflows/permission-check.md) - 详细决策树
- [术语表](../glossary.md) - 权限相关术语

## 源文件链接

- [src/permissions.ts](../../src/permissions.ts) - 权限检查实现

# 权限检查流程文档

**最后更新**: 2025-12-29

## 导航 (Navigation)

### 分形层次导航
- [↑ 概览层: 架构概览](../overview.md) - 查看系统整体架构
- [↑ 概览层: 领域模型总览](../domain-models.md) - 查看所有核心实体
- [→ 模块层: 其他流程](../README.md#流程文档-workflows) - 浏览其他流程文档
- [→ 模块层: 实体文档](../entities/) - 查看实体详细文档

### 相关实体
- [Permission 实体](../entities/permission.md) - 权限系统详解
- [Tool 实体](../entities/tool.md) - 工具接口
- [Command 实体](../entities/command.md) - 命令系统

### 相关流程
- [消息流转流程](./message-flow.md) - 权限检查时序
- [Agent 加载流程](./agent-loading.md) - 代理加载流程

## 概述

本文档详细描述了 Kode 系统中的权限检查流程,包括安全命令白名单、权限验证逻辑和 YOLO 模式。

## 权限检查决策树

```mermaid
flowchart TD
    Start["工具调用请求<br/>hasPermissionsToUseTool()"] --> CheckSafeMode{safeMode 启用?}

    CheckSafeMode -->|否| AllowNoSafe["允许执行<br/>非安全模式"]
    CheckSafeMode -->|是| CheckAbort{是否中止?}

    CheckAbort -->|是| Abort["抛出 AbortError"]
    CheckAbort -->|否| CheckNeedsPerm{工具需要权限?}

    CheckNeedsPerm -->|否| AllowNoPerm["允许执行<br/>无需权限"]
    CheckNeedsPerm -->|是| CheckToolType{工具类型?}

    CheckToolType -->|BashTool| BashCheck["BashTool 权限检查"]
    CheckToolType -->|FileEdit/Write| FilePerm["文件编辑权限<br/>仅会话级别"]
    CheckToolType -->|其他工具| OtherPerm["其他工具权限检查"]

    BashCheck --> CheckSafeCmd{安全命令?}
    CheckSafeCmd -->|是| AllowSafeCmd["允许执行<br/>SAFE_COMMANDS"]
    CheckSafeCmd -->|否| BashExact{精确匹配?}

    BashExact -->|是| AllowBashExact["允许执行<br/>精确匹配"]
    BashExact -->|否| BashPrefix{前缀匹配?}

    BashPrefix -->|是| AllowBashPrefix["允许执行<br/>前缀匹配"]
    BashPrefix -->|否| BashSubCmd{检查子命令}

    BashSubCmd --> CheckSubCmds{所有子命令<br/>都有权限?}
    CheckSubCmds -->|是| AllowSubCmds["允许执行<br/>所有子命令"]
    CheckSubCmds -->|否| RequestBash["请求用户批准"]

    FilePerm --> RequestFile["请求用户批准"]
    OtherPerm --> CheckAllowed{在 allowedTools?}

    CheckAllowed -->|是| AllowAllowed["允许执行<br/>已授权"]
    CheckAllowed -->|否| RequestOther["请求用户批准"]

    RequestBash --> UserDecision{用户决定}
    RequestFile --> UserDecision
    RequestOther --> UserDecision

    UserDecision -->|批准| SavePerm["savePermission()"]
    UserDecision -->|拒绝| Deny["拒绝执行"]

    SavePerm --> AllowUser["允许执行<br/>用户批准"]

    AllowNoSafe --> Execute["执行工具"]
    AllowNoPerm --> Execute
    AllowSafeCmd --> Execute
    AllowBashExact --> Execute
    AllowBashPrefix --> Execute
    AllowSubCmds --> Execute
    AllowAllowed --> Execute
    AllowUser --> Execute
    Deny --> Error["返回错误<br/>is_error: true"]

    style CheckSafeMode fill:#e3f2fd,stroke:#1565c0
    style CheckToolType fill:#fff3e0,stroke:#ef6c00
    style UserDecision fill:#f3e5f5,stroke:#7b1fa2
    style Deny fill:#ffebee,stroke:#c62828
    style Execute fill:#e8f5e9,stroke:#2e7d32
```

### 决策树节点说明

| 节点 | 说明 | 相关代码 |
|------|------|----------|
| **safeMode 检查** | 如果未启用安全模式,直接允许所有工具 | `if (!context.options.safeMode)` |
| **中止检查** | 检查 AbortController 信号 | `if (context.abortController.signal.aborted)` |
| **工具需要权限** | 调用 `tool.needsPermissions(input)` | 工具方法 |
| **BashTool** | 特殊处理:支持安全命令、精确匹配、前缀匹配 | `bashToolHasPermission()` |
| **文件编辑工具** | FileEditTool, FileWriteTool, NotebookEditTool | 仅会话级权限 |
| **其他工具** | 检查 permissionKey 是否在 allowedTools | `getPermissionKey()` |
| **安全命令** | git status, git diff, pwd 等只读命令 | `SAFE_COMMANDS` Set |
| **精确匹配** | allowedTools 中有完整的命令字符串 | `bashToolCommandHasExactMatchPermission()` |
| **前缀匹配** | allowedTools 中有命令前缀 (如 "git") | `bashToolCommandHasPermission()` |
| **子命令检查** | 复杂命令 (如 `cd /path && npm install`) | `getCommandSubcommandPrefix()` |
| **用户决定** | 显示权限请求 UI | `<PermissionRequest>` 组件 |
| **保存权限** | 添加到 allowedTools 数组 | `savePermission()` |

## 权限检查流程图

```mermaid
sequenceDiagram
    participant Tool
    participant Permission
    participant User
    participant Bash

    Tool->>Permission: 请求权限
    Permission->>Permission: 检查 YOLO 模式

    alt YOLO 模式
        Permission-->>Tool: 跳过检查
    else 正常模式
        Permission->>Permission: 检查安全命令列表

        alt 安全命令
            Permission-->>Tool: 允许执行
        else 非安全命令
            Permission->>Permission: 检查 allowedTools

            alt 在 allowedTools 中
                Permission->>Permission: 检查匹配类型
                Permission-->>Tool: 允许执行
            else 不在 allowedTools 中
                Permission->>User: 请求批准
                User->>Permission: 用户决定

                alt 批准
                    Permission-->>Tool: 允许执行
                else 拒绝
                    Permission-->>Tool: 拒绝执行
                end
            end
        end
    end

    Tool->>Bash: 执行工具
```

## 安全命令列表

以下命令无需权限检查:

```typescript
const SAFE_COMMANDS = new Set([
  'git status',      // Git 状态查询
  'git diff',        // Git 差异查看
  'git log',         // Git 日志查看
  'git branch',      // Git 分支查看
  'pwd',             // 当前工作目录
  'tree',            // 目录树显示
  'date',            // 日期时间
  'which',           // 命令路径查找
])
```

## 权限键生成

```typescript
function getPermissionKey(
  tool: Tool,
  input: any,
  prefix: string | null,
): string {
  // 格式: ToolName:input:prefix
  return `${tool.name}:${input}:${prefix}`
}
```

**示例**:
- `BashTool:git status:git` - git status 命令
- `BashTool:npm install:null` - npm install 命令
- `FileReadTool:/path/to/file:null` - 文件读取

## allowedTools 结构

`allowedTools` 是一个字符串数组,包含允许的工具调用模式:

```typescript
[
  "BashTool:git status",           // 精确匹配
  "BashTool:git",                  // 前缀匹配
  "FileReadTool",                  // 工具级别允许
  "WriteTool:/safe/path/*",        // 路径模式
]
```

## 匹配规则

### 1. 精确匹配 (最高优先级)

```typescript
if (allowedTools.includes(exactKey)) {
  return true
}
```

```mermaid
graph LR
    A[BashTool:git status] -->|精确匹配| B[允许]
    C[BashTool:git log] -->|不匹配| D[检查前缀]
```

### 2. 前缀匹配

```typescript
for (const allowed of allowedTools) {
  if (key.startsWith(allowed + ':')) {
    return true
  }
}
```

```mermaid
graph LR
    A[BashTool:git] -->|前缀| B[BashTool:git status ✓]
    A -->|前缀| C[BashTool:git log ✓]
    A -->|非前缀| D[BashTool:npm install ✗]
```

### 3. 工具级别匹配

```typescript
if (allowedTools.includes(toolName)) {
  return true
}
```

## 权限检查函数

### bashToolHasPermission

```typescript
export async function bashToolHasPermission(
  tool: Tool,
  command: string,
  prefix: string | null,
  context: ToolUseContext,
  allowedTools: string[],
): Promise<PermissionResult>
```

**参数**:
- `tool`: 工具实例
- `command`: Bash 命令字符串
- `prefix`: 命令前缀 (如 "git")
- `context`: 工具调用上下文
- `allowedTools`: 允许的工具列表

**返回**:
```typescript
type PermissionResult =
  | { result: true }                    // 允许
  | { result: false; message: string }  // 拒绝 (带原因)
```

## 使用场景

### 场景 1: 安全命令

```bash
# 无需批准
git status
pwd
date
```

流程:
```mermaid
graph LR
    A[git status] --> B[在 SAFE_COMMANDS?]
    B -->|是| C[允许执行]
```

### 场景 2: 精确匹配

```typescript
allowedTools = ["BashTool:git status"]

// 允许
"BashTool:git status"  // ✓ 精确匹配

// 需要批准
"BashTool:git log"     // ✗ 不在列表中
```

### 场景 3: 前缀匹配

```typescript
allowedTools = ["BashTool:git"]

// 允许所有 git 命令
"BashTool:git status"    // ✓ 前缀匹配
"BashTool:git log"       // ✓ 前缀匹配
"BashTool:git diff"      // ✓ 前缀匹配

// 需要批准
"BashTool:npm install"   // ✗ 非前缀
```

### 场景 4: 工具级别

```typescript
allowedTools = ["FileReadTool"]

// 允许所有文件读取
"FileReadTool:/path/to/file"  // ✓ 工具级别允许
"FileReadTool:/another/path"  // ✓ 工具级别允许

// 需要批准
"WriteTool:/path/to/file"    // ✗ 工具不在列表
```

## YOLO 模式

### 启用方式

在配置中设置:

```json
{
  "YOLO": true
}
```

### 行为

```mermaid
graph LR
    A[工具调用] --> B{YOLO 模式?}
    B -->|是| C[跳过所有检查]
    B -->|否| D[正常检查]
    C --> E[执行工具]
    D --> E
```

**警告**: YOLO 模式会跳过所有权限检查,仅应在可信环境中使用。

## 状态转换

```mermaid
stateDiagram-v2
    [*] --> 未授权: 工具调用
    未授权 --> 权限请求: 需要批准
    权限请求 --> 已授权: 用户批准
    权限请求 --> 拒绝: 用户拒绝
    未授权 --> 已授权: 安全命令/已允许
    已授权 --> [*]: 执行工具
    拒绝 --> [*]: 返回错误
```

## 错误处理

### 权限被拒绝

```typescript
if (permissionResult.result === false) {
  yield createUserMessage([{
    type: 'tool_result',
    content: permissionResult.message,
    is_error: true,
    tool_use_id: toolUseID
  }])
}
```

### 用户看到的消息

```
❌ Permission denied: Writing to /etc/hosts requires user approval.
```

## 最佳实践

1. **默认最小权限**: only grant permissions when needed
2. **使用前缀匹配**: 批量允许同类命令 (如 `git:*`)
3. **避免 YOLO 模式**: 除非在完全可信的环境中
4. **定期审查 allowedTools**: 移除不再需要的权限

## 相关文档

- [Permission 实体](../entities/permission.md) - 权限系统详解
- [Tool 实体](../entities/tool.md) - 工具接口
- [消息流转流程](./message-flow.md) - 工具执行上下文

## 源文件链接

- [src/permissions.ts](../../src/permissions.ts) - 权限检查实现

# Permission Entity Contract

**Entity**: Permission (权限)
**Source File**: `src/permissions.ts`
**Generated**: 2025-12-29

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
  | { result: true }
  | { result: false; message: string }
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

## 权限键生成

```typescript
function getPermissionKey(
  tool: Tool,
  input: any,
  prefix: string | null,
): string
```

格式: `ToolName:input:prefix`

## YOLO 模式

当启用 YOLO 模式时:
- 跳过所有权限检查
- 在文档中必须明确警告安全风险
- 仅用于可信环境

## 验证规则

1. **默认拒绝**: 如果命令不在 `allowedTools` 中,默认拒绝
2. **前缀匹配**: 命令前缀匹配后,该前缀下的所有命令都被允许
3. **精确匹配优先**: 精确匹配优先于前缀匹配
4. **安全命令例外**: `SAFE_COMMANDS` 中的命令始终允许

## 关键约束

- 权限检查是同步的 (不阻塞)
- 允许的工具有列表存储在项目配置中
- 文件写入操作总是需要权限

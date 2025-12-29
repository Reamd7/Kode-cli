# Command Entity Contract

**Entity**: Command (命令)
**Source File**: `src/commands.ts`, `src/commands/`
**Generated**: 2025-12-29

## 命令接口

```typescript
export interface Command {
  // 命令名称 (不带 /)
  name: string

  // 命令处理函数
  handler: (args: string[], context: CommandContext) => Promise<void> | void

  // 命令描述
  description?: string

  // 参数说明
  args?: string

  // 示例
  example?: string
}
```

## 核心命令列表

| 命令 | 描述 | 处理文件 |
|------|------|----------|
| `/model` | 切换 AI 模型 | `src/commands/model.tsx` |
| `/config` | 打开配置面板 | `src/commands/config.tsx` |
| `/cost` | 显示成本统计 | `src/commands/cost.tsx` |
| `/agents` | 管理代理配置 | `src/commands/agents.tsx` |
| `/clear` | 清除对话历史 | `src/commands/clear.tsx` |
| `/help` | 显示帮助信息 | `src/commands/help.tsx` |
| `/init` | 初始化项目上下文 | `src/commands/init.tsx` |

## 命令解析

用户输入格式:
```
/command_name arg1 arg2 ...
```

解析流程:
1. 检测 `/` 前缀
2. 提取命令名称
3. 分离参数
4. 查找命令处理器
5. 执行命令

## 命令上下文

```typescript
interface CommandContext {
  // REPL 实例
  repl: REPL

  // 当前消息状态
  messages: Message[]

  // 设置消息函数
  setMessages: (messages: Message[]) => void

  // 其他上下文信息...
}
```

## 验证规则

1. **命名规范**: 命令名称必须小写,使用 kebab-case
2. **唯一性**: 命令名称必须唯一
3. **注册要求**: 命令必须在 `src/commands.ts` 中注册才能使用

## 关键约束

- 命令在 REPL 中同步执行
- 命令不能嵌套调用
- 命令执行期间不能进行其他输入

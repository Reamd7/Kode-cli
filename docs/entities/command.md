# Command (命令) 实体文档

**源文件**: `src/commands.ts`, `src/commands/`
**最后更新**: 2025-12-29

## 导航 (Navigation)

### 分形层次导航
- [↑ 概览层: 架构概览](../overview.md) - 查看系统整体架构
- [↑ 概览层: 领域模型总览](../domain-models.md) - 查看所有核心实体
- [→ 模块层: 其他实体](../domain-models.md#实体文档) - 浏览其他实体文档
- [→ 细节层: 源文件](../../src/commands.ts) - 查看代码实现

### 相关实体
- [ModelProfile 实体](./model-profile.md) - 模型管理
- [Agent 实体](./agent.md) - 代理配置

### 相关流程
- [消息流转流程](../workflows/message-flow.md) - 命令执行流程

## 概述

Command 是 CLI 交互命令系统,提供 `/model`、`/config`、`/cost`、`/agents` 等用户交互命令。

## Command 接口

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

## CommandContext

命令执行上下文:

```typescript
interface CommandContext {
  repl: REPL                      // REPL 实例
  messages: Message[]             // 当前消息列表
  setMessages: (messages: Message[]) => void  // 设置消息函数
  // ... 其他上下文信息
}
```

## 核心命令列表

| 命令 | 描述 | 处理文件 | 参数 |
|------|------|----------|------|
| `/model` | 切换 AI 模型 | `src/commands/model.tsx` | `[model-name]` |
| `/config` | 打开配置面板 | `src/commands/config.tsx` | - |
| `/cost` | 显示成本统计 | `src/commands/cost.ts` | - |
| `/agents` | 管理代理配置 | `src/commands/agents.tsx` | - |
| `/clear` | 清除对话历史 | `src/commands/clear.ts` | - |
| `/help` | 显示帮助信息 | `src/commands/help.tsx` | `[command]` |
| `/init` | 初始化项目上下文 | `src/commands/init.ts` | - |

## 命令解析

用户输入格式:
```
/command_name arg1 arg2 ...
```

解析流程:
```mermaid
flowchart TD
    Input[用户输入] --> Detect{检测 / 前缀}
    Detect -->|有| Extract[提取命令名称]
    Detect -->|无| Message[作为消息处理]
    Extract --> ParseArgs[分离参数]
    ParseArgs --> Lookup[查找命令处理器]
    Lookup -->|找到| Execute[执行命令]
    Lookup -->|未找到| Error[显示错误]
    Execute --> Output[返回结果]
```

## 命令执行流程

```mermaid
sequenceDiagram
    participant User
    participant REPL
    participant Parser
    participant Command
    participant Handler

    User->>REPL: /model claude-opus
    REPL->>Parser: 解析命令
    Parser->>Parser: 提取 name="model", args=["claude-opus"]
    Parser->>Command: 查找命令
    Command-->>Parser: 返回 handler
    Parser->>Handler: 执行(args, context)
    Handler->>Handler: 处理逻辑
    Handler-->>REPL: 返回结果
    REPL-->>User: 显示输出
```

## 模块层 - Command 系统架构

```mermaid
classDiagram
    class Command {
        <<interface>>
        +string name
        +Handler handler
        +string description
        +string args
        +string example
    }

    class CommandContext {
        +REPL repl
        +Message[] messages
        +Function setMessages
        +ModelManager modelManager
        +Config config
    }

    class Handler {
        <<type>>
        +Function async
    }

    class CommandRegistry {
        +Command[] commands
        +register(command) void
        +find(name) Command|undefined
        +list() Command[]
    }

    class CommandParser {
        +parse(input) ParsedCommand
        -isCommand(input) boolean
        -extractName(input) string
        -extractArgs(input) string[]
    }

    class ParsedCommand {
        +string name
        +string[] args
        +boolean isValid
    }

    class ModelCommand {
        +string name = "model"
        +description = "切换 AI 模型"
        +handler(args, context)
    }

    class ConfigCommand {
        +string name = "config"
        +description = "打开配置面板"
        +handler(args, context)
    }

    class CostCommand {
        +string name = "cost"
        +description = "显示成本统计"
        +handler(args, context)
    }

    class AgentsCommand {
        +string name = "agents"
        +description = "管理代理配置"
        +handler(args, context)
    }

    class ClearCommand {
        +string name = "clear"
        +description = "清除对话历史"
        +handler(args, context)
    }

    class HelpCommand {
        +string name = "help"
        +description = "显示帮助信息"
        +handler(args, context)
    }

    Command --> Handler : 包含
    Handler --> CommandContext : 使用
    CommandRegistry --> Command : 管理
    CommandParser --> ParsedCommand : 产生
    ModelCommand ..|> Command : 实现
    ConfigCommand ..|> Command : 实现
    CostCommand ..|> Command : 实现
    AgentsCommand ..|> Command : 实现
    ClearCommand ..|> Command : 实现
    HelpCommand ..|> Command : 实现
```

**说明**:
- `Command` 接口定义所有命令的结构
- `CommandContext` 提供命令执行时的上下文
- `CommandRegistry` 管理所有已注册命令
- `CommandParser` 负责解析用户输入
- 具体命令 (ModelCommand, ConfigCommand 等) 实现 Command 接口

## 命令示例

### /model - 切换模型

```bash
# 显示可用模型列表
/model

# 切换到指定模型
/model claude-opus-4-20250514

# 切换到模型指针
/model reasoning
```

### /config - 打开配置

```bash
# 打开配置编辑界面
/config
```

### /cost - 显示成本

```bash
# 显示当前会话成本
/cost
```

### /agents - 管理代理

```bash
# 列出所有代理
/agents

# 重新加载代理配置
/agents --reload
```

### /clear - 清除历史

```bash
# 清除对话历史
/clear
```

### /help - 显示帮助

```bash
# 显示所有命令
/help

# 显示特定命令帮助
/help model
```

## 命令注册

命令在 `src/commands.ts` 中注册:

```typescript
export const commands: Command[] = [
  {
    name: 'model',
    description: 'Switch AI model',
    handler: async (args, context) => { ... }
  },
  // ... 其他命令
]
```

## 验证规则

1. **命名规范**: 命令名称必须小写,使用 kebab-case
2. **唯一性**: 命令名称必须唯一
3. **注册要求**: 命令必须在 `src/commands.ts` 中注册才能使用

## 关系

```mermaid
graph LR
    UserMessage[UserMessage] -->|触发| Command[Command]
    Command -->|修改| ModelManager[ModelManager]
    Command -->|管理| Agent[Agent]
    Command -->|清除| MessageHistory[消息历史]
```

## 命令特性

### 同步执行

命令在 REPL 中同步执行,执行期间不能进行其他输入。

### 无嵌套

命令不能嵌套调用,一个命令完成后才能执行下一个。

### 上下文访问

命令可以访问 REPL 上下文,包括消息历史、模型管理器等。

## 自定义命令

添加新命令的步骤:

1. 在 `src/commands/` 创建命令文件
2. 实现 Command 接口
3. 在 `src/commands.ts` 中注册

**示例**:
```typescript
// src/commands/mycommand.tsx
export const myCommand: Command = {
  name: 'mycommand',
  description: 'My custom command',
  handler: async (args, context) => {
    console.log('执行自定义命令')
  }
}
```

## 使用场景

1. **模型切换**: `/model` 切换对话使用的 AI 模型
2. **配置管理**: `/config` 编辑项目配置
3. **成本追踪**: `/cost` 查看 API 调用成本
4. **代理管理**: `/agents` 查看和管理代理配置
5. **会话管理**: `/clear` 清除对话历史

## 相关文档

- [ModelProfile 实体](./model-profile.md) - 模型配置
- [Agent 实体](./agent.md) - 代理管理
- [Message 实体](./message.md) - 消息类型
- [快速开始指南](../../specs/001-zh-doc-mermaid/quickstart.md) - 命令使用示例

## 源文件链接

- [src/commands.ts](../../src/commands.ts) - 命令注册
- [src/commands/model.tsx](../../src/commands/model.tsx) - /model 命令
- [src/commands/config.tsx](../../src/commands/config.tsx) - /config 命令
- [src/commands/cost.ts](../../src/commands/cost.ts) - /cost 命令
- [src/commands/agents.tsx](../../src/commands/agents.tsx) - /agents 命令
- [src/commands/clear.ts](../../src/commands/clear.ts) - /clear 命令
- [src/commands/help.tsx](../../src/commands/help.tsx) - /help 命令

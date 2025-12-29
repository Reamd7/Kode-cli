# 术语表 | Glossary

**更新日期**: 2025-12-29

## 概述

本文档列出了 Kode 项目中使用的中英文技术术语,确保文档和注释中术语的一致性。

## 核心实体术语

| 中文术语 | 英文术语 | 定义 |
|---------|---------|------|
| **工具** | Tool | 定义可执行操作的标准接口,包含 name、description、inputSchema 和 call 方法 |
| **消息** | Message | REPL 与 LLM 之间通信的载体,包含 UserMessage、AssistantMessage、ProgressMessage 三种类型 |
| **代理** | Agent | 具有特定用途和工具配置的 AI 助手,通过 markdown 文件定义 |
| **模型配置** | ModelProfile | 单个 AI 模型的配置信息,包含 provider、modelName、apiKey 等 |
| **模型管理器** | ModelManager | 管理多个模型配置,支持模型指针(main/task/reasoning/quick)进行动态切换 |
| **权限** | Permission | 控制工具访问权限的安全机制,包含 allowedTools 和权限检查逻辑 |
| **上下文** | Context | 为 AI 对话提供的项目背景信息,包含 git 状态、目录结构、代码风格等 |
| **命令** | Command | CLI 交互命令,如 `/model`、`/config`、`/cost`、`/agents` 等 |

## 消息相关术语

| 中文术语 | 英文术语 | 定义 |
|---------|---------|------|
| **用户消息** | UserMessage | 用户输入的消息类型,包含 message、type、uuid 和可选的 toolUseResult |
| **助手消息** | AssistantMessage | AI 助手返回的消息类型,包含 message、type、costUSD、durationMs |
| **进度消息** | ProgressMessage | 长时间操作的进度更新消息,关联到特定的 ToolUseBlock |
| **工具使用块** | ToolUseBlock | AssistantMessage 中包含的工具调用指令 |
| **工具结果** | ToolResult | 工具执行后的返回结果 |
| **查询** | query | 消息处理函数,将 UserMessage 转换为 AssistantMessage |

## Agent 相关术语

| 中文术语 | 英文术语 | 定义 |
|---------|---------|------|
| **代理类型** | agentType | 代理的唯一标识符 |
| **使用场景** | whenToUse | 描述代理适用场景的文本 |
| **系统提示词** | systemPrompt | 代理的系统指令,定义其行为和能力 |
| **工具列表** | tools | 代理可访问的工具列表,或 '*' 表示所有工具 |
| **加载优先级** | loading priority | 5 层优先级系统:built-in → ~/.claude/ → ~/.kode/ → ./.claude/ → ./.kode/ |

## 模型相关术语

| 中文术语 | 英文术语 | 定义 |
|---------|---------|------|
| **模型指针** | model pointer | 指向特定用途的默认模型,包含 main/task/reasoning/quick |
| **提供商** | provider | AI 服务提供商,如 anthropic、openai |
| **主模型** | main model | 默认的主对话模型 |
| **任务模型** | task model | TaskTool 使用的默认模型 |
| **推理模型** | reasoning model | 用于复杂推理任务的模型 |
| **快速模型** | quick model | 用于快速响应的轻量级模型 |

## 权限相关术语

| 中文术语 | 英文术语 | 定义 |
|---------|---------|------|
| **允许工具列表** | allowedTools | 当前会话允许执行的工具列表 |
| **安全模式** | safeMode | 启用严格权限检查的模式 |
| **安全命令** | safe commands | 无需权限检查的命令,如 git status、pwd 等 |
| **YOLO 模式** | YOLO mode | 跳过所有权限检查的危险模式(仅用于可信环境) |
| **权限检查** | permission check | 验证工具调用是否被允许的过程 |

## 架构相关术语

| 中文术语 | 英文术语 | 定义 |
|---------|---------|------|
| **三层架构** | three-layer architecture | 用户交互层、编排层、工具执行层的分层设计 |
| **用户交互层** | User Interaction Layer | 处理用户输入输出的界面层,包含 REPL、Components、Commands |
| **编排层** | Orchestration Layer | 管理任务分发和子代理的中间层,包含 TaskTool、ArchitectTool |
| **工具执行层** | Tool Execution Layer | 实现具体功能的工具层,包含 20+ 工具实现 |
| **领域上下文边界** | Bounded Context | 领域模块的边界划分,如用户交互、编排、工具执行等上下文 |
| **分形结构** | fractal structure | 自相似的层次化组织方式,从概览到细节保持一致的模式 |

## 工具相关术语

| 中文术语 | 英文术语 | 定义 |
|---------|---------|------|
| **输入模式** | inputSchema | 使用 Zod 定义的输入参数验证 schema |
| **工具描述** | description | 工具功能的文字说明,用于 AI 理解工具用途 |
| **异步生成器** | AsyncGenerator | 工具执行方法的返回类型,支持流式输出 |
| **工具上下文** | ToolUseContext | 工具调用时的上下文信息 |

## 上下文相关术语

| 中文术语 | 英文术语 | 定义 |
|---------|---------|------|
| **Git 状态** | gitStatus | 当前 Git 仓库的状态信息 |
| **目录结构** | directoryStructure | 项目目录的树状结构快照 |
| **代码风格** | codeStyle | 项目的代码风格分析结果 |
| **项目上下文** | ProjectContext | 汇总的项目元信息 |

## 配置相关术语

| 中文术语 | 英文术语 | 定义 |
|---------|---------|------|
| **全局配置** | global config | 位于 ~/.kode.json 的用户级配置 |
| **项目配置** | project config | 位于 ./.kode.json 的项目级配置 |
| **模型切换** | model switching | 运行时动态切换使用的 AI 模型 |
| **环境变量** | environment variables | 从系统环境读取的配置项 |

## 文档相关术语

| 中文术语 | 英文术语 | 定义 |
|---------|---------|------|
| **JSDoc** | JSDoc | JavaScript 的标准文档注释格式 |
| **TSDoc** | TSDoc | TypeScript 的文档注释标准 |
| **Mermaid** | Mermaid | 文本格式的图表语法,支持流程图、序列图、类图等 |
| **分形文档** | fractal documentation | 自相似的层次化文档结构 |
| **概览层** | Overview Layer | 高层次系统视图 |
| **模块层** | Module Layer | 各领域的详细视图 |
| **细节层** | Detail Layer | 实现级别的详细视图 |

## 其他术语

| 中文术语 | 英文术语 | 定义 |
|---------|---------|------|
| **REPL** | REPL | Read-Eval-Print Loop,交互式命令行界面 |
| **CLI** | CLI | Command Line Interface,命令行界面 |
| **MCP** | MCP | Model Context Protocol,模型上下文协议 |
| **AST** | AST | Abstract Syntax Tree,抽象语法树 |
| **LRU 缓存** | LRU cache | Least Recently Used,最近最少使用缓存策略 |
| **Zod** | Zod | TypeScript 的 schema 验证库 |

## 缩写词表

| 缩写 | 全称 | 中文翻译 |
|-----|------|---------|
| API | Application Programming Interface | 应用程序编程接口 |
| CLI | Command Line Interface | 命令行界面 |
| REPL | Read-Eval-Print Loop | 交互式解释器 |
| LLM | Large Language Model | 大语言模型 |
| AI | Artificial Intelligence | 人工智能 |
| MCP | Model Context Protocol | 模型上下文协议 |
| AST | Abstract Syntax Tree | 抽象语法树 |
| DDD | Domain-Driven Design | 领域驱动设计 |
| YOLO | You Only Live Once | 一次性模式(无权限检查) |

## 相关文档

- [领域模型总览](domain-models.md) - 核心实体说明
- [领域上下文边界](bounded-contexts.md) - 架构层次划分
- [实体详细文档](entities/) - 各实体的详细文档

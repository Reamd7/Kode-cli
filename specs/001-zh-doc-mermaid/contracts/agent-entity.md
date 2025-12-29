# Agent Entity Contract

**Entity**: Agent (代理)
**Source File**: `src/utils/agentLoader.ts`
**Generated**: 2025-12-29

## 配置接口

```typescript
export interface AgentConfig {
  // 代理类型标识符 (用于 subagent_type 参数)
  agentType: string

  // 使用场景描述
  whenToUse: string

  // 工具权限列表
  tools: string[] | '*'

  // 系统提示词内容
  systemPrompt: string

  // 配置来源
  location: 'built-in' | 'user' | 'project'

  // 可选: UI 颜色
  color?: string

  // 可选: 模型覆盖
  model_name?: string
}
```

## 加载优先级 (5 层)

```
1. Built-in (内置通用代理)
   ↓
2. ~/.claude/agents/ (Claude Code 用户目录)
   ↓
3. ~/.kode/agents/ (Kode 用户目录)
   ↓
4. ./.claude/agents/ (Claude Code 项目目录)
   ↓
5. ./.kode/agents/ (Kode 项目目录)
```

**规则**: 高优先级覆盖低优先级

## 文件格式

代理配置使用 Markdown 文件 + YAML frontmatter:

```markdown
---
name: general-purpose
description: 通用代理,用于研究和多步骤任务
tools: '*'
color: blue
---

You are a general-purpose agent...
```

## 验证规则

1. **必需字段**: `name` 和 `description` 不能为空
2. **工具列表**: `tools` 必须是数组或 '*'
3. **文件扩展名**: 必须是 `.md`
4. **唯一性**: 同一 `agentType` 在高优先级中覆盖低优先级

## 内置代理

```typescript
const BUILTIN_GENERAL_PURPOSE: AgentConfig = {
  agentType: 'general-purpose',
  whenToUse: 'General-purpose agent for researching complex questions...',
  tools: '*',
  systemPrompt: `You are a general-purpose agent...`,
  location: 'built-in'
}
```

## 关键约束

- 代理配置是静态的 (加载时读取)
- 不支持运行时热加载 (虽然代码中有 watcher)
- 代理类型大小写敏感

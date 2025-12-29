# Mermaid 分形导航指南

**更新日期**: 2025-12-29

## 概述

本文档说明如何使用 Kode 项目中的分形层次化 Mermaid 图表系统。这个系统采用三层结构,每层提供不同详细程度的可视化视图。

## 分形三层结构

### 概览层 (Overview Layer)

**位置**: `docs/overview.md`, `docs/bounded-contexts.md`, `docs/domain-models.md`

**用途**:
- 理解系统整体架构
- 查看领域边界划分
- 了解实体之间的高层关系

**图表类型**:
- 系统架构图 (`graph`)
- 领域上下文边界图 (`graph`)
- 实体关系总览图 (`graph`)

**适用场景**:
- 新手快速了解项目
- 项目概览演示
- 架构决策参考

---

### 模块层 (Module Layer)

**位置**: `docs/entities/*.md`

**用途**:
- 深入了解每个实体的详细结构
- 查看实体的属性和方法
- 理解实体之间的关系

**图表类型**:
- 实体类图 (`classDiagram`)
- 实体架构图 (`graph`)
- 类型层次图 (`classDiagram`)

**可用图表**:
| 实体 | 文件 | 图表类型 |
|------|------|---------|
| Tool | `entities/tool.md` | `classDiagram` - Tool 接口结构 |
| Message | `entities/message.md` | `classDiagram` - Message 类型层次 |
| Agent | `entities/agent.md` | `classDiagram` - Agent 配置结构 |
| ModelProfile | `entities/model-profile.md` | `classDiagram` - 模型配置架构 |
| Permission | `entities/permission.md` | `classDiagram` - 权限系统架构 |
| Context | `entities/context.md` | `classDiagram` - 上下文管理架构 |
| Command | `entities/command.md` | `classDiagram` - 命令系统架构 |

**适用场景**:
- 理解单个实体的设计
- 代码开发和修改参考
- 新功能实现指导

---

### 细节层 (Detail Layer)

**位置**: `docs/workflows/*.md`

**用途**:
- 了解具体流程的详细步骤
- 查看状态转换和决策流程
- 理解系统运行时的行为

**图表类型**:
- 序列图 (`sequenceDiagram`)
- 流程图 (`flowchart` / `graph`)
- 状态转换图 (`stateDiagram-v2`)

**可用图表**:
| 流程 | 文件 | 图表类型 |
|------|------|---------|
| 消息流转 | `workflows/message-flow.md` | `sequenceDiagram` - 完整消息流转 |
| Agent 加载 | `workflows/agent-loading.md` | `flowchart` - 5 层加载流程 |
| 权限检查 | `workflows/permission-check.md` | `flowchart` - 权限验证决策树 |

**适用场景**:
- 调试和问题排查
- 性能优化分析
- 复杂逻辑理解

---

## 导航路径

### 路径 1: 从概览到模块到细节

```
概览层
├── docs/overview.md
│   └── 系统架构图
│       └── 点击 "编排层" → docs/entities/agent.md (Agent 实体)
│           └── Agent 配置结构图
│               └── 点击 "Agent 加载流程" → docs/workflows/agent-loading.md
│                   └── Agent 加载详细流程图
├── docs/bounded-contexts.md
│   └── 领域上下文边界图
│       └── 点击 "权限层" → docs/entities/permission.md (Permission 实体)
│           └── 权限系统架构图
│               └── 点击 "权限检查流程" → docs/workflows/permission-check.md
│                   └── 权限检查决策树图
└── docs/domain-models.md
    └── 实体关系总览图
        └── 点击 "Tool" → docs/entities/tool.md (Tool 实体)
            └── Tool 类图
                └── 点击 "消息流转流程" → docs/workflows/message-flow.md
                    └── 消息流转序列图
```

### 路径 2: 快速查找特定实体

```
1. 在 docs/domain-models.md 中找到目标实体
2. 点击实体链接进入实体文档 (模块层)
3. 查看实体的类图和架构图
4. 根据需要跳转到相关流程文档 (细节层)
```

### 路径 3: 从源代码到文档

```
源代码
└── 在源文件中看到 @see 或 @link 注释
    └── 点击链接跳转到对应实体文档
        └── 查看实体类图
            └── 深入到流程文档理解运行时行为
```

---

## 图表导航约定

### 概览层图表导航

在概览层的图表下方,会提供以下导航链接:

```markdown
## 相关链接

- [编排层详情](entities/agent.md) - 查看代理实体详细文档
- [工具执行层详情](entities/tool.md) - 查看工具实体详细文档
- [权限系统详情](entities/permission.md) - 查看权限实体详细文档
```

### 模块层图表导航

在模块层的实体文档中,会提供以下导航链接:

```markdown
## 相关流程

- [消息流转流程](workflows/message-flow.md) - 查看消息流转序列图
- [Agent 加载流程](workflows/agent-loading.md) - 查看 Agent 加载详细流程

## 源文件

- [src/Tool.ts](../src/Tool.ts) - 查看源代码
```

### 细节层图表导航

在细节层的流程文档中,会提供以下导航链接:

```markdown
## 相关实体

- [Tool 实体](entities/tool.md) - 查看工具接口定义
- [Message 实体](entities/message.md) - 查看消息类型定义
- [Permission 实体](entities/permission.md) - 查看权限系统

## 源文件

- [src/query.ts](../src/query.ts) - 查看消息处理实现
```

---

## 分形导航示例

### 示例 1: 理解 Tool 系统的工作原理

**目标**: 了解 Tool 如何从定义到执行

**导航路径**:

1. **概览层**: 从 `docs/overview.md` 开始
   - 查看 "系统架构图"
   - 定位到 "工具执行层"

2. **模块层**: 点击进入 `docs/entities/tool.md`
   - 查看 "Tool 类图"
   - 理解 Tool 接口的结构和方法

3. **细节层**: 点击进入 `docs/workflows/message-flow.md`
   - 查看 "消息流转序列图"
   - 定位到工具调用的具体步骤

4. **源代码**: 点击源文件链接
   - 查看 `src/Tool.ts` 的实现细节

### 示例 2: 理解权限系统

**目标**: 了解权限检查的完整流程

**导航路径**:

1. **概览层**: 从 `docs/bounded-contexts.md` 开始
   - 查看 "整体边界图"
   - 定位到 "权限层"

2. **模块层**: 点击进入 `docs/entities/permission.md`
   - 查看 "权限系统架构图"
   - 理解权限实体的结构

3. **细节层**: 点击进入 `docs/workflows/permission-check.md`
   - 查看 "权限检查决策树图"
   - 理解权限验证的详细逻辑

### 示例 3: 理解 Agent 加载机制

**目标**: 了解 Agent 如何被加载和配置

**导航路径**:

1. **概览层**: 从 `docs/domain-models.md` 开始
   - 查看 "实体关系概览"
   - 找到 Agent 实体

2. **模块层**: 点击进入 `docs/entities/agent.md`
   - 查看 "Agent 配置结构图"
   - 理解 5 层加载优先级

3. **细节层**: 点击进入 `docs/workflows/agent-loading.md`
   - 查看 "Agent 加载详细流程图"
   - 理解加载的具体步骤

---

## 使用建议

### 新手入门

1. 先阅读 `docs/README.md` 了解文档结构
2. 浏览 `docs/overview.md` 获取系统整体概念
3. 查看 `docs/domain-models.md` 了解核心实体
4. 根据兴趣深入到具体实体文档

### 开发者实现新功能

1. 从 `docs/bounded-contexts.md` 确定功能所属的领域边界
2. 查看相关实体文档 (`docs/entities/*.md`) 理解现有设计
3. 查看流程文档 (`docs/workflows/*.md`) 理解运行时行为
4. 参考源代码链接查看具体实现

### 问题排查

1. 从 `docs/workflows/*.md` 的序列图或流程图开始
2. 定位问题发生的具体步骤
3. 查看相关实体文档理解数据结构
4. 通过源文件链接查看代码实现

---

## Mermaid 渲染支持

### 支持的平台

这些平台原生支持 Mermaid 渲染:
- GitHub (GitHub Flavored Markdown)
- GitLab
- Notion
- Obsidian (使用 Mermaid 插件)
- VS Code (使用 Markdown Preview Mermaid Support 插件)
- many more...

### 本地查看

如果您的 Markdown 查看器不支持 Mermaid:

1. **使用 VS Code**:
   - 安装 "Markdown Preview Mermaid Support" 插件
   - 打开预览面板 (Cmd/Ctrl + Shift + V)

2. **使用在线工具**:
   - [Mermaid Live Editor](https://mermaid.live)
   - 复制 Mermaid 代码块到编辑器中查看

3. **使用 CLI 工具**:
   ```bash
   # 安装 mermaid-cli
   npm install -g @mermaid-js/mermaid-cli

   # 将 Mermaid 图转换为图片
   mmdc -i input.mmd -o output.png
   ```

### 文本替代方案

如果无法渲染 Mermaid 图表,请参考 [Mermaid 降级方案文档](#mermaid-降级方案)。

---

## 分形结构设计原则

### 自相似性

每层文档都采用类似的结构:
- 概述
- 图表
- 详细说明
- 导航链接

### 层次递进

每层提供不同详细程度的信息:
- **概览层**: 高层次视图,适合快速了解
- **模块层**: 实体级别的详细说明
- **细节层**: 具体实现和运行时行为

### 双向导航

每层文档都提供:
- **向上导航**: 返回到更高层次的视图
- **向下导航**: 深入到更详细的视图
- **横向导航**: 跳转到相关的实体或流程

---

## 相关文档

- [文档首页](README.md) - 返回文档首页
- [术语表](glossary.md) - 中英文术语对照
- [快速开始](../specs/001-zh-doc-mermaid/quickstart.md) - 开发者快速上手

---

## Mermaid 降级方案

如果您的环境不支持 Mermaid 渲染,可以使用以下替代方案:

### ASCII 图表

部分关键图表提供 ASCII 文本版本:
- 查看各文档中的 "文本描述" 章节
- ASCII 图表使用简单的字符表示结构

### 在线渲染

使用 Mermaid Live Editor:
1. 访问 https://mermaid.live
2. 复制文档中的 Mermaid 代码块
3. 粘贴到编辑器中查看渲染结果

### 图片导出

如果您需要将图表导出为图片:

```bash
# 使用 mermaid-cli
npx @mermaid-js/mermaid-cli input.mmd -o output.png
```

### PDF 导出

对于包含 Mermaid 图表的完整文档:

1. 使用支持 Mermaid 的 Markdown 编辑器 (如 Obsidian)
2. 导出为 PDF
3. 或者使用 Pandoc + Mermaid Filter

---

## 反馈和改进

如果您在使用分形导航系统时遇到问题或有改进建议:

1. 检查文档链接是否有效
2. 确认 Mermaid 图表是否正确渲染
3. 查看是否有更合适的导航路径
4. 提交 Issue 或 Pull Request

---

**最后更新**: 2025-12-29

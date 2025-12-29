# Feature Specification: 项目中文文档增强与可视化

**Feature Branch**: `001-zh-doc-mermaid`
**Created**: 2025-12-29
**Status**: Draft
**Input**: User description: "我希望deepresearch这个项目，给这个项目的 ts 都加上中文注释，识别出领域模型，以分形的思想完整的补充这个项目的文档，以分形的思想增加 mermaid 的图"

## Clarifications

### Session 2025-12-29

- **Q: 领域模型识别是否意味着要重构代码为DDD架构?**
- **A: 否。本项目不是DDD架构,不需要重构代码。领域模型文档化是通过逆向工程分析现有代码,识别已存在的实体、实体转换关系和领域上下文边界(Bounded Context),仅用于文档和理解目的,不改变代码组织方式。**

- **Q: 代码审查后发现的实体 inaccuracies 需要修正?**
- **A: 是。Key Entities 需要修正: 移除不存在的 "Service" 实体(src/services/ 是技术实现层);将 "Model" 改为准确的 "ModelProfile/ModelManager";添加遗漏的核心实体 "Permission"、"Context"、"Command"。实体转换关系应准确描述为 Message → ToolUse → ToolResult 的流程。**

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 中文代码注释 (Priority: P1)

开发者在阅读 TypeScript 源代码时,能够通过中文注释快速理解代码的业务逻辑、函数用途和变量含义,而不需要依赖英文或外部文档。

**Why this priority**: 代码注释是开发者理解代码最直接的途径。中文注释能让中文开发者更快理解项目逻辑,降低认知负担,这是提升文档可读性的基础。

**Independent Test**: 可以通过随机抽取 10 个 TypeScript 文件,验证每个文件是否包含中文注释,且注释准确描述了代码功能。

**Acceptance Scenarios**:

1. **Given** 开发者打开一个 TypeScript 源文件, **When** 查看函数、类、复杂逻辑块的注释, **Then** 能看到清晰的中文注释说明其用途
2. **Given** 代码中有复杂的业务逻辑, **When** 查看相关代码块, **Then** 有中文注释解释"为什么"这样实现,而不仅仅是"做什么"
3. **Given** 函数或类有参数和返回值, **When** 查看其声明, **Then** 中文注释说明了参数含义、返回值类型和可能的异常情况

---

### User Story 2 - 领域模型识别与文档化 (Priority: P2)

项目管理者或新加入的开发者能够通过领域模型文档,快速理解系统中**已存在**的核心业务概念、实体关系、实体转换流程以及领域上下文边界,而不需要阅读大量源代码。

**重要说明**: 本项目不是DDD架构,不需要重构代码结构。此用户故事的目标是**识别和文档化现有代码中已存在的实体和关系**,通过逆向工程分析出领域的边界上下文(Bounded Context),而非改变代码组织方式。

**Why this priority**: 领域模型是理解业务逻辑的关键。通过文档化现有实体和关系,能帮助团队成员建立统一的业务语言,识别不同领域上下文的边界,减少沟通成本。

**Independent Test**: 可以通过查看生成的领域模型文档,验证是否包含识别出的核心业务实体、实体之间的转换关系、领域上下文边界以及关键业务规则。

**Acceptance Scenarios**:

1. **Given** 用户查看领域模型文档, **When** 浏览核心实体列表, **Then** 每个实体都有中文描述说明其在业务中的角色,且标注了该实体所在的源文件位置
2. **Given** 用户研究两个实体之间的关系, **When** 查看关系图或描述, **Then** 能清楚理解实体之间的转换关系、数据流向以及关系的业务含义
3. **Given** 用户需要了解系统边界, **When** 查看领域上下文图, **Then** 能看到不同领域上下文(如用户交互层、编排层、工具执行层)的边界划分及其交互方式
4. **Given** 用户需要了解业务规则, **When** 查看领域规则文档, **Then** 能找到用中文描述的业务约束和验证规则

---

### User Story 3 - 分形层次化文档结构 (Priority: P3)

用户在阅读文档时,能够根据需要选择不同详细程度的视图:从高层概览开始,逐步深入到具体实现细节,每一层都保持一致的结构和风格。

**Why this priority**: 分形文档结构能满足不同角色、不同深度需求的用户。新手可以从概览开始,专家可以直达细节。

**Independent Test**: 可以通过检查文档结构,验证是否存在层次化的章节(概览→详细→深入),且每一层都有相互链接的导航。

**Acceptance Scenarios**:

1. **Given** 用户首次访问文档, **When** 查看首页或概览章节, **Then** 能看到系统架构和核心概念的高层次介绍
2. **Given** 用户对某个模块感兴趣, **When** 点击模块链接, **Then** 进入该模块的中层文档,包含关键组件和流程
3. **Given** 用户需要实现细节, **When** 继续深入, **Then** 能找到类级别的详细说明、API 文档和代码示例

---

### User Story 4 - Mermaid 可视化图表 (Priority: P2)

用户通过文档中的 Mermaid 图表(流程图、序列图、状态图、类图等),能够直观理解系统架构、业务流程和数据流向,而不需要纯靠文字想象。

**Why this priority**: 可视化图表能大幅提升理解效率,尤其对于复杂流程和关系。Mermaid 作为文本格式,易于版本控制和协作编辑。

**Independent Test**: 可以通过统计文档中的 Mermaid 图表数量,覆盖架构、流程、状态等关键方面,验证图表是否完整且渲染正确。

**Acceptance Scenarios**:

1. **Given** 用户查看系统架构文档, **When** 阅读架构说明, **Then** 有一张 Mermaid 流程图或组件图展示各层如何交互
2. **Given** 用户学习某个业务流程, **When** 查看流程文档, **Then** 有 Mermaid 流程图或状态图展示步骤流转
3. **Given** 用户研究模块间调用关系, **When** 查看集成文档, **Then** 有 Mermaid 序列图展示时序和消息传递

---

### Edge Cases

- 当 TypeScript 文件非常复杂时(超过 500 行),如何组织中文注释以保持可读性?
- 当领域模型存在循环依赖或复杂多对多关系时,如何在文档和图表中清晰表达?
- 当代码频繁变更时,如何保持中文注释和文档的同步更新?
- 对于第三方库类型或自动生成的代码,是否也需要添加中文注释?
- Mermaid 图表在部分 Markdown 渲染器中可能不支持,如何提供降级方案?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 系统必须为项目中的所有 TypeScript 源文件添加中文注释
- **FR-002**: 中文注释必须覆盖所有导出的函数、类、接口、类型定义
- **FR-003**: 中文注释必须解释代码的业务意图,而不仅仅是重复代码逻辑
- **FR-004**: 系统必须通过分析现有代码,识别出**已存在的**核心领域实体(Tool、Agent、Message、ModelProfile/ModelManager、Permission、Context、Command),不改变代码结构
- **FR-005**: 领域模型文档必须包含实体描述、实体间的转换关系(Message → ToolUse → ToolResult 的数据流动)、以及实体所在的源文件位置
- **FR-006**: 系统必须识别并文档化领域上下文边界(Bounded Context),如用户交互层(REPL)、编排层(TaskTool/ArchitectTool)、工具执行层(各种具体Tool)、命令层(Commands)等的边界划分
- **FR-007**: 文档结构必须采用分形层次化设计,支持从概览到细节的逐层深入
- **FR-008**: 每一层文档必须保持一致的格式、术语和导航结构
- **FR-009**: 系统必须在关键文档章节中包含 Mermaid 可视化图表
- **FR-010**: Mermaid 图表类型必须包括:领域上下文边界图、实体关系图、消息流转图(Message→ToolUse→ToolResult)、架构图、序列图、类图
- **FR-011**: 所有图表必须使用中文标签和描述
- **FR-012**: 文档必须提供图表和源代码之间的双向链接
- **FR-013**: 系统必须为新增代码文件提供注释和文档模板
- **FR-014**: 中文注释必须使用标准的 JSDoc 或 TSDoc 格式
- **FR-015**: 文档必须包含术语表,统一中英文技术术语的翻译

### Key Entities

基于代码审查(`src/Tool.ts`, `src/query.ts`, `src/utils/agentLoader.ts`, `src/permissions.ts`, `src/context.ts`等):

- **Tool (工具)**: 核心抽象,定义在 `src/Tool.ts`。包含 name、description、inputSchema、call() 等接口。具体实现如 FileReadTool、BashTool、TaskTool 等位于 `src/tools/` 各子目录

- **Message (消息)**: 定义在 `src/query.ts`。包含 UserMessage、AssistantMessage、ProgressMessage 三种类型。Message 是 REPL 与 LLM 之间通信的核心载体

- **Agent (代理)**: 定义在 `src/utils/agentLoader.ts`。AgentConfig 包含 agentType、whenToUse、tools、systemPrompt。通过 5 层优先级加载: built-in → ~/.claude/agents/ → ~/.kode/agents/ → ./.claude/agents/ → ./.kode/agents/

- **ModelProfile/ModelManager (模型配置/管理)**: 定义在 `src/utils/model.ts`。ModelProfile 包含模型配置(provider、modelName、apiKey等),ModelManager 负责模型选择和切换。支持 main、task、reasoning、quick 四种模型指针

- **Permission (权限)**: 定义在 `src/permissions.ts`。控制工具访问权限,包含 allowedTools 列表、权限检查逻辑。支持 YOLO 模式(跳过权限检查)

- **Context (上下文)**: 定义在 `src/context.ts`。管理项目上下文信息,包含 gitStatus、directoryStructure、codeStyle、claudeFiles、readme、projectDocs 等

- **Command (命令)**: 定义在 `src/commands.ts` 和 `src/commands/`。系统命令如 `/model`、`/config`、`/cost`、`/agents` 等,用于 CLI 交互

- **实体转换关系 (Entity Transformation)**:
  - UserMessage → query() → AssistantMessage (包含 ToolUseBlock)
  - ToolUseBlock → Tool.call() → ToolResult
  - TaskTool → Agent → sub-query() → Progress/Result
  - Context → getContext() → ProjectContext (gitStatus、directoryStructure 等)

- **领域上下文 (Bounded Context)**:
  - 用户交互层: `src/screens/REPL.tsx`、`src/components/`
  - 编排层: `src/tools/TaskTool/`、`src/tools/ArchitectTool/`
  - 工具执行层: `src/tools/` (FileReadTool、BashTool、GrepTool 等 20+ 工具)
  - 命令层: `src/commands.ts`、`src/commands/`
  - 上下文层: `src/context.ts`
  - 权限层: `src/permissions.ts`
  - 外部服务集成层: `src/services/` (claude.ts、openai.ts、mcpClient.ts 等 - 这是技术实现层,不是业务实体)

- **文档节点 (Doc Node)**: 文档中的章节,可以是概览、详细或深入层次

- **可视化图表 (Diagram)**: Mermaid 格式的图表,可视化展示领域上下文、实体关系、消息流转、架构等

- **术语表 (Glossary)**: 中英文术语对照表,确保文档术语一致性

### Assumptions

- **非DDD项目**: 本项目不是采用DDD(领域驱动设计)架构的项目,不涉及代码结构重构。领域模型文档化是通过逆向工程分析现有代码,识别已存在的实体和关系
- **目标受众**: 主要用户是中文开发者和项目管理者,具备基本的 TypeScript 和软件工程知识
- **注释格式**: JSDoc 和 TSDoc 是 TypeScript 生态系统的标准注释格式,被主流 IDE 和文档生成工具支持
- **分形文档**: 采用三层结构(概览→模块→细节),每层保持一致的组织方式
- **Mermaid 支持**: 假设文档渲染平台支持 Mermaid 语法,不支持的场合提供纯文本描述作为降级方案
- **第三方代码**: 仅对项目自己的源代码添加中文注释,第三方库类型和自动生成的代码使用引用文档的方式
- **文档同步**: 代码审查流程将包含对中文注释和文档更新的检查,确保同步性
- **注释粒度**: 对于复杂文件(超过 500 行),采用文件级、函数级和代码块级三层注释结构
- **领域上下文识别**: 基于现有代码的模块组织(如 src/screens、src/tools/TaskTool、src/tools),识别自然形成的领域边界

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% 的导出 TypeScript 函数、类、接口都有中文注释
- **SC-002**: 开发者通过阅读中文注释,能在 5 分钟内理解一个之前未接触的模块的功能
- **SC-003**: 领域模型文档覆盖项目中 90% 的核心业务实体,包含实体所在的源文件位置和实体间的转换关系
- **SC-004**: 文档包含至少 10 张不同类型的 Mermaid 图表,必须包括:领域上下文边界图、实体关系图、数据流转图、架构图
- **SC-005**: 新开发者能在 30 分钟内通过文档理解项目的领域上下文划分、核心实体及其交互方式
- **SC-006**: 文档更新滞后于代码变更的平均时间不超过 2 个工作日
- **SC-007**: 用户满意度调查显示,85% 的开发者认为中文注释和领域模型可视化提升了代码理解效率

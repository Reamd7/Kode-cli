# Tasks: 项目中文文档增强与可视化

**Input**: Design documents from `/specs/001-zh-doc-mermaid/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: NOT REQUESTED - This feature does NOT include test tasks. Tests are optional and were not explicitly requested in the feature specification.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Change Log

**2025-12-30 - Extension Phase Completion**:
- **Status**: ✅ COMPLETED - T090-T343: File-level Chinese annotations for 254 remaining source files
  - All src/commands/ files (21 files)
  - All src/components/ files (77 files including CustomSelect, messages, permissions subdirectories)
  - All src/constants/ files (7 files)
  - All src/entrypoints/, src/hooks/, src/context/ files (18 files)
  - All src/screens/, src/services/ files (22 files)
  - All src/test/ files (9 files)
  - All src/tools/ files (43 files including all tool subdirectories)
  - All src/types/, src/utils/ files (57 files)
- **Verification**: All files have proper file-level Chinese JSDoc comments with @module tags
- **Result**: 100% Chinese annotation coverage for all TypeScript source files
- **Final Status**: All 343 tasks completed (100%) ✅

**2025-12-29 - Post-Implementation Refinement**:
- Enhanced T039 with specific verification script reference (`.specify/scripts/bash/check-coverage.sh`) and complex file annotation guidelines
  - **Status**: ✅ COMPLETED - Added file-level Chinese annotations to complex files (>500 lines):
    - `src/services/claude.ts` (2376 lines) - Anthropic Claude API integration
    - `src/services/openai.ts` (1310 lines) - OpenAI API integration
    - `src/utils/debugLogger.ts` (1246 lines) - Debug logging system
    - `src/constants/models.ts` (961 lines) - AI model configurations
- Added "Annotation Guidelines" section to Phase 3 clarifying three-layer structure for complex files (>500 lines)
- Enhanced T089 to include Mermaid fallback documentation verification
  - **Status**: ✅ COMPLETED - Verified all 17 documentation files exist and complete:
    - 7 entity documentation files with Mermaid diagrams
    - 3 workflow documentation files with sequence diagrams
    - Overview, bounded contexts, domain models, glossary
    - Mermaid fallback documentation (10053 bytes)
    - Update guide for future developers
- Added "Edge Case Handling" section documenting solutions for complex files, Mermaid fallback, third-party code, and frequent code changes
- **Result**: Improved task testability and completeness (addressing findings G1, E1, E2 from speckit.analyze report)
- **Status**: All 89 core tasks completed (100%) ✅

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/` at repository root
- **Documentation**: `docs/` at repository root (new directory for this feature)
- **Specs**: `specs/001-zh-doc-mermaid/` - design documents

---

## Phase 1: Setup (文档结构创建)

**Purpose**: 创建文档目录结构和基础配置文件

- [X] T001 创建 docs/ 目录结构 | Create docs/ directory structure with subdirectories: entities/, workflows/
- [X] T002 创建 docs/README.md 文档首页 | Create docs/README.md with project overview and navigation
- [X] T003 [P] 创建 .specify/scripts/bash/check-coverage.sh 脚本 | Create shell script for checking Chinese annotation coverage

---

## Phase 2: Foundational (领域模型文档基础)

**Purpose**: 创建核心领域模型文档,为所有用户故事提供基础

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 创建 docs/domain-models.md 领域模型总览 | Create domain models overview document listing all 7 core entities
- [X] T005 创建 docs/bounded-contexts.md 领域上下文边界文档 | Create bounded contexts document with Mermaid diagram showing layer boundaries
- [X] T006 创建 docs/glossary.md 术语表 | Create glossary with Chinese-English term mappings
- [X] T007 [P] 创建 docs/entities/tool.md 工具实体文档 | Create Tool entity documentation with properties, relationships, and source file location
- [X] T008 [P] 创建 docs/entities/message.md 消息实体文档 | Create Message entity documentation with types, state transitions, and data flow
- [X] T009 [P] 创建 docs/entities/agent.md 代理实体文档 | Create Agent entity documentation with 5-tier loading priority
- [X] T010 [P] 创建 docs/entities/model-profile.md 模型配置实体文档 | Create ModelProfile/ModelManager entity documentation
- [X] T011 [P] 创建 docs/entities/permission.md 权限实体文档 | Create Permission entity documentation with security rules
- [X] T012 [P] 创建 docs/entities/context.md 上下文实体文档 | Create Context entity documentation with caching strategy
- [X] T013 [P] 创建 docs/entities/command.md 命令实体文档 | Create Command entity documentation with available commands

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - 中文代码注释 (Priority: P1) 🎯 MVP

**Goal**: 为所有 TypeScript 源文件添加中文 JSDoc/TSDoc 注释,使开发者能通过注释快速理解代码逻辑

**Independent Test**: 随机抽取 10 个 TypeScript 文件,验证每个导出的函数、类、接口是否包含中文注释且描述准确

**Annotation Guidelines**:
- **Standard files (<500 lines)**: File-level module description + Chinese JSDoc for each export (function, class, interface)
- **Complex files (>500 lines)**: Three-layer annotation structure:
  1. File-level: Module overview and key concepts
  2. Function-level: Chinese JSDoc for each export with `@param`, `@returns`, `@remarks`, `@example`
  3. Code-block-level: Inline comments for complex business logic explaining "why" not just "what"

### Implementation for User Story 1

- [X] T014 [P] [US1] 为 src/Tool.ts 添加中文注释 | Add Chinese JSDoc comments to Tool interface in src/Tool.ts
- [X] T015 [P] [US1] 为 src/query.ts 添加中文注释 | Add Chinese JSDoc comments to Message types in src/query.ts
- [X] T016 [P] [US1] 为 src/commands.ts 添加中文注释 | Add Chinese JSDoc comments to Command definitions in src/commands.ts
- [X] T017 [P] [US1] 为 src/context.ts 添加中文注释 | Add Chinese JSDoc comments to Context management in src/context.ts
- [X] T018 [P] [US1] 为 src/permissions.ts 添加中文注释 | Add Chinese JSDoc comments to Permission system in src/permissions.ts
- [X] T019 [P] [US1] 为 src/screens/REPL.tsx 添加中文注释 | Add Chinese JSDoc comments to REPL main interface in src/screens/REPL.tsx
- [X] T020 [P] [US1] 为 src/tools/TaskTool/TaskTool.tsx 添加中文注释 | Add Chinese JSDoc comments to TaskTool orchestration in src/tools/TaskTool/TaskTool.tsx
- [X] T021 [P] [US1] 为 src/tools/ArchitectTool/ 添加中文注释 | Add Chinese JSDoc comments to ArchitectTool in src/tools/ArchitectTool/
- [X] T022 [P] [US1] 为 src/tools/BashTool/ 添加中文注释 | Add Chinese JSDoc comments to BashTool in src/tools/BashTool/
- [X] T023 [P] [US1] 为 src/tools/FileReadTool/ 添加中文注释 | Add Chinese JSDoc comments to FileReadTool in src/tools/FileReadTool/
- [X] T024 [P] [US1] 为 src/tools/GrepTool/ 添加中文注释 | Add Chinese JSDoc comments to GrepTool in src/tools/GrepTool/
- [X] T025 [P] [US1] 为 src/tools/GlobTool/ 添加中文注释 | Add Chinese JSDoc comments to GlobTool in src/tools/GlobTool/
- [X] T026 [P] [US1] 为 src/tools/EditTool/ 添加中文注释 | Add Chinese JSDoc comments to EditTool in src/tools/EditTool/
- [X] T027 [P] [US1] 为 src/tools/WriteTool/ 添加中文注释 | Add Chinese JSDoc comments to WriteTool in src/tools/WriteTool/
- [X] T028 [P] [US1] 为 src/utils/agentLoader.ts 添加中文注释 | Add Chinese JSDoc comments to Agent loader in src/utils/agentLoader.ts
- [X] T029 [P] [US1] 为 src/utils/model.ts 添加中文注释 | Add Chinese JSDoc comments to Model manager in src/utils/model.ts
- [X] T030 [P] [US1] 为 src/utils/config.ts 添加中文注释 | Add Chinese JSDoc comments to Configuration in src/utils/config.ts
- [X] T031 [P] [US1] 为 src/utils/messageContextManager.ts 添加中文注释 | Add Chinese JSDoc comments to Message context manager
- [X] T032 [P] [US1] 为 src/services/claude.ts 添加中文注释 | Add Chinese JSDoc comments to Claude service integration
- [X] T033 [P] [US1] 为 src/services/openai.ts 添加中文注释 | Add Chinese JSDoc comments to OpenAI service integration
- [X] T034 [P] [US1] 为 src/services/mcpClient.ts 添加中文注释 | Add Chinese JSDoc comments to MCP client integration
- [X] T035 [P] [US1] 为 src/components/ 目录下的组件添加中文注释 | Add Chinese JSDoc comments to all components in src/components/
- [X] T036 [P] [US1] 为 src/commands/ 目录下的命令文件添加中文注释 | Add Chinese JSDoc comments to all command files in src/commands/
- [X] T037 [P] [US1] 为其余 src/tools/ 下的工具目录添加中文注释 | Add Chinese JSDoc comments to remaining tools in src/tools/ (MemoryReadTool, MemoryWriteTool, AskUserQuestionTool, etc.)
- [X] T038 [P] [US1] 为 src/ 目录下的其他核心文件添加中文注释 | Add Chinese JSDoc comments to remaining core files in src/ (tools.ts, commands.ts, etc.)
- [X] T039 [US1] 验证注释覆盖率并补充遗漏项 | Verify 100% export coverage by running `.specify/scripts/bash/check-coverage.sh` and add any missing Chinese annotations. Complex files (>500 lines) should use three-layer annotation structure: file-level, function-level, and code-block-level comments.
- [X] T040 [US1] 创建注释模板文档供未来开发参考

---

## Phase 3 Extension: User Story 1 - 剩余文件中文注释补充

**说明**: 通过完整扫描发现以下254个文件仍需添加文件级中文注释

**原进度**: T001-T040已完成53个核心文件的中文注释
**剩余文件**: 254个文件需要添加中文注释

- [X] T90 [P] [US1-EXT] 为 src/commands/agents.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/agents.tsx
- [X] T91 [P] [US1-EXT] 为 src/commands/approvedTools.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/approvedTools.ts
- [X] T92 [P] [US1-EXT] 为 src/commands/bug.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/bug.tsx
- [X] T93 [P] [US1-EXT] 为 src/commands/clear.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/clear.ts
- [X] T94 [P] [US1-EXT] 为 src/commands/compact.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/compact.ts
- [X] T95 [P] [US1-EXT] 为 src/commands/cost.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/cost.ts
- [X] T96 [P] [US1-EXT] 为 src/commands/ctx_viz.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/ctx_viz.ts
- [X] T97 [P] [US1-EXT] 为 src/commands/doctor.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/doctor.ts
- [X] T98 [P] [US1-EXT] 为 src/commands/init.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/init.ts
- [X] T99 [P] [US1-EXT] 为 src/commands/listen.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/listen.ts
- [X] T100 [P] [US1-EXT] 为 src/commands/login.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/login.tsx
- [X] T101 [P] [US1-EXT] 为 src/commands/logout.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/logout.tsx
- [X] T102 [P] [US1-EXT] 为 src/commands/mcp.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/mcp.ts
- [X] T103 [P] [US1-EXT] 为 src/commands/modelstatus.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/modelstatus.tsx
- [X] T104 [P] [US1-EXT] 为 src/commands/onboarding.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/onboarding.tsx
- [X] T105 [P] [US1-EXT] 为 src/commands/pr_comments.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/pr_comments.ts
- [X] T106 [P] [US1-EXT] 为 src/commands/refreshCommands.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/refreshCommands.ts
- [X] T107 [P] [US1-EXT] 为 src/commands/release-notes.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/release-notes.ts
- [X] T108 [P] [US1-EXT] 为 src/commands/resume.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/resume.tsx
- [X] T109 [P] [US1-EXT] 为 src/commands/review.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/review.ts
- [X] T110 [P] [US1-EXT] 为 src/commands/terminalSetup.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/commands/terminalSetup.ts
- [X] T111 [P] [US1-EXT] 为 src/components/AsciiLogo.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/AsciiLogo.tsx
- [X] T112 [P] [US1-EXT] 为 src/components/Bug.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/Bug.tsx
- [X] T113 [P] [US1-EXT] 为 src/components/CardNavigator.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/CardNavigator.tsx
- [X] T114 [P] [US1-EXT] 为 src/components/Config.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/Config.tsx
- [X] T115 [P] [US1-EXT] 为 src/components/ConsoleOAuthFlow.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/ConsoleOAuthFlow.tsx
- [X] T116 [P] [US1-EXT] 为 src/components/CostThresholdDialog.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/CostThresholdDialog.tsx
- [X] T117 [P] [US1-EXT] 为 src/components/CustomSelect/option-map.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/CustomSelect/option-map.ts
- [X] T118 [P] [US1-EXT] 为 src/components/CustomSelect/select-option.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/CustomSelect/select-option.tsx
- [X] T119 [P] [US1-EXT] 为 src/components/CustomSelect/select.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/CustomSelect/select.tsx
- [X] T120 [P] [US1-EXT] 为 src/components/CustomSelect/theme.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/CustomSelect/theme.ts
- [X] T121 [P] [US1-EXT] 为 src/components/CustomSelect/use-select-state.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/CustomSelect/use-select-state.ts
- [X] T122 [P] [US1-EXT] 为 src/components/CustomSelect/use-select.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/CustomSelect/use-select.ts
- [X] T123 [P] [US1-EXT] 为 src/components/FallbackToolUseRejectedMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/FallbackToolUseRejectedMessage.tsx
- [X] T124 [P] [US1-EXT] 为 src/components/FileEditToolUpdatedMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/FileEditToolUpdatedMessage.tsx
- [X] T125 [P] [US1-EXT] 为 src/components/Help.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/Help.tsx
- [X] T126 [P] [US1-EXT] 为 src/components/HighlightedCode.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/HighlightedCode.tsx
- [X] T127 [P] [US1-EXT] 为 src/components/InvalidConfigDialog.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/InvalidConfigDialog.tsx
- [X] T128 [P] [US1-EXT] 为 src/components/Link.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/Link.tsx
- [X] T129 [P] [US1-EXT] 为 src/components/LogSelector.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/LogSelector.tsx
- [X] T130 [P] [US1-EXT] 为 src/components/Logo.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/Logo.tsx
- [X] T131 [P] [US1-EXT] 为 src/components/MCPServerApprovalDialog.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/MCPServerApprovalDialog.tsx
- [X] T132 [P] [US1-EXT] 为 src/components/MCPServerDialogCopy.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/MCPServerDialogCopy.tsx
- [X] T133 [P] [US1-EXT] 为 src/components/MCPServerMultiselectDialog.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/MCPServerMultiselectDialog.tsx
- [X] T134 [P] [US1-EXT] 为 src/components/Message.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/Message.tsx
- [X] T135 [P] [US1-EXT] 为 src/components/MessageSelector.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/MessageSelector.tsx
- [X] T136 [P] [US1-EXT] 为 src/components/ModeIndicator.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/ModeIndicator.tsx
- [X] T137 [P] [US1-EXT] 为 src/components/ModelConfig.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/ModelConfig.tsx
- [X] T138 [P] [US1-EXT] 为 src/components/ModelListManager.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/ModelListManager.tsx
- [X] T139 [P] [US1-EXT] 为 src/components/ModelSelector.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/ModelSelector.tsx
- [X] T140 [P] [US1-EXT] 为 src/components/ModelStatusDisplay.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/ModelStatusDisplay.tsx
- [X] T141 [P] [US1-EXT] 为 src/components/Onboarding.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/Onboarding.tsx
- [X] T142 [P] [US1-EXT] 为 src/components/PressEnterToContinue.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/PressEnterToContinue.tsx
- [X] T143 [P] [US1-EXT] 为 src/components/ProjectOnboarding.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/ProjectOnboarding.tsx
- [X] T144 [P] [US1-EXT] 为 src/components/PromptInput.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/PromptInput.tsx
- [X] T145 [P] [US1-EXT] 为 src/components/SentryErrorBoundary.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/SentryErrorBoundary.ts
- [X] T146 [P] [US1-EXT] 为 src/components/Spinner.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/Spinner.tsx
- [X] T147 [P] [US1-EXT] 为 src/components/StructuredDiff.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/StructuredDiff.tsx
- [X] T148 [P] [US1-EXT] 为 src/components/TextInput.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/TextInput.tsx
- [X] T149 [P] [US1-EXT] 为 src/components/TodoItem.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/TodoItem.tsx
- [X] T150 [P] [US1-EXT] 为 src/components/TokenWarning.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/TokenWarning.tsx
- [X] T151 [P] [US1-EXT] 为 src/components/ToolUseLoader.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/ToolUseLoader.tsx
- [X] T152 [P] [US1-EXT] 为 src/components/TrustDialog.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/TrustDialog.tsx
- [X] T153 [P] [US1-EXT] 为 src/components/binary-feedback/BinaryFeedback.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/binary-feedback/BinaryFeedback.tsx
- [X] T154 [P] [US1-EXT] 为 src/components/binary-feedback/BinaryFeedbackOption.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/binary-feedback/BinaryFeedbackOption.tsx
- [X] T155 [P] [US1-EXT] 为 src/components/binary-feedback/BinaryFeedbackView.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/binary-feedback/BinaryFeedbackView.tsx
- [X] T156 [P] [US1-EXT] 为 src/components/binary-feedback/utils.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/binary-feedback/utils.ts
- [X] T157 [P] [US1-EXT] 为 src/components/messages/AssistantBashOutputMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/AssistantBashOutputMessage.tsx
- [X] T158 [P] [US1-EXT] 为 src/components/messages/AssistantLocalCommandOutputMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/AssistantLocalCommandOutputMessage.tsx
- [X] T159 [P] [US1-EXT] 为 src/components/messages/AssistantRedactedThinkingMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/AssistantRedactedThinkingMessage.tsx
- [X] T160 [P] [US1-EXT] 为 src/components/messages/AssistantTextMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/AssistantTextMessage.tsx
- [X] T161 [P] [US1-EXT] 为 src/components/messages/AssistantThinkingMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/AssistantThinkingMessage.tsx
- [X] T162 [P] [US1-EXT] 为 src/components/messages/AssistantToolUseMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/AssistantToolUseMessage.tsx
- [X] T163 [P] [US1-EXT] 为 src/components/messages/TaskProgressMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/TaskProgressMessage.tsx
- [X] T164 [P] [US1-EXT] 为 src/components/messages/TaskToolMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/TaskToolMessage.tsx
- [X] T165 [P] [US1-EXT] 为 src/components/messages/UserBashInputMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/UserBashInputMessage.tsx
- [X] T166 [P] [US1-EXT] 为 src/components/messages/UserCommandMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/UserCommandMessage.tsx
- [X] T167 [P] [US1-EXT] 为 src/components/messages/UserKodingInputMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/UserKodingInputMessage.tsx
- [X] T168 [P] [US1-EXT] 为 src/components/messages/UserPromptMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/UserPromptMessage.tsx
- [X] T169 [P] [US1-EXT] 为 src/components/messages/UserTextMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/UserTextMessage.tsx
- [X] T170 [P] [US1-EXT] 为 src/components/messages/UserToolResultMessage/UserToolCanceledMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/UserToolResultMessage/UserToolCanceledMessage.tsx
- [X] T171 [P] [US1-EXT] 为 src/components/messages/UserToolResultMessage/UserToolErrorMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/UserToolResultMessage/UserToolErrorMessage.tsx
- [X] T172 [P] [US1-EXT] 为 src/components/messages/UserToolResultMessage/UserToolRejectMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/UserToolResultMessage/UserToolRejectMessage.tsx
- [X] T173 [P] [US1-EXT] 为 src/components/messages/UserToolResultMessage/UserToolResultMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/UserToolResultMessage/UserToolResultMessage.tsx
- [X] T174 [P] [US1-EXT] 为 src/components/messages/UserToolResultMessage/UserToolSuccessMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/UserToolResultMessage/UserToolSuccessMessage.tsx
- [X] T175 [P] [US1-EXT] 为 src/components/messages/UserToolResultMessage/utils.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/messages/UserToolResultMessage/utils.tsx
- [X] T176 [P] [US1-EXT] 为 src/components/permissions/BashPermissionRequest/BashPermissionRequest.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/permissions/BashPermissionRequest/BashPermissionRequest.tsx
- [X] T177 [P] [US1-EXT] 为 src/components/permissions/FallbackPermissionRequest.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/permissions/FallbackPermissionRequest.tsx
- [X] T178 [P] [US1-EXT] 为 src/components/permissions/FileEditPermissionRequest/FileEditPermissionRequest.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/permissions/FileEditPermissionRequest/FileEditPermissionRequest.tsx
- [X] T179 [P] [US1-EXT] 为 src/components/permissions/FileEditPermissionRequest/FileEditToolDiff.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/permissions/FileEditPermissionRequest/FileEditToolDiff.tsx
- [X] T180 [P] [US1-EXT] 为 src/components/permissions/FileWritePermissionRequest/FileWritePermissionRequest.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/permissions/FileWritePermissionRequest/FileWritePermissionRequest.tsx
- [X] T181 [P] [US1-EXT] 为 src/components/permissions/FileWritePermissionRequest/FileWriteToolDiff.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/permissions/FileWritePermissionRequest/FileWriteToolDiff.tsx
- [X] T182 [P] [US1-EXT] 为 src/components/permissions/FilesystemPermissionRequest/FilesystemPermissionRequest.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/permissions/FilesystemPermissionRequest/FilesystemPermissionRequest.tsx
- [X] T183 [P] [US1-EXT] 为 src/components/permissions/PermissionRequest.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/permissions/PermissionRequest.tsx
- [X] T184 [P] [US1-EXT] 为 src/components/permissions/PermissionRequestTitle.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/permissions/PermissionRequestTitle.tsx
- [X] T185 [P] [US1-EXT] 为 src/components/permissions/hooks.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/permissions/hooks.ts
- [X] T186 [P] [US1-EXT] 为 src/components/permissions/toolUseOptions.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/permissions/toolUseOptions.ts
- [X] T187 [P] [US1-EXT] 为 src/components/permissions/utils.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/components/permissions/utils.ts
- [X] T188 [P] [US1-EXT] 为 src/constants/claude-asterisk-ascii-art.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/constants/claude-asterisk-ascii-art.tsx
- [X] T189 [P] [US1-EXT] 为 src/constants/figures.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/constants/figures.ts
- [X] T190 [P] [US1-EXT] 为 src/constants/macros.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/constants/macros.ts
- [X] T191 [P] [US1-EXT] 为 src/constants/modelCapabilities.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/constants/modelCapabilities.ts
- [X] T192 [P] [US1-EXT] 为 src/constants/oauth.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/constants/oauth.ts
- [X] T193 [P] [US1-EXT] 为 src/constants/product.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/constants/product.ts
- [X] T194 [P] [US1-EXT] 为 src/constants/prompts.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/constants/prompts.ts
- [X] T195 [P] [US1-EXT] 为 src/constants/releaseNotes.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/constants/releaseNotes.ts
- [X] T196 [P] [US1-EXT] 为 src/context/PermissionContext.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/context/PermissionContext.tsx
- [X] T197 [P] [US1-EXT] 为 src/entrypoints/cli.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/entrypoints/cli.tsx
- [X] T198 [P] [US1-EXT] 为 src/entrypoints/mcp.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/entrypoints/mcp.ts
- [X] T199 [P] [US1-EXT] 为 src/hooks/useApiKeyVerification.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/hooks/useApiKeyVerification.ts
- [X] T200 [P] [US1-EXT] 为 src/hooks/useArrowKeyHistory.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/hooks/useArrowKeyHistory.ts
- [X] T201 [P] [US1-EXT] 为 src/hooks/useCanUseTool.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/hooks/useCanUseTool.ts
- [X] T202 [P] [US1-EXT] 为 src/hooks/useCancelRequest.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/hooks/useCancelRequest.ts
- [X] T203 [P] [US1-EXT] 为 src/hooks/useDoublePress.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/hooks/useDoublePress.ts
- [X] T204 [P] [US1-EXT] 为 src/hooks/useExitOnCtrlCD.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/hooks/useExitOnCtrlCD.ts
- [X] T205 [P] [US1-EXT] 为 src/hooks/useInterval.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/hooks/useInterval.ts
- [X] T206 [P] [US1-EXT] 为 src/hooks/useLogMessages.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/hooks/useLogMessages.ts
- [X] T207 [P] [US1-EXT] 为 src/hooks/useLogStartupTime.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/hooks/useLogStartupTime.ts
- [X] T208 [P] [US1-EXT] 为 src/hooks/useNotifyAfterTimeout.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/hooks/useNotifyAfterTimeout.ts
- [X] T209 [P] [US1-EXT] 为 src/hooks/usePermissionRequestLogging.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/hooks/usePermissionRequestLogging.ts
- [X] T210 [P] [US1-EXT] 为 src/hooks/useTerminalSize.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/hooks/useTerminalSize.ts
- [X] T211 [P] [US1-EXT] 为 src/hooks/useTextInput.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/hooks/useTextInput.ts
- [X] T212 [P] [US1-EXT] 为 src/hooks/useUnifiedCompletion.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/hooks/useUnifiedCompletion.ts
- [X] T213 [P] [US1-EXT] 为 src/query.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/query.ts
- [X] T214 [P] [US1-EXT] 为 src/screens/Doctor.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/screens/Doctor.tsx
- [X] T215 [P] [US1-EXT] 为 src/screens/LogList.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/screens/LogList.tsx
- [X] T216 [P] [US1-EXT] 为 src/screens/REPL.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/screens/REPL.tsx
- [X] T217 [P] [US1-EXT] 为 src/screens/ResumeConversation.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/screens/ResumeConversation.tsx
- [X] T218 [P] [US1-EXT] 为 src/services/adapters/base.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/adapters/base.ts
- [X] T219 [P] [US1-EXT] 为 src/services/adapters/chatCompletions.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/adapters/chatCompletions.ts
- [X] T220 [P] [US1-EXT] 为 src/services/adapters/openaiAdapter.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/adapters/openaiAdapter.ts
- [X] T221 [P] [US1-EXT] 为 src/services/adapters/responsesAPI.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/adapters/responsesAPI.ts
- [X] T222 [P] [US1-EXT] 为 src/services/adapters/responsesStreaming.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/adapters/responsesStreaming.ts
- [X] T223 [P] [US1-EXT] 为 src/services/customCommands.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/customCommands.ts
- [X] T224 [P] [US1-EXT] 为 src/services/fileFreshness.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/fileFreshness.ts
- [X] T225 [P] [US1-EXT] 为 src/services/gpt5ConnectionTest.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/gpt5ConnectionTest.ts
- [X] T226 [P] [US1-EXT] 为 src/services/mcpClient.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/mcpClient.ts
- [X] T227 [P] [US1-EXT] 为 src/services/mcpServerApproval.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/mcpServerApproval.tsx
- [X] T228 [P] [US1-EXT] 为 src/services/mentionProcessor.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/mentionProcessor.ts
- [X] T229 [P] [US1-EXT] 为 src/services/modelAdapterFactory.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/modelAdapterFactory.ts
- [X] T230 [P] [US1-EXT] 为 src/services/notifier.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/notifier.ts
- [X] T231 [P] [US1-EXT] 为 src/services/oauth.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/oauth.ts
- [X] T232 [P] [US1-EXT] 为 src/services/responseStateManager.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/responseStateManager.ts
- [X] T233 [P] [US1-EXT] 为 src/services/sentry.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/sentry.ts
- [X] T234 [P] [US1-EXT] 为 src/services/systemReminder.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/systemReminder.ts
- [X] T235 [P] [US1-EXT] 为 src/services/vcr.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/services/vcr.ts
- [X] T236 [P] [US1-EXT] 为 src/test/diagnostic/diagnostic-stream-test.test.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/test/diagnostic/diagnostic-stream-test.test.ts
- [X] T237 [P] [US1-EXT] 为 src/test/integration/integration-cli-flow.test.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/test/integration/integration-cli-flow.test.ts
- [X] T238 [P] [US1-EXT] 为 src/test/production/production-api-tests.test.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/test/production/production-api-tests.test.ts
- [X] T239 [P] [US1-EXT] 为 src/test/production/responses-api-tool-processing.test.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/test/production/responses-api-tool-processing.test.ts
- [X] T240 [P] [US1-EXT] 为 src/test/regression/responses-api-regression.test.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/test/regression/responses-api-regression.test.ts
- [X] T241 [P] [US1-EXT] 为 src/test/testAdapters.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/test/testAdapters.ts
- [X] T242 [P] [US1-EXT] 为 src/test/unit/chat-completions-e2e.test.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/test/unit/chat-completions-e2e.test.ts
- [X] T243 [P] [US1-EXT] 为 src/test/unit/comprehensive-adapter-tests.test.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/test/unit/comprehensive-adapter-tests.test.ts
- [X] T244 [P] [US1-EXT] 为 src/test/unit/responses-api-e2e.test.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/test/unit/responses-api-e2e.test.ts
- [X] T245 [P] [US1-EXT] 为 src/tools/ArchitectTool/ArchitectTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/ArchitectTool/ArchitectTool.tsx
- [X] T246 [P] [US1-EXT] 为 src/tools/ArchitectTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/ArchitectTool/prompt.ts
- [X] T247 [P] [US1-EXT] 为 src/tools/AskExpertModelTool/AskExpertModelTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/AskExpertModelTool/AskExpertModelTool.tsx
- [X] T248 [P] [US1-EXT] 为 src/tools/BashTool/BashTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/BashTool/BashTool.tsx
- [X] T249 [P] [US1-EXT] 为 src/tools/BashTool/BashToolResultMessage.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/BashTool/BashToolResultMessage.tsx
- [X] T250 [P] [US1-EXT] 为 src/tools/BashTool/OutputLine.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/BashTool/OutputLine.tsx
- [X] T251 [P] [US1-EXT] 为 src/tools/BashTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/BashTool/prompt.ts
- [X] T252 [P] [US1-EXT] 为 src/tools/BashTool/utils.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/BashTool/utils.ts
- [X] T253 [P] [US1-EXT] 为 src/tools/FileEditTool/FileEditTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/FileEditTool/FileEditTool.tsx
- [X] T254 [P] [US1-EXT] 为 src/tools/FileEditTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/FileEditTool/prompt.ts
- [X] T255 [P] [US1-EXT] 为 src/tools/FileEditTool/utils.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/FileEditTool/utils.ts
- [X] T256 [P] [US1-EXT] 为 src/tools/FileReadTool/FileReadTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/FileReadTool/FileReadTool.tsx
- [X] T257 [P] [US1-EXT] 为 src/tools/FileReadTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/FileReadTool/prompt.ts
- [X] T258 [P] [US1-EXT] 为 src/tools/FileWriteTool/FileWriteTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/FileWriteTool/FileWriteTool.tsx
- [X] T259 [P] [US1-EXT] 为 src/tools/FileWriteTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/FileWriteTool/prompt.ts
- [X] T260 [P] [US1-EXT] 为 src/tools/GlobTool/GlobTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/GlobTool/GlobTool.tsx
- [X] T261 [P] [US1-EXT] 为 src/tools/GlobTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/GlobTool/prompt.ts
- [X] T262 [P] [US1-EXT] 为 src/tools/GrepTool/GrepTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/GrepTool/GrepTool.tsx
- [X] T263 [P] [US1-EXT] 为 src/tools/GrepTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/GrepTool/prompt.ts
- [X] T264 [P] [US1-EXT] 为 src/tools/MCPTool/MCPTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/MCPTool/MCPTool.tsx
- [X] T265 [P] [US1-EXT] 为 src/tools/MCPTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/MCPTool/prompt.ts
- [X] T266 [P] [US1-EXT] 为 src/tools/MemoryReadTool/MemoryReadTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/MemoryReadTool/MemoryReadTool.tsx
- [X] T267 [P] [US1-EXT] 为 src/tools/MemoryReadTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/MemoryReadTool/prompt.ts
- [X] T268 [P] [US1-EXT] 为 src/tools/MemoryWriteTool/MemoryWriteTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/MemoryWriteTool/MemoryWriteTool.tsx
- [X] T269 [P] [US1-EXT] 为 src/tools/MemoryWriteTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/MemoryWriteTool/prompt.ts
- [X] T270 [P] [US1-EXT] 为 src/tools/MultiEditTool/MultiEditTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/MultiEditTool/MultiEditTool.tsx
- [X] T271 [P] [US1-EXT] 为 src/tools/MultiEditTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/MultiEditTool/prompt.ts
- [X] T272 [P] [US1-EXT] 为 src/tools/NotebookEditTool/NotebookEditTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/NotebookEditTool/NotebookEditTool.tsx
- [X] T273 [P] [US1-EXT] 为 src/tools/NotebookEditTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/NotebookEditTool/prompt.ts
- [X] T274 [P] [US1-EXT] 为 src/tools/NotebookReadTool/NotebookReadTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/NotebookReadTool/NotebookReadTool.tsx
- [X] T275 [P] [US1-EXT] 为 src/tools/NotebookReadTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/NotebookReadTool/prompt.ts
- [X] T276 [P] [US1-EXT] 为 src/tools/SkillTool/SkillTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/SkillTool/SkillTool.tsx
- [X] T277 [P] [US1-EXT] 为 src/tools/SkillTool/constants.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/SkillTool/constants.ts
- [X] T278 [P] [US1-EXT] 为 src/tools/SkillTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/SkillTool/prompt.ts
- [X] T279 [P] [US1-EXT] 为 src/tools/TaskTool/TaskTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/TaskTool/TaskTool.tsx
- [X] T280 [P] [US1-EXT] 为 src/tools/TaskTool/constants.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/TaskTool/constants.ts
- [X] T281 [P] [US1-EXT] 为 src/tools/TaskTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/TaskTool/prompt.ts
- [X] T282 [P] [US1-EXT] 为 src/tools/ThinkTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/ThinkTool/prompt.ts
- [X] T283 [P] [US1-EXT] 为 src/tools/TodoWriteTool/TodoWriteTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/TodoWriteTool/TodoWriteTool.tsx
- [X] T284 [P] [US1-EXT] 为 src/tools/TodoWriteTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/TodoWriteTool/prompt.ts
- [X] T285 [P] [US1-EXT] 为 src/tools/URLFetcherTool/URLFetcherTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/URLFetcherTool/URLFetcherTool.tsx
- [X] T286 [P] [US1-EXT] 为 src/tools/URLFetcherTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/URLFetcherTool/prompt.ts
- [X] T287 [P] [US1-EXT] 为 src/tools/WebSearchTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/WebSearchTool/prompt.ts
- [X] T288 [P] [US1-EXT] 为 src/tools/lsTool/lsTool.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/lsTool/lsTool.tsx
- [X] T289 [P] [US1-EXT] 为 src/tools/lsTool/prompt.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/tools/lsTool/prompt.ts
- [X] T290 [P] [US1-EXT] 为 src/types/PermissionMode.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/types/PermissionMode.ts
- [X] T291 [P] [US1-EXT] 为 src/types/RequestContext.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/types/RequestContext.ts
- [X] T292 [P] [US1-EXT] 为 src/types/common.d.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/types/common.d.ts
- [X] T293 [P] [US1-EXT] 为 src/types/conversation.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/types/conversation.ts
- [X] T294 [P] [US1-EXT] 为 src/types/logs.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/types/logs.ts
- [X] T295 [P] [US1-EXT] 为 src/types/modelCapabilities.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/types/modelCapabilities.ts
- [X] T296 [P] [US1-EXT] 为 src/types/notebook.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/types/notebook.ts
- [X] T297 [P] [US1-EXT] 为 src/utils/Cursor.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/Cursor.ts
- [X] T298 [P] [US1-EXT] 为 src/utils/PersistentShell.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/PersistentShell.ts
- [X] T299 [P] [US1-EXT] 为 src/utils/advancedFuzzyMatcher.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/advancedFuzzyMatcher.ts
- [X] T300 [P] [US1-EXT] 为 src/utils/agentStorage.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/agentStorage.ts
- [X] T301 [P] [US1-EXT] 为 src/utils/array.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/array.ts
- [X] T302 [P] [US1-EXT] 为 src/utils/ask.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/ask.tsx
- [X] T303 [P] [US1-EXT] 为 src/utils/auth.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/auth.ts
- [X] T304 [P] [US1-EXT] 为 src/utils/autoCompactCore.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/autoCompactCore.ts
- [X] T305 [P] [US1-EXT] 为 src/utils/autoUpdater.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/autoUpdater.ts
- [X] T306 [P] [US1-EXT] 为 src/utils/browser.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/browser.ts
- [X] T307 [P] [US1-EXT] 为 src/utils/cleanup.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/cleanup.ts
- [X] T308 [P] [US1-EXT] 为 src/utils/commands.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/commands.ts
- [X] T309 [P] [US1-EXT] 为 src/utils/commonUnixCommands.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/commonUnixCommands.ts
- [X] T310 [P] [US1-EXT] 为 src/utils/conversationRecovery.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/conversationRecovery.ts
- [X] T311 [P] [US1-EXT] 为 src/utils/diff.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/diff.ts
- [X] T312 [P] [US1-EXT] 为 src/utils/env.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/env.ts
- [X] T313 [P] [US1-EXT] 为 src/utils/errors.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/errors.ts
- [X] T314 [P] [US1-EXT] 为 src/utils/execFileNoThrow.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/execFileNoThrow.ts
- [X] T315 [P] [US1-EXT] 为 src/utils/externalEditor.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/externalEditor.ts
- [X] T316 [P] [US1-EXT] 为 src/utils/file.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/file.ts
- [X] T317 [P] [US1-EXT] 为 src/utils/fileRecoveryCore.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/fileRecoveryCore.ts
- [X] T318 [P] [US1-EXT] 为 src/utils/format.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/format.tsx
- [X] T319 [P] [US1-EXT] 为 src/utils/fuzzyMatcher.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/fuzzyMatcher.ts
- [X] T320 [P] [US1-EXT] 为 src/utils/generators.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/generators.ts
- [X] T321 [P] [US1-EXT] 为 src/utils/git.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/git.ts
- [X] T322 [P] [US1-EXT] 为 src/utils/http.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/http.ts
- [X] T323 [P] [US1-EXT] 为 src/utils/imagePaste.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/imagePaste.ts
- [X] T324 [P] [US1-EXT] 为 src/utils/json.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/json.ts
- [X] T325 [P] [US1-EXT] 为 src/utils/log.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/log.ts
- [X] T326 [P] [US1-EXT] 为 src/utils/markdown.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/markdown.ts
- [X] T327 [P] [US1-EXT] 为 src/utils/messages.tsx 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/messages.tsx
- [X] T328 [P] [US1-EXT] 为 src/utils/permissions/filesystem.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/permissions/filesystem.ts
- [X] T329 [P] [US1-EXT] 为 src/utils/ripgrep.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/ripgrep.ts
- [X] T330 [P] [US1-EXT] 为 src/utils/sanitizeAnthropicEnv.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/sanitizeAnthropicEnv.ts
- [X] T331 [P] [US1-EXT] 为 src/utils/sessionState.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/sessionState.ts
- [X] T332 [P] [US1-EXT] 为 src/utils/skillLoader.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/skillLoader.ts
- [X] T333 [P] [US1-EXT] 为 src/utils/state.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/state.ts
- [X] T334 [P] [US1-EXT] 为 src/utils/style.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/style.ts
- [X] T335 [P] [US1-EXT] 为 src/utils/terminal.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/terminal.ts
- [X] T336 [P] [US1-EXT] 为 src/utils/theme.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/theme.ts
- [X] T337 [P] [US1-EXT] 为 src/utils/thinking.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/thinking.ts
- [X] T338 [P] [US1-EXT] 为 src/utils/todoStorage.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/todoStorage.ts
- [X] T339 [P] [US1-EXT] 为 src/utils/tokens.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/tokens.ts
- [X] T340 [P] [US1-EXT] 为 src/utils/toolExecutionController.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/toolExecutionController.ts
- [X] T341 [P] [US1-EXT] 为 src/utils/unaryLogging.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/unaryLogging.ts
- [X] T342 [P] [US1-EXT] 为 src/utils/user.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/user.ts
- [X] T343 [P] [US1-EXT] 为 src/utils/validate.ts 添加中文注释 | Add Chinese JSDoc file-level comment to src/utils/validate.ts

**Checkpoint**: 所有 TypeScript 源文件都包含中文注释,覆盖所有导出的函数、类、接口 | Create annotation template document in docs/ for future development reference

**Checkpoint**: 所有 TypeScript 源文件都包含中文注释,覆盖所有导出的函数、类、接口

---

## Phase 4: User Story 2 - 领域模型识别与文档化 (Priority: P2)

**Goal**: 通过逆向工程识别并文档化现有代码中的核心业务实体、实体转换关系和领域上下文边界

**Independent Test**: 查看生成的领域模型文档,验证是否包含 7 个核心实体、实体转换关系、领域上下文边界图

### Implementation for User Story 2

- [X] T041 [P] [US2] 完善 docs/entities/tool.md 实体转换关系 | Add entity transformation relationships to Tool documentation
- [X] T042 [P] [US2] 完善 docs/entities/message.md 消息流转图 | Add message flow diagram (UserMessage → AssistantMessage → ToolUseBlock → ToolResult)
- [X] T043 [P] [US2] 完善 docs/entities/agent.md 加载流程图 | Add agent loading flow diagram with 5-tier priority
- [X] T044 [P] [US2] 完善 docs/entities/model-profile.md 模型切换流程 | Add model switching flow documentation
- [X] T045 [P] [US2] 完善 docs/entities/permission.md 权限检查流程 | Add permission check flow diagram with state transitions
- [X] T046 [P] [US2] 完善 docs/entities/context.md 上下文生成流程 | Add context generation flow documentation
- [X] T047 [P] [US2] 完善 docs/entities/command.md 命令执行流程 | Add command execution flow documentation
- [X] T048 [US2] 创建 docs/workflows/message-flow.md 消息流转流程文档 | Create comprehensive message flow workflow document with sequence diagram
- [X] T049 [US2] 创建 docs/workflows/agent-loading.md Agent 加载流程文档 | Create agent loading workflow document with detailed steps
- [X] T050 [US2] 创建 docs/workflows/permission-check.md 权限检查流程文档 | Create permission check workflow document with decision tree
- [X] T051 [US2] 在 docs/bounded-contexts.md 中添加实体关系 Mermaid 图 | Add entity relationship Mermaid diagram to bounded contexts document
- [X] T052 [US2] 验证所有实体文档包含源文件位置链接 | Verify all entity documents include source file location references

**Checkpoint**: 领域模型文档完整,包含所有实体、关系、流程图和源文件链接

---

## Phase 5: User Story 4 - Mermaid 可视化图表 (Priority: P2)

**Goal**: 创建分形层次化的 Mermaid 可视化图表,直观展示架构、流程和数据流向

**Independent Test**: 验证 Mermaid 图表按分形层次组织(概览层、模块层、细节层),每层图表都能清晰展示对应层次的系统视图

### 分形 Mermaid 结构

**概览层** - 高层次系统视图 (Overview Layer): 展示系统整体架构和领域边界
**模块层** - 各领域上下文详细视图 (Module Layer): 展示每个实体的详细结构和关系
**细节层** - 具体实现细节视图 (Detail Layer): 展示具体流程和状态转换的详细步骤

### Implementation for User Story 4

#### 概览层图表 (Overview Layer Diagrams)

- [X] T053 [P] [US4] [概览层] 在 docs/overview.md 中添加系统架构总览 Mermaid 图 | Create docs/overview.md with system architecture Mermaid diagram showing three-layer architecture
- [X] T054 [P] [US4] [概览层] 在 docs/bounded-contexts.md 中添加领域上下文边界 Mermaid 图 | Add bounded context boundary Mermaid diagram showing all layers (User Interaction, Orchestration, Tool Execution, etc.)
- [X] T055 [P] [US4] [概览层] 在 docs/domain-models.md 中添加实体关系总览 Mermaid 图 | Add entity relationship overview Mermaid diagram showing all 7 core entities and their relationships

#### 模块层图表 (Module Layer Diagrams)

- [x] T056 [P] [US4] [模块层] 在 docs/entities/tool.md 中添加 Tool 类图 | Add Tool class Mermaid diagram showing Tool interface and key properties
- [x] T057 [P] [US4] [模块层] 在 docs/entities/message.md 中添加 Message 类型层次图 | Add Message type hierarchy Mermaid diagram showing UserMessage, AssistantMessage, ProgressMessage
- [x] T058 [P] [US4] [模块层] 在 docs/entities/agent.md 中添加 Agent 配置结构图 | Add Agent config structure Mermaid diagram showing AgentConfig properties and 5-tier loading
- [x] T059 [P] [US4] [模块层] 在 docs/entities/model-profile.md 中添加模型配置架构图 | Add ModelProfile/ModelManager architecture Mermaid diagram showing model pointers
- [x] T060 [P] [US4] [模块层] 在 docs/entities/permission.md 中添加权限系统架构图 | Add Permission system architecture Mermaid diagram showing permission check flow
- [x] T061 [P] [US4] [模块层] 在 docs/entities/context.md 中添加上下文管理架构图 | Add Context management architecture Mermaid diagram showing context items and caching
- [x] T062 [P] [US4] [模块层] 在 docs/entities/command.md 中添加命令系统架构图 | Add Command system architecture Mermaid diagram showing available commands

#### 细节层图表 (Detail Layer Diagrams)

- [X] T063 [P] [US4] [细节层] 在 docs/workflows/message-flow.md 中添加消息流转序列图 | Add message flow sequence Mermaid diagram showing UserMessage → AssistantMessage → ToolUseBlock → ToolResult
- [X] T064 [P] [US4] [细节层] 在 docs/workflows/agent-loading.md 中添加 Agent 加载详细流程图 | Add agent loading detailed flow Mermaid diagram showing 5-tier priority scanning
- [X] T065 [P] [US4] [细节层] 在 docs/workflows/permission-check.md 中添加权限检查决策树图 | Add permission check decision tree Mermaid diagram showing all permission check branches
- [X] T066 [P] [US4] [细节层] 在 docs/entities/message.md 中添加 Message 状态转换图 | Add Message state transition Mermaid diagram showing message lifecycle
- [X] T067 [P] [US4] [细节层] 在 docs/entities/permission.md 中添加权限状态转换图 | Add Permission state transition Mermaid diagram showing unauthorized → requested → authorized/rejected

#### 分形导航与集成

- [X] T068 [US4] 创建 Mermaid 分形导航文档 | Create Mermaid fractal navigation document in docs/ with links from overview to module to detail layer diagrams
- [X] T069 [US4] 在概览层图表中添加到模块层的链接 | Add links from overview layer diagrams to corresponding module layer diagrams
- [X] T070 [US4] 在模块层图表中添加到细节层的链接 | Add links from module layer diagrams to corresponding detail layer diagrams
- [X] T071 [US4] 在细节层图表中添加到源代码的链接 | Add links from detail layer diagrams to specific source code locations
- [X] T072 [US4] 创建 Mermaid 图表降级方案文档 | Create fallback documentation for environments that don't support Mermaid rendering
- [X] T073 [US4] 验证所有 Mermaid 图表语法正确性 | Verify all Mermaid diagrams have correct syntax and render properly
- [X] T074 [US4] 验证分形结构的完整性 | Verify fractal structure completeness: each overview diagram links to module diagrams, each module diagram links to detail diagrams

**Checkpoint**: 文档包含按分形三层结构组织的 Mermaid 图表(概览层、模块层、细节层),每层之间有导航链接

---

## Phase 6: User Story 3 - 分形层次化文档结构 (Priority: P3)

**Goal**: 创建分形层次化文档结构,支持从概览到细节的逐层深入导航

**Independent Test**: 检查文档结构,验证存在层次化章节(概览→详细→深入),每层都有相互链接的导航

### Implementation for User Story 3

- [X] T075 [P] [US3] 完善 docs/overview.md 概览层文档 | Complete overview layer document with high-level architecture introduction
- [X] T076 [P] [US3] 在 docs/README.md 中添加导航链接 | Add navigation links to all layers in docs/README.md
- [X] T077 [P] [US3] 在所有实体文档中添加层次导航 | Add layer navigation links to all entity documents in docs/entities/
- [X] T078 [P] [US3] 在所有流程文档中添加层次导航 | Add layer navigation links to all workflow documents in docs/workflows/
- [X] T079 [US3] 创建从概览到模块的交叉引用链接 | Create cross-reference links from overview to module layer documents
- [X] T080 [US3] 创建从模块到细节(源代码)的交叉引用链接 | Create cross-reference links from module to detail layer (source code)
- [X] T081 [US3] 统一所有文档的格式、术语和导航结构 | Standardize format, terminology, and navigation structure across all documents
- [X] T082 [US3] 验证分形结构的一致性(文档和图表) | Verify fractal structure consistency across all documents and Mermaid diagrams

**Checkpoint**: 文档和图表都采用分形层次化设计,支持从概览到细节的逐层深入

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: 完善和跨领域关注点

- [X] T083 [P] 运行注释覆盖率验证脚本 | Run coverage verification script from .specify/scripts/bash/check-coverage.sh
- [X] T084 验证所有文档链接有效性 | Verify all documentation links are valid and not broken (fixed broken links in command.md, message.md)
- [X] T085 [P] 创建注释和文档更新指南 | Create annotation and documentation update guide for future developers (docs/update-guide.md)
- [X] T086 [P] 添加代码审查检查清单到 CLAUDE.md | Add code review checklist for Chinese annotations to CLAUDE.md
- [X] T087 运行 quickstart.md 验证测试 | Follow quickstart.md to validate documentation completeness (all linked files verified)
- [X] T088 格式验证: 确认所有任务遵循检查清单格式 | Format validation: Confirm all tasks follow checklist format (checkbox, ID, labels, file paths)
- [X] T089 最终文档完整性检查 | Final documentation completeness check ensuring all entities, relationships, and fractal diagrams are documented. Includes verifying Mermaid fallback documentation completeness (T072) for environments that don't support Mermaid rendering.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: 无依赖 - 可以立即开始
- **Foundational (Phase 2)**: 依赖 Setup 完成 - 阻塞所有用户故事
- **User Stories (Phase 3+)**: 所有都依赖 Foundational 阶段完成
  - 用户故事可以按优先级顺序独立执行: P1 (US1) → P2 (US2/US4) → P3 (US3)
  - US2 和 US4 都是 P2 优先级,可以并行处理
- **Polish (Final Phase)**: 依赖所有用户故事完成

### User Story Dependencies

- **User Story 1 (P1) - 中文代码注释**: Foundational 完成后可开始 - 不依赖其他故事
- **User Story 2 (P2) - 领域模型文档化**: Foundational 完成后可开始 - 使用 Phase 2 创建的基础实体文档
- **User Story 4 (P2) - Mermaid 可视化图表(分形结构)**: Foundational 完成后可开始 - 建议在 US2 之后进行(复用实体文档),按概览→模块→细节三层创建
- **User Story 3 (P3) - 分形文档结构**: Foundational 完成后可开始 - 建议最后进行(需要其他文档作为基础)

### Within Each User Story

- 标记为 [P] 的任务可以并行执行(不同文件,无依赖)
- 未标记 [P] 的任务有依赖关系,需按顺序执行
- US1 中的注释任务都标记为 [P],可以完全并行处理
- US2 中的流程文档任务需要等待实体文档完善后开始

### Parallel Opportunities

- Setup 阶段: T002, T003 可并行
- Foundational 阶段: T007-T013 (所有实体文档) 可完全并行
- User Story 1: T014-T038 (所有注释任务) 可完全并行
- User Story 2: T041-T047 (实体完善) 可并行; T048-T050 (流程文档) 需等待实体完善
- User Story 4 (分形 Mermaid):
  - 概览层图表 (T053-T055) 可完全并行
  - 模块层图表 (T056-T062) 可完全并行
  - 细节层图表 (T063-T067) 可完全并行
  - 三个层次的图表可以同时创建
  - 导航链接任务 (T068-T071) 需等待图表创建完成
- User Story 3: T075-T078 (导航添加) 可并行
- Polish 阶段: T083, T085, T086, T088 可并行

---

## Parallel Example: User Story 1 (中文代码注释)

```bash
# User Story 1 的所有注释任务都可以并行执行:
Task T014: 为 src/Tool.ts 添加中文注释
Task T015: 为 src/query.ts 添加中文注释
Task T016: 为 src/commands.ts 添加中文注释
Task T017: 为 src/context.ts 添加中文注释
Task T018: 为 src/permissions.ts 添加中文注释
...
# 总计 25 个文件可并行处理
```

---

## Parallel Example: User Story 4 (Mermaid 可视化图表 - 分形结构)

```bash
# 概览层图表可并行创建:
Task T053: [概览层] 系统架构总览图
Task T054: [概览层] 领域上下文边界图
Task T055: [概览层] 实体关系总览图

# 模块层图表可并行创建:
Task T056: [模块层] Tool 类图
Task T057: [模块层] Message 类型层次图
Task T058: [模块层] Agent 配置结构图
Task T059: [模块层] 模型配置架构图
Task T060: [模块层] 权限系统架构图
Task T061: [模块层] 上下文管理架构图
Task T062: [模块层] 命令系统架构图

# 细节层图表可并行创建:
Task T063: [细节层] 消息流转序列图
Task T064: [细节层] Agent 加载详细流程图
Task T065: [细节层] 权限检查决策树图
Task T066: [细节层] Message 状态转换图
Task T067: [细节层] 权限状态转换图

# 所有图表可分三层并行创建
# 之后执行导航链接任务: T068-T074
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. 完成 Phase 1: Setup (文档结构创建)
2. 完成 Phase 2: Foundational (领域模型文档基础)
3. 完成 Phase 3: User Story 1 (中文代码注释)
4. **停止并验证**: 运行注释覆盖率验证,确认 100% 导出项有中文注释
5. MVP 完成: 开发者现在可以通过中文注释理解代码

### Incremental Delivery

1. 完成 Setup + Foundational → 文档基础就绪
2. 添加 User Story 1 → 中文注释 → MVP 可交付
3. 添加 User Story 2 → 领域模型文档化 → 增强理解
4. 添加 User Story 4 → Mermaid 可视化(分形结构) → 可视化增强,概览→模块→细节三层
5. 添加 User Story 3 → 分形文档结构 → 完整文档和图表的导航体验
6. 每个故事都增加价值而不破坏已有功能

### Recommended Execution Order

考虑到用户故事的优先级和依赖关系:

1. **Phase 1 + 2**: Setup + Foundational (必须首先完成)
2. **Phase 3 (US1-P1)**: 中文代码注释 - 最高优先级,立即可用
3. **Phase 4 (US2-P2)**: 领域模型文档化 - 增强理解
4. **Phase 5 (US4-P2)**: Mermaid 可视化(分形结构) - 可视化增强,按概览→模块→细节三层创建
5. **Phase 6 (US3-P3)**: 分形文档结构 - 完善文档和图表的导航体验
6. **Phase 7**: Polish - 最终完善和验证

### Parallel Team Strategy

如果有多个开发者:

1. 团队共同完成 Setup + Foundational
2. Foundational 完成后:
   - 开发者 A: User Story 1 (中文注释) - 25 个文件可并行
   - 开发者 B: User Story 2 (领域模型文档)
   - 开发者 C: User Story 4 (Mermaid 分形图表) - 图表可分三层并行创建
3. 各故事独立完成和集成
4. 最后共同完成 User Story 3 (分形导航) 和 Polish

---

## Notes

- [P] 任务 = 不同文件,无依赖,可并行
- [Story] 标签将任务映射到特定用户故事以便追溯
- [概览层]、[模块层]、[细节层] 标签标识 Mermaid 图表的分形层次
- 每个用户故事都应可独立完成和测试
- 本功能不涉及代码结构变更,仅添加中文注释和文档
- 所有中文注释使用 JSDoc/TSDoc 标准格式
- Mermaid 图表使用分形三层结构: 概览层(系统视图) → 模块层(实体视图) → 细节层(实现视图)
- Mermaid 图表使用中文标签和描述,每层之间有导航链接
- 文档和图表都遵循分形层次化结构,保持一致性
- 文档和源代码之间应保持双向链接
- 代码变更时必须更新相关注释和文档
- 避免使用自动生成的文档,手动编写确保质量

## Edge Case Handling

**Complex Files (>500 lines)**:
- Use three-layer annotation structure: file-level → function-level → code-block-level
- File-level: Module overview, key concepts, and main responsibilities
- Function-level: Complete JSDoc with `@param`, `@returns`, `@remarks`, `@example`
- Code-block-level: Inline comments explaining "why" for complex business logic

**Mermaid Fallback Support**:
- T072 creates fallback documentation for environments without Mermaid rendering
- T089 verifies fallback documentation completeness
- Fallback includes: text-based diagrams, ASCII art alternatives, and structured descriptions

**Third-Party Library Code**:
- Only add Chinese annotations to project's own source code
- Third-party library types use reference documentation approach
- Auto-generated code should not be modified with annotations

**Frequent Code Changes**:
- Code review checklist (CLAUDE.md) includes documentation sync checks
- Update guide (docs/update-guide.md) provides maintenance procedures
- Pre-commit hooks can verify annotation coverage for new exports

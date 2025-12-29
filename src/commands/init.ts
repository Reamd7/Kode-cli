/**
 * Init 命令模块
 *
 * 提供项目初始化功能,分析代码库并创建项目配置文件。
 * 自动检测构建命令、代码风格指南和测试运行方式。
 *
 * 主要功能:
 * - 分析代码库结构
 * - 生成项目配置文件(.kode.json)
 * - 检测构建、lint、测试命令
 * - 提取代码风格指南
 * - 标记项目入门完成
 *
 * @module commands/init
 */

import type { Command } from '@commands'
import { markProjectOnboardingComplete } from '@components/ProjectOnboarding'
import { PROJECT_FILE } from '@constants/product'
const command = {
  type: 'prompt',
  name: 'init',
  description: `Initialize a new ${PROJECT_FILE} file with codebase documentation`,
  isEnabled: true,
  isHidden: false,
  progressMessage: 'analyzing your codebase',
  userFacingName() {
    return 'init'
  },
  async getPromptForCommand(_args: string) {
    // Mark onboarding as complete when init command is run
    markProjectOnboardingComplete()
    return [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Please analyze this codebase and create a ${PROJECT_FILE} file containing:
1. Build/lint/test commands - especially for running a single test
2. Code style guidelines including imports, formatting, types, naming conventions, error handling, etc.

The file you create will be given to agentic coding agents (such as yourself) that operate in this repository. Make it about 20 lines long.
If there's already a ${PROJECT_FILE}, improve it.
If there are Cursor rules (in .cursor/rules/ or .cursorrules) or Copilot rules (in .github/copilot-instructions.md), make sure to include them.`,
          },
        ],
      },
    ]
  },
} satisfies Command

export default command

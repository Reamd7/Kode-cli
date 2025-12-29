/**
 * Review 命令模块
 *
 * 提供 Pull Request 代码审查功能。
 * 使用 GitHub CLI 获取 PR 信息和差异,然后进行 AI 辅助代码审查。
 *
 * 主要功能:
 * - 列出开放的 PR
 * - 获取 PR 详细信息和差异
 * - 分析代码质量和风格
 * - 提供改进建议和潜在问题
 *
 * @module commands/review
 */

import { Command } from '@commands'
import { BashTool } from '@tools/BashTool/BashTool'

export default {
  type: 'prompt',
  name: 'review',
  description: 'Review a pull request',
  isEnabled: true,
  isHidden: false,
  progressMessage: 'reviewing pull request',
  userFacingName() {
    return 'review'
  },
  async getPromptForCommand(args) {
    return [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `
      You are an expert code reviewer. Follow these steps:

      1. If no PR number is provided in the args, use ${BashTool.name}("gh pr list") to show open PRs
      2. If a PR number is provided, use ${BashTool.name}("gh pr view <number>") to get PR details
      3. Use ${BashTool.name}("gh pr diff <number>") to get the diff
      4. Analyze the changes and provide a thorough code review that includes:
         - Overview of what the PR does
         - Analysis of code quality and style
         - Specific suggestions for improvements
         - Any potential issues or risks
      
      Keep your review concise but thorough. Focus on:
      - Code correctness
      - Following project conventions
      - Performance implications
      - Test coverage
      - Security considerations

      Format your review with clear sections and bullet points.

      PR number: ${args}
    `,
          },
        ],
      },
    ]
  },
} satisfies Command

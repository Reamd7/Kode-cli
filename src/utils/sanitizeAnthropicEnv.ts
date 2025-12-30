/**
 * Anthropic 环境变量清理模块
 *
 * 清理已弃用的 Anthropic 环境变量以避免隐式覆盖。
 *
 * @module utils/sanitizeAnthropicEnv
 */

// Clear deprecated Anthropic environment variables to avoid implicit overrides.
/** 已弃用的 Anthropic 环境变量列表 */
const deprecatedAnthropicEnvVars = [
  'ANTHROPIC_BASE_URL',
  'ANTHROPIC_API_KEY',
  'ANTHROPIC_API_TOKEN',
  'ANTHROPIC_API_Token',
]

for (const key of deprecatedAnthropicEnvVars) {
  if (process.env[key]) {
    delete process.env[key]
  }
}

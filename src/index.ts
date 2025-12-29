/**
 * 统一 CLI 入口点(轻量级)
 *
 * 此文件作为 Kode CLI 的统一入口,负责:
 * - 开发模式: 使用 `bun run src/entrypoints/cli.tsx`
 * - 生产模式: 编译到 `dist/index.js` 并用作 bin/main
 *
 * @remarks
 * 此入口点在加载重型 UI 模块之前提前处理 --version 和 --help 标志,
 * 以提高响应速度并减少不必要的模块加载。
 */

import { createRequire } from 'module'
const require = createRequire(import.meta.url)

/**
 * 检查命令行参数中是否包含指定的标志
 *
 * @param flags - 要检查的标志列表
 * @returns 如果任一标志存在则返回 true,否则返回 false
 */
function hasFlag(...flags: string[]): boolean {
  return process.argv.some(arg => flags.includes(arg))
}

// 最小化预处理: 在加载重型 UI 模块之前提前处理版本/帮助
if (hasFlag('--version', '-v')) {
  try {
    const pkg = require('../package.json')
    console.log(pkg.version || '')
  } catch {
    console.log('')
  }
  process.exit(0)
}

// 轻量级帮助: 显示基本用法信息
if (hasFlag('--help-lite')) {
  console.log(`Usage: kode [options] [command] [prompt]\n\n` +
    `Common options:\n` +
    `  -h, --help           Show full help\n` +
    `  -v, --version        Show version\n` +
    `  -p, --print          Print response and exit (non-interactive)\n` +
    `  -c, --cwd <cwd>      Set working directory`)
  process.exit(0)
}

// 为了兼容性,--help 会加载完整的 CLI 帮助
await import('./entrypoints/cli.js')

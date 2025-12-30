/**
 * 外部编辑器工具模块
 *
 * 提供启动外部编辑器(如 VS Code, vim, nano)进行文本编辑的功能。
 *
 * @module utils/externalEditor
 */

import { spawn, spawnSync } from 'child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'

/** 编辑器命令类型 */
type EditorCommand = {
  command: string
  args: string[]
  displayName: string
  shell?: boolean
}

const isWindows = process.platform === 'win32'

/**
 * 检查命令是否可用
 *
 * @param command - 要检查的命令
 * @returns 命令是否可用
 */
function isCommandAvailable(command: string): boolean {
  const checker = isWindows ? 'where' : 'which'
  const result = spawnSync(checker, [command], { stdio: 'ignore' })
  return result.status === 0
}

/**
 * 解析编辑器命令
 *
 * 根据 $VISUAL、$EDITOR 环境变量或可用的编辑器返回编辑器命令。
 *
 * @returns 编辑器命令配置,无可用编辑器返回 null
 */
function resolveEditorCommand(): EditorCommand | null {
  const envEditor = process.env.VISUAL || process.env.EDITOR
  if (envEditor?.trim()) {
    return {
      command: envEditor.trim(),
      args: [],
      displayName: envEditor.trim(),
      shell: true, // Allow quoted paths or extra flags
    }
  }

  const candidates: EditorCommand[] = []

  if (isCommandAvailable('code')) {
    candidates.push({
      command: 'code',
      args: ['-w'],
      displayName: 'code -w',
    })
  }

  if (!isWindows) {
    if (isCommandAvailable('nano')) {
      candidates.push({
        command: 'nano',
        args: [],
        displayName: 'nano',
      })
    }
    if (isCommandAvailable('vim')) {
      candidates.push({
        command: 'vim',
        args: [],
        displayName: 'vim',
      })
    }
    if (isCommandAvailable('open')) {
      candidates.push({
        command: 'open',
        args: ['-W', '-t'],
        displayName: 'open -W -t',
      })
    }
  } else {
    candidates.push({
      command: 'notepad',
      args: [],
      displayName: 'notepad',
    })
  }

  return candidates.find(candidate => isCommandAvailable(candidate.command)) ?? null
}

/**
 * 恢复 stdin 状态
 *
 * @param previouslyRaw - 之前是否为 raw 模式
 */
function restoreStdinState(previouslyRaw: boolean): void {
  if (!process.stdin.isTTY) return
  process.stdin.resume()
  if (previouslyRaw && process.stdin.setRawMode) {
    process.stdin.setRawMode(true)
  }
}

/**
 * 标准化换行符
 *
 * @param text - 原始文本
 * @returns 标准化后的文本
 */
function normalizeNewlines(text: string): string {
  return text.replace(/\r\n/g, '\n')
}

/** 外部编辑器执行结果类型 */
export type ExternalEditorResult =
  | { text: string; editorLabel: string }
  | { text: null; editorLabel?: string; error: Error }

/**
 * 启动外部编辑器
 *
 * 创建临时文件并启动外部编辑器进行编辑,等待编辑完成后返回内容。
 *
 * @param initialText - 初始文本内容
 * @returns 编辑后的文本或错误信息
 */
export async function launchExternalEditor(
  initialText: string,
): Promise<ExternalEditorResult> {
  const editorCommand = resolveEditorCommand()
  if (!editorCommand) {
    return {
      text: null,
      error: new Error(
        'No editor found. Set $VISUAL or $EDITOR, or install code, nano, vim, or notepad.',
      ),
    }
  }

  const dir = mkdtempSync(join(tmpdir(), 'kode-edit-'))
  const filePath = join(dir, 'message.txt')
  writeFileSync(filePath, initialText, 'utf-8')

  const wasRaw = Boolean(process.stdin.isTTY && process.stdin.isRaw)
  if (process.stdin.isTTY) {
    process.stdin.pause()
    if (process.stdin.setRawMode) {
      process.stdin.setRawMode(false)
    }
  }

  try {
    await new Promise<void>((resolve, reject) => {
      const child = spawn(editorCommand.command, [...editorCommand.args, filePath], {
        stdio: 'inherit',
        shell: editorCommand.shell ?? false,
      })

      child.on('error', reject)
      child.on('exit', (code, signal) => {
        if (code === 0 || code === null) {
          resolve()
        } else {
          reject(
            new Error(
              `Editor exited with code ${code}${signal ? ` (signal ${signal})` : ''}`,
            ),
          )
        }
      })
    })
  } catch (error) {
    restoreStdinState(wasRaw)
    rmSync(dir, { recursive: true, force: true })
    return {
      text: null,
      editorLabel: editorCommand.displayName,
      error: error as Error,
    }
  }

  restoreStdinState(wasRaw)

  try {
    const edited = normalizeNewlines(readFileSync(filePath, 'utf-8'))
    rmSync(dir, { recursive: true, force: true })
    return { text: edited, editorLabel: editorCommand.displayName }
  } catch (error) {
    rmSync(dir, { recursive: true, force: true })
    return {
      text: null,
      editorLabel: editorCommand.displayName,
      error: error as Error,
    }
  }
}

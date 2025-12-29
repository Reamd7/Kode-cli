/**
 * useExitOnCtrlCD Ctrl+C/D退出Hook
 *
 * 提供Ctrl+C或Ctrl+D退出应用的功能。
 * 检测双击操作以防止误触发。
 *
 * 主要功能:
 * - 检测Ctrl+C双击
 * - 检测Ctrl+D双击
 * - 显示退出提示
 * - 执行退出回调
 *
 * @module hooks/useExitOnCtrlCD
 */

import { useInput } from 'ink'
import { useDoublePress } from './useDoublePress'
import { useState } from 'react'

type ExitState = {
  pending: boolean
  keyName: 'Ctrl-C' | 'Ctrl-D' | null
}

export function useExitOnCtrlCD(onExit: () => void): ExitState {
  const [exitState, setExitState] = useState<ExitState>({
    pending: false,
    keyName: null,
  })

  const handleCtrlC = useDoublePress(
    pending => setExitState({ pending, keyName: 'Ctrl-C' }),
    onExit,
  )
  const handleCtrlD = useDoublePress(
    pending => setExitState({ pending, keyName: 'Ctrl-D' }),
    onExit,
  )

  useInput((input, key) => {
    if (key.ctrl && input === 'c') handleCtrlC()
    if (key.ctrl && input === 'd') handleCtrlD()
  })

  return exitState
}

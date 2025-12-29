/**
 * useDoublePress 双击检测Hook
 *
 * 提供双击按键检测功能。
 * 在指定时间内检测两次按键操作。
 *
 * 主要功能:
 * - 检测双击操作
 * - 可配置超时时间
 * - 支持首次和双击回调
 * - 防止三击触发
 *
 * @module hooks/useDoublePress
 */

// Creates a function that calls one function on the first call and another
// function on the second call within a certain timeout

import { useRef } from 'react'

export const DOUBLE_PRESS_TIMEOUT_MS = 2000

export function useDoublePress(
  setPending: (pending: boolean) => void,
  onDoublePress: () => void,
  onFirstPress?: () => void,
): () => void {
  const lastPressRef = useRef<number>(0)
  const timeoutRef = useRef<NodeJS.Timeout>()

  return () => {
    const now = Date.now()
    const timeSinceLastPress = now - lastPressRef.current

    // For this to count as a double-call, be sure to check that
    // timeoutRef.current exists so we don't trigger on triple call
    // (e.g. of Esc to clear the text input)
    if (timeSinceLastPress <= DOUBLE_PRESS_TIMEOUT_MS && timeoutRef.current) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = undefined
      }
      onDoublePress()
      setPending(false)
    } else {
      onFirstPress?.()
      setPending(true)
      timeoutRef.current = setTimeout(
        () => setPending(false),
        DOUBLE_PRESS_TIMEOUT_MS,
      )
    }

    lastPressRef.current = now
  }
}

/**
 * useSelect 选择器交互 Hook
 *
 * 处理选择器的键盘输入交互。
 * 响应上下箭头导航和回车选择。
 *
 * 主要功能:
 * - 处理向下箭头(下一个选项)
 * - 处理向上箭头(上一个选项)
 * - 处理回车键(选择选项)
 * - 支持禁用状态
 *
 * @module components/CustomSelect/use-select
 */

import { useInput } from 'ink'
import { type SelectState } from './use-select-state'

export type UseSelectProps = {
  /**
   * When disabled, user input is ignored.
   *
   * @default false
   */
  isDisabled?: boolean

  /**
   * Select state.
   */
  state: SelectState
}

export const useSelect = ({ isDisabled = false, state }: UseSelectProps) => {
  useInput(
    (_input, key) => {
      if (key.downArrow) {
        state.focusNextOption()
      }

      if (key.upArrow) {
        state.focusPreviousOption()
      }

      if (key.return) {
        state.selectFocusedOption()
      }
    },
    { isActive: !isDisabled },
  )
}

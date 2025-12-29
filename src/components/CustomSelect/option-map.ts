/**
 * Option Map 选项映射类
 *
 * 为选项创建双向链表结构。
 * 支持高效的前后导航和索引查找。
 *
 * 主要功能:
 * - 创建选项的双向链表
 * - 支持按值查找选项
 * - 支持按索引查找选项
 * - 维护前后指针关系
 *
 * @module components/CustomSelect/option-map
 */

import { type Option } from '@inkjs/ui'
import { optionHeaderKey, type OptionHeader } from './select'

type OptionMapItem = (Option | OptionHeader) & {
  previous: OptionMapItem | undefined
  next: OptionMapItem | undefined
  index: number
}

export default class OptionMap extends Map<string, OptionMapItem> {
  readonly first: OptionMapItem | undefined

  constructor(options: (Option | OptionHeader)[]) {
    const items: Array<[string, OptionMapItem]> = []
    let firstItem: OptionMapItem | undefined
    let previous: OptionMapItem | undefined
    let index = 0

    for (const option of options) {
      const item = {
        ...option,
        previous,
        next: undefined,
        index,
      }

      if (previous) {
        previous.next = item
      }

      firstItem ||= item

      const key = 'value' in option ? option.value : optionHeaderKey(option)
      items.push([key, item])
      index++
      previous = item
    }

    super(items)
    this.first = firstItem
  }
}

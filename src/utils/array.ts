/**
 * Array 数组工具函数模块
 *
 * 提供数组操作的工具函数。
 *
 * 主要功能:
 * - 数组元素交错插入
 * - 数组过滤和映射
 *
 * @module utils/array
 */

export function intersperse<A>(as: A[], separator: (index: number) => A): A[] {
  return as.flatMap((a, i) => (i ? [separator(i), a] : [a]))
}

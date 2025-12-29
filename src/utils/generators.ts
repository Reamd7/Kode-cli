/**
 * 异步生成器工具模块
 *
 * 提供异步生成器的并发执行和实用工具函数。
 *
 * @module utils/generators
 */

const NO_VALUE = Symbol('NO_VALUE')

/**
 * 获取异步生成器的最后一个值
 *
 * @param as - 异步生成器
 * @returns 生成器的最后一个值
 * @throws 当生成器为空时抛出错误
 */
export async function lastX<A>(as: AsyncGenerator<A>): Promise<A> {
  let lastValue: A | typeof NO_VALUE = NO_VALUE
  for await (const a of as) {
    lastValue = a
  }
  if (lastValue === NO_VALUE) {
    throw new Error('No items in generator')
  }
  return lastValue
}

/** 队列中的生成器状态类型 */
type QueuedGenerator<A> = {
  done: boolean | void
  value: A | void
  generator: AsyncGenerator<A, void>
  promise: Promise<QueuedGenerator<A>>
}

/**
 * 并发执行多个异步生成器
 *
 * 以指定的并发上限运行所有生成器,按产生顺序返回值。
 *
 * @param generators - 异步生成器数组
 * @param concurrencyCap - 并发上限,默认无限制
 * @returns 产生所有生成器值的异步生成器
 */
export async function* all<A>(
  generators: AsyncGenerator<A, void>[],
  concurrencyCap = Infinity,
): AsyncGenerator<A, void> {
  const next = (generator: AsyncGenerator<A, void>) => {
    const promise: Promise<QueuedGenerator<A>> = generator
      .next()
      .then(({ done, value }) => ({
        done,
        value,
        generator,
        promise,
      }))
    return promise
  }
  const waiting = [...generators]
  const promises = new Set<Promise<QueuedGenerator<A>>>()

  // Start initial batch up to concurrency cap
  while (promises.size < concurrencyCap && waiting.length > 0) {
    const gen = waiting.shift()!
    promises.add(next(gen))
  }

  while (promises.size > 0) {
    const { done, value, generator, promise } = await Promise.race(promises)
    promises.delete(promise)

    if (!done) {
      promises.add(next(generator))
      // Yield non-undefined values from the generator
      if (value !== undefined) {
        yield value as A
      }
    } else if (waiting.length > 0) {
      // Start a new generator when one finishes
      const nextGen = waiting.shift()!
      promises.add(next(nextGen))
    }
  }
}

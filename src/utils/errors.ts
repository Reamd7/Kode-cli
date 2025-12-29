/**
 * 错误类定义模块
 *
 * 定义项目中使用的自定义错误类型,包括命令错误、配置解析错误等。
 *
 * @module utils/errors
 */

/** 命令格式错误类型 */
export class MalformedCommandError extends TypeError {}

/** 命令已弃用错误类型 */
export class DeprecatedCommandError extends Error {}

/** 操作中止错误类型 */
export class AbortError extends Error {}

/**
 * 配置文件解析错误类
 *
 * 当配置文件解析失败时抛出,包含文件路径和默认配置信息。
 */
export class ConfigParseError extends Error {
  filePath: string
  defaultConfig: unknown

  constructor(message: string, filePath: string, defaultConfig: unknown) {
    super(message)
    this.name = 'ConfigParseError'
    this.filePath = filePath
    this.defaultConfig = defaultConfig
  }
}

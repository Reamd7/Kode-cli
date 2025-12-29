/**
 * Release Notes 发布说明常量定义
 *
 * 定义各版本的发布说明。
 * 每个版本最多显示3条更新说明。
 *
 * @module constants/releaseNotes
 */

// Release notes for each version
// Don't add more than 3 for any version, since these show up in the UI upon launch.
export const RELEASE_NOTES: Record<string, string[]> = {
  '0.1.178': [
    "New release notes now show you what's changed since you last launched",
  ],
}

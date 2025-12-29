/**
 * File Edit Tool Diff 文件编辑工具差异组件
 *
 * 显示文件编辑的差异视图。
 * 比较旧内容和新内容的差异。
 *
 * 主要功能:
 * - 读取文件内容
 * - 生成差异补丁
 * - 显示结构化差异
 * - 支持详细/简洁模式
 *
 * @module components/permissions/FileEditPermissionRequest/FileEditToolDiff
 */

import * as React from 'react'
import { existsSync, readFileSync } from 'fs'
import { useMemo } from 'react'
import { StructuredDiff } from '@components/StructuredDiff'
import { Box, Text } from 'ink'
import { getTheme } from '@utils/theme'
import { intersperse } from '@utils/array'
import { getCwd } from '@utils/state'
import { relative } from 'path'
import { getPatch } from '@utils/diff'

type Props = {
  file_path: string
  new_string: string
  old_string: string
  verbose: boolean
  useBorder?: boolean
  width: number
}

export function FileEditToolDiff({
  file_path,
  new_string,
  old_string,
  verbose,
  useBorder = true,
  width,
}: Props): React.ReactNode {
  const file = useMemo(
    () => (existsSync(file_path) ? readFileSync(file_path, 'utf8') : ''),
    [file_path],
  )
  const patch = useMemo(
    () =>
      getPatch({
        filePath: file_path,
        fileContents: file,
        oldStr: old_string,
        newStr: new_string,
      }),
    [file_path, file, old_string, new_string],
  )

  return (
    <Box flexDirection="column">
      <Box
        borderColor={getTheme().secondaryBorder}
        borderStyle={useBorder ? 'round' : undefined}
        flexDirection="column"
        paddingX={1}
      >
        <Box paddingBottom={1}>
          <Text bold>
            {verbose ? file_path : relative(getCwd(), file_path)}
          </Text>
        </Box>
        {intersperse(
          patch.map(_ => (
            <StructuredDiff
              key={_.newStart}
              patch={_}
              dim={false}
              width={width}
            />
          )),
          i => (
            <React.Fragment key={`ellipsis-${i}`}>
              <Text color={getTheme().secondaryText}>
                ...
              </Text>
            </React.Fragment>
          ),
        )}
      </Box>
    </Box>
  )
}

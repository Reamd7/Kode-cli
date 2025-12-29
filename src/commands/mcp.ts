/**
 * MCP 命令模块
 *
 * 提供 MCP(Model Context Protocol)服务器连接状态查看功能。
 * 显示所有配置的 MCP 服务器的连接状态。
 *
 * 主要功能:
 * - 列出所有已配置的 MCP 服务器
 * - 显示每个服务器的连接状态
 * - 使用颜色标识连接/断开状态
 * - 提供配置指导(当未配置服务器时)
 *
 * @module commands/mcp
 */

import type { Command } from '@commands'
import { listMCPServers, getClients } from '@services/mcpClient'
import { PRODUCT_COMMAND } from '@constants/product'
import chalk from 'chalk'
import { getTheme } from '@utils/theme'

const mcp = {
  type: 'local',
  name: 'mcp',
  description: 'Show MCP server connection status',
  isEnabled: true,
  isHidden: false,
  async call() {
    const servers = listMCPServers()
    const clients = await getClients()
    const theme = getTheme()

    if (Object.keys(servers).length === 0) {
      return `⎿  No MCP servers configured. Run \`${PRODUCT_COMMAND} mcp\` to learn about how to configure MCP servers.`
    }

    // Sort servers by name and format status with colors
    const serverStatusLines = clients
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(client => {
        const isConnected = client.type === 'connected'
        const status = isConnected ? 'connected' : 'disconnected'
        const coloredStatus = isConnected
          ? chalk.hex(theme.success)(status)
          : chalk.hex(theme.error)(status)
        return `⎿  • ${client.name}: ${coloredStatus}`
      })

    return ['⎿  MCP Server Status', ...serverStatusLines].join('\n')
  },
  userFacingName() {
    return 'mcp'
  },
} satisfies Command

export default mcp

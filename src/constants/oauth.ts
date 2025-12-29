/**
 * OAuth OAuth配置常量定义
 *
 * 定义OAuth认证相关的配置。
 * 包括重定向端口、作用域和URL配置。
 *
 * @module constants/oauth
 */

const BASE_CONFIG = {
  REDIRECT_PORT: 54545,
  MANUAL_REDIRECT_URL: '/oauth/code/callback',
  SCOPES: ['org:create_api_key', 'user:profile'] as const,
}

// Production OAuth configuration - Used in normal operation
const PROD_OAUTH_CONFIG = {
  ...BASE_CONFIG,
  AUTHORIZE_URL: '',
  TOKEN_URL: '',
  API_KEY_URL: '',
  SUCCESS_URL: '',
  CLIENT_ID: '',
} as const

// Default to prod config, override with test/staging if enabled
export const OAUTH_CONFIG = PROD_OAUTH_CONFIG

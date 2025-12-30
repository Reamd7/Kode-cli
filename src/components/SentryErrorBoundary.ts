/**
 * Sentry 错误边界组件
 *
 * 捕获子组件树中的错误并报告到 Sentry。
 * 显示友好的错误信息而不是崩溃。
 *
 * @module components/SentryErrorBoundary
 */

/**
 * Sentry 错误边界组件
 *
 * 捕获子组件树中的错误并报告到 Sentry,显示友好的错误信息而不是崩溃。
 *
 * @module components/SentryErrorBoundary
 */

import * as React from 'react'
import { captureException } from '@services/sentry'

interface Props {
  children: React.ReactNode
}

interface State {
  hasError: boolean
}

export class SentryErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props)
    ;(this as any).state = { hasError: false }
  }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error): void {
    // Don't report user-initiated cancellations to Sentry
    if (error.name === 'AbortError' || 
        error.message?.includes('abort') ||
        error.message?.includes('The operation was aborted')) {
      return
    }
    captureException(error)
  }

  render(): React.ReactNode {
    if ((this as any).state.hasError) {
      return null
    }

    return (this as any).props.children
  }
}

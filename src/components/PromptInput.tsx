/**
 * Prompt Input 提示输入组件
 *
 * 提供主界面的用户输入区域。
 * 支持多行输入、历史记录导航、自动完成和 token 警告。
 *
 * 主要功能:
 * - 多行文本输入
 * - 上下箭头历史导航
 * - Tab键自动完成
 * - Token 使用量警告
 * - 支持命令执行
 * - 集成代码编辑器
 *
 * @module components/PromptInput
 */

import { Box, Text, useInput } from 'ink'
import { sample } from 'lodash-es'
import * as React from 'react'
import { type Message } from '@query'
import { processUserInput } from '@utils/messages'
import { useArrowKeyHistory } from '@hooks/useArrowKeyHistory'
import { useUnifiedCompletion } from '@hooks/useUnifiedCompletion'
import { addToHistory } from '@history'
import TextInput from './TextInput'
import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { countTokens } from '@utils/tokens'
import { SentryErrorBoundary } from './SentryErrorBoundary'
import type { Command } from '@commands'
import type { SetToolJSXFn, Tool } from '@tool'
import { TokenWarning, WARNING_THRESHOLD } from './TokenWarning'
import { useTerminalSize } from '@hooks/useTerminalSize'
import { getTheme } from '@utils/theme'
import { getModelManager, reloadModelManager } from '@utils/model'
import { saveGlobalConfig } from '@utils/config'
import { setTerminalTitle } from '@utils/terminal'
import { launchExternalEditor } from '@utils/externalEditor'
import terminalSetup, {
  isShiftEnterKeyBindingInstalled,
  handleHashCommand,
} from '@commands/terminalSetup'
import { usePermissionContext } from '@context/PermissionContext'

// 使用AI解释 '#' 命令输入的异步函数
async function interpretHashCommand(input: string): Promise<string> {
  // Use the AI to interpret the input
  try {
    const { queryQuick } = await import('@services/claude')

    // Create a prompt for the model to interpret the hash command
    const systemPrompt = [
      "You're helping the user structure notes that will be added to their KODING.md file.",
      "Format the user's input into a well-structured note that will be useful for later reference.",
      'Add appropriate markdown formatting, headings, bullet points, or other structural elements as needed.',
      'The goal is to transform the raw note into something that will be more useful when reviewed later.',
      'You should keep the original meaning but make the structure clear.',
    ]

    // Send the request to the AI
    const result = await queryQuick({
      systemPrompt,
      userPrompt: `Transform this note for KODING.md: ${input}`,
    })

    // Extract the content from the response
    if (typeof result.message.content === 'string') {
      return result.message.content
    } else if (Array.isArray(result.message.content)) {
      return result.message.content
        .filter(block => block.type === 'text')
        .map(block => (block.type === 'text' ? block.text : ''))
        .join('\n')
    }

    return `# ${input}\n\n_Added on ${new Date().toLocaleString()}_`
  } catch (e) {
    // If interpretation fails, return the input with minimal formatting
    return `# ${input}\n\n_Added on ${new Date().toLocaleString()}_`
  }
}

/** 提示输入组件的属性类型 */
type Props = {
  /** 可用命令列表 */
  commands: Command[]
  /** 分支编号 */
  forkNumber: number
  /** 消息日志名称 */
  messageLogName: string
  /** 是否禁用输入 */
  isDisabled: boolean
  /** 是否正在加载 */
  isLoading: boolean
  /** 查询回调函数 */
  onQuery: (
    newMessages: Message[],
    abortController?: AbortController,
  ) => Promise<void>
  /** 是否显示调试信息 */
  debug: boolean
  /** 是否显示详细信息 */
  verbose: boolean
  /** 消息列表 */
  messages: Message[]
  /** 设置工具JSX的函数 */
  setToolJSX: SetToolJSXFn
  /** 可用工具列表 */
  tools: Tool[]
  /** 输入文本 */
  input: string
  /** 输入变化回调 */
  onInputChange: (value: string) => void
  /** 当前模式（bash/prompt/koding） */
  mode: 'bash' | 'prompt' | 'koding'
  /** 模式变化回调 */
  onModeChange: (mode: 'bash' | 'prompt' | 'koding') => void
  /** 提交计数 */
  submitCount: number
  /** 提交计数变化回调 */
  onSubmitCountChange: (updater: (prev: number) => number) => void
  /** 设置加载状态的函数 */
  setIsLoading: (isLoading: boolean) => void
  /** 设置中止控制器的函数 */
  setAbortController: (abortController: AbortController | null) => void
  /** 显示消息选择器的回调 */
  onShowMessageSelector: () => void
  /** 设置下次渲染时分支对话消息的函数 */
  setForkConvoWithMessagesOnTheNextRender: (
    forkConvoWithMessages: Message[],
  ) => void
  /** 读取文件时间戳 */
  readFileTimestamps: { [filename: string]: number }
  /** 当前中止控制器 */
  abortController: AbortController | null
  /** 模型变化回调 */
  onModelChange?: () => void
}

/** 获取粘贴文本提示 - 生成显示粘贴文本行数的提示字符串 */
function getPastedTextPrompt(text: string): string {
  const newlineCount = (text.match(/\r\n|\r|\n/g) || []).length
  return `[Pasted text +${newlineCount} lines] `
}
/** 提示输入组件 - 主输入框，支持多种输入模式和自动补全 */
function PromptInput({
  commands,
  forkNumber,
  messageLogName,
  isDisabled,
  isLoading,
  onQuery,
  debug,
  verbose,
  messages,
  setToolJSX,
  tools,
  input,
  onInputChange,
  mode,
  onModeChange,
  submitCount,
  onSubmitCountChange,
  setIsLoading,
  abortController,
  setAbortController,
  onShowMessageSelector,
  setForkConvoWithMessagesOnTheNextRender,
  readFileTimestamps,
  onModelChange,
}: Props): React.ReactNode {
  const [exitMessage, setExitMessage] = useState<{
    show: boolean
    key?: string
  }>({ show: false })
  const [message, setMessage] = useState<{ show: boolean; text?: string }>({
    show: false,
  })
  const [modelSwitchMessage, setModelSwitchMessage] = useState<{
    show: boolean
    text?: string
  }>({
    show: false,
  })
  const [pastedImage, setPastedImage] = useState<string | null>(null)
  const [placeholder, setPlaceholder] = useState('')
  const [cursorOffset, setCursorOffset] = useState<number>(input.length)
  const [pastedText, setPastedText] = useState<string | null>(null)
  const [isEditingExternally, setIsEditingExternally] = useState(false)

  // Permission context for mode management
  const { cycleMode, currentMode } = usePermissionContext()

  // useEffect(() => {
  //   getExampleCommands().then(commands => {
  //     setPlaceholder(`Try "${sample(commands)}"`)
  //   })
  // }, [])
  const { columns } = useTerminalSize()

  const commandWidth = useMemo(
    () => Math.max(...commands.map(cmd => cmd.userFacingName().length)) + 5,
    [commands],
  )

  // Unified completion system - one hook to rule them all (now with terminal behavior)
  const {
    suggestions,
    selectedIndex,
    isActive: completionActive,
    emptyDirMessage,
  } = useUnifiedCompletion({
    input,
    cursorOffset,
    onInputChange,
    setCursorOffset,
    commands,
    onSubmit,
  })

  // Get theme early for memoized rendering
  const theme = getTheme()

  // Memoized completion suggestions rendering - after useUnifiedCompletion
  const renderedSuggestions = useMemo(() => {
    if (suggestions.length === 0) return null

    return suggestions.map((suggestion, index) => {
      const isSelected = index === selectedIndex
      const isAgent = suggestion.type === 'agent'
      
      // Simple color logic without complex lookups
      const displayColor = isSelected 
        ? theme.suggestion 
        : (isAgent && suggestion.metadata?.color)
          ? suggestion.metadata.color
          : undefined
      
      return (
        <Box key={`${suggestion.type}-${suggestion.value}-${index}`} flexDirection="row">
          <Text
            color={displayColor}
            dimColor={!isSelected && !displayColor}
          >
            {isSelected ? '◆ ' : '  '}
            {suggestion.displayValue}
          </Text>
        </Box>
      )
    })
  }, [suggestions, selectedIndex, theme.suggestion])

  const onChange = useCallback(
    (value: string) => {
      if (value.startsWith('!')) {
        onModeChange('bash')
        return
      }
      if (value.startsWith('#')) {
        onModeChange('koding')
        return
      }
      onInputChange(value)
    },
    [onModeChange, onInputChange],
  )

  // Handle Option+M (Alt+M) model switching with enhanced debugging
  const handleQuickModelSwitch = useCallback(async () => {
    const modelManager = getModelManager()
    const currentTokens = countTokens(messages)

    // Get debug info for better error reporting
    const debugInfo = modelManager.getModelSwitchingDebugInfo()
    
    const switchResult = modelManager.switchToNextModel(currentTokens)

    if (switchResult.success && switchResult.modelName) {
      // Successful switch - use enhanced message from model manager
      onSubmitCountChange(prev => prev + 1)
      setModelSwitchMessage({
        show: true,
        text: switchResult.message || `✅ Switched to ${switchResult.modelName}`,
      })
      setTimeout(() => setModelSwitchMessage({ show: false }), 3000)
    } else if (switchResult.blocked && switchResult.message) {
      // Context overflow - show detailed message
      setModelSwitchMessage({
        show: true,
        text: switchResult.message,
      })
      setTimeout(() => setModelSwitchMessage({ show: false }), 5000)
    } else {
      // Enhanced error reporting with debug info  
      let errorMessage = switchResult.message
      
      if (!errorMessage) {
        if (debugInfo.totalModels === 0) {
          errorMessage = '❌ No models configured. Use /model to add models.'
        } else if (debugInfo.activeModels === 0) {
          errorMessage = `❌ No active models (${debugInfo.totalModels} total, all inactive). Use /model to activate models.`
        } else if (debugInfo.activeModels === 1) {
          // Show ALL models including inactive ones for debugging
          const allModelNames = debugInfo.availableModels.map(m => `${m.name}${m.isActive ? '' : ' (inactive)'}`).join(', ')
          errorMessage = `⚠️ Only 1 active model out of ${debugInfo.totalModels} total models: ${allModelNames}. ALL configured models will be activated for switching.`
        } else {
          errorMessage = `❌ Model switching failed (${debugInfo.activeModels} active, ${debugInfo.totalModels} total models available)`
        }
      }
      
      setModelSwitchMessage({
        show: true,
        text: errorMessage,
      })
      setTimeout(() => setModelSwitchMessage({ show: false }), 6000)
    }
  }, [onSubmitCountChange, messages])

  const { resetHistory, onHistoryUp, onHistoryDown } = useArrowKeyHistory(
    (value: string, mode: 'bash' | 'prompt' | 'koding') => {
      onChange(value)
      onModeChange(mode)
    },
    input,
  )

  // Only use history navigation when there are no suggestions
  const handleHistoryUp = () => {
    if (!completionActive) {
      onHistoryUp()
    }
  }

  const handleHistoryDown = () => {
    if (!completionActive) {
      onHistoryDown()
    }
  }

  async function onSubmit(input: string, isSubmittingSlashCommand = false) {
    // Special handling for "put a verbose summary" and similar action prompts in koding mode
    if (
      (mode === 'koding' || input.startsWith('#')) &&
      input.match(/^(#\s*)?(put|create|generate|write|give|provide)/i)
    ) {
      try {
        // Store the original input for history
        const originalInput = input

        // Strip the # prefix if present
        const cleanInput = mode === 'koding' ? input : input.substring(1).trim()

        // Add to history and clear input field
        addToHistory(mode === 'koding' ? `#${input}` : input)
        onInputChange('')

        // Create additional context to inform the assistant this is for KODING.md
        const kodingContext =
          'The user is using Koding mode. Format your response as a comprehensive, well-structured document suitable for adding to AGENTS.md. Use proper markdown formatting with headings, lists, code blocks, etc. The response should be complete and ready to add to AGENTS.md documentation.'

        // Switch to prompt mode but tag the submission for later capture
        onModeChange('prompt')

        // 🔧 Fix Koding mode: clean up previous state
        if (abortController) {
          abortController.abort()
        }
        setIsLoading(false)
        await new Promise(resolve => setTimeout(resolve, 0))

        // Set loading state - AbortController now created in onQuery
        setIsLoading(true)

        // Process as a normal user input but with special handling
        const messages = await processUserInput(
          cleanInput,
          'prompt', // Use prompt mode for processing
          setToolJSX,
          {
            options: {
              commands,
              forkNumber,
              messageLogName,
              tools,
              verbose,
              maxThinkingTokens: 0,
              // Add context flag for koding mode
              isKodingRequest: true,
              kodingContext,
            },
            messageId: undefined,
            abortController: abortController || new AbortController(), // Temporary controller, actual one created in onQuery
            readFileTimestamps,
            setForkConvoWithMessagesOnTheNextRender,
          },
          pastedImage ?? null,
        )

        // Send query and capture response
        if (messages.length) {
          await onQuery(messages)

        // After query completes, the last message should be the assistant's response
        // We'll set up a one-time listener to capture and save that response
          // This will be handled by the REPL component or message handler
        }

        return
      } catch (e) {
        // If something fails, log the error
        console.error('Error processing Koding request:', e)
      }
    }

    // If in koding mode or input starts with '#', interpret it using AI before appending to AGENTS.md
    else if (mode === 'koding' || input.startsWith('#')) {
      try {
        // Strip the # if we're in koding mode and the user didn't type it (since it's implied)
        const contentToInterpret =
          mode === 'koding' && !input.startsWith('#')
            ? input.trim()
            : input.substring(1).trim()

        const interpreted = await interpretHashCommand(contentToInterpret)
        handleHashCommand(interpreted)
      } catch (e) {
        // If interpretation fails, log the error
      }
      onInputChange('')
      addToHistory(mode === 'koding' ? `#${input}` : input)
      onModeChange('prompt')
      return
    }
    if (input === '') {
      return
    }
    if (isDisabled) {
      return
    }
    if (isLoading) {
      return
    }
    
    // Handle Enter key when completions are active
    // If there are suggestions showing, Enter should complete the selection, not send the message
    if (suggestions.length > 0 && completionActive) {
      // The completion is handled by useUnifiedCompletion hook
      // Just return to prevent message sending
      return
    }

    // Handle exit commands
    if (['exit', 'quit', ':q', ':q!', ':wq', ':wq!'].includes(input.trim())) {
      exit()
    }

    let finalInput = input
    if (pastedText) {
      // Create the prompt pattern that would have been used for this pasted text
      const pastedPrompt = getPastedTextPrompt(pastedText)
      if (finalInput.includes(pastedPrompt)) {
        finalInput = finalInput.replace(pastedPrompt, pastedText)
      } // otherwise, ignore the pastedText if the user has modified the prompt
    }
    onInputChange('')
    onModeChange('prompt')
    // Suggestions are now handled by unified completion
    setPastedImage(null)
    setPastedText(null)
    onSubmitCountChange(_ => _ + 1)

    setIsLoading(true)
    
    const newAbortController = new AbortController()
    setAbortController(newAbortController)

    const messages = await processUserInput(
      finalInput,
      mode,
      setToolJSX,
      {
        options: {
          commands,
          forkNumber,
          messageLogName,
          tools,
          verbose,
          maxThinkingTokens: 0,
        },
        messageId: undefined,
        abortController: newAbortController,
        readFileTimestamps,
        setForkConvoWithMessagesOnTheNextRender,
      },
      pastedImage ?? null,
    )

    if (messages.length) {
      onQuery(messages, newAbortController)
    } else {
      // Local JSX commands
      addToHistory(input)
      resetHistory()
      return
    }

    for (const message of messages) {
      if (message.type === 'user') {
        const inputToAdd = mode === 'bash' ? `!${input}` : input
        addToHistory(inputToAdd)
        resetHistory()
      }
    }
  }

  function onImagePaste(image: string) {
    onModeChange('prompt')
    setPastedImage(image)
  }

  function onTextPaste(rawText: string) {
    // Replace any \r with \n first to match useTextInput's conversion behavior
    const text = rawText.replace(/\r/g, '\n')

    // Get prompt with newline count
    const pastedPrompt = getPastedTextPrompt(text)

    // Update the input with a visual indicator that text has been pasted
    const newInput =
      input.slice(0, cursorOffset) + pastedPrompt + input.slice(cursorOffset)
    onInputChange(newInput)

    // Update cursor position to be after the inserted indicator
    setCursorOffset(cursorOffset + pastedPrompt.length)

    // Still set the pastedText state for actual submission
    setPastedText(text)
  }

  useInput((inputChar, key) => {
    // For bash mode, only exit when deleting the last character (which would be the '!' character)
    if (mode === 'bash' && (key.backspace || key.delete)) {
      // Check the current input state, not the inputChar parameter
      // If current input is empty, we're about to delete the '!' character, so exit bash mode
      if (input === '') {
        onModeChange('prompt')
      }
      return
    }
    
    // For koding mode, only exit when deleting the last character (which would be the '#' character)
    if (mode === 'koding' && (key.backspace || key.delete)) {
      // Check the current input state, not the inputChar parameter
      // If current input is empty, we're about to delete the '#' character, so exit koding mode
      if (input === '') {
        onModeChange('prompt')
      }
      return
    }
    
    // For other modes, keep the original behavior
    if (inputChar === '' && (key.escape || key.backspace || key.delete)) {
      onModeChange('prompt')
    }
    // esc is a little overloaded:
    // - when we're loading a response, it's used to cancel the request
    // - otherwise, it's used to show the message selector
    // - when double pressed, it's used to clear the input
    if (key.escape && messages.length > 0 && !input && !isLoading) {
      onShowMessageSelector()
    }

    // Shift+Tab for mode cycling (retains legacy keyboard behavior)
    if (key.shift && key.tab) {
      cycleMode()
      return true // Explicitly handled
    }

    return false // Not handled, allow other hooks
  }, { isActive: !isEditingExternally })

  const handleExternalEdit = useCallback(async () => {
    if (isEditingExternally || isLoading || isDisabled) return
    setIsEditingExternally(true)
    setMessage({ show: true, text: 'Opening external editor...' })

    const result = await launchExternalEditor(input)
    if (result.text !== null) {
      onInputChange(result.text)
      setCursorOffset(result.text.length)
      setMessage({
        show: true,
        text: `Loaded from ${result.editorLabel ?? 'editor'}`,
      })
      setTimeout(() => setMessage({ show: false }), 3000)
    } else {
      setMessage({
        show: true,
        text:
          result.error?.message ??
          'External editor unavailable. Set $EDITOR or install code/nano/vim/notepad.',
      })
      setTimeout(() => setMessage({ show: false }), 4000)
    }

    setIsEditingExternally(false)
  }, [
    input,
    isEditingExternally,
    isLoading,
    isDisabled,
    onInputChange,
    setCursorOffset,
    setMessage,
  ])

  const insertNewlineAtCursor = useCallback(() => {
    const next = input.slice(0, cursorOffset) + '\n' + input.slice(cursorOffset)
    onInputChange(next)
    setCursorOffset(cursorOffset + 1)
  }, [cursorOffset, input, onInputChange])

  // Handle special key combinations before character input
  const handleSpecialKey = useCallback((inputChar: string, key: any): boolean => {
    if (isEditingExternally) return true

    // Ctrl+M switches model (preferred), also allow Option/Alt+M and µ on macOS
    if (
      (key.ctrl && (key.return || inputChar === 'm' || inputChar === 'M')) ||
      ((key.option || key.meta) && (inputChar === 'm' || inputChar === 'M' || inputChar === 'µ'))
    ) {
      handleQuickModelSwitch()
      return true
    }

    // Shift/Meta/Option + Enter => insert newline, do not submit
    if (key.return && (key.shift || key.meta || key.option)) {
      insertNewlineAtCursor()
      return true
    }

    // Ctrl+G -> open external editor
    if (key.ctrl && (inputChar === 'g' || inputChar === 'G')) {
      void handleExternalEdit()
      return true
    }

    return false // Not handled, allow normal processing
  }, [handleQuickModelSwitch, handleExternalEdit, isEditingExternally])

  const textInputColumns = useTerminalSize().columns - 6
  const tokenUsage = useMemo(() => countTokens(messages), [messages])

  // 🔧 Fix: Track model ID changes to detect external config updates
  const modelManager = getModelManager()
  const currentModelId = (modelManager.getModel('main') as any)?.id || null

  const modelInfo = useMemo(() => {
    // Force fresh ModelManager instance to detect config changes
    const freshModelManager = getModelManager()
    const currentModel = freshModelManager.getModel('main')
    if (!currentModel) {
      return null
    }

    return {
      name: currentModel.modelName, // 🔧 Fix: Use actual model name, not display name
      id: (currentModel as any).id, // 添加模型ID用于调试
      provider: currentModel.provider, // 添加提供商信息
      contextLength: currentModel.contextLength,
      currentTokens: tokenUsage,
    }
  }, [tokenUsage, modelSwitchMessage.show, submitCount, currentModelId]) // Track model ID to detect config changes

  return (
    <Box flexDirection="column">
      {/* Model info in top-right corner */}
      {modelInfo && (
        <Box justifyContent="flex-end" marginBottom={1}>
          <Text dimColor>
            [{modelInfo.provider}] {modelInfo.name}:{' '}
            {Math.round(modelInfo.currentTokens / 1000)}k /{' '}
            {Math.round(modelInfo.contextLength / 1000)}k
          </Text>
        </Box>
      )}

      <Box
        alignItems="flex-start"
        justifyContent="flex-start"
        borderColor={
          mode === 'bash'
            ? theme.bashBorder
            : mode === 'koding'
              ? theme.noting
              : theme.secondaryBorder
        }
        borderDimColor
        borderStyle="round"
        marginTop={1}
        width="100%"
      >
        <Box
          alignItems="flex-start"
          alignSelf="flex-start"
          flexWrap="nowrap"
          justifyContent="flex-start"
          width={3}
        >
          {mode === 'bash' ? (
            <Text color={theme.bashBorder}>&nbsp;!&nbsp;</Text>
          ) : mode === 'koding' ? (
            <Text color={theme.noting}>&nbsp;#&nbsp;</Text>
          ) : (
            <Text color={isLoading ? theme.secondaryText : undefined}>
              &nbsp;&gt;&nbsp;
            </Text>
          )}
        </Box>
        <Box paddingRight={1}>
          <TextInput
            multiline
            focus={!isEditingExternally}
            onSubmit={onSubmit}
            onChange={onChange}
            value={input}
            onHistoryUp={handleHistoryUp}
            onHistoryDown={handleHistoryDown}
            onHistoryReset={() => resetHistory()}
            placeholder={submitCount > 0 ? undefined : placeholder}
            onExit={() => process.exit(0)}
            onExitMessage={(show, key) => setExitMessage({ show, key })}
            onMessage={(show, text) => setMessage({ show, text })}
            onImagePaste={onImagePaste}
            columns={textInputColumns}
            isDimmed={isDisabled || isLoading || isEditingExternally}
            disableCursorMovementForUpDownKeys={completionActive}
            cursorOffset={cursorOffset}
            onChangeCursorOffset={setCursorOffset}
            onPaste={onTextPaste}
            onSpecialKey={handleSpecialKey}
          />
        </Box>
      </Box>
      {!completionActive && suggestions.length === 0 && (
        <Box
          flexDirection="row"
          justifyContent="space-between"
          paddingX={2}
          paddingY={0}
        >
          <Box justifyContent="flex-start" gap={1}>
            {exitMessage.show ? (
              <Text dimColor>Press {exitMessage.key} again to exit</Text>
            ) : message.show ? (
              <Text dimColor>{message.text}</Text>
            ) : modelSwitchMessage.show ? (
              <Text color={theme.success}>{modelSwitchMessage.text}</Text>
            ) : (
              <>
                <Text
                  color={mode === 'bash' ? theme.bashBorder : undefined}
                  dimColor={mode !== 'bash'}
                >
                  ! for bash mode
                </Text>
              <Text
                color={mode === 'koding' ? theme.noting : undefined}
                dimColor={mode !== 'koding'}
              >
                · # for AGENTS.md
              </Text>
              <Text dimColor>
                  · / for commands · ctrl+m (or option+m) to switch model · ctrl+g edit in editor · shift+⏎ for newline · esc to undo
              </Text>
            </>
          )}
        </Box>
          <SentryErrorBoundary children={
            <Box justifyContent="flex-end" gap={1}>
              {!debug &&
                tokenUsage < WARNING_THRESHOLD && (
                  <Text dimColor>
                    {terminalSetup.isEnabled &&
                    isShiftEnterKeyBindingInstalled()
                      ? 'shift + ⏎ for newline'
                      : '\\⏎ for newline'}
                  </Text>
                )}
              <TokenWarning tokenUsage={tokenUsage} />
            </Box>
          } />
        </Box>
      )}
      {/* Unified completion suggestions - optimized rendering */}
      {suggestions.length > 0 && (
        <Box
          flexDirection="row"
          justifyContent="space-between"
          paddingX={2}
          paddingY={0}
        >
          <Box flexDirection="column">
            {renderedSuggestions}
            
            {/* 简洁操作提示框 */}
            <Box marginTop={1} paddingX={3} borderStyle="round" borderColor="gray">
              <Text dimColor={!emptyDirMessage} color={emptyDirMessage ? "yellow" : undefined}>
                {emptyDirMessage || (() => {
                  const selected = suggestions[selectedIndex]
                  if (!selected) {
                    return '↑↓ navigate • → accept • Tab cycle • Esc close'
                  }
                  if (selected?.value.endsWith('/')) {
                    return '→ enter directory • ↑↓ navigate • Tab cycle • Esc close'
                  } else if (selected?.type === 'agent') {
                    return '→ select agent • ↑↓ navigate • Tab cycle • Esc close'
                  } else {
                    return '→ insert reference • ↑↓ navigate • Tab cycle • Esc close'
                  }
                })()}
              </Text>
            </Box>
          </Box>
          <SentryErrorBoundary children={
            <Box justifyContent="flex-end" gap={1}>
              <TokenWarning tokenUsage={countTokens(messages)} />
            </Box>
          } />
        </Box>
      )}
    </Box>
  )
}

export default memo(PromptInput)

/** 退出应用程序 */
function exit(): never {
  setTerminalTitle('')
  process.exit(0)
}

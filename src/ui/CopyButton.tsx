import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Button, type ButtonProps } from './Button.js'
import { Tip } from './Tip.js'

export interface CopyButtonProps extends Omit<ButtonProps, 'children' | 'onClick' | 'value'> {
  value: string
  label?: string
  copiedLabel?: string
  errorLabel?: string
  onCopied?: (value: string) => void
  onCopyError?: (error: unknown) => void
}

export function CopyButton({
  value,
  label = 'Copy to clipboard',
  copiedLabel = 'Copied',
  errorLabel = 'Clipboard unavailable',
  onCopied,
  onCopyError,
  className,
  ...props
}: CopyButtonProps) {
  const [feedback, setFeedback] = useState<'copied' | 'error' | null>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function show(status: 'copied' | 'error') {
    window.clearTimeout(timer.current)
    setFeedback(status)
    timer.current = window.setTimeout(() => setFeedback(null), 1500)
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
    } catch (error) {
      show('error')
      onCopyError?.(error)
      return
    }
    show('copied')
    onCopied?.(value)
  }

  return (
    <Tip label={feedback === 'copied' ? copiedLabel : feedback === 'error' ? errorLabel : label}>
      <Button
        className={className}
        size="icon"
        variant="ghost"
        aria-label={label}
        onClick={copy}
        {...props}
      >
        {feedback === 'copied' ? <Check /> : <Copy />}
      </Button>
    </Tip>
  )
}

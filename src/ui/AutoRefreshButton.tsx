import { useEffect, useRef, useState } from 'react'
import { RefreshCw, RefreshCwOff } from 'lucide-react'
import clsx from 'clsx'
import { Button } from './Button.js'
import { Dropdown } from './Dropdown.js'
import styles from './operations.module.css'

export interface AutoRefreshButtonProps {
  /** Seconds between completed refreshes. Null turns the timer off. */
  intervalSeconds: number | null
  onIntervalChange: (seconds: number | null) => void
  intervals?: readonly number[]
  onRefresh: () => void | Promise<void>
  onError?: (error: unknown) => void
  loading?: boolean
  disabled?: boolean
  label?: string
  intervalLabel?: string
  offLabel?: string
  errorLabel?: string
  formatSeconds?: (seconds: number) => string
  className?: string
}

function seconds(value: number | null) {
  return value != null && Number.isSafeInteger(value) && value > 0 ? value : 0
}

export function AutoRefreshButton({
  intervalSeconds,
  onIntervalChange,
  onRefresh,
  onError,
  intervals = [10, 30, 60, 300],
  loading,
  disabled,
  label = 'Refresh now',
  intervalLabel = 'Auto refresh',
  offLabel = 'Off',
  errorLabel = 'Refresh failed. Retry',
  formatSeconds = (n) => n + 's',
  className,
}: AutoRefreshButtonProps) {
  const interval = seconds(intervalSeconds)
  const options = Array.from(new Set([...intervals, interval]))
    .filter(seconds)
    .sort((a, b) => a - b)
  const [remaining, setRemaining] = useState(interval)
  const [pending, setPending] = useState(false)
  const [cycle, setCycle] = useState(0)
  const [failed, setFailed] = useState(false)
  const busy = loading || pending
  const locked = useRef(false)

  async function refresh() {
    if (locked.current || disabled || busy) return
    locked.current = true
    setPending(true)
    setFailed(false)
    try {
      await onRefresh()
    } catch (error) {
      setFailed(true)
      onError?.(error)
    } finally {
      locked.current = false
      setPending(false)
      // Also restart after synchronous callbacks where React batches the pending state.
      setCycle((n) => n + 1)
    }
  }

  // A new callback on a parent render must not reset the countdown.
  const latest = useRef(refresh)
  useEffect(() => {
    latest.current = refresh
  })
  useEffect(() => {
    if (disabled || busy || !interval) return
    let timer: number
    function reset() {
      window.clearInterval(timer)
      setRemaining(interval)
      if (document.hidden) return
      const end = Date.now() + interval * 1000
      timer = window.setInterval(() => {
        const next = Math.ceil((end - Date.now()) / 1000)
        if (next > 0) setRemaining(next)
        else {
          window.clearInterval(timer)
          if (!document.hidden) void latest.current()
        }
      }, 1000)
    }
    reset()
    document.addEventListener('visibilitychange', reset)
    return () => {
      document.removeEventListener('visibilitychange', reset)
      window.clearInterval(timer)
    }
  }, [interval, busy, disabled, cycle])

  return (
    <div
      className={clsx(styles.refresh, className)}
      data-slot="auto-refresh"
      role="group"
      aria-label={intervalLabel}
    >
      <Button
        disabled={disabled}
        loading={busy}
        onClick={refresh}
        aria-label={failed ? errorLabel : label}
        title={failed ? errorLabel : label}
        data-failed={failed || undefined}
      >
        {failed ? <RefreshCwOff /> : <RefreshCw />}
        {interval > 0 && (
          <span role="timer">{formatSeconds(Math.min(remaining || interval, interval))}</span>
        )}
      </Button>
      <Dropdown
        label={intervalLabel}
        value={interval}
        disabled={disabled}
        items={[
          { value: 0, label: offLabel },
          ...options.map((n) => ({ value: n, label: formatSeconds(n) })),
        ]}
        onChange={(n) => onIntervalChange(n || null)}
      />
    </div>
  )
}

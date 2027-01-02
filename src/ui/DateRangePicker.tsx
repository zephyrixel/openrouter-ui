import { useMemo, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { DayPicker, type DayPickerProps, type DateRange as Draft } from 'react-day-picker'
import { Button } from './Button.js'
import { Picker, type PickerProps } from './Picker.js'
import styles from './calendar.module.css'
import picker from './picker.module.css'

export interface DateRange {
  from: Date
  to: Date
}

interface RangeOptions extends Pick<DayPickerProps, 'locale' | 'weekStartsOn'> {
  value: DateRange | null
  onChange: (value: DateRange | null) => void
  min?: Date
  max?: Date
  presets?: readonly { label: string; days: number }[]
  applyLabel?: string
  clearLabel?: string
  formatRange?: (range: DateRange) => string
}
export interface DateRangePickerProps extends PickerProps, RangeOptions {}

const relative = [
  { label: 'Today', days: 1 },
  { label: 'Last 7 days', days: 7 },
  { label: 'Last 30 days', days: 30 },
]
const classes = {
  months: styles.months,
  month: styles.month,
  month_caption: styles.caption,
  range_start: styles.start,
  range_middle: styles.middle,
  range_end: styles.end,
}
const midnight = (day: Date) => new Date(day.getFullYear(), day.getMonth(), day.getDate())

function Calendar({
  value,
  onChange,
  min,
  max,
  presets = relative,
  applyLabel = 'Apply',
  clearLabel = 'Clear',
  formatRange,
  locale,
  weekStartsOn,
  formatter,
  mobile,
}: RangeOptions & {
  mobile: boolean
  formatter: Intl.DateTimeFormat
  formatRange: (range: DateRange) => string
}) {
  const [draft, setDraft] = useState<Draft | undefined>(value ?? undefined)
  const [today] = useState(() => midnight(new Date()))
  const [month, setMonth] = useState(() => value?.from ?? today)
  const start = min && midnight(min)
  const end = max && midnight(max)
  const range = draft?.from && draft.to ? { from: draft.from, to: draft.to } : null

  return (
    <>
      <div className={styles.body}>
        {presets.length > 0 && (
          <div className={styles.presets}>
            {presets.map(({ label, days }) => {
              // Calendar days, including today. A DST change is not necessarily 24 hours.
              const from = new Date(today)
              from.setDate(today.getDate() - days + 1)
              return (
                <Button
                  variant="ghost"
                  key={label}
                  disabled={!!((start && from < start) || (end && today > end))}
                  aria-pressed={
                    !!range && +midnight(range.from) === +from && +midnight(range.to) === +today
                  }
                  onClick={() => {
                    setMonth(from)
                    setDraft({ from, to: today })
                  }}
                >
                  {label}
                </Button>
              )
            })}
          </div>
        )}
        <DayPicker
          mode="range"
          locale={locale}
          weekStartsOn={weekStartsOn}
          classNames={classes}
          className={styles.calendar}
          month={month}
          onMonthChange={setMonth}
          selected={draft}
          numberOfMonths={mobile ? 1 : 2}
          fixedWeeks
          startMonth={start}
          endMonth={end}
          disabled={[...(start ? [{ before: start }] : []), ...(end ? [{ after: end }] : [])]}
          onSelect={(_, day) => {
            // Start a fresh range after a complete selection, also when the same day is clicked.
            const first = draft?.from
            if (!first || draft.to) setDraft({ from: day })
            else setDraft(day < first ? { from: day, to: first } : { from: first, to: day })
          }}
        />
      </div>
      <div className={picker.actions}>
        <Button variant="ghost" onClick={() => onChange(null)} disabled={!value && !draft}>
          {clearLabel}
        </Button>
        <span className={styles.summary} role="status">
          {range ? formatRange(range) : draft?.from ? formatter.format(draft.from) + ' – …' : null}
        </span>
        <Button
          variant="primary"
          disabled={!range}
          onClick={() => {
            if (range) onChange(range)
          }}
        >
          {applyLabel}
        </Button>
      </div>
    </>
  )
}

export function DateRangePicker({
  value,
  onChange,
  min,
  max,
  formatRange: customFormat,
  locale,
  weekStartsOn,
  presets,
  applyLabel,
  clearLabel,
  ...props
}: DateRangePickerProps) {
  const formatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale?.code ?? 'en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    [locale?.code],
  )
  const formatRange = customFormat ?? (({ from, to }: DateRange) => formatter.formatRange(from, to))
  return (
    <Picker {...props} leading={<CalendarDays />} summary={value ? formatRange(value) : undefined}>
      {(close, mobile) => (
        <Calendar
          value={value}
          onChange={(range) => {
            onChange(range)
            close()
          }}
          mobile={mobile}
          min={min}
          max={max}
          formatRange={formatRange}
          formatter={formatter}
          locale={locale}
          weekStartsOn={weekStartsOn}
          presets={presets}
          applyLabel={applyLabel}
          clearLabel={clearLabel}
        />
      )}
    </Picker>
  )
}

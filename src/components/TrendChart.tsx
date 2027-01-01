import clsx from 'clsx'
import layout from '../styles/layout.module.css'
import pages from '../styles/pages.module.css'
import { useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { sample } from '../data/catalog'
import { Choices } from '../ui'

const palette = ['#8764ed', '#499fe6', '#50bc9a', '#e8b047', '#fb8267', '#a3acbf']
const dateLabel = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const periods = ['1M', '3M', '1Y']
export function TrendChart({
  series,
  title,
  unit,
  height = 255,
}: {
  series: string[]
  title: string
  unit: string
  height?: number
}) {
  const [period, setPeriod] = useState('3M')
  const days = [30, 91, 365][periods.indexOf(period)]
  const data = Array.from({ length: 31 }, (_, i) => {
    const day = Date.UTC(2026, 11, 31 - Math.round(((30 - i) * days) / 30))
    const point: Record<string, number | string> = { date: dateLabel.format(day) }
    series.forEach((name, j) => {
      const seasonal = Math.sin(i / 3.5 + sample(name)) * 0.25 + Math.cos(i / 1.8 + j) * 0.14
      point['y' + j] = Number(
        (((1 + seasonal + sample(name + day) * 0.004) * (6 + i * 0.56)) / (1 + j * 0.55)).toFixed(2),
      )
    })
    return point
  })
  return (
    <figure className={clsx(pages.trend, layout.stack)}>
      <div className={layout.spread}>
        <figcaption className={layout.demo}>{title} · demo</figcaption>
        <Choices items={periods} label={title + ' time range'} value={period} onChange={setPeriod} />
      </div>
      <SeriesChart
        series={series}
        data={data}
        height={height}
        unit={unit}
        label={title + ' over ' + days + ' days in ' + unit}
      />
    </figure>
  )
}

interface SeriesProps {
  series: string[]
  data: Record<string, string | number>[]
  label: string
  unit: string
  height: number
}

export function SeriesChart({ series, data, height, unit, label }: SeriesProps) {
  const [hidden, setHidden] = useState<string[]>([])
  return (
    <>
      <div className={pages.chart} role="img" aria-label={label}>
        <ResponsiveContainer
          width="100%"
          height={height}
          minWidth={0}
          initialDimension={{ width: 740, height }}
        >
          <AreaChart data={data} margin={{ left: 0, top: 8, right: 10, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--oru-line)" strokeDasharray="4 3" />
            <XAxis dataKey="date" tickLine={false} axisLine={false} minTickGap={32} tickMargin={10} />
            <YAxis axisLine={false} tickLine={false} width={50} tickFormatter={(v) => v + unit} />
            <Tooltip
              contentStyle={{
                background: 'var(--oru-surface)',
                border: '1px solid var(--oru-line)',
                borderRadius: 'var(--oru-radius-lg)',
                boxShadow: 'var(--oru-shadow-popup)',
              }}
            />
            {series.map((name, j) => (
              <Area
                key={name}
                hide={hidden.includes(name)}
                type="monotone"
                dataKey={'y' + j}
                name={name}
                stackId="models"
                unit={unit}
                stroke={palette[j % palette.length]}
                fill={palette[j % palette.length]}
                strokeWidth={1.4}
                fillOpacity={series.length > 1 ? 0.69 : 0.15}
                isAnimationActive="auto"
                animationDuration={320}
                animationEasing="ease-out"
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      {series.length > 1 && (
        <div className={clsx(layout.line, layout.g16, pages.legend)}>
          {series.map((name, j) => (
            <button
              key={name}
              type="button"
              aria-pressed={!hidden.includes(name)}
              className={layout.row}
              onClick={() =>
                setHidden(
                  hidden.includes(name)
                    ? hidden.filter((k) => k !== name)
                    : hidden.length === series.length - 1
                      ? []
                      : [...hidden, name],
                )
              }
            >
              <i className={layout.dot} style={{ background: palette[j % palette.length] }} />
              {name}
            </button>
          ))}
        </div>
      )}
    </>
  )
}

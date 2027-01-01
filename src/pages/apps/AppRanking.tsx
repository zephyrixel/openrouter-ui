import clsx from 'clsx'
import styles from './apps.module.css'
import layout from '../../styles/layout.module.css'
import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { Brand } from '../../components/Brand'
import { PageControls } from '../../components/Models'
import { appPath, formatUsage, rankApps, type App } from '../../data/apps'

const icons = import.meta.glob<string>('../../assets/apps/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
})

export function AppIcon({ app, size = 28 }: { app: App; size?: number }) {
  const src = icons['../../assets/apps/' + app.slug + '.webp']
  return src ? (
    <img className={styles.appIcon} width={size} height={size} alt="" src={src} />
  ) : (
    <Brand name={app.slug} size={size} />
  )
}

export function AppItem({ app, volume, rank }: { app: App; volume: number; rank?: number }) {
  return (
    <li>
      <Link to={appPath(app)} className={clsx(layout.row, styles.appItem)}>
        {rank && <span className={clsx(layout.muted, styles.rankNumber)}>{rank}.</span>}
        <AppIcon app={app} />
        <div className={clsx(layout.grow,styles.rankInfo)}>
          <strong className={layout.truncate}>{app.name}</strong>
          <p className={clsx(layout.truncate, layout.muted)}>{app.description}</p>
        </div>
        <span className={styles.appVolume}>{formatUsage(volume)}</span>
      </Link>
    </li>
  )
}

const pageSize = 20

export function AppRanking({ items, period }: { items: App[]; period: string }) {
  const [page, setPage] = useState(1)
  const list = useRef<HTMLOListElement>(null)
  function changePage(next: number) {
    setPage(next)
    list.current?.focus({ preventScroll: true })
    list.current?.scrollIntoView({ block: 'start' })
  }
  const start = (page - 1) * pageSize
  const rankings = rankApps(items, period).slice(start, start + pageSize)

  return (
    <div className={clsx(layout.panel, layout.pad, styles.appRanking)}>
      <ol ref={list} tabIndex={-1} start={start + 1}>
        {rankings.map(({ app, volume }, index) => (
          <AppItem key={app.slug} app={app} volume={volume} rank={start + index + 1} />
        ))}
      </ol>
      <PageControls page={page} count={Math.ceil(items.length / pageSize)} change={changePage} />
    </div>
  )
}

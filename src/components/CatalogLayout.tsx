import clsx from 'clsx'
import catalogStyles from '../styles/catalog.module.css'
import layout from '../styles/layout.module.css'
import {useState,type ReactNode} from 'react'
import {ListFilter} from 'lucide-react'
import {Button,Modal,FilterToolbar,type DisplayMode,type FilterToolbarProps} from '../ui'
import {selected, useParamsState} from './catalogState'

type CatalogProps = {
  display: DisplayMode
  mobileLayout?: FilterToolbarProps['mobileLayout']
  filterGroups: readonly { key: string }[]
  resultCount: number
  filters: ReactNode
  header: ReactNode
  search: ReactNode
  tools: ReactNode
  children: ReactNode
}

export function CatalogLayout({filters, header, search, tools, display, mobileLayout, children, filterGroups, resultCount}: CatalogProps) {
  const [drawer, setDrawer] = useState(false)
  const { params, clearFilters } = useParamsState()
  const activeFilters = filterGroups.reduce((sum, {key}) => sum + selected(params,key).length, 0)
  const clear = () => clearFilters(filterGroups)
  return (
    <div className={catalogStyles.catalog}>
      <aside className={catalogStyles.filterSidebar} aria-label="Filters">
        {activeFilters > 0 && <Button variant="text" onClick={clear}>Clear all filters</Button>}
        {filters}
      </aside>
      <section className={catalogStyles.catalogMain}>
        <div className={catalogStyles.catalogHeader}>
          <div className={clsx(layout.spread, catalogStyles.catalogTitle)}>{header}</div>
          <FilterToolbar mobileLayout={mobileLayout} className={catalogStyles.tools} search={search} display={display}>
            <Button className={catalogStyles.filterButton} aria-label="Filters" aria-description={activeFilters ? `${activeFilters} active` : undefined} aria-haspopup="dialog" aria-expanded={drawer} onClick={()=>setDrawer(true)}>
              <ListFilter/>Filter
              {activeFilters > 0 && <span className={catalogStyles.filterCount}>{activeFilters}</span>}
            </Button>
            {tools}
          </FilterToolbar>
        </div>
        {children}
      </section>
      <Modal
        title="Filters"
        closeAt={1024}
        open={drawer}
        onOpenChange={setDrawer}
        variant="drawer" className={catalogStyles.filterDrawer}
      >
        <div className={catalogStyles.drawerFilters}>{filters}</div>
        <div className={catalogStyles.drawerBottom}>
          <Button disabled={!activeFilters} onClick={clear}>Clear all</Button>
          <Button variant="primary" aria-label="Show results" onClick={()=>setDrawer(false)}>
            Show results <span aria-live="polite" aria-atomic="true">({resultCount})</span>
          </Button>
        </div>
      </Modal>
    </div>
  )
}

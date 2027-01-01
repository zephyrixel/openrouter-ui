import clsx from 'clsx'
import catalogStyles from '../styles/catalog.module.css'
import layout from '../styles/layout.module.css'
import {useState,type ReactNode} from 'react'
import {ListFilter} from 'lucide-react'
import {Button,Modal} from '../ui'
import {FilterToolbar,type DisplayMode} from './FilterToolbar'

type CatalogProps = {
  display: DisplayMode
  activeFilters: number
  resultCount: number
  filters: ReactNode
  header: ReactNode
  search: ReactNode
  tools: ReactNode
  children: ReactNode
}

export function CatalogLayout({filters, header, search, tools, display, children, activeFilters, resultCount}: CatalogProps) {
  const [drawer, setDrawer] = useState(false)
  return (
    <div className={catalogStyles.catalog}>
      <aside className={catalogStyles.filterSidebar} aria-label="Filters">{filters}</aside>
      <section className={catalogStyles.catalogMain}>
        <div className={catalogStyles.catalogHeader}>
          <div className={clsx(layout.spread, catalogStyles.catalogTitle)}>{header}</div>
          <FilterToolbar className={catalogStyles.tools} search={search} display={display}>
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
          <Button variant="primary" aria-label="Show results" onClick={()=>setDrawer(false)}>
            Show results <span aria-live="polite">({resultCount})</span>
          </Button>
        </div>
      </Modal>
    </div>
  )
}

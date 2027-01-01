import clsx from 'clsx'
import catalogStyles from '../styles/catalog.module.css'
import layout from '../styles/layout.module.css'
import {useState,type ReactNode} from 'react'
import {List,Table2,SlidersHorizontal} from 'lucide-react'
import {Button,Choices,Modal} from '../ui'
import {modeCounts,modalities} from '../data/catalog'
import {modeIcons} from './Brand'
type CatalogProps = {
  filters: ReactNode
  header: ReactNode
  search: ReactNode
  tools: ReactNode
  children: ReactNode
}

export function CatalogLayout({filters, header, search, tools, children}: CatalogProps) {
  const [drawer, setDrawer] = useState(false)
  return (
    <div className={catalogStyles.catalog}>
      <aside className={catalogStyles.filterSidebar} aria-label="Filters">{filters}</aside>
      <section className={catalogStyles.catalogMain}>
        <div className={catalogStyles.catalogHeader}>
          <div className={clsx(layout.spread, catalogStyles.catalogTitle)}>{header}</div>
          <div className={catalogStyles.tools}>
            <div className={catalogStyles.catalogSearch}>
              {search}
              <Button className={catalogStyles.filterButton} aria-haspopup="dialog" aria-expanded={drawer} onClick={()=>setDrawer(true)}>
                <SlidersHorizontal/>Filters
              </Button>
            </div>
            {tools}
          </div>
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
          <Button variant="primary" onClick={()=>setDrawer(false)}>Show results</Button>
        </div>
      </Modal>
    </div>
  )
}

export function DisplayMode({value,onChange}:{value:string;onChange:(v:string)=>void}){
 return <Choices label="Display format" value={value} onChange={onChange} items={[{label:'List',icon:List},{label:'Table',icon:Table2}]}/>
}
export function ModalityTabs({value,onChange,withCounts=false}:{value:string;onChange:(v:string)=>void;withCounts?:boolean}){
 return <Choices label="Output modality" kind="tabs" value={value} onChange={onChange} items={[...(withCounts?['All']:[]),...modalities.map(label=>({label,icon:modeIcons[label.toLowerCase()],count:withCounts?modeCounts[label]:undefined}))]}/>
}

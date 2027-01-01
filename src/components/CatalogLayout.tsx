import {useState,type ReactNode} from 'react'
import {List,Table2,SlidersHorizontal} from 'lucide-react'
import {Button,Choices,Modal} from '../ui/controls'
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
    <div className="catalog">
      <aside className="filter-sidebar" aria-label="Filters">{filters}</aside>
      <section className="catalog-main">
        <div className="catalog-header">
          <div className="spread catalog-title">{header}</div>
          <div className="tools">
            <div className="catalog-search">
              {search}
              <Button className="filter-button" aria-haspopup="dialog" aria-expanded={drawer} onClick={()=>setDrawer(true)}>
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
        className="drawer filter-drawer"
      >
        <div className="drawer-filters">{filters}</div>
        <div className="drawer-bottom">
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

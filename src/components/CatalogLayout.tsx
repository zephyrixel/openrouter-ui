import {useState,type ReactNode} from 'react'
import {List,Table2,SlidersHorizontal} from 'lucide-react'
import {Button,Choices,Modal} from '../ui/controls'
import {modeCounts,modalities} from '../data/catalog'
import {modeIcons} from './Brand'
export function CatalogLayout({filters,header,tools,children}:{
 filters:ReactNode;header:ReactNode;tools:ReactNode;children:ReactNode
}){
 const [drawer,setDrawer]=useState(false)
 return <div className="catalog">
 <aside className="filter-sidebar desktop" aria-label="Filters">{filters}</aside>
 <section className="catalog-main">
 <div className="catalog-header">
 <div className="spread catalog-title">{header}</div>
 <div className="tools">{tools}<Button className="mobile filter-button" aria-label="Filters" size="icon" onClick={()=>setDrawer(true)}><SlidersHorizontal/></Button></div>
 </div>
 {children}
 </section>
 <Modal title="Filters" open={drawer} onOpenChange={setDrawer} className="drawer">
 {filters}<div className="drawer-bottom"><Button variant="primary" onClick={()=>setDrawer(false)}>Show results</Button></div>
 </Modal>
 </div>
}
export function DisplayMode({value,onChange}:{value:string;onChange:(v:string)=>void}){
 return <Choices label="Display format" value={value} onChange={onChange} items={[{label:'List',icon:List},{label:'Table',icon:Table2}]}/>
}
export function ModalityTabs({value,onChange,withCounts=false}:{value:string;onChange:(v:string)=>void;withCounts?:boolean}){
 return <Choices label="Output modality" kind="tabs" value={value} onChange={onChange} items={[...(withCounts?['All']:[]),...modalities.map(label=>({label,icon:modeIcons[label.toLowerCase()],count:withCounts?modeCounts[label]:undefined}))]}/>
}

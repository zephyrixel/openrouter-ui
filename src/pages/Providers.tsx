import clsx from 'clsx'
import catalogStyles from '../styles/catalog.module.css'
import layout from '../styles/layout.module.css'
import pages from '../styles/pages.module.css'
import {Link,useParams} from 'react-router'
import {ArrowUpRight,Building2,Database,FileCheck2,GitCompareArrows,Globe,GraduationCap,ShieldCheck} from 'lucide-react'
import {Action,Button,CheckRow,Empty,SearchField,Sections,DataTable,Pagination} from '../ui'
import {CatalogLayout} from '../components/CatalogLayout'
import {selected,option,usePagination,useParamsState} from '../components/catalogState'
import {Brand} from '../components/Brand'
import {ModelTable} from '../components/Models'
import {PageHeading,Breadcrumbs,NotFound} from '../components/PageParts'
import {match} from '../data/catalog'
import {directory} from '../data/examples'

type Entry=typeof directory[number]
const choices=[
 {key:'training',label:'Training',icon:GraduationCap,options:['Trains on prompts','Does not train'],accept:(p:Entry,s:string)=>p.training===s},
 {key:'retention',label:'Retention',icon:Database,options:['Zero retention','Limited retention','Retains prompts'],accept:(p:Entry,s:string)=>p.retention===s},
 {key:'policies',label:'Policies',icon:FileCheck2,options:['Has terms of service','Has privacy policy'],accept:(p:Entry,s:string)=>s==='Has terms of service'?p.terms:p.privacy},
 {key:'access',label:'Access',icon:ShieldCheck,options:['Supports BYOK','Moderation required'],accept:(p:Entry,s:string)=>s==='Supports BYOK'?p.byok:p.moderation},
 {key:'location',label:'Headquarters',icon:Globe,options:[...new Set(directory.map(p=>p.country))].sort(),accept:(p:Entry,s:string)=>p.country===s}
]
function Filters(){
 const {params,toggle}=useParamsState()
 return <>
 <Sections initial={choices.filter(c=>c.key!=='location'||params.has(c.key)).map(c=>c.label)} groups={choices.map(({key,icon,label,options,accept})=>({
 label,icon,count:selected(params,key).length,content:<div className={catalogStyles.choicesScroll}>{options.map(s=><CheckRow key={s} checked={selected(params,key).includes(s)} label={s} count={directory.filter(p=>accept(p,s)).length} onChange={()=>toggle(key,s)}/>)}</div>
 }))}/>
 <p className={clsx(layout.demo, pages.policyNote)}>Demo data for usage, access and retention. Check each provider’s current policies.</p>
 </>
}
function ProviderName({entry}:{entry:Entry}) {
 return <Link className={layout.row} to={'/providers/'+entry.slug}><Brand name={entry.slug} size={22}/>{entry.name}</Link>
}
const columns=['Provider','Daily tokens','Monthly tokens','Models']
const yes=(value:boolean)=>value?'Yes':'No'
function ProviderTable({items}:{items:Entry[]}){
 const {params,set}=useParamsState()
 const key=option(params,'sort',columns,columns[1])
 const direction=params.get('dir')==='asc'?'asc':'desc'
 return <DataTable label="Providers" className={pages.providersTable} stickyColumn="always"
   rows={items} rowKey={p=>p.slug} sort={{key,direction}}
   onSort={next=>next.key===key?set('dir',next.direction==='asc'?'asc':''):set('sort',next.key)}
   columns={[
     {key:columns[0],header:columns[0],sortable:true,cell:p=><ProviderName entry={p}/>},
     {key:'training',header:'Trains',cell:p=>yes(p.training==='Trains on prompts')},
     {key:'retention',header:'Retention',cell:p=>p.retention},
     {key:'byok',header:'BYOK',cell:p=>yes(p.byok)},
     {key:'provisional',header:'Provisional',cell:p=>yes(p.provisional)},
     {key:'country',header:'Headquarters',cell:p=>p.country},
     {key:'policies',header:'Policies',cell:p=><Link className={clsx(layout.row, layout.muted)} to={'/providers/'+p.slug}>{p.terms&&'Terms'} {p.privacy&&'Privacy'}{!p.terms&&!p.privacy?'—':<ArrowUpRight/>}</Link>},
     {key:columns[1],header:columns[1],sortable:true,cell:p=>p.daily.toFixed(2)+'T'},
     {key:columns[2],header:columns[2],sortable:true,cell:p=>p.monthly.toFixed(1)+'T'},
     {key:columns[3],header:columns[3],sortable:true,cell:p=>p.items.length},
   ]}/>
}
export default function Providers(){
 const {params,set,reset}=useParamsState()
 const query=params.get('q')??''
 const view=option(params,'view',['Table','List'])
 const sort=option(params,'sort',columns,columns[1])
 const direction=params.get('dir')==='asc'?1:-1
 const filtered=directory.filter(p=>match(p.name+' '+p.slug,query)&&choices.every(({key,accept})=>{
 const list=selected(params,key)
 return !list.length||list.some(s=>accept(p,s))
 })).sort((a,b)=>direction*(sort==='Provider'?a.name.localeCompare(b.name):sort==='Models'?a.items.length-b.items.length:sort==='Monthly tokens'?a.monthly-b.monthly:a.daily-b.daily))
 const {current,pagination}=usePagination(filtered)
 return <div className={catalogStyles.providers}><CatalogLayout mobileLayout="stacked" filters={<Filters/>} filterGroups={choices} resultCount={filtered.length} header={<><h1>Providers</h1><Action as={Link} to="/compare"><GitCompareArrows/>Compare</Action></>} search={
 <SearchField value={query} onChange={v=>set('q',v)} placeholder="Search providers..."/>
 } display={{value:view,onChange:v=>set('view',v==='List'?v:'')}} tools={<>
 <span role="status" className={layout.quiet}>{filtered.length} of {directory.length} providers</span>
 </>}>
 {!current.length?<Empty title="No providers found"><Button onClick={reset}>Clear filters</Button></Empty>:view==='Table'?<ProviderTable items={current}/>:<div className={layout.stack}>{current.map(p=>
 <div key={p.slug} className={clsx(layout.panel, layout.pad, layout.spread)}><strong><ProviderName entry={p}/></strong><div className={clsx(layout.line, layout.g16, layout.muted)}><span>{p.country}</span><span>{p.retention}</span><span>{p.items.length} models</span><Action as={Link} size="sm" to={'/providers/'+p.slug}>View provider <ArrowUpRight/></Action></div></div>)}</div>}
 <Pagination {...pagination}/></CatalogLayout></div>
}

export function ProviderDetail(){
 const {slug}=useParams()
 const entry=directory.find(p=>p.slug===slug)
 const {current,pagination}=usePagination(entry?.items??[])
 if(!entry)return <NotFound item="Provider"/>
 return <div className={clsx(layout.wrap, layout.page, layout.stack, layout.g24)}>
 <Breadcrumbs items={[[ 'Providers','/providers'],[entry.name]]}/>
 <div className={clsx(layout.row, layout.g16)}><Brand name={entry.slug} size={48}/><div className={layout.grow}><PageHeading title={entry.name} description={<span className={layout.row}><Building2/>{entry.country}</span>}>
 <Action href={'https://openrouter.ai/provider/'+entry.slug}>Official profile <ArrowUpRight/></Action>
 </PageHeading></div></div>
 <div className={clsx(layout.panel, layout.pad, layout.stack, layout.g16)}><h2>Provider overview</h2>
 <div className={clsx(layout.grid, layout.four)}>{[['Training',entry.training],['Retention',entry.retention],['Access',entry.byok?'BYOK supported':'Standard'],['Policies',[entry.terms&&'Terms',entry.privacy&&'Privacy'].filter(Boolean).join(' · ')||'Unknown']].map(([k,v])=><div className={layout.stack} key={k}><small className={layout.muted}>{k}</small><strong>{v}</strong></div>)}</div>
 <p className={layout.demo}>Training, retention, access and model availability are illustrative. See the official profile for current information.</p></div>
 <h2>Models ({entry.items.length})</h2>
 {current.length?<ModelTable items={current}/>:<Empty title="No models in this sample"><Action as={Link} to="/models">Browse all models</Action></Empty>}<Pagination {...pagination}/>
 </div>
}

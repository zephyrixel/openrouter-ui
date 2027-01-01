import clsx from 'clsx'
import catalogStyles from '../styles/catalog.module.css'
import layout from '../styles/layout.module.css'
import pages from '../styles/pages.module.css'
import {Link,useParams} from 'react-router'
import {ArrowDownUp,ArrowUpRight,Building2,Database,FileCheck2,GitCompareArrows,Globe,GraduationCap,ShieldCheck} from 'lucide-react'
import {Action,Button,CheckRow,Empty,SearchField,Sections} from '../ui'
import {CatalogLayout} from '../components/CatalogLayout'
import {selected,option,usePagination,useParamsState} from '../components/catalogState'
import {Brand} from '../components/Brand'
import {ModelTable,PageControls} from '../components/Models'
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
 const {params,toggle,reset}=useParamsState()
 return <>
 {params.size>0&&<Button variant="text" onClick={reset}>Reset</Button>}
 <Sections initial={choices.filter(c=>c.key!=='location'||params.has(c.key)).map(c=>c.label)} groups={choices.map(({key,icon,label,options,accept})=>({
 label,icon,active:params.has(key),content:<div className={catalogStyles.choicesScroll}>{options.map(s=><CheckRow key={s} checked={selected(params,key).includes(s)} label={s} count={directory.filter(p=>accept(p,s)).length} onChange={()=>toggle(key,s)}/>)}</div>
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
 function sortable(label:string){
 const current=params.get('sort')||columns[1]
 const descending=params.get('dir')!=='asc'
 return <th key={label} aria-sort={current===label?descending?'descending':'ascending':undefined}><button className={layout.row} onClick={()=>current===label?set('dir',descending?'asc':''):set('sort',label)}>{label}<ArrowDownUp/></button></th>
 }
 return <div className={layout.tableWrap}><table className={pages.providersTable}>
 <thead><tr>{sortable(columns[0])}<th>Trains</th><th>Retention</th><th>BYOK</th><th>Provisional</th><th>Headquarters</th><th>Policies</th>{columns.slice(1).map(sortable)}</tr></thead>
 <tbody>{items.map(p=><tr key={p.slug}><td><ProviderName entry={p}/></td><td>{yes(p.training==='Trains on prompts')}</td><td>{p.retention}</td><td>{yes(p.byok)}</td><td>{yes(p.provisional)}</td><td>{p.country}</td>
 <td><Link className={clsx(layout.row, layout.muted)} to={'/providers/'+p.slug}>{p.terms&&'Terms'} {p.privacy&&'Privacy'}{!p.terms&&!p.privacy?'—':<ArrowUpRight/>}</Link></td>
 <td>{p.daily.toFixed(2)}T</td><td>{p.monthly.toFixed(1)}T</td><td>{p.items.length}</td></tr>)}</tbody>
 </table></div>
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
 return <div className={catalogStyles.providers}><CatalogLayout filters={<Filters/>} activeFilters={choices.reduce((sum,{key})=>sum+selected(params,key).length,0)} resultCount={filtered.length} header={<><h1>Providers</h1><Action as={Link} to="/compare"><GitCompareArrows/>Compare</Action></>} search={
 <SearchField value={query} onChange={v=>set('q',v)} placeholder="Search providers..."/>
 } display={{value:view,onChange:v=>set('view',v==='List'?v:'')}} tools={<>
 <span role="status" className={layout.quiet}>{filtered.length} of {directory.length} providers</span>
 </>}>
 {!current.length?<Empty title="No providers found"><Button onClick={reset}>Clear filters</Button></Empty>:view==='Table'?<ProviderTable items={current}/>:<div className={layout.stack}>{current.map(p=>
 <div key={p.slug} className={clsx(layout.panel, layout.pad, layout.spread)}><strong><ProviderName entry={p}/></strong><div className={clsx(layout.line, layout.g16, layout.muted)}><span>{p.country}</span><span>{p.retention}</span><span>{p.items.length} models</span><Action as={Link} size="sm" to={'/providers/'+p.slug}>View provider <ArrowUpRight/></Action></div></div>)}</div>}
 <PageControls {...pagination}/></CatalogLayout></div>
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
 {current.length?<ModelTable items={current}/>:<Empty title="No models in this sample"><Action as={Link} to="/models">Browse all models</Action></Empty>}<PageControls {...pagination}/>
 </div>
}

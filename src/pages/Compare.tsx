import clsx from 'clsx'
import layout from '../styles/layout.module.css'
import pages from '../styles/pages.module.css'
import { CopyButton } from '../components/CopyButton'
import {useState,type ReactNode} from 'react'
import {Link,useSearchParams} from 'react-router'
import {ArrowUpRight,ChevronsUpDown,Plus,X} from 'lucide-react'
import {byId,compareLink,lengthLabel,owner,modelPath,shortName,price,released,type Model} from '../data/catalog'
import {comparisons,performanceFor,scoreFor} from '../data/examples'
import {Brand,ModelName,Formats,PinButton} from '../components/Brand'
import {SearchDialog} from '../components/Search'
import {Breadcrumbs} from '../components/PageParts'
import {Action,Button,CheckRow} from '../ui'

export function Presets(){
 return <section aria-label="Popular comparisons" className={clsx(layout.grid, layout.four, pages.presets)}>{comparisons.map(group=>
 <Link key={group.name} to={compareLink(group.models)} className={clsx(layout.panel, layout.panelLink, layout.stack)}>
 <span className={layout.row}>{group.models.map((m,index)=><span key={m.id} className={layout.row}>{index>0&&<small>VS</small>}<Brand name={owner(m)} size={28}/></span>)}<ArrowUpRight/></span>
 <h3>{group.name}</h3><p className={layout.muted}>{group.description}</p>
 <p className={layout.truncate}>{group.models.map(shortName).join(' · ')}</p>
 </Link>)}</section>
}
type Row=[string,(m:Model)=>string|number]
const stats:Row[]=[
 ['Input price / 1M',m=>price(m.prompt)],['Output price / 1M',m=>price(m.completion)],
 ['Context length',m=>lengthLabel(m.context)],['Released',released],['Open weights',m=>m.open?'Yes':'No'],
 ['Intelligence (demo)',scoreFor],['Throughput (demo)',m=>performanceFor(m).throughput+' tok/s'],['Latency (demo)',m=>performanceFor(m).latency.toFixed(2)+' s'],
]
function ComparisonTable({items}:{items:Model[]}){
 const [diff,setDiff]=useState(false)
 const parameters=[...new Set(items.flatMap(m=>m.parameters))].sort()
 function row(label:string,read:(m:Model)=>ReactNode){
 const values=items.map(read)
 if(diff&&items.length>1&&new Set(values).size===1)return null
 return <tr key={label}><th scope="row">{label}</th>{items.map((m,i)=><td key={m.id}>{values[i]}</td>)}</tr>
 }
 return <section className={clsx(layout.stack, layout.g12)}><div className={layout.spread}><h2>Model comparison</h2>
 {items.length>1&&<CheckRow label="Only differences" checked={diff} onChange={setDiff}/>}</div>
 <div className={clsx(layout.tableWrap, layout.stickyColumn)}><table className={pages.comparison}>
 <thead><tr><th>Model</th>{items.map(m=><th key={m.id}><div className={layout.row}><Link to={modelPath(m)}>{shortName(m)}</Link><PinButton model={m}/></div></th>)}</tr></thead>
 <tbody>
 {(!diff||new Set(items.map(m=>[m.input,m.output].join(' / '))).size>1)&&row('Modalities',m=><Formats model={m}/>)}
 {stats.map(([name,read])=>row(name,read))}
 {parameters.map(name=>row(name,m=>m.parameters.includes(name)?'Yes':'—'))}
 </tbody></table></div>
 <p className={layout.demo}>Intelligence and performance scores are examples for this local comparison.</p>
 </section>
}

export default function Compare(){
 const [params,setParams]=useSearchParams()
 const [slot,setSlot]=useState<number|null>(null)
 const items=[...new Set((params.get('models')??'').split(','))].flatMap(id=>byId.get(id)??[]).slice(0,4)
 function update(next:Model[]){setParams(next.length?{models:next.map(m=>m.id).join(',')}:{})}
 function pick(model:Model){
 const next=items.slice()
 next[Math.min(slot??0,items.length)]=model
 update(next)
 }
 return <div className={clsx(layout.wrap, pages.comparePage, layout.stack, layout.g24)}>
 <Breadcrumbs items={[[ 'Compare' ]]}/>
 <div className={clsx(pages.compareIntro, layout.stack)}>
 <h1>AI Model Comparison</h1>
 <p>Compare AI models by key metrics including benchmarks, price, context length, and other model features. Browse the <Link to="/models">model catalog</Link> or explore <Link to="/rankings">model rankings</Link> to find more models. Learn how to use them with the <Link to="/docs">OpenRouter API</Link>.</p></div>
 <div className={pages.compareSlots} style={{gridTemplateColumns:'repeat('+Math.max(2,items.length)+',minmax(0,1fr))'}}>
 {Array.from({length:Math.max(2,items.length)},(_,i)=>{
 const m=items[i]
 if(!m)return <button key={i} className={clsx(layout.row, layout.panel, pages.compareSlot)} onClick={()=>setSlot(i)}>
   <span><Plus/></span>Select a model
 </button>
 return <div className={clsx(layout.row, layout.panel, pages.compareSlot)} key={i}>
   <button className={clsx(layout.row, layout.grow)} aria-label={'Replace '+m.name} onClick={()=>setSlot(i)}>
     <ModelName model={m}/><ChevronsUpDown/>
   </button>
   <Button size="icon" variant="ghost" aria-label={'Remove '+m.name} onClick={()=>update(items.filter(item=>item!==m))}><X/></Button>
 </div>
 })}
 </div>
 {!items.length?<Presets/>:<>
 <div className={clsx(layout.spread, pages.compareActions)}><div className={layout.line}>
 {items.length>=2&&items.length<4&&<Button onClick={()=>setSlot(items.length)}><Plus/>Add model</Button>}
 <Action as={Link} to={'/chat?models='+items.map(m=>m.id).join(',')}>Try in chat</Action></div>
 <div className={layout.row}><CopyButton label="Copy comparison link" value={window.location.href}/><Button variant="ghost" onClick={()=>update([])}>Clear all</Button></div></div>
 <ComparisonTable items={items}/>
 </>}
 <SearchDialog open={slot!==null} onClose={()=>setSlot(null)} onPick={pick} exclude={items.map(m=>m.id)}/>
 </div>
}

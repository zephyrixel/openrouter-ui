import {useState,type ReactNode} from 'react'
import {Link,useSearchParams} from 'react-router'
import {ArrowUpRight,ChevronsUpDown,Plus,X} from 'lucide-react'
import {byId,compareLink,lengthLabel,owner,modelPath,shortName,price,released,type Model} from '../data/catalog'
import {comparisons,performanceFor,scoreFor} from '../data/examples'
import {Brand,ModelName,Formats,PinButton} from '../components/Brand'
import {SearchDialog} from '../components/Search'
import {Breadcrumbs} from '../components/PageParts'
import {Action,Button,CheckRow,CopyButton} from '../ui/controls'

export function Presets(){
 return <section aria-label="Popular comparisons" className="grid four presets">{comparisons.map(group=>
 <Link key={group.name} to={compareLink(group.models)} className="panel panel-link stack">
 <span className="row">{group.models.map((m,index)=><span key={m.id} className="row">{index>0&&<small>VS</small>}<Brand name={owner(m)} size={28}/></span>)}<ArrowUpRight/></span>
 <h3>{group.name}</h3><p className="muted">{group.description}</p>
 <p className="truncate">{group.models.map(shortName).join(' · ')}</p>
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
 return <section className="stack g12"><div className="spread"><h2>Model comparison</h2>
 {items.length>1&&<CheckRow label="Only differences" checked={diff} onChange={setDiff}/>}</div>
 <div className="table-wrap"><table className="comparison">
 <thead><tr><th>Model</th>{items.map(m=><th key={m.id}><div className="row"><Link to={modelPath(m)}>{shortName(m)}</Link><PinButton model={m}/></div></th>)}</tr></thead>
 <tbody>
 {(!diff||new Set(items.map(m=>[m.input,m.output].join(' / '))).size>1)&&row('Modalities',m=><Formats model={m}/>)}
 {stats.map(([name,read])=>row(name,read))}
 {parameters.map(name=>row(name,m=>m.parameters.includes(name)?'Yes':'—'))}
 </tbody></table></div>
 <p className="demo">Intelligence and performance scores are examples for this local comparison.</p>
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
 return <div className="wrap compare-page stack g24">
 <Breadcrumbs items={[[ 'Compare' ]]}/>
 <div className="compare-intro stack">
 <h1>AI Model Comparison</h1>
 <p>Compare AI models by key metrics including benchmarks, price, context length, and other model features. Browse the <Link to="/models">model catalog</Link> or explore <Link to="/rankings">model rankings</Link> to find more models. Learn how to use them with the <Link to="/docs">OpenRouter API</Link>.</p></div>
 <div className="compare-slots" style={{gridTemplateColumns:'repeat('+Math.max(2,items.length)+',minmax(0,1fr))'}}>
 {Array.from({length:Math.max(2,items.length)},(_,i)=>{
 const m=items[i]
 return <div className="row panel compare-slot" key={i}><button className="row grow" aria-label={m?'Replace '+m.name:'Select a model'} onClick={()=>setSlot(i)}>
 {m?<ModelName model={m}/>:<><Plus/>Select a model</>}<ChevronsUpDown/></button>
 {m&&<Button size="icon" variant="ghost" aria-label={'Remove '+m.name} onClick={()=>update(items.filter(item=>item!==m))}><X/></Button>}</div>
 })}
 </div>
 {!items.length?<Presets/>:<>
 <div className="spread compare-actions"><div className="line">
 {items.length>=2&&items.length<4&&<Button onClick={()=>setSlot(items.length)}><Plus/>Add model</Button>}
 <Action to={'/chat?models='+items.map(m=>m.id).join(',')}>Try in chat</Action></div>
 <div className="row"><CopyButton label="Copy comparison link" value={window.location.href}/><Button variant="ghost" onClick={()=>update([])}>Clear all</Button></div></div>
 <ComparisonTable items={items}/>
 </>}
 <SearchDialog open={slot!==null} onClose={()=>setSlot(null)} onPick={pick} exclude={items.map(m=>m.id)}/>
 </div>
}

import clsx from 'clsx'
import catalogStyles from '../styles/catalog.module.css'
import layout from '../styles/layout.module.css'
import {SummaryCard} from './SummaryCard'
import { CopyButton } from './CopyButton'
import {useState} from 'react'
import {Link} from 'react-router'
import {ArrowUpRight} from 'lucide-react'
import {modelPath,owner,ownerPath,price,pricePair,released,lengthLabel,tagsFor,sample,type Model} from '../data/catalog'
import {Brand,Formats,PinButton,ModelName} from './Brand'
import {DataTable,HelpTip} from '../ui'
const colors=['#ff6347','#0088fe','#00a884','#0088fe','#ff8042','#6852c0','#2c91ab','#c25678']
export function ModelCard({model:m,summary=false}:{model:Model;summary?:boolean}){
 const [expanded,setExpanded]=useState(false)
 const tags=summary?[]:tagsFor(m)
 const usage=m.name.includes('Kimi K3.2 Flash')?'3.3T':(sample(m.id)*1.4).toFixed(1)+'B'
 return <article data-slot={summary?"model-summary":"model-card"} className={clsx(catalogStyles.modelCard,summary?catalogStyles.modelSummary:layout.panel)}>
 <div className={clsx(layout.spread,catalogStyles.cardHeader)}>
 <div className={clsx(layout.row, catalogStyles.titleLine)}>
 <Link to={modelPath(m)} className={catalogStyles.modelName} aria-label={m.name}><ModelName model={m}/></Link>
 <Formats model={m}/><CopyButton className={catalogStyles.copyButton} value={m.id}/><PinButton model={m}/>
 </div>
 {!!tags.length&&<span className={clsx(layout.row, catalogStyles.usage, layout.muted)}>{usage} tokens<HelpTip label="About usage">Illustrative weekly usage</HelpTip></span>}
 </div>
 {tags.length>0&&<div className={clsx(catalogStyles.categoryTags, layout.line)}>
 {tags.slice(0,expanded?tags.length:5).map(({label,rank},i)=><Link key={label} className={layout.pill} to={'/models?category='+label}><i className={layout.dot} style={{background:colors[i%colors.length]}}/>{label} (#{rank})</Link>)}
 {tags.length>5&&<button className={layout.pill} aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}><span className={catalogStyles.dots}><i/><i/><i/></span>{expanded?'Show less':'+'+(tags.length-5)+' categories'}</button>}</div>}
 <p className={clsx(layout.description, layout.muted)}>{m.description||m.name}</p>
 <div className={catalogStyles.metadata}>
 <span>by <Link to={ownerPath(m)}>{owner(m)}</Link></span>
 <span className={catalogStyles.released}>{released(m)}</span>
 {!!m.context&&<span>{lengthLabel(m.context)} context</span>}
 {m.prompt>0||m.completion>0?<span className={catalogStyles.prices}>
 <span>{price(m.prompt)}/M input<span className={layout.desktop}> tokens</span></span>
 <span>{price(m.completion)}/M output<span className={layout.desktop}> tokens</span></span>
 </span>:<span>{pricePair(m)}</span>}
 </div>
 </article>
}
export function MiniModel({model:m}:{model:Model}){
 return <SummaryCard to={modelPath(m)} className={layout.g12}
 leading={<Brand name={owner(m)} size={28}/>}
 title={<strong className={layout.truncate}>{m.name}</strong>}
 trailing={<ArrowUpRight className={layout.muted}/>} description={m.description}>
 <div className={clsx(layout.spread, layout.muted)}><small>{lengthLabel(m.context)} context</small><small>{pricePair(m)}</small></div>
 </SummaryCard>
}
const modelOrders: Record<string,Record<'asc'|'desc',string>> = {
  input: {asc:'Lowest input price', desc:'Highest input price'},
  output: {asc:'Lowest output price', desc:'Highest output price'},
  context: {asc:'Context: Low to High', desc:'Context: High to Low'},
  release: {asc:'Oldest', desc:'Newest'},
}

export function ModelTable({items,order,onSort}:{items:Model[];order?:string;onSort?:(name:string)=>void}){
  const key=Object.keys(modelOrders).find(key=>Object.values(modelOrders[key]).includes(order??''))
  return <DataTable data-slot="model-table" label="Models" className={catalogStyles.modelTable}
    rows={items} rowKey={m=>m.id}
    sort={key?{key,direction:modelOrders[key].asc===order?'asc':'desc'}:undefined}
    onSort={onSort&&(({key,direction})=>onSort(modelOrders[key][direction]))}
    columns={[
      {key:'model',header:'Model',cell:m=><Link to={modelPath(m)}><ModelName model={m}/></Link>},
      {key:'modalities',header:'Modalities',cell:m=><Formats model={m}/>},
      {key:'input',header:'Input / 1M',sortable:true,cell:m=>price(m.prompt)},
      {key:'output',header:'Output / 1M',sortable:true,cell:m=>price(m.completion)},
      {key:'context',header:'Context',sortable:true,defaultDirection:'desc',cell:m=>lengthLabel(m.context)},
      {key:'release',header:'Released',sortable:true,defaultDirection:'desc',cell:m=>released(m)},
      {key:'pin',header:'Pin',cell:m=><PinButton model={m}/>},
    ]}/>
}

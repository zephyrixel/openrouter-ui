import {useState} from 'react'
import {Link} from 'react-router'
import {ArrowUpRight,Info,ArrowDownUp} from 'lucide-react'
import {modelPath,owner,ownerPath,price,pricePair,released,lengthLabel,tagsFor,sample,type Model} from '../data/catalog'
import {Brand,Formats,PinButton,ModelName} from './Brand'
import {Button,CopyButton,Tip} from '../ui/controls'
const colors=['#ff6347','#0088fe','#00a884','#0088fe','#ff8042','#6852c0','#2c91ab','#c25678']
export function ModelCard({model:m,summary=false}:{model:Model;summary?:boolean}){
 const [expanded,setExpanded]=useState(false)
 const tags=summary?[]:tagsFor(m)
 const usage=m.name.includes('Kimi K3.2 Flash')?'3.3T':(sample(m.id)*1.4).toFixed(1)+'B'
 return <article className={summary?"model-card model-summary":"panel model-card"}>
 <div className="spread">
 <div className="row title-line">
 <Link to={modelPath(m)} className="model-name"><ModelName model={m}/></Link>
 <Formats model={m}/><CopyButton value={m.id}/><PinButton model={m}/>
 </div>
 {!!tags.length&&<span className="row usage muted">{usage} tokens<Tip label="Illustrative weekly usage"><button aria-label="About usage"><Info/></button></Tip></span>}
 </div>
 {tags.length>0&&<div className="category-tags line">
 {tags.slice(0,expanded?tags.length:5).map(({label,rank},i)=><Link key={label} className="pill" to={'/models?category='+label}><i className="dot" style={{background:colors[i%colors.length]}}/>{label} (#{rank})</Link>)}
 {tags.length>5&&<button className="pill" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}><span className="dots"><i/><i/><i/></span>{expanded?'Show less':'+'+(tags.length-5)+' categories'}</button>}</div>}
 <p className="description muted">{m.description||m.name}</p>
 <div className="metadata">
 <span>by <Link to={ownerPath(m)}>{owner(m)}</Link></span>
 <span>{released(m)}</span>
 {!!m.context&&<span>{lengthLabel(m.context)} context</span>}
 {m.prompt>0||m.completion>0?<><span>{price(m.prompt)}/M input tokens</span><span>{price(m.completion)}/M output tokens</span></>:<span>{pricePair(m)}</span>}
 </div>
 </article>
}
export function MiniModel({model:m}:{model:Model}){
 return <Link to={modelPath(m)} className="panel panel-link pad stack g12">
 <div className="row"><Brand name={owner(m)} size={28}/><strong className="truncate grow">{m.name}</strong><ArrowUpRight className="muted"/></div>
 <p className="description muted">{m.description}</p>
 <div className="spread muted"><small>{lengthLabel(m.context)} context</small><small>{pricePair(m)}</small></div>
 </Link>
}
export function ModelTable({items,onSort}:{items:Model[];onSort?:(name:string)=>void}){
 function head(title:string,sort:string){
 return onSort?<button className="row" onClick={()=>onSort(sort)}>{title}<ArrowDownUp/></button>:title
 }
 return <div className="table-wrap"><table className="model-table">
 <thead><tr><th>Model</th><th>Modalities</th><th>{head('Input / 1M','Lowest input price')}</th><th>{head('Output / 1M','Lowest output price')}</th><th>{head('Context','Context: High to Low')}</th><th>{head('Released','Newest')}</th><th>Pin</th></tr></thead>
 <tbody>{items.map(m=><tr key={m.id}><td><Link to={modelPath(m)}><ModelName model={m}/></Link></td><td><Formats model={m}/></td>
 <td>{price(m.prompt)}</td><td>{price(m.completion)}</td><td>{lengthLabel(m.context)}</td><td>{released(m)}</td><td><PinButton model={m}/></td></tr>)}</tbody>
 </table></div>
}
export function PageControls({page,count,change}:{page:number;count:number;change:(n:number)=>void}){
 if(count<=1)return null
 return <nav aria-label="Pagination" className="line pagination">
 <Button disabled={page===1} onClick={()=>change(page-1)}>Previous</Button>
 {Array.from({length:count},(_,i)=>i+1).map(n=>(n===1||n===count||Math.abs(n-page)<=1)?<Button key={n} aria-current={n===page?'page':undefined} variant={n===page?'primary':'ghost'} size="icon" onClick={()=>change(n)}>{n}</Button>:Math.abs(n-page)===2?<span key={n}>…</span>:null)}
 <Button disabled={page===count} onClick={()=>change(page+1)}>Next</Button>
 </nav>
}

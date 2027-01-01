import clsx from 'clsx'
import layout from '../styles/layout.module.css'
import pages from '../styles/pages.module.css'
import { CopyButton } from '../components/CopyButton'
import {useEffect,useRef,useState} from 'react'
import {Link,useParams} from 'react-router'
import {Activity,AppWindow,ChartColumn,ChevronDown,CircleHelp,CodeXml,Coins,Compass,GitCompareArrows,Layers,MessageSquare,Timer,Trophy} from 'lucide-react'
import {Action,Button,Choices,Modal,Sections} from '../ui'
import {byId,compareLink,flagship,lengthLabel,models,owner,ownerPath,price,pricePair,released,shortName,type Model} from '../data/catalog'
import {hosts,performanceFor,scoreFor} from '../data/examples'
import dates from '../data/cutoffs.json'
import {Brand,Formats,PinButton} from '../components/Brand'
import {MiniModel} from '../components/Models'
import {anchor,ChapterLayout,ChapterTitle,NotFound,type Chapter} from '../components/PageParts'
import {CostCalculator} from '../components/CostCalculator'
import {TrendChart} from '../components/TrendChart'
import {RequestExample} from '../components/RequestExample'
const chapters:Chapter[]=[['Providers',Layers],['Pricing',Coins],['Performance',Timer],['Uptime',Activity],['Benchmarks',Trophy],['Apps',AppWindow],['Activity',ChartColumn],['FAQ',CircleHelp],['Explore',Compass]]
const cutoffs:Record<string,string>=dates
const cutoffFormat=new Intl.DateTimeFormat('en-US',{month:'short',year:'numeric',timeZone:'UTC'})

function Intro({model:m}:{model:Model}){
 const [open,setOpen]=useState(false)
 const [expanded,setExpanded]=useState(false)
 const heading=useRef<HTMLHeadingElement>(null)
 const [pastTitle,setPastTitle]=useState(false)
 useEffect(()=>{
   const observer=new IntersectionObserver(([entry])=>{
     setPastTitle(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0)
   })
   if(heading.current) observer.observe(heading.current)
   return ()=>observer.disconnect()
 },[])
 const metrics=[
 {name:'Modalities',value:<Formats model={m}/>},
 {name:'In / out price',value:<>{pricePair(m)} {m.prompt>0&&<small className={layout.muted}>per 1M</small>}</>},
 {name:'Context',value:lengthLabel(m.context)},{name:'Released',value:released(m)},
 {name:'Knowledge cutoff',value:cutoffs[m.id]?cutoffFormat.format(new Date(cutoffs[m.id])):'—'}
 ]
 return <>
 <Link to="#main" className={pages.modelReturn} data-visible={pastTitle} aria-label={'Back to '+m.name}>
   <Brand name={owner(m)} size={20}/><span className={layout.truncate}>{m.name}</span>
 </Link>
 <section className={pages.modelIntro}>
 <div className={clsx(layout.spread, pages.detailBar)}>
 <div className={layout.stack}>
 <h1 ref={heading} className={layout.row}><Brand name={owner(m)} size={28}/>{m.name}</h1>
 <div className={clsx(layout.row, pages.modelId)}><span className={layout.muted}><Link to={ownerPath(m)}>{owner(m)}</Link>/{m.id.split('/')[1]}</span><CopyButton value={m.id}/><PinButton model={m}/></div>
 </div>
 <div className={clsx(layout.line,layout.mobileActions,pages.detailActions)}><Action as={Link} to={compareLink([m])}><GitCompareArrows/>Compare</Action>
 <Button onClick={()=>setOpen(true)}><CodeXml/>API</Button>
 <Action as={Link} variant="primary" to={'/chat?models='+m.id} aria-label="Try this model"><MessageSquare/><span>Try<span className={layout.desktop}> this model</span></span></Action>
 </div>
 </div>
 <div className={pages.detailDescription}>
 <div data-expanded={expanded} id="model-summary" className={expanded?layout.stack:layout.description}><p>{m.description||m.name}</p>
 <p>Accepts {m.input.join(', ')} and returns {m.output.join(', ')}. {m.context>0&&'The context window is '+m.context.toLocaleString('en-US')+' tokens.'}</p>
 {m.parameters.length>0&&<div className={layout.line}>{m.parameters.map(name=><code className={layout.pill} key={name}>{name}</code>)}</div>}</div>
 <button className={clsx(layout.row, layout.muted)} aria-controls="model-summary" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>Show {expanded?'less':'more'}<ChevronDown/></button>
 </div>
 <dl className={pages.detailMetrics}>{metrics.map(metric=><div className={clsx(layout.panel, layout.stack, layout.g4)} key={metric.name}><dt>{metric.name}</dt><dd>{metric.value}</dd></div>)}</dl>
 <Modal open={open} onOpenChange={setOpen} title="API"><div className={layout.pad}><RequestExample model={m}/></div></Modal>
 </section>
 </>
}
function ProviderMetrics({model:m}:{model:Model}){
 const [level,setLevel]=useState('P50')
 const entries=hosts(m)
 return <div className={clsx(layout.panel, layout.pad, layout.stack, layout.g16, pages.providerMetrics)}>
 <div className={layout.spread}><strong>Standard</strong>
 <div className={clsx(layout.line, layout.muted)}><small>Latency / throughput</small>
 <Choices label="Percentile" items={['P50','P75','P90','P95','P99']} value={level} onChange={setLevel}/></div></div>
 <div className={clsx(layout.tableWrap, layout.stickyColumn)}><table><thead><tr>{['Provider','Input /M','Output /M','Cache read /M','Latency','Throughput','Uptime'].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>
 {entries.map(p=>{
 const perf=performanceFor(m,Number(level.slice(1)),p.slug)
 return <tr key={p.slug}><td><Link className={layout.row} to={'/providers/'+p.slug}><Brand name={p.slug} size={20}/>{p.name}</Link></td>
 <td>{price(m.prompt)}</td><td>{price(m.completion)}</td><td>{m.prompt>0?price(m.prompt/2):'—'}</td>
 <td>{perf.latency.toFixed(2)}s</td><td>{perf.throughput} tok/s</td><td className={pages.positive}>{perf.uptime.toFixed(2)}%</td></tr>
 })}</tbody></table></div>
 <small className={layout.demo}>Sample provider routing, cache prices, performance and uptime. Rates are from the local catalog.</small>
 </div>
}

export default function ModelDetail(){
 const {owner:vendor,slug}=useParams()
 const m=byId.get(vendor+'/'+slug)
 if(!m)return <NotFound item="Model"/>
 const related=[...new Set([...models.filter(item=>owner(item)===owner(m)),...flagship])].filter(item=>item!==m).slice(0,3)
 const providers=hosts(m)
 const content=[
 <ProviderMetrics model={m}/>,
 <CostCalculator model={m}/>,
 <TrendChart title="Throughput" series={providers.map(p=>p.name)} unit=" t/s"/>,
 <div className={layout.stack}>{providers.map(p=><div className={clsx(layout.panel, layout.pad, layout.stack)} key={p.slug}>
 <div className={layout.spread}><strong>{p.name}</strong><small>{performanceFor(m,50,p.slug).uptime.toFixed(2)}% · 60 days (demo)</small></div>
 <div className={pages.uptime}>{Array.from({length:60},(_,i)=><i key={i}/>)}</div>
 </div>)}</div>,
 <div className={clsx(layout.spread, layout.panel, layout.pad)}><div>Intelligence index (demo) · <strong>{scoreFor(m)} / 100</strong></div><Action as={Link} to="/benchmarks">Explore benchmarks</Action></div>,
 <div className={clsx(layout.panel, layout.pad, layout.spread)}><p>Explore popular public apps and agents on OpenRouter.</p><Action as={Link} to="/apps">View rankings</Action></div>,
 <TrendChart title="Usage" series={[shortName(m)]} unit="B"/>,
 <Sections groups={[{label:'How much does '+shortName(m)+' cost?',content:<p>Input and output · {pricePair(m)}. See the pricing section for estimated text usage.</p>},{label:'What is the context length?',content:<p>{lengthLabel(m.context)} tokens</p>},{label:'Which inputs are supported?',content:<Formats model={m}/>} ]}/>,
 <div className={layout.grid}>{related.map(item=><MiniModel key={item.id} model={item}/>)}</div>
 ]
 return <div className={clsx(layout.wrap, layout.narrowGutter, pages.modelDetail)} key={m.id}>
 <Intro model={m}/>
 <ChapterLayout chapters={chapters}>{chapters.map((chapter,i)=>
 <section id={anchor(chapter[0])} key={chapter[0]} className={clsx(layout.stack, layout.g24)}>
 <ChapterTitle chapter={chapter} description={i===0?'Different companies host the same model. OpenRouter routes your request to one of them based on the routing mode you pick, balancing price, latency and throughput.':undefined}/>
 {content[i]}</section>)}</ChapterLayout>
 </div>
}

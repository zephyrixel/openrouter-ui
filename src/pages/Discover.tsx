import clsx from 'clsx'
import catalogStyles from '../styles/catalog.module.css'
import layout from '../styles/layout.module.css'
import pages from '../styles/pages.module.css'
import {Link} from 'react-router'
import {ArrowRight,ArrowUpRight,ChartNoAxesColumn,CodeXml,GitCompareArrows,Timer,Zap,type LucideIcon} from 'lucide-react'
import {Action,Modal} from '../ui'
import { usePreview } from '../ui/usePreview'
import {models,owner,shortName,modelPath,compareLink,preset,pricePair,lengthLabel,hasMode,type Model} from '../data/catalog'
import {comparisons,frontier,scoreFor,valueModels} from '../data/examples'
import {PageHeading} from '../components/PageParts'
import {Brand,PinButton,ModelName} from '../components/Brand'
import {MiniModel} from '../components/Models'

const highlights:[string,Model,string,string,LucideIcon][]=[
 ['#1 on OpenRouter',valueModels[0],'128.4T','tokens',ChartNoAxesColumn],
 ['Smartest open model',preset('moonshotai/kimi-k3.1-pro'),'43','Intelligence Index',Zap],
 ['Best value',valueModels[0],'$0.03','/M tokens',Zap],
 ['Fastest',valueModels[0],'738','tok/s',Timer],
 ['Top coding model',frontier[0],'54%','FrontierCode-AA 2.0',CodeXml]
]
const routers=models.filter(m=>hasMode(m,'Routers')&&owner(m)==='openrouter').slice(0,5)
export default function Discover(){
 const {selection:selected,show,dialog}=usePreview<Model>()
 return <div className={clsx(layout.wrap, layout.page, layout.narrowGutter, layout.stack, pages.discoverPage)}>
 <PageHeading title="Discover models" description="Practical starting points from real OpenRouter usage, production performance, and benchmarks.">
 <Action as={Link} to="/models">Browse all {models.length} models <ArrowRight/></Action>
 </PageHeading>
 <section className={pages.frontier}>
 <article className={clsx(layout.panel, layout.stack)}>
 <span className={layout.muted}>Today's frontier</span>
 <h2>Claude Opus 5.6 takes the frontier lead</h2>
 <p className={layout.muted}>Anthropic edges OpenAI by 4 points on the Artificial Analysis Intelligence Index.</p>
 <small className={layout.muted}>Source · Artificial Analysis · sample data</small>
 <div className={clsx(layout.spread, pages.indexTitle, layout.muted)}>Model <span>Intelligence Index (0–100)</span></div>
 <ol>{frontier.map((m,index)=><li key={m.id}><button onClick={()=>show(m)} className={clsx(layout.row, layout.g12)}>
 <span className={layout.muted}>{index+1}</span><Brand name={owner(m)} size={34}/>
 <span className={clsx(layout.grow,pages.frontierName)}><strong className={layout.truncate}>{shortName(m)}</strong><span className={layout.muted}>{m.name.split(':')[0]}</span></span>
 <span className={pages.barTrack}><span style={{width:scoreFor(m)+'%'}}/></span>
 <strong>{scoreFor(m)}</strong></button></li>)}</ol>
 </article>
 <div className={pages.highlights}>
 {highlights.map(([label,m,value,unit,Icon])=><button key={label} onClick={()=>show(m)} className={clsx(layout.panel, layout.panelLink, layout.stack)}>
 <span className={clsx(layout.spread, layout.muted)}>{label}<Icon/></span>
 <span className={layout.row}><Brand name={owner(m)} size={22}/><strong className={layout.truncate}>{shortName(m)}</strong></span>
 <span className={layout.row}><b>{value}</b><small>{unit}</small></span></button>)}
 </div></section>
 <section className={clsx(layout.stack, layout.g12)}><div className={layout.spread}><h3>Routers</h3><Link className={layout.row} to="/models?mode=Routers">View all routers <ArrowRight/></Link></div>
 <div className={pages.routerGrid}>{routers.map(m=><Link className={clsx(layout.panel, layout.panelLink, layout.stack)} key={m.id} to={modelPath(m)}><strong className={layout.row}><Brand name="openrouter" size={20}/>{shortName(m)}</strong><p className={clsx(catalogStyles.description, layout.muted)}>{m.description}</p></Link>)}</div>
 </section>
 {comparisons.map(group=><section key={group.name} className={clsx(layout.stack, layout.g16)}>
 <div className={layout.spread}><h2>{group.name}</h2><Action as={Link} to={compareLink(group.models)}><GitCompareArrows/>Compare</Action></div>
 <div className={layout.grid}>{group.models.map(m=><MiniModel key={m.id} model={m}/>)}</div>
 </section>)}
 <Modal title="Model overview" {...dialog}>{selected&&<div className={clsx(layout.stack, layout.pad, layout.g16)}>
 <div className={layout.spread}><ModelName model={selected}/><PinButton model={selected}/></div><p>{selected.description}</p>
 <div className={clsx(layout.spread, layout.muted)}>{lengthLabel(selected.context)} context <span>{pricePair(selected)}</span></div>
 <div className={layout.line}><Action as={Link} to={modelPath(selected)} variant="primary">View model <ArrowUpRight/></Action><Action as={Link} to={compareLink([selected])}>Compare</Action></div></div>}</Modal>
 </div>
}

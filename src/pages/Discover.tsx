import {useState} from 'react'
import {Link} from 'react-router'
import {ArrowRight,ArrowUpRight,ChartNoAxesColumn,CodeXml,GitCompareArrows,Timer,Zap,type LucideIcon} from 'lucide-react'
import {Action,Modal} from '../ui/controls'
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
 const [selected,setSelected]=useState<Model|null>(null)
 return <div className="wrap page narrow-gutter stack discover-page">
 <PageHeading title="Discover models" description="Practical starting points from real OpenRouter usage, production performance, and benchmarks.">
 <Action to="/models">Browse all {models.length} models <ArrowRight/></Action>
 </PageHeading>
 <section className="frontier">
 <article className="panel stack">
 <span className="muted">Today's frontier</span>
 <h2>Claude Opus 5.6 takes the frontier lead</h2>
 <p className="muted">Anthropic edges OpenAI by 4 points on the Artificial Analysis Intelligence Index.</p>
 <small className="muted">Source · Artificial Analysis · sample data</small>
 <div className="spread index-title muted">Model <span>Intelligence Index (0–100)</span></div>
 <ol>{frontier.map((m,index)=><li key={m.id}><button onClick={()=>setSelected(m)} className="row g12">
 <span className="muted">{index+1}</span><Brand name={owner(m)} size={34}/>
 <span className="grow"><strong className="truncate">{shortName(m)}</strong><span className="muted">{m.name.split(':')[0]}</span></span>
 <span className="bar-track"><span style={{width:scoreFor(m)+'%'}}/></span>
 <strong>{scoreFor(m)}</strong></button></li>)}</ol>
 </article>
 <div className="highlights">
 {highlights.map(([label,m,value,unit,Icon])=><button key={label} onClick={()=>setSelected(m)} className="panel panel-link stack">
 <span className="spread muted">{label}<Icon/></span>
 <span className="row"><Brand name={owner(m)} size={22}/><strong className="truncate">{shortName(m)}</strong></span>
 <span className="row"><b>{value}</b><small>{unit}</small></span></button>)}
 </div></section>
 <section className="stack g12"><div className="spread"><h3>Routers</h3><Link className="row" to="/models?mode=Routers">View all routers <ArrowRight/></Link></div>
 <div className="router-grid">{routers.map(m=><Link className="panel panel-link stack" key={m.id} to={modelPath(m)}><strong className="row"><Brand name="openrouter" size={20}/>{shortName(m)}</strong><p className="description muted">{m.description}</p></Link>)}</div>
 </section>
 {comparisons.map(group=><section key={group.name} className="stack g16">
 <div className="spread"><h2>{group.name}</h2><Action to={compareLink(group.models)}><GitCompareArrows/>Compare</Action></div>
 <div className="grid">{group.models.map(m=><MiniModel key={m.id} model={m}/>)}</div>
 </section>)}
 <Modal title="Model overview" open={!!selected} onOpenChange={()=>setSelected(null)}>{selected&&<div className="stack pad g16">
 <div className="spread"><ModelName model={selected}/><PinButton model={selected}/></div><p>{selected.description}</p>
 <div className="spread muted">{lengthLabel(selected.context)} context <span>{pricePair(selected)}</span></div>
 <div className="line"><Action to={modelPath(selected)} variant="primary">View model <ArrowUpRight/></Action><Action to={compareLink([selected])}>Compare</Action></div></div>}</Modal>
 </div>
}

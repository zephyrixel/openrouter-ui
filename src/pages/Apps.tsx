import {useState} from 'react'
import {Link} from 'react-router'
import {ArrowRight,ArrowUpRight,Code2,Palette,Search,Sparkles} from 'lucide-react'
import {Action,Button,Dropdown,Empty,Modal,SearchField} from '../ui/controls'
import {match,modelPath,shortName,type Model} from '../data/catalog'
import {frontier,valueModels,visualModels} from '../data/examples'
import {Brand} from '../components/Brand'
import './analytics.css'

type App={name:string;brand:string;description:string;usage:number;growth:number;category:string;model:Model}
const apps:App[]=[
 {name:'Claude Code',brand:'anthropic',description:'An agentic coding tool that reads your codebase, plans and executes changes across files and runs tests.',usage:64900,growth:31,category:'Coding',model:frontier[0]},
 {name:'Hermes Agent',brand:'hermes',description:'An open-source, self-improving personal agent by Nous Research that runs persistently on your machine.',usage:58100,growth:28,category:'Agents',model:valueModels[0]},
 {name:'pi',brand:'pi',description:'There are many coding agents, but this one is yours.',usage:48600,growth:37,category:'Coding',model:frontier[1]},
 {name:'Kilo Code',brand:'kilo',description:'An open-source AI coding agent that works across VS Code, JetBrains and the command line.',usage:28600,growth:29,category:'Coding',model:frontier[0]},
 {name:'Perplexity AI',brand:'perplexity',description:'A search assistant that answers questions with sources.',usage:655,growth:598,category:'Search',model:frontier[2]},
 {name:'Open Design',brand:'design',description:'Generate and refine design mockups from prompts.',usage:420,growth:960,category:'Creative',model:visualModels[0]},
 {name:'Vector Image Analyzer',brand:'vector',description:'Explore images and extract structured details.',usage:299,growth:972,category:'Creative',model:frontier[2]},
 {name:'Sekai Agent',brand:'sekai',description:'Turn ideas into interactive characters and stories.',usage:577,growth:82,category:'Agents',model:frontier[1]},
 {name:'Prime Intellect',brand:'prime',description:'Research and evaluate models collaboratively.',usage:481,growth:117,category:'Search',model:valueModels[1]},
 {name:'Vecna Sidequery',brand:'vecna',description:'A companion for searching long documents.',usage:236,growth:999,category:'Search',model:valueModels[2]},
 {name:'Orbio',brand:'orbio',description:'A creative workspace for iterating on visual ideas.',usage:611,growth:57,category:'Creative',model:visualModels[2]},
 {name:'HighLevel',brand:'highlevel',description:'Business workflows for conversations and customer support.',usage:1050,growth:22,category:'Agents',model:valueModels[0]}
]
const categories=['All apps','Coding','Agents','Search','Creative']
const icons=[Code2,Sparkles,Search,Palette]
const tokens=(n:number)=>n>=1000?n/1000+'T':n+'B'
export default function Apps(){
 const [selected,setSelected]=useState<App|null>(null)
 const [query,setQuery]=useState('')
 const [category,setCategory]=useState(categories[0])
 const hits=apps.filter(a=>match(a.name,query)&&(category===categories[0]||a.category===category)).sort((a,b)=>b.usage-a.usage)
 const item=(app:App)=><button key={app.name} onClick={()=>setSelected(app)} className="row app-item">
 <Brand name={app.brand} size={28}/><span className="grow truncate">{app.name}</span><span className="muted">{tokens(app.usage)}</span><small className="positive">+{app.growth}%</small></button>
 return <div className="wrap apps-page">
 <h1>App &amp; Agent Rankings</h1>
 <section><h2>Most Popular</h2><p className="muted">Largest public apps and agents opting into usage tracking on OpenRouter. <Link className="link" to="#apps">View more →</Link></p>
 <div className="grid four">{apps.slice(0,4).map(app=><button key={app.name} className="app-card panel panel-link pad stack g4" onClick={()=>setSelected(app)}>
 <Brand name={app.brand} size={48}/><strong>{app.name}</strong><p className="description muted">{app.description}</p><span>{tokens(app.usage)} tokens</span>
 </button>)}</div></section>
 <section><h2>Trending</h2><p className="muted">Fastest growing this week</p><div className="grid four app-trends">{apps.slice(4).map(item)}</div></section>
 <section className="grid">{categories.slice(1,4).map((name,i)=>{
 const Icon=icons[i]
 return <div key={name} className="panel pad stack g16">
 <div className="spread"><h3 className="row"><Icon/>Top {name}{i===0?' Agents':''}</h3><Link className="link" to="#apps" onClick={()=>{setCategory(name);setQuery('')}}>View all</Link></div>
 {apps.filter(a=>a.category===name).map(item)}</div>
 })}</section>
 <section id="apps" className="stack g16"><div className="spread"><h2>App directory</h2><div className="line"><SearchField value={query} onChange={setQuery} placeholder="Search apps..."/><Dropdown label="App category" items={categories} value={category} onChange={setCategory}/></div></div>
 {hits.length?<div className="panel pad">{hits.map(item)}</div>:<Empty title="No matching apps"><Button onClick={()=>{setQuery('');setCategory(categories[0])}}>Reset</Button></Empty>}
 <p className="demo">Usage, growth and model suggestions are illustrative.</p></section>
 <Modal title={selected?.name??'App'} open={!!selected} onOpenChange={()=>setSelected(null)}>{selected&&<div className="stack g16 pad">
 <p>{selected.description}</p><div className="spread"><span>{tokens(selected.usage)} tokens</span><span className="positive">+{selected.growth}% this week</span></div>
 <small>Suggested model · local example</small><Link className="row link" to={modelPath(selected.model)}>{shortName(selected.model)} <ArrowUpRight/></Link>
 <Action to={'/chat?models='+selected.model.id}>Try in chat <ArrowRight/></Action>
 </div>}</Modal></div>
}

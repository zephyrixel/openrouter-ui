import {useState} from 'react'
import {Link} from 'react-router'
import {ArrowRight,ArrowUpRight,Boxes,Command,Globe,Layers,ShieldCheck,Terminal} from 'lucide-react'
import {Action,Button,Modal,Choices} from '../ui/controls'
import {models,hasMode,modeCounts,modalities,owner,shortName,modelPath,flagship} from '../data/catalog'
import {byUsage,traffic} from '../data/examples'
import {HeroCanvas} from '../components/HeroCanvas'
import {Brand} from '../components/Brand'
import {RequestExample} from '../components/RequestExample'
import './home.css'

const customers=[['loveable',109],['replit',109],['amplitude',123],['nvidia',120],['zoom',83],['wtw',73],['nist',80],['amd',87]] as const
const benefits=[
 {label:'One API',icon:Boxes,body:'Use one request format for models from different providers.',to:'/docs'},
 {label:'Smart routing',icon:Layers,body:'Compare pricing, throughput, and availability across providers.',to:'/providers'},
 {label:'Privacy controls',icon:ShieldCheck,body:'Explore provider policies and choose how to route your data.',to:'/providers'},
 {label:'Global coverage',icon:Globe,body:'Find a model that fits your workload and your deployment region.',to:'/models'},
]
export default function Home(){
 const [open,setOpen]=useState(false)
 const [mode,setMode]=useState('Text')
 const featured=models.filter(m=>hasMode(m,mode)).sort(byUsage).slice(0,6)
 return <>
 <section className="hero">
 <HeroCanvas/>
 <div className="wrap hero-inner"><div className="stack hero-copy">
 <h1>The future is<br/>multi-model</h1>
 <p>Run all your AI workloads securely on one neutral platform, with the best model at the best intelligence per dollar.</p>
 <div className="line g12"><Action to="/docs" variant="primary" size="lg">Get started <ArrowRight/></Action>
 <Button size="lg" onClick={()=>setOpen(true)}><Terminal/>Use your agent<Command/></Button></div>
 <dl className="row g32 hero-stats">{[['monthly tokens','1100T+'],['users','15M+'],['models','800+']].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
 </div></div>
 </section>
 <div className="wrap home-body">
 <section aria-label="Teams that build on OpenRouter" className="customers">{customers.map(([name,width])=><img key={name} src={'/brand/'+name+'.svg'} alt={name==='loveable'?'Lovable':name} width={width}/>)}</section>
 <section className="home-section stack g24">
 <div className="spread"><div className="stack g4"><h2>One API for every model</h2><p className="muted">800+ models for text, images, video, audio, and more from 100+ providers.</p></div><Action to="/discover">Discover models <ArrowUpRight/></Action></div>
 <Choices kind="tabs" items={modalities.map(label=>({label,count:modeCounts[label]}))} label="Featured modality" value={mode} onChange={setMode}/>
 <div className="grid">{featured.map(m=>{
 const {change,usage}=traffic(m)
 return <Link key={m.id} to={modelPath(m)} className="panel panel-link pad stack g16"><div className="row g12"><Brand name={owner(m)} size={38}/><span className="stack g4"><strong className="truncate">{shortName(m)}</strong><small className="truncate muted">{m.id}</small></span></div>
 <div className="spread"><div className="stack g4"><small>Tokens this week</small><strong>{Number(usage.toFixed(2))}T</strong></div><span className={change>0?'positive':'negative'}>{change>0?'+':''}{change}%</span></div></Link>
 })}</div><p className="demo">Local snapshot · Weekly traffic is illustrative.</p>
 </section>
 <section className="home-section grid two g32"><div className="stack g16">
 <h2>Better, faster, cheaper.<br/>Get all three.</h2>
 <p className="muted">OpenRouter picks a model and provider for each request using live data from across the marketplace. Explore the trade-offs between price, speed and context.</p>
 <Action to="/compare">Compare models <ArrowRight/></Action></div>
 <div className="route-diagram panel pad stack g16"><code>model · openrouter/auto</code>
 {flagship.map((m,i)=><div key={m.id} className="row g12"><Brand name={owner(m)}/><strong>{shortName(m)}</strong><span className="grow bar-track"><span style={{width:[60,25,15][i]+'%'}}/></span>{[60,25,15][i]}%</div>)}<small className="demo">Example routing split</small></div>
 </section>
 <section className="home-section stack g24"><h2>Built for production</h2><div className="grid four">{benefits.map(({label,icon:Icon,to,body})=><Link className="panel panel-link pad stack g12" key={label} to={to}><Icon/><h3>{label}</h3><p className="muted">{body}</p></Link>)}</div></section>
 <section className="home-section grid two g32"><div className="stack g16"><h2>Start building</h2><p className="muted">Try a model in the playground or explore an example request.</p>
 <div className="line"><Action to="/chat" variant="primary" size="lg">Try chat <ArrowRight/></Action><Action size="lg" to="/docs">Read docs</Action></div></div>
 <RequestExample model={flagship[0]}/></section>
 </div>
 <Modal open={open} onOpenChange={setOpen} title="Use your agent"><div className="pad stack g16">
 <p>Use this example to describe a request in your coding assistant. To connect an agent to the live service, see the official documentation.</p>
 <RequestExample model={flagship[0]}/></div></Modal>
 </>
}

import clsx from 'clsx'
import styles from './home.module.css'
import layout from '../styles/layout.module.css'
import pages from '../styles/pages.module.css'
import {useState} from 'react'
import {Link} from 'react-router'
import {ArrowRight,ArrowUpRight,Boxes,ChevronDown,Globe,Layers,ShieldCheck} from 'lucide-react'
import {Action,Button,Modal} from '../ui'
import {ModalityTabs} from '../components/ModalityTabs'
import {models,hasMode,owner,shortName,modelPath,flagship} from '../data/catalog'
import {byUsage,traffic} from '../data/examples'
import {HeroCanvas} from '../components/HeroCanvas'
import {Brand} from '../components/Brand'
import {SummaryCard} from '../components/SummaryCard'
import {RequestExample} from '../components/RequestExample'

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
 <section className={styles.hero}>
 <HeroCanvas/>
 <div className={clsx(layout.wrap, styles.heroInner)}><div className={clsx(layout.stack, styles.heroCopy)}>
 <h1>The future is<br/>multi-model</h1>
 <p>Run all your AI workloads securely on one neutral platform, with the best model at the best intelligence per dollar.</p>
 <div className={clsx(layout.line, layout.g12)}><Action as={Link} to="/docs" variant="primary" size="lg">Get started</Action>
 <Button size="lg" onClick={()=>setOpen(true)}>Use your agent<ChevronDown/></Button></div>
 <dl className={clsx(layout.row, layout.g32, styles.heroStats)}>{[['monthly tokens','1100T+'],['users','15M+'],['models','800+']].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
 </div></div>
 </section>
 <div className={layout.wrap}>
 <section aria-label="Teams that build on OpenRouter" className={styles.customers}>
   <div className={styles.logoTrack}>
     {[false, true].map(duplicate => (
       <div key={String(duplicate)} aria-hidden={duplicate}>
         {customers.map(([name,width]) => (
           <img key={name} src={'/brand/'+name+'.svg'} alt={name==='loveable'?'Lovable':name} width={width}/>
         ))}
       </div>
     ))}
   </div>
 </section>
 <section className={clsx(styles.homeSection, layout.stack, layout.g24)}>
 <div className={layout.spread}><div className={clsx(layout.stack, layout.g4)}><h2>One API for every model</h2><p className={layout.muted}>800+ models for text, images, video, audio, and more from 100+ providers.</p></div><Action as={Link} to="/discover">Discover models <ArrowUpRight/></Action></div>
 <ModalityTabs display="both" label="Featured modality" value={mode} onChange={setMode}/>
 <div className={layout.grid}>{featured.map(m=>{
 const {change,usage}=traffic(m)
 return <SummaryCard key={m.id} to={modelPath(m)} className={layout.g16}
 leading={<Brand name={owner(m)} size={38}/>}
 title={<span className={clsx(layout.stack, layout.g4)}><strong className={layout.truncate}>{shortName(m)}</strong><small className={clsx(layout.truncate, layout.muted)}>{m.id}</small></span>}>
 <div className={layout.spread}><div className={clsx(layout.stack, layout.g4)}><small>Tokens this week</small><strong>{Number(usage.toFixed(2))}T</strong></div><span className={change>0?pages.positive:pages.negative}>{change>0?'+':''}{change}%</span></div></SummaryCard>
 })}</div><p className={layout.demo}>Local snapshot · Weekly traffic is illustrative.</p>
 </section>
 <section className={clsx(styles.homeSection, styles.split, layout.grid, layout.two, layout.g32)}><div className={clsx(layout.stack, layout.g16)}>
 <h2>Better, faster, cheaper.<br/>Get all three.</h2>
 <p className={layout.muted}>OpenRouter picks a model and provider for each request using live data from across the marketplace. Explore the trade-offs between price, speed and context.</p>
 <Action as={Link} to="/compare">Compare models <ArrowRight/></Action></div>
 <div className={clsx(styles.routeDiagram, layout.panel, layout.pad, layout.stack, layout.g16)}><code>model · openrouter/auto</code>
 {flagship.map((m,i)=><div key={m.id} className={clsx(layout.row, layout.g12)}><Brand name={owner(m)}/><strong>{shortName(m)}</strong><span className={clsx(layout.grow, pages.barTrack,styles.routeBar)}><span style={{width:[60,25,15][i]+'%'}}/></span>{[60,25,15][i]}%</div>)}<small className={layout.demo}>Example routing split</small></div>
 </section>
 <section className={clsx(styles.homeSection, layout.stack, layout.g24)}><h2>Built for production</h2><div className={clsx(layout.grid, layout.four,styles.features)}>{benefits.map(({label,icon:Icon,to,body})=><Link className={clsx(layout.panel, layout.panelLink, layout.pad, layout.stack, layout.g12)} key={label} to={to}><Icon/><h3>{label}</h3><p className={layout.muted}>{body}</p></Link>)}</div></section>
 <section className={clsx(styles.homeSection, styles.split, layout.grid, layout.two, layout.g32)}><div className={clsx(layout.stack, layout.g16)}><h2>Start building</h2><p className={layout.muted}>Try a model in the playground or explore an example request.</p>
 <div className={layout.line}><Action as={Link} to="/chat" variant="primary" size="lg">Try chat <ArrowRight/></Action><Action as={Link} size="lg" to="/docs">Read docs</Action></div></div>
 <RequestExample model={flagship[0]}/></section>
 </div>
 <Modal open={open} onOpenChange={setOpen} title="Use your agent"><div className={clsx(layout.pad, layout.stack, layout.g16)}>
 <p>Use this example to describe a request in your coding assistant. To connect an agent to the live service, see the official documentation.</p>
 <RequestExample model={flagship[0]}/></div></Modal>
 </>
}

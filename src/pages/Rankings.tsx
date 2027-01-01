import clsx from 'clsx'
import styles from './analytics.module.css'
import layout from '../styles/layout.module.css'
import pages from '../styles/pages.module.css'
import {useState} from 'react'
import {Link} from 'react-router'
import {AppWindow,ChartArea,ChartPie,Coins,Globe,Image,Languages,Layers,Medal,ScrollText,SquareCode,Tags,Timer,ToolCase,Trophy} from 'lucide-react'
import {Action,Choices,Dropdown,Empty} from '../ui'
import {FilterToolbar} from '../components/FilterToolbar'
import {ModalityTabs} from '../components/ModalityTabs'
import {option,useParamsState} from '../components/catalogState'
import {anchor,ChapterLayout,ChapterTitle,type Chapter} from '../components/PageParts'
import {TrendChart} from '../components/TrendChart'
import {ModelTable} from '../components/Models'
import {Brand} from '../components/Brand'
import {models,modalities,hasMode,shortName,modelPath,lengthLabel,owner,categories,tagsFor,type Model} from '../data/catalog'
import {byUsage,traffic,performanceFor,scoreFor} from '../data/examples'

const chapters:Chapter[]=[
 ['Top Models',ChartArea],['Leaderboard',Trophy],['Top models by task',Tags],['Cost per token',Coins],
 ['Market Share',ChartPie],['Open / Closed',Layers],['Benchmarks',Medal],['Fastest models',Timer],
 ['Languages',Languages],['Programming',SquareCode],['Domain',Globe],['Context Length',ScrollText],
 ['Tool Calls',ToolCase],['Images',Image],['Top Apps',AppWindow],
]
function Leaderboard({items}:{items:Model[]}){
 const [kind,setKind]=useState('All models')
 const [period,setPeriod]=useState('This Week')
 const ranked=items.filter(m=>kind==='All models'||m.open===(kind==='Open weights')).map(m=>{
 const {usage,change}=traffic(m)
 return {m,usage:period==='This Week'?usage:usage/(1+change/100),change}
 }).sort((a,b)=>b.usage-a.usage).slice(0,10)
 return <>
 <ChapterTitle chapter={chapters[1]} description="Compare the most popular models on OpenRouter">
 <FilterToolbar><Dropdown value={kind} label="Model type" onChange={setKind} items={['All models','Open weights','Closed weights']}/>
 <Dropdown value={period} label="Ranking period" onChange={setPeriod} items={['This Week','Last Week']}/></FilterToolbar>
 </ChapterTitle>
 {ranked.length?<ol className={styles.leaderboard}>{ranked.map(({m,usage,change},i)=>
 <li key={m.id}><Link to={modelPath(m)} className={clsx(layout.row, layout.g12)}><span>{i+1}.</span><Brand name={owner(m)} size={30}/>
 <span className={clsx(layout.grow, layout.stack, layout.g4)}><strong className={layout.truncate}>{shortName(m)}</strong><small>by {owner(m)}</small></span>
 <span className={clsx(layout.stack, layout.g4)}><span>{Number(usage.toFixed(2))}T tokens</span>{period==='This Week'&&<small className={change>0?pages.positive:pages.negative}>{change>0?'+':''}{change}%</small>}</span></Link></li>
 )}</ol>:<Empty title="No models in this group"/>}
 </>
}
function MetricList({items,format,read}:{items:Model[];format:(value:number)=>string;read:(m:Model)=>number}){
 const rows=items.map(m=>({m,value:read(m)})).filter(r=>r.value>0).sort((a,b)=>b.value-a.value).slice(0,7)
 return rows.length?<div className={clsx(layout.panel, layout.pad, layout.stack)}>{rows.map(({m,value})=>
 <Link className={clsx(layout.row, styles.metricRow)} to={modelPath(m)} key={m.id}>
 <Brand name={owner(m)} size={24}/><span className={layout.truncate}>{shortName(m)}</span><span className={clsx(pages.barTrack, styles.metricBar)}><span style={{width:(100*value/rows[0].value)+'%'}}/></span><strong>{format(value)}</strong>
 </Link>)}</div>:<Empty title="No data for this modality"/>
}
function TopByTask({items}:{items:Model[]}){
 const [task,setTask]=useState('Programming')
 const matches=items.filter(m=>tagsFor(m).some(t=>t.label===task))
 return <><Choices items={categories} value={task} label="Task" kind="chips" onChange={setTask}/><MetricList items={matches} read={m=>traffic(m).usage} format={v=>Number(v.toFixed(2))+'T'}/></>
}
export default function Rankings(){
 const {params,set}=useParamsState()
 const mode=option(params,'mode',modalities)
 const ranked=models.filter(m=>hasMode(m,mode)).sort(byUsage)
 const list=(items:Model[])=>items.length?<ModelTable items={items.slice(0,5)}/>:<Empty title="No matching models"/>
 const sections=[
 <TopByTask items={ranked}/>,
 list(ranked.filter(m=>m.prompt>0).sort((a,b)=>a.prompt-b.prompt)),
 <TrendChart title="Usage by lab" unit="T" series={[...new Set(ranked.map(owner))].slice(0,5)}/>,
 <TrendChart title="Open and closed models" unit="T" series={['Open weights','Closed weights']}/>,
 <MetricList items={ranked} read={scoreFor} format={v=>v+' / 100'}/>,
 <MetricList items={ranked} read={m=>performanceFor(m).throughput} format={v=>v+' tok/s'}/>,
 <TrendChart title="Languages" unit="B" series={['English','Chinese','Russian','Spanish','Japanese']}/>,
 <TrendChart title="Programming languages" unit="B" series={['Python','TypeScript','JavaScript','Go','Rust']}/>,
 <TrendChart title="Usage by domain" unit="B" series={categories.slice(0,5)}/>,
 <MetricList items={ranked} read={m=>m.context} format={lengthLabel}/>,
 list(ranked.filter(m=>m.parameters.includes('tools'))),
 list(ranked.filter(m=>m.input.includes('image'))),
 <div className={clsx(layout.stack, layout.g16)}><TrendChart title="App usage" unit="B" series={['Claude Code','Hermes Agent','pi','Kilo Code']}/><Action as={Link} to="/apps">Explore all apps</Action></div>
 ]
 return <div className={clsx(layout.wrap, styles.rankingPage)}>
 <div className={styles.rankTabs}><ModalityTabs value={mode} onChange={v=>set('mode',v==='Text'?'':v)}/></div>
 <ChapterLayout chapters={chapters}>
 <section id={anchor(chapters[0][0])}>
 <header className={layout.stack}><h1>{mode==='Text'?'AI Model Rankings':mode+' Rankings'}</h1>
 <p>Live LLM rankings by real-world usage. Models are ranked by tokens processed through the OpenRouter API by millions of developers. <Link to={'/models?mode='+mode} className={layout.link}>View all {mode.toLowerCase()} models</Link></p>
 <p>Usage data through Dec 31, 2026 · Local demonstration</p></header>
 <ChapterTitle chapter={chapters[0]} description="Weekly usage of models across OpenRouter"/>
 <TrendChart series={ranked.slice(0,5).map(shortName)} title="Weekly tokens" unit="T" height={290}/>
 </section>
 <section id={anchor(chapters[1][0])} className={clsx(layout.stack,styles.rankingSection)}><Leaderboard items={ranked}/></section>
 {sections.map((children,i)=>{
 const chapter=chapters[i+2]
 return <section className={clsx(layout.stack, layout.g24,styles.rankingSection)} key={chapter[0]} id={anchor(chapter[0])}><ChapterTitle chapter={chapter}/>{children}</section>
 })}
 </ChapterLayout></div>
}

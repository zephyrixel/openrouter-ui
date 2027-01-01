import clsx from 'clsx'
import styles from './benchmarks.module.css'
import layout from '../styles/layout.module.css'
import {useState} from 'react'
import {Link} from 'react-router'
import {ArrowUpRight,Boxes,Brain,CodeXml,FileBox,GitBranch,Image,ScanSearch,SquareTerminal,type LucideIcon} from 'lucide-react'
import {Action,Choices,Modal} from '../ui'
import { usePreview } from '../ui/usePreview'
import {Brand} from '../components/Brand'
import {models,owner,shortName,hasMode,modelPath,compareLink,sample} from '../data/catalog'
import {byUsage,frontier,visualModels} from '../data/examples'

type TestCase=[string,string,string?]
type Suite={name:string;icon:LucideIcon;summary:string;benchmarks:TestCase[]}
const suites:Suite[]=[
 {name:'Routers',icon:GitBranch,summary:'Compare how model routers balance quality, cost and speed on each benchmark.',benchmarks:[
 ['Model Routers','How model routers balance quality, cost and speed across every benchmark with at least four model routers in the sample.','Routers']]},
 {name:'Media',icon:Image,summary:'Generated images, clips and speech, graded against the request and priced per output.',benchmarks:[
 ['Image','Image prompts built to fail with depth, direction, counting and text in the frame.','Image'],
 ['Video','Six seconds of video, held to one duration and resolution.','Video'],
 ['Speech','One sentence in every voice. Did the words come back, and how quickly?','Audio'],
 ['Transcription','Word error rates across varied speakers and recording conditions.','Audio']]},
 {name:'Artifacts',icon:FileBox,summary:'Finished work that can be opened and inspected.',benchmarks:[
 ['Web applications','Build a working interface from a written specification.'],['SVG','Draw accurate, editable vector graphics from a prompt.'],['Documents','Generate structured documents with consistent formatting.']]},
 {name:'Reasoning',icon:Brain,summary:'Performance on tasks requiring multi-step reasoning.',benchmarks:[
 ['Mathematics','Short numerical problems scored against verified solutions.'],['Logic','Find conclusions supported by a set of premises.'],['Long context','Recall information dispersed across long documents.']]},
 {name:'Search',icon:ScanSearch,summary:'Evaluate how well models find and rank relevant evidence.',benchmarks:[
 ['Retrieval','Rank relevant passages across multiple domains.','Retrieval'],['Citations','Match answers with sources in a supplied reading list.']]},
 {name:'Agents',icon:SquareTerminal,summary:'Repeatable workflows using tools and multiple steps.',benchmarks:[
 ['Coding agents','Implement small changes and run project tests.'],['Tool selection','Choose an appropriate function and supply valid arguments.'],['Planning','Break a project into ordered, actionable steps.']]},
 {name:'Meta-evals',icon:Boxes,summary:'Measure the consistency of model-based evaluation.',benchmarks:[
 ['Judge agreement','Compare rubric scores with human assessments.'],['Position consistency','Check whether reversing answer order changes the choice.'],['Repeatability','Measure variation between identical evaluation runs.']]}
]
function candidates([,,mode]:TestCase){
 if(mode==='Image')return visualModels
 return mode?models.filter(m=>hasMode(m,mode)).sort(byUsage).slice(0,5):frontier
}
function results(benchmark:TestCase){
 return candidates(benchmark).map(m=>{
 const score=sample(m.id+benchmark[0])
 return {m,quality:(50+score*.48).toFixed(1)+'%',cost:'$'+((sample(m.id,score)+1)/1000).toFixed(3),speed:(1+sample(m.id,score+10)%35)+'s'}
 }).sort((a,b)=>b.quality.localeCompare(a.quality))
}
export default function Benchmarks(){
 const [category,setCategory]=useState('All')
 const {selection:selected,show,dialog}=usePreview<TestCase>()
 return <div className={clsx(layout.wrap, styles.benchmarkPage, layout.stack)}>
 <section className={layout.spread}>
 <div className={clsx(layout.stack, layout.g12)}><h1>Benchmarks</h1>
 <p>Independent, reproducible measurements of the knobs you can actually set on an OpenRouter request. Explore model choice, routing strategies, and how quality, cost and latency change across different tasks. This local preview uses illustrative evaluation results.</p>
 <div className={clsx(layout.line, layout.g16, layout.muted)}><span>{suites.flatMap(s=>s.benchmarks).length} benchmarks</span><span>1,841,391 task evaluations</span><span>Last run Jan 1, 2027</span></div></div>
 <a className={clsx(layout.panel, layout.panelLink, styles.apiLink)} href="https://openrouter.ai/docs"><strong className={layout.row}><CodeXml/>Benchmarks API <ArrowUpRight/></strong><span className={layout.muted}>Fetch benchmark results and metadata via the API</span></a>
 </section>
 <Choices kind="chips" label="Benchmark category" items={['All',...suites.map(s=>s.name)]} value={category} onChange={setCategory}/>
 {suites.filter(s=>category==='All'||s.name===category).map(({name,icon:Icon,summary,benchmarks})=>
 <section className={clsx(layout.stack, layout.g12, styles.suite)} key={name}>
 <div className={clsx(layout.stack, layout.g4)}><h2 className={layout.row}><Icon/>{name}</h2><p className={layout.muted}>{summary}</p></div>
 <div className={clsx(layout.panel,styles.scores)}>
 <div className={clsx(styles.benchmarkRow, styles.benchmarkHead, layout.muted)}><span>Benchmark</span><span>Quality</span><span>Value</span><span>Speed</span></div>
 {benchmarks.map(test=>{
 const [label,description]=test
 const ranked=results(test)
 const best=[ranked[0],ranked.toSorted((a,b)=>a.cost.localeCompare(b.cost))[0],ranked.toSorted((a,b)=>parseFloat(a.speed)-parseFloat(b.speed))[0]]
 return <button key={label} className={styles.benchmarkRow} onClick={()=>show(test)}>
 <span className={clsx(layout.stack, layout.g4)}><strong>{label}</strong><span className={layout.muted}>{description}</span><small>{ranked.length} models · Last run Dec 21, 2026</small></span>
 {best.map(({m,quality,cost,speed},i)=><span className={clsx(layout.stack, layout.g4)} key={i}><b>{[quality,cost,speed][i]}</b><span className={clsx(layout.row, layout.muted)}><Brand name={owner(m)} size={18}/><span className={layout.truncate}>{shortName(m)}</span></span></span>)}
 </button>
 })}
 </div></section>)}
 <Modal title={selected?.[0]??'Benchmark'} {...dialog} className={styles.benchmarkModal}>
 {selected&&<div className={clsx(layout.pad, layout.stack, layout.g16)}><p>{selected[1]}</p><div className={layout.tableWrap}>
 <table><thead><tr><th>Model</th><th>Quality</th><th>Value</th><th>Speed</th></tr></thead><tbody>
 {results(selected).map(({m,quality,cost,speed})=><tr key={m.id}><td><Link to={modelPath(m)}>{shortName(m)}</Link></td><td>{quality}</td><td>{cost}</td><td>{speed}</td></tr>)}</tbody></table>
 </div><small className={layout.demo}>Local evaluation examples</small><Action as={Link} to={compareLink(candidates(selected).slice(0,3))}>Compare models</Action></div>}</Modal>
 </div>
}

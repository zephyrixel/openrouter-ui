import {useState} from 'react'
import {Link} from 'react-router'
import {ArrowUpRight,Boxes,Brain,CodeXml,FileBox,GitBranch,Image,ScanSearch,SquareTerminal,type LucideIcon} from 'lucide-react'
import {Action,Choices,Modal} from '../ui/controls'
import {Brand} from '../components/Brand'
import {models,owner,shortName,hasMode,modelPath,compareLink,sample} from '../data/catalog'
import {byUsage,frontier,visualModels} from '../data/examples'
import './benchmarks.css'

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
 const [selected,setSelected]=useState<TestCase|null>(null)
 return <div className="wrap benchmark-page stack">
 <section className="spread">
 <div className="stack g12"><h1>Benchmarks</h1>
 <p>Independent, reproducible measurements of the knobs you can actually set on an OpenRouter request. Explore model choice, routing strategies, and how quality, cost and latency change across different tasks. This local preview uses illustrative evaluation results.</p>
 <div className="line g16 muted"><span>{suites.flatMap(s=>s.benchmarks).length} benchmarks</span><span>1,841,391 task evaluations</span><span>Last run Jan 1, 2027</span></div></div>
 <a className="panel panel-link" href="https://openrouter.ai/docs"><strong className="row"><CodeXml/>Benchmarks API <ArrowUpRight/></strong><span className="muted">Fetch benchmark results and metadata via the API</span></a>
 </section>
 <Choices kind="chips" label="Benchmark category" items={['All',...suites.map(s=>s.name)]} value={category} onChange={setCategory}/>
 {suites.filter(s=>category==='All'||s.name===category).map(({name,icon:Icon,summary,benchmarks})=>
 <section className="stack g12 suite" key={name}>
 <div className="stack g4"><h2 className="row"><Icon/>{name}</h2><p className="muted">{summary}</p></div>
 <div className="panel">
 <div className="benchmark-row benchmark-head muted"><span>Benchmark</span><span>Quality</span><span>Value</span><span>Speed</span></div>
 {benchmarks.map(test=>{
 const [label,description]=test
 const ranked=results(test)
 const best=[ranked[0],ranked.toSorted((a,b)=>a.cost.localeCompare(b.cost))[0],ranked.toSorted((a,b)=>parseFloat(a.speed)-parseFloat(b.speed))[0]]
 return <button key={label} className="benchmark-row" onClick={()=>setSelected(test)}>
 <span className="stack g4"><strong>{label}</strong><span className="muted">{description}</span><small>{ranked.length} models · Last run Dec 21, 2026</small></span>
 {best.map(({m,quality,cost,speed},i)=><span className="stack g4" key={i}><b>{[quality,cost,speed][i]}</b><span className="row muted"><Brand name={owner(m)} size={18}/><span className="truncate">{shortName(m)}</span></span></span>)}
 </button>
 })}
 </div></section>)}
 <Modal title={selected?.[0]??'Benchmark'} open={!!selected} onOpenChange={()=>setSelected(null)} className="benchmark-modal">
 {selected&&<div className="pad stack g16"><p>{selected[1]}</p><div className="table-wrap">
 <table><thead><tr><th>Model</th><th>Quality</th><th>Value</th><th>Speed</th></tr></thead><tbody>
 {results(selected).map(({m,quality,cost,speed})=><tr key={m.id}><td><Link to={modelPath(m)}>{shortName(m)}</Link></td><td>{quality}</td><td>{cost}</td><td>{speed}</td></tr>)}</tbody></table>
 </div><small className="demo">Local evaluation examples</small><Action to={compareLink(candidates(selected).slice(0,3))}>Compare models</Action></div>}</Modal>
 </div>
}

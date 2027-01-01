import {useState} from 'react'
import {useParamsState,usePagination,selected,option} from '../components/catalogState'
import {ArrowDownWideNarrow,Layers,Pin,GitCompareArrows,Box,Clock,Files,GitBranch,Shapes,SlidersHorizontal,Tags,ScrollText,Coins,MessageSquare,Globe,Database,ShieldCheck,ChartNoAxesCombined,PlugZap,ArrowRightLeft} from 'lucide-react'
import {CheckRow,Empty,Dropdown,Button,Action,SearchField,Sections} from '../ui/controls'
import {CatalogLayout,DisplayMode,ModalityTabs} from '../components/CatalogLayout'
import {ModelCard,ModelTable,PageControls} from '../components/Models'
import {usePreferences} from '../components/preferences'
import {models,match,hasMode,tagsFor,owner,sample,categories,modalities,type Model} from '../data/catalog'
import {Brand} from '../components/Brand'
import type {LucideIcon} from 'lucide-react'

type Rule={label:string;key:string;icon:LucideIcon;options:string[];test:(model:Model,option:string)=>boolean}
const priceOptions=['Free','Under $1','Under $5','$5 or more']
const variants=['All variants','Base models','Variants only','Free']
function priceMatches(n:number, band:string){
 if(n<0)return false
 switch(band){
 case 'Free':return n===0
 case 'Under $1':return n<1
 case 'Under $5':return n<5
 default:return n>=5
 }
}
const contextBands=['Up to 32K','32K – 128K','128K – 1M','1M+']
const series=[...new Set(models.map(owner))].sort()
const rules:Rule[]=[
 {label:'Input modalities',key:'input',icon:Files,options:['Text','Image','File','Audio','Video'],test:(m,s)=>m.input.includes(s.toLowerCase())},
 {label:'Discounted',key:'discount',icon:Tags,options:['Free variants','Batch pricing'],test:(m,s)=>s==='Batch pricing'?m.id.includes('batch'):m.id.includes(':free')},
 {label:'Context length',key:'context',icon:ScrollText,options:contextBands,test:(m,s)=>!!m.context&&contextBands[m.context<=32768?0:m.context<=131072?1:m.context<1e6?2:3]===s},
 {label:'Prompt pricing',key:'prompt',icon:Coins,options:priceOptions,test:(m,s)=>priceMatches(m.prompt,s)},
 {label:'Series',key:'series',icon:GitBranch,options:series,test:(m,s)=>owner(m)===s},
 {label:'Categories',key:'category',icon:Shapes,options:categories,test:(m,s)=>tagsFor(m).some(t=>t.label===s)},
 {label:'Supported parameters',key:'parameter',icon:SlidersHorizontal,options:['tools','reasoning','structured_outputs','response_format','temperature','top_p','seed','stop'],test:(m,s)=>m.parameters.includes(s)},
 {label:'Open weights',key:'weights',icon:Box,options:['Open','Closed'],test:(m,s)=>m.open===(s==='Open')},
 {label:'Zero data retention',key:'retention',icon:ShieldCheck,options:['Available (demo)'],test:m=>sample(m.id)%3!==0},
 {label:'In-region routing',key:'region',icon:Globe,options:['US (demo)','EU (demo)'],test:(m,s)=>sample(m.id,1)%2===(s.startsWith('US')?1:0)},
 {label:'Output pricing',key:'completion',icon:Coins,options:priceOptions,test:(m,s)=>priceMatches(m.completion,s)},
 {label:'Model age',key:'age',icon:Clock,options:['Past month','Past 6 months','Past year'],test:(m,s)=>Date.parse(models[0].created)-Date.parse(m.created)<(s==='Past month'?31:s==='Past year'?365:183)*86400000},
 {label:'Tool calling',key:'tools',icon:PlugZap,options:['Supported'],test:m=>m.parameters.includes('tools')},
 {label:'Throughput',key:'speed',icon:ChartNoAxesCombined,options:['Fast (demo)','Standard (demo)'],test:(m,s)=>(sample(m.id)>50)===s.startsWith('Fast')},
 {label:'File inputs',key:'files',icon:Database,options:['Accepts files'],test:m=>m.input.includes('file')},
 {label:'Reasoning',key:'reason',icon:MessageSquare,options:['Reasoning models'],test:m=>m.parameters.includes('reasoning')},
 {label:'Multimodal',key:'multi',icon:ArrowRightLeft,options:['Multiple inputs'],test:m=>m.input.length>1},
]
const sorters:Record<string,(a:Model,b:Model)=>number>={
 'Most Popular':(a,b)=>sample(b.id,3)-sample(a.id,3),
 Newest:(a,b)=>b.created.localeCompare(a.created),
 Oldest:(a,b)=>a.created.localeCompare(b.created),
 'Context: High to Low':(a,b)=>b.context-a.context,
 'Lowest input price':(a,b)=>cost(a.prompt)-cost(b.prompt),
 'Lowest output price':(a,b)=>cost(a.completion)-cost(b.completion),
 'Context: Low to High':(a,b)=>a.context-b.context,
 'Pricing: Low to High':(a,b)=>cost(a.prompt+a.completion)-cost(b.prompt+b.completion),
 'Pricing: High to Low':(a,b)=>b.prompt+b.completion-a.prompt-a.completion,
 'Throughput: High to Low':(a,b)=>sample(b.id)-sample(a.id),
 'Throughput: Low to High':(a,b)=>sample(a.id)-sample(b.id),
 'Name: A to Z':(a,b)=>a.name.localeCompare(b.name),
}
function cost(value:number){return value<0?Infinity:value}
function Filters(){
 const {params,toggle,reset}=useParamsState()
 const [query,setQuery]=useState('')
 const activeKeys=rules.filter(rule=>params.has(rule.key)).map(rule=>rule.label)
 return <>
 {activeKeys.length>0&&<Button variant="text" onClick={reset}>Clear all filters</Button>}
 <Sections initial={['Input modalities',...activeKeys]} groups={rules.map(({label,key,icon,options})=>{
 const values=selected(params,key)
 return {label,icon,active:!!values.length,content:<>
 {key==='series'&&<SearchField value={query} onChange={setQuery} placeholder="Search series..."/>}
 <div className="choices-scroll">{options.filter(s=>key!=='series'||match(s,query)).map(s=><CheckRow label={s} key={s} checked={values.includes(s)} onChange={()=>toggle(key,s)}/>)}</div></>}
 })}/>
 </>
}
export default function Catalog(){
 const {params,set,reset}=useParamsState()
 const {pins}=usePreferences()
 const query=params.get('q')??''
 const mode=option(params,'mode',['All',...modalities])
 const pinned=params.has('pinned')
 const view=option(params,'view',['List','Table'])
 const variant=option(params,'variant',variants)
 const order=option(params,'sort',Object.keys(sorters),'Newest')
 const active=rules.filter(rule=>params.has(rule.key)).map(rule=>({rule,values:selected(params,rule.key)}))
 const hits=models.filter(m=>(
 (!pinned||pins.includes(m.id))&&
 (!query||match(m.name+' '+m.id,query))&&hasMode(m,mode)&&
 (variant==='All variants'||(variant==='Free'?m.id.includes(':free'):variant==='Base models'?!m.id.includes(':'):m.id.includes(':')))&&
 active.every(({rule,values})=>values.some(v=>rule.test(m,v)))
 )).sort(sorters[order]??sorters.Newest)
 const {current,pagination}=usePagination(hits)
 const sort=(v:string)=>set('sort',v==='Newest'?'':v)
 return <CatalogLayout filters={<Filters/>} header={<>
 <h1>Models</h1>
 <div className="row"><Action to="/compare"><GitCompareArrows/>Compare</Action><Action to="/discover">Discover Models<Brand name="anthropic" size={20}/></Action></div>
 </>} tools={<>
 <SearchField value={query} onChange={v=>set('q',v)}/>
 <Dropdown value={order} label="Sort models" items={Object.keys(sorters)} onChange={sort} icon={ArrowDownWideNarrow} className="order-select"/>
 <Dropdown value={variant} label="Model variants" items={variants} onChange={v=>set('variant',v==='All variants'?'':v)} icon={Layers} className="variant-select"/>
 <Button className="pin-filter" aria-pressed={pinned} aria-label="Pinned" onClick={()=>set('pinned',pinned?'':'1')}><Pin/><span>Pinned</span></Button>
 <DisplayMode value={view} onChange={v=>set('view',v==='List'?'':v)}/>
 </>}>
 <div className="catalog-tabs"><ModalityTabs withCounts value={mode} onChange={v=>set('mode',v==='All'?'':v)}/></div>
 <div className="catalog-results">
 {params.size>0&&<div className="spread muted result-count"><span role="status">{hits.length} of {models.length} models</span><Button variant="text" onClick={reset}>Reset</Button></div>}
 {!current.length?<Empty title={pinned?'No pinned models found':'No models found'}><Button onClick={reset}>Clear filters</Button></Empty>:
 view==='List'?<div className="stack">{current.map(m=><ModelCard model={m} key={m.id}/>)}</div>:<ModelTable items={current} onSort={sort}/>}
 <PageControls {...pagination}/>
 <p className="demo catalog-note">Local catalog snapshot · Usage, rankings and routing flags are illustrative.</p>
 </div>
 </CatalogLayout>
}

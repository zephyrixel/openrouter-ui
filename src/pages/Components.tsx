import {useState} from 'react'
import {Bell,Boxes,Check,CircleDollarSign,Command,ExternalLink,GitCompareArrows,Layers,Palette,PanelTop,Pin,Search,Table2,TextCursorInput} from 'lucide-react'
import {toast} from 'sonner'
import {Action,Button,CheckRow,Choices,CopyButton,Dropdown,Empty,Modal,SearchField,Sections,Tip} from '../ui/controls'
import { usePreview } from '../ui/usePreview'
import {PageHeading,ChapterLayout,ChapterTitle,anchor,type Chapter} from '../components/PageParts'
import {ThemeButton} from '../components/Shell'
import {usePreferences} from '../components/preferences'
import {Brand,Formats,ModelName} from '../components/Brand'
import {ModelCard,ModelTable} from '../components/Models'
import {SearchDialog} from '../components/Search'
import {CostCalculator} from '../components/CostCalculator'
import {compareLink,flagship,match,owner,preset} from '../data/catalog'
import './components.css'

const chapters:Chapter[]=[
 ['Appearance',Palette],['Actions',PanelTop],['Inputs',TextCursorInput],['Overlays',Layers],
 ['Model cards',Boxes],['Data table',Table2],['Pinned models',Pin],['Cost estimator',CircleDollarSign]
]
const colors=['bg','surface','text','muted','accent','tint','green','red']
const variants=['primary','outline','soft','ghost','text'] as const
const illustrations=[preset('openai/gpt-4o'),...flagship]
function Appearance(){
 return <><div className="grid four">{colors.map(name=>
 <div className="panel swatch" key={name}><div style={{background:'var(--'+name+')'}}/><div className="spread"><code>--{name}</code><CopyButton value={'var(--'+name+')'} label={'Copy '+name+' variable'}/></div></div>)}</div>
 <div className="stack panel pad"><h2>Plus Jakarta Sans</h2><p>Interface text · Regular and semibold · 14px</p><code>Geist Mono · {flagship[0].id}</code></div></>
}
function Actions(){
 return <><div className="line g16">{variants.map(variant=><Button key={variant} variant={variant} onClick={()=>toast.success(variant+' button selected')}>{variant}</Button>)}</div>
 <div className="line g16"><Button size="sm" onClick={()=>toast.info('Small button')}>Small</Button><Button disabled>Disabled</Button><Action size="lg" to="/models">Browse models <ExternalLink/></Action>
 <Tip label="Show a notification"><Button size="icon" aria-label="Notification" onClick={()=>toast('Example notification')}><Bell/></Button></Tip></div></>
}
function Inputs(){
 const [query,setQuery]=useState('')
 const [sort,setSort]=useState('Name')
 const [available,setAvailable]=useState(false)
 const [mode,setMode]=useState('All')
 const hits=illustrations.filter(m=>match(m.name,query)&&(!available||m.input.includes('image'))&&(mode==='All'||m.input.includes(mode.toLowerCase())))
 .sort((a,b)=>sort==='Name'?a.name.localeCompare(b.name):b.context-a.context)
 return <div className="panel pad stack g16">
 <div className="line g12"><SearchField placeholder="Filter examples..." value={query} onChange={setQuery}/>
 <Dropdown items={['Name','Context']} value={sort} onChange={setSort} label="Order by"/>
 <CheckRow label="Accepts images" checked={available} onChange={setAvailable}/></div>
 <Choices kind="chips" items={['All','Audio','File','Video']} label="Input type" value={mode} onChange={setMode}/>
 {hits.length?<div className="stack g12">{hits.map(m=><div className="spread" key={m.id}><ModelName model={m}/><Formats model={m}/></div>)}</div>:<Empty title="No matching examples"><Button onClick={()=>{setAvailable(false);setQuery('');setMode('All')}}>Clear filters</Button></Empty>}
 </div>
}
function Overlays(){
 const {selection,show,dialog}=usePreview<'modal' | 'drawer'>()
 const {search}=usePreferences()
 return <><div className="line"><Button onClick={()=>show('modal')}>Open dialog</Button><Button onClick={()=>show('drawer')}>Open drawer</Button><Button onClick={search}><Search/>Search <kbd><Command/> K</kbd></Button></div>
 <Modal title="Preview" {...dialog} className={selection==='drawer'?'drawer':''}>
 <div className="stack pad g16"><p>Press Escape or choose Close to return to the page.</p><Button variant="primary" onClick={()=>dialog.onOpenChange(false)}><Check/>Close preview</Button></div></Modal>
 <Sections groups={[{label:'Keyboard shortcuts',content:<p>Use Ctrl / ⌘ K to search. Use the arrow keys to move and Enter to select. Escape returns to the previous control.</p>},{label:'Data sources',content:<p>Prices and model capabilities are from a local catalog snapshot. Usage charts and provider metrics are examples.</p>}]}/></>
}

function Pinned(){
 const {pins,togglePin}=usePreferences()
 const [choose,setChoose]=useState(false)
 const items=pins.map(preset)
 return <>
 <div className="line">
 <Button onClick={()=>setChoose(true)}><Pin/>Pin a model</Button>
 {items.length>1&&<Action to={compareLink(items.slice(0,4))}><GitCompareArrows/>Compare {items.length>4?'first four':'pinned'}</Action>}
 <Action to="/models?pinned=1">View pinned ({items.length})</Action></div>
 {items.length?<ModelTable items={items}/>:<Empty title="No pinned models"><p>Pin a model from the catalog or choose one above.</p></Empty>}
 <SearchDialog open={choose} exclude={pins} onClose={()=>setChoose(false)} onPick={m=>togglePin(m.id)} title="Pin a model"/>
 </>
}

export default function Components(){
 const [model,choose]=useState(illustrations[0])
 const content=[
 <Appearance/>,<Actions/>,<Inputs/>,<Overlays/>,
 <><div className="line">{illustrations.map(m=><Brand key={m.id} name={owner(m)} size={36}/>)}</div><ModelCard model={illustrations[0]}/></>,
 <ModelTable items={illustrations}/>,<Pinned/>,<CostCalculator model={model} choose={choose}/>
 ]
 return <div className="wrap page stack g32 components-page">
 <PageHeading title="Components" description="Interactive examples of the controls, model views and local tools used throughout this UI study."><ThemeButton/></PageHeading>
 <ChapterLayout chapters={chapters}>{chapters.map((chapter,i)=>
 <section className="stack g16" id={anchor(chapter[0])} key={chapter[0]}><ChapterTitle chapter={chapter}/>{content[i]}</section>)}</ChapterLayout>
 </div>
}

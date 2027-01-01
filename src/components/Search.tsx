import {useState,useRef,type KeyboardEvent} from 'react'
import {useNavigate} from 'react-router'
import {ArrowRight,FileText,Search,CornerDownLeft} from 'lucide-react'
import {findModels,modelPath,owner,providers,match,type Model} from '../data/catalog'
import {Button,Modal,Empty} from '../ui/controls'
import {Brand} from './Brand'

const pageNames=['Models','Providers','Rankings','Compare','Discover','Chat','Pricing','Apps','Benchmarks','Collections','Components','About','Blog','Docs']
interface Hit{label:string;kind:string;to?:string;brand?:string;model?:Model}

export function SearchDialog({open,onClose,onPick,exclude=[],title='Select a model'}:{
 open:boolean;onClose:()=>void;onPick?:(m:Model)=>void;exclude?:string[];title?:string
}){
 const [query,setQuery]=useState('')
 const [selected,setSelected]=useState(0)
 const navigate=useNavigate()
 const resultsRef=useRef<HTMLDivElement>(null)
 const picker=!!onPick
 const hits:Hit[]=[]
 if(query.trim()||picker){
 if(!picker){
 for(const p of pageNames.filter(s=>match(s,query)))hits.push({label:p,kind:'Page',to:'/'+p.toLowerCase()})
 for(const p of providers.filter(p=>match(p.name,query)).slice(0,3))hits.push({label:p.name,kind:'Provider',to:'/providers/'+p.slug,brand:p.slug})
 }
 for(const m of findModels(query).filter(m=>!exclude.includes(m.id)).slice(0,60))hits.push({model:m,label:m.name,to:modelPath(m),kind:'Model',brand:owner(m)})
 }
 function close(){setQuery('');setSelected(0);onClose()}
 function choose(hit:Hit){
 if(onPick&&hit.model)onPick(hit.model)
 else if(hit.to)navigate(hit.to)
 close()
 }
 function keydown(e:KeyboardEvent){
 if(e.nativeEvent.isComposing||!hits.length)return
 if(e.key==='Enter'&&hits[selected]){e.preventDefault();choose(hits[selected])}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
 e.preventDefault()
 const next=(selected+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length
 setSelected(next)
 resultsRef.current?.children[next]?.scrollIntoView({block:'nearest'})
 }
 }
 return <Modal open={open} onOpenChange={v=>{if(!v)close()}} title={picker?title:'Search'} hideHeader className="palette">
 <div className="palette-input"><Search/><input autoFocus role="combobox" aria-expanded aria-label={picker?title:'Global search'} aria-controls="suggestions" aria-activedescendant={hits[selected]?'hit-'+selected:undefined}
 placeholder={picker?title+'...':'Search models, providers, pages, docs...'} value={query} onKeyDown={keydown} onChange={e=>{setQuery(e.target.value);setSelected(0);resultsRef.current?.scrollTo(0,0)}}/>
 <Button aria-label="Close search" variant="ghost" onClick={close}><kbd>esc</kbd></Button></div>
 <div ref={resultsRef} id="suggestions" role="listbox" aria-label="Suggestions" className="suggestions">
 {hits.map((hit,i)=><button role="option" type="button" aria-selected={i===selected} id={'hit-'+i} key={hit.kind+hit.to} tabIndex={-1} onMouseMove={()=>setSelected(i)} onClick={()=>choose(hit)}>
 {hit.brand?<Brand name={hit.brand} size={22}/>:<FileText/>}<span className="truncate grow">{hit.label}</span><small>{hit.kind}</small>{i===selected?<CornerDownLeft/>:<ArrowRight/>}</button>)}
 {!hits.length&&(!query.trim()&&!picker?<p>Start typing to search models, providers, pages, and docs.</p>:<Empty title="No results found"><p>Try a different search.</p></Empty>)}
 </div>
 <div className="palette-footer spread"><div className="row"><kbd>↑</kbd><kbd>↓</kbd> Navigate <kbd>↵</kbd> Select</div><span className="row g4"><kbd>⌘</kbd><kbd>K</kbd></span></div>
 </Modal>
}

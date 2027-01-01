import clsx from 'clsx'
import styles from './chat.module.css'
import layout from '../styles/layout.module.css'
import { CopyButton } from '../components/CopyButton'
import {useEffect,useRef,useState,type KeyboardEvent} from 'react'
import {Link,useSearchParams} from 'react-router'
import {ArrowUp,ChevronDown,GitCompareArrows,Info,MessageCircle,PanelLeft,Plus,RotateCcw,SlidersHorizontal,Square,SquarePen,Trash2,X} from 'lucide-react'
import {Action,Button,CheckRow,Empty,Modal,SearchField,Tip} from '../ui'
import {Brand} from '../components/Brand'
import {SearchDialog} from '../components/Search'
import {byId,compareLink,lengthLabel,match,modelPath,owner,preset,pricePair,shortName,type Model} from '../data/catalog'

type Turn={message:string;models:Model[];status:'pending'|'stopped'|'done'}
type Thread={id:number;turns:Turn[];models:Model[];draft:string}
const starters=['Explain how a rainbow forms','Help me pick a model for coding','Compare the cost of these models','How much context can I use?']
function thread(id:number,models:Model[]):Thread{
 return {id,turns:[],models,draft:''}
}
function title(item:Thread){return item.turns[0]?.message??'New chat'}

function example(m:Model,message:string){
 if(/rainbow/i.test(message))return 'Sunlight bends as it enters a raindrop. Different colors bend by slightly different amounts. The light reflects inside the drop and bends again on the way out, spreading the colors into an arc.'
 if(/cost|price/i.test(message))return 'The catalog lists '+shortName(m)+' at '+pricePair(m)+' for input and output. You can open the model page to estimate the cost of a text workload.'
 if(/context/i.test(message))return m.context?'The context window for '+shortName(m)+' is '+lengthLabel(m.context)+' tokens. Allow room for both your prompt and the response.':'This listing does not specify a fixed context window.'
 if(/cod(e|ing)/i.test(message))return 'For a coding workflow, compare context length, tool support and price on a representative task. '+shortName(m)+(m.parameters.includes('tools')?' lists tool calling among its supported parameters.':' does not list tool calling in this snapshot.')
 return 'This local preview shows how a response from '+shortName(m)+' would appear. Try asking about context length or pricing to see the values in the catalog.'
}

function Transcript({turns,retry}:{turns:Turn[];retry:()=>void}){
 const viewport=useRef<HTMLDivElement>(null)
 useEffect(()=>{
 const el=viewport.current
 if(el)el.scrollTop=el.scrollHeight
 },[turns])
 return <div className={styles.transcript} ref={viewport} role="log" aria-label="Conversation">
 <div className={clsx(layout.stack, layout.g24)}>{turns.map(({message,models,status},i)=>
 <div key={i} className={clsx(layout.stack, layout.g16)}>
 <p className={styles.bubble}>{message}</p>
 {status==='pending'?<p role="status" className={layout.muted}>Preparing local preview…</p>:status==='stopped'?<p className={layout.muted}>Response stopped</p>:
 <div className={clsx(styles.replies,layout.grid,models.length>1?layout.two:styles.single)}>{models.map(m=>{
 const body=example(m,message)
 return <article key={m.id} className={clsx(layout.panel, layout.pad, layout.stack, layout.g12)}><div className={layout.spread}>
 <Link to={modelPath(m)} className={layout.row}><Brand name={owner(m)} size={22}/><strong className={layout.truncate}>{shortName(m)}</strong></Link>
 <CopyButton label="Copy response" value={body}/></div>
 <p>{body}</p><small className={layout.demo}>Local example</small></article>
 })}</div>}
 {i===turns.length-1&&status!=='pending'&&<div><Button size="sm" variant="ghost" onClick={retry}><RotateCcw/>Retry</Button></div>}
 </div>)}</div></div>
}

export default function Chat(){
 const [params]=useSearchParams()
 const [history,setHistory]=useState<Thread[]>(()=>{
 const models=[...new Set(params.get('models')?.split(','))].flatMap(id=>byId.get(id)??[]).slice(0,4)
 return [thread(0,models.length?models:[preset('openrouter/auto')])]
 })
 const [current,setCurrent]=useState(0)
 const nextId=useRef(1)
 const chat=history.find(t=>t.id===current)!
 const [query,setQuery]=useState('')
 const [panel,setPanel]=useState<'settings'|'about'|'delete'|'history'|null>(null)
 const [sidebar,setSidebar]=useState(true)
 const [slot,setSlot]=useState<number|null>(null)
 const [enter,setEnter]=useState(true)
 const input=useRef<HTMLTextAreaElement>(null)
 const busy=chat.turns.at(-1)?.status==='pending'
 function update(patch:Partial<Thread>){
 setHistory(items=>items.map(t=>t.id===current?{...t,...patch}:t))
 }
 function setResult(status:Turn['status']){
 update({turns:chat.turns.map((t,i)=>i===chat.turns.length-1?{...t,status}:t)})
 }
 useEffect(()=>{
 if(!busy)return
 const timer=window.setTimeout(()=>{
 setHistory(threads=>threads.map(t=>t.id===current?{...t,turns:t.turns.map(turn=>turn.status==='pending'?{...turn,status:'done'}:turn)}:t))
 },650)
 return ()=>window.clearTimeout(timer)
 },[current,busy])
 function select(id:number){
 setCurrent(id)
 setPanel(null)
 setQuery('')
 }
 function start(){
 if(!chat.turns.length&&!chat.draft){select(current);return}
 const next=thread(nextId.current++,chat.models)
 setHistory([next,...history])
 select(next.id)
 }
 function remove(){
 const remaining=history.filter(t=>t!==chat)
 if(!remaining.length)remaining.push(thread(nextId.current++,chat.models))
 setHistory(remaining)
 select(remaining[0].id)
 }
 function pick(m:Model){
 const models=chat.models.slice()
 models[slot??0]=m
 update({models})
 }
 function send(){
 if(!chat.draft.trim()||busy)return
 const turn:Turn={message:chat.draft.trim(),models:chat.models,status:'pending'}
 update({turns:[...chat.turns,turn],draft:''})
 input.current?.focus()
 }
 function onKeyDown(e:KeyboardEvent<HTMLTextAreaElement>){
 if(e.key==='Enter'&&!e.nativeEvent.isComposing&&!e.shiftKey&&(enter||e.metaKey||e.ctrlKey)){
 e.preventDefault()
 send()
 }
 }
 const filtered=history.filter(t=>match(title(t),query))
 const historyPane=<div className={clsx(styles.chatHistory, layout.stack)}>
 <div className={clsx(layout.spread, layout.desktop,styles.historyHeading)}><h3>Chat</h3><Button size="icon" aria-label="Collapse sidebar" variant="ghost" onClick={()=>setSidebar(false)}><PanelLeft/></Button></div>
 <Button onClick={start}><SquarePen/>New chat</Button>
 <SearchField placeholder="Search chats..." value={query} onChange={setQuery}/>
 <div className={clsx(layout.rule,styles.historyRule)}/>
 <small className={layout.quiet}>This session</small>
 <div className={clsx(layout.grow, layout.stack, layout.g4, styles.historyList)}>{filtered.length?filtered.map(t=>
 <button className={clsx(layout.row, styles.chatEntry)} aria-label={'Open conversation '+title(t)} aria-current={t===chat?'true':undefined} key={t.id} onClick={()=>select(t.id)}><MessageCircle/><span className={layout.truncate}>{title(t)}</span></button>):<Empty title="No chats found"/>}</div>
 <Button variant="ghost" onClick={()=>setPanel('about')}><Info/>About the playground</Button>
 </div>
 return <div className={styles.chatPage}>
 {sidebar&&<aside className={layout.desktop}>{historyPane}</aside>}
 <div className={styles.chatMain}>
 <div className={clsx(layout.spread, styles.chatTools)}>
 <div className={clsx(layout.row, layout.grow,styles.modelTools)}>
 <Button size="icon" variant="ghost" className={styles.chatHistoryTrigger} aria-label="Chat history" aria-haspopup="dialog" onClick={()=>setPanel('history')}><PanelLeft/></Button>
 {!sidebar&&<Button size="icon" variant="ghost" className={styles.expandHistory} aria-label="Expand sidebar" onClick={()=>setSidebar(true)}><PanelLeft/></Button>}
 <div className={clsx(layout.row, styles.selectedModels)}>{chat.models.map((m,i)=><div key={m.id} className={clsx(layout.row, layout.g4)}>
 <Button variant="ghost" onClick={()=>setSlot(i)} aria-label={'Replace '+m.name}><Brand name={owner(m)} size={20}/><span className={layout.truncate}>{shortName(m)}</span><ChevronDown/></Button>
 {chat.models.length>1&&<Button size="icon" variant="ghost" onClick={()=>update({models:chat.models.filter(other=>other!==m)})} aria-label={'Remove '+m.name}><X/></Button>}</div>)}</div>
 {chat.models.length<4&&<Tip label="Add model"><Button aria-label="Add model" size="icon" onClick={()=>setSlot(chat.models.length)}><Plus/></Button></Tip>}
 </div>
 <div className={clsx(layout.row, layout.g4)}>
 {chat.models.length>1&&<Action as={Link} aria-label="Compare selected models" size="icon" to={compareLink(chat.models)}><GitCompareArrows/></Action>}
 <Button size="icon" variant="ghost" aria-label="Chat settings" onClick={()=>setPanel('settings')}><SlidersHorizontal/></Button>
 <Button size="icon" variant="ghost" aria-label="Delete chat" onClick={()=>setPanel('delete')} disabled={!chat.turns.length&&!chat.draft}><Trash2/></Button>
 </div>
 </div>
 {chat.turns.length?<Transcript turns={chat.turns} retry={()=>setResult('pending')}/>:<div className={clsx(styles.chatWelcome, layout.grow, layout.stack, layout.g16)}><Brand name="openrouter" size={48}/><h1>What can I help with?</h1><p className={layout.muted}>Select up to four models to compare local examples.</p></div>}
 <div className={styles.composer}>
 {!chat.turns.length&&<div className={styles.starters}>{starters.map(s=><button className={layout.panel} key={s} onClick={()=>{update({draft:s});input.current?.focus()}}>{s}</button>)}</div>}
 <div className={clsx(layout.panel, styles.chatInput, layout.stack, layout.g4)}>
 <textarea aria-label="Message" ref={input} placeholder="Send a message..." value={chat.draft} onKeyDown={onKeyDown} onChange={e=>update({draft:e.target.value})} rows={1}/>
 <div className={layout.spread}><Button variant="ghost" aria-label="Playground info" onClick={()=>setPanel('about')}><Info/>Local preview</Button>
 {busy?<Button aria-label="Stop response" variant="primary" size="icon" onClick={()=>setResult('stopped')}><Square/></Button>:<Button aria-label="Send message" size="icon" variant="primary" disabled={!chat.draft.trim()} onClick={send}><ArrowUp/></Button>}</div>
 </div>
 <p className={layout.demo}>Simulated replies · Messages stay in this tab until you leave this page.</p></div>
 </div>
 <Modal open={panel==='history'} onOpenChange={()=>setPanel(null)} title="Chat history" closeAt={1024} variant="drawer">{historyPane}</Modal>
 <Modal open={panel==='delete'} onOpenChange={()=>setPanel(null)} title="Delete chat?"><div className={clsx(layout.pad, layout.stack, layout.g16)}><p>Remove this conversation from the current session?</p><div className={layout.line}><Button onClick={()=>setPanel(null)}>Cancel</Button><Button variant="primary" onClick={remove}>Delete</Button></div></div></Modal>
 <Modal open={panel==='settings'} onOpenChange={()=>setPanel(null)} title="Chat settings"><div className={clsx(layout.pad, layout.stack)}>
 <CheckRow label="Send with Enter" checked={enter} onChange={setEnter}/><p className={layout.muted}>Use Shift + Enter for a new line, or Ctrl / ⌘ + Enter to send.</p>
 </div></Modal>
 <Modal open={panel==='about'} onOpenChange={()=>setPanel(null)} title="About the chat playground"><div className={clsx(layout.pad, layout.stack, layout.g16)}><p>Choose one or more models and enter a prompt to try the comparison interface. Responses here are local examples. Leaving this page clears your chats.</p><div className={layout.line}><Action as={Link} to="/models">Browse all models</Action><Action as={Link} to="/rankings">Model rankings</Action></div></div></Modal>
 <SearchDialog open={slot!==null} onClose={()=>setSlot(null)} onPick={pick} exclude={chat.models.map(m=>m.id)}/>
 </div>
}

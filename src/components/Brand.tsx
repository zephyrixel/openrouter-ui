import {owner,type Model} from '../data/catalog'
import {Tip,Button} from '../ui/controls'
import {usePreferences} from './preferences'
import {Pin,PinOff,ArrowRight,AudioLines,Image,FileText,Type,Video,Waypoints,ScanSearch,GitFork,AudioWaveform, type LucideIcon} from 'lucide-react'

const marks=import.meta.glob<string>('../assets/marks/*.svg',{query:'?url',import:'default',eager:true})

const aliases:Record<string,string>={mistralai:'mistral','meta-llama':'meta','x-ai':'xai','google-vertex-ai':'google-vertex','google-ai-studio':'google',moonshot:'moonshotai'}
export function Brand({name,size=26}:{name:string;size?:number}){
 const key=name.toLowerCase().replaceAll(' ','-')
 const mark=aliases[key]??key
 const src=mark==='openrouter'?'/favicon.svg':marks['../assets/marks/'+mark+'.svg']
 return <span className="inline-mark" style={{width:size,height:size}} aria-hidden="true">
 {src?<img src={src} alt="" width={size} height={size} loading="lazy"/>:name[0]?.toUpperCase()}</span>
}
export const modeIcons:Record<string,LucideIcon>={text:Type,routers:Waypoints,image:Image,file:FileText,video:Video,audio:AudioLines,transcription:AudioWaveform,speech:AudioLines,decisions:GitFork,retrieval:ScanSearch,embeddings:ScanSearch,rerank:ScanSearch}
export function Formats({model}:{model:Model}){
 const render=(type:string)=><Tip key={type} label={type}><span className={`format format-${type}`}>{icon(type)}</span></Tip>
 return <span className="row g4 formats" aria-label={model.input.join(', ')+' to '+model.output.join(', ')}>{model.input.map(render)}<ArrowRight/>{model.output.map(render)}</span>
}
function icon(type:string){const Icon=modeIcons[type];return <Icon/>}
export function PinButton({model}:{model:Model}){
 const {pins,togglePin}=usePreferences()
 const pinned=pins.includes(model.id)
 const label=pinned?'Unpin model':'Pin model'
 return <Tip label={label}><Button size="icon" variant="ghost" aria-label={label} aria-pressed={pinned} onClick={()=>togglePin(model.id)}>{pinned?<PinOff/>:<Pin/>}</Button></Tip>
}
export function ModelName({model}:{model:Model}){
 return <span className="row"><Brand name={owner(model)}/><span className="truncate">{model.name}</span></span>
}

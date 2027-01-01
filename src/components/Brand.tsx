import clsx from 'clsx'
import catalogStyles from '../styles/catalog.module.css'
import layout from '../styles/layout.module.css'
import {owner,shortName,type Model} from '../data/catalog'
import {Tip,Button} from '../ui'
import {usePreferences} from './preferences'
import {Pin,ArrowRight,AudioLines,Image,FileText,Type,Video,Waypoints,ScanSearch,GitFork,AudioWaveform, type LucideIcon} from 'lucide-react'

const marks=import.meta.glob<string>('../assets/marks/*.svg',{query:'?url',import:'default',eager:true})

const aliases:Record<string,string>={mistralai:'mistral','meta-llama':'meta','x-ai':'xai','google-vertex-ai':'google-vertex','google-ai-studio':'google',moonshot:'moonshotai'}
export function Brand({name,size=26}:{name:string;size?:number}){
 const key=name.toLowerCase().replaceAll(' ','-')
 const mark=aliases[key]??key
 const src=mark==='openrouter'?'/favicon.svg':marks['../assets/marks/'+mark+'.svg']
 return <span data-slot="brand" className={layout.inlineMark} style={{width:size,height:size}} aria-hidden="true">
 {src?<img src={src} alt="" width={size} height={size} loading="lazy"/>:name[0]?.toUpperCase()}</span>
}
export const modeIcons:Record<string,LucideIcon>={text:Type,routers:Waypoints,image:Image,file:FileText,video:Video,audio:AudioLines,transcription:AudioWaveform,speech:AudioLines,decisions:GitFork,retrieval:ScanSearch,embeddings:ScanSearch,rerank:ScanSearch}
const formatClasses: Record<string, string> = {
  image: catalogStyles.formatImage,
  decisions: catalogStyles.formatDecisions,
  video: catalogStyles.formatVideo,
  file: catalogStyles.formatFile,
  audio: catalogStyles.formatAudio,
  speech: catalogStyles.formatSpeech,
  transcription: catalogStyles.formatTranscription,
}
export function Formats({model}:{model:Model}){
 const render=(type:string)=><Tip key={type} label={type}><span className={clsx(catalogStyles.format,formatClasses[type])}>{icon(type)}</span></Tip>
 return <span data-slot="formats" className={clsx(layout.row, layout.g4, catalogStyles.formats)} aria-label={model.input.join(', ')+' to '+model.output.join(', ')}>{model.input.map(render)}<ArrowRight/>{model.output.map(render)}</span>
}
function icon(type:string){const Icon=modeIcons[type];return <Icon/>}
export function PinButton({model}:{model:Model}){
 const {pins,togglePin}=usePreferences()
 const pinned=pins.includes(model.id)
 const label=pinned?'Unpin model':'Pin model'
 return <Tip label={label}><Button className={catalogStyles.pinButton} size="icon" variant="ghost" aria-label={label} aria-pressed={pinned} onClick={()=>togglePin(model.id)}><Pin/></Button></Tip>
}
export function ModelName({model}:{model:Model}){
 const title=shortName(model)
 const publisher=model.name.slice(0,model.name.length-title.length)
 return <span className={layout.row}><Brand name={owner(model)}/><span className={clsx(layout.truncate,catalogStyles.titleText)}>
   {publisher&&<span className={catalogStyles.publisher}>{publisher}</span>}{title}
 </span></span>
}

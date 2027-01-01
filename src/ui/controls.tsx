import {useEffect,useState,type ReactNode, type ComponentProps, type ReactElement} from 'react'
import {Link} from 'react-router'
import {Dialog} from '@base-ui/react/dialog'
import {Tooltip} from '@base-ui/react/tooltip'
import {Select} from '@base-ui/react/select'
import {Checkbox} from '@base-ui/react/checkbox'
import {Accordion} from '@base-ui/react/accordion'
import {Check,ChevronDown,ChevronsUpDown,Copy,Search,X, type LucideIcon} from 'lucide-react'
import {toast} from 'sonner'
import clsx from 'clsx'
import {revealSelection} from './revealSelection'

export type Variant = 'primary'|'outline'|'ghost'|'soft'|'text'
type Style = {variant?:Variant;size?:'icon'|'sm'|'md'|'lg';className?:string}
function buttonClass({variant='outline',size='md',className}:Style){
 return clsx('btn',variant,size,className)
}
export function Button({variant,size,className,type='button',...rest}:ComponentProps<'button'>&Style){
 return <button type={type} className={buttonClass({variant,size,className})} {...rest}/>
}
export function Action({variant,size,className,...rest}:ComponentProps<typeof Link>&Style){
 return <Link className={buttonClass({variant,size,className})} {...rest}/>
}
export function Tip({label,children}:{label:ReactNode;children:ReactElement}){
 return <Tooltip.Root><Tooltip.Trigger render={children}/><Tooltip.Portal><Tooltip.Positioner sideOffset={6} className="float"><Tooltip.Popup className="tip">{label}</Tooltip.Popup></Tooltip.Positioner></Tooltip.Portal></Tooltip.Root>
}
export function CopyButton({value,label='Copy to clipboard'}:{value:string;label?:string}){
 const [copied,setCopied]=useState(false)
 useEffect(()=>{
   if(!copied)return
   const reset=window.setTimeout(()=>setCopied(false),1500)
   return ()=>window.clearTimeout(reset)
 },[copied])
 async function copy(){
 try{await navigator.clipboard.writeText(value);setCopied(true);toast.success('Copied to clipboard')}
 catch {toast.error('Clipboard unavailable. Select the text to copy it.')}
 }
 return <Tip label={copied?'Copied':label}><Button size="icon" variant="ghost" aria-label={label} onClick={copy}>{copied?<Check/>:<Copy/>}</Button></Tip>
}
type ModalProps={open:boolean;onOpenChange:(open:boolean)=>void;title:string;children:ReactNode;className?:string;hideHeader?:boolean;closeAt?:number}
export function Modal({open,onOpenChange,title,children,className,hideHeader,closeAt}:ModalProps){
 // A drawer must release its focus trap when the permanent navigation takes over.
 useEffect(()=>{
   if(!open || !closeAt)return
   const wide=window.matchMedia('(min-width: '+closeAt+'px)')
   function closeOnResize(){
     if(wide.matches)onOpenChange(false)
   }
   wide.addEventListener('change',closeOnResize)
   return ()=>wide.removeEventListener('change',closeOnResize)
 },[open,closeAt,onOpenChange])
 return <Dialog.Root open={open} onOpenChange={onOpenChange}>
 <Dialog.Portal><Dialog.Backdrop className="backdrop"/><Dialog.Popup className={clsx("modal",className)}>
 <div className={hideHeader?'sr-only':'modal-header'}><Dialog.Title>{title}</Dialog.Title>
 {!hideHeader&&<Dialog.Close className="btn ghost icon" aria-label="Close"><X/></Dialog.Close>}</div>
 {children}</Dialog.Popup></Dialog.Portal></Dialog.Root>
}
export function SearchField({value,onChange,placeholder='Search models...',className}: {value:string;onChange:(v:string)=>void;placeholder?:string;className?:string}){
 return <div className={clsx('field',className)}><Search/><input aria-label={placeholder.replace(/\.\.\.$/,'')} value={value} placeholder={placeholder} onChange={e=>onChange(e.target.value)}/>
 {value&&<Button variant="ghost" size="icon" aria-label="Clear search" onClick={()=>onChange('')}><X/></Button>}</div>
}
export function Dropdown({label,value,onChange,items,icon:Icon,className}:{
 label:string;value:string;onChange:(v:string)=>void;items:readonly string[];icon?:LucideIcon;className?:string
}){
 return <Select.Root value={value} onValueChange={v=>{if(v!==null)onChange(v)}}><Select.Trigger aria-label={label} aria-description={value} className={clsx('select-trigger',className)}>{Icon&&<Icon/>}<Select.Value/><ChevronsUpDown/></Select.Trigger>
 <Select.Portal><Select.Positioner alignItemWithTrigger={false} align="start" sideOffset={5} className="float"><Select.Popup className="select-menu">
 {items.map(item=><Select.Item value={item} key={item} className="select-item"><Select.ItemText>{item}</Select.ItemText><Select.ItemIndicator><Check/></Select.ItemIndicator></Select.Item>)}
 </Select.Popup></Select.Positioner></Select.Portal></Select.Root>
}
export function CheckRow({label,checked,onChange,count}:{label:string;checked:boolean;onChange:(v:boolean)=>void;count?:number}){
 return <label className="check-row"><Checkbox.Root checked={checked} onCheckedChange={onChange} className="checkbox"><Checkbox.Indicator><Check/></Checkbox.Indicator></Checkbox.Root><span>{label}</span>{count!==undefined&&<small>{count}</small>}</label>
}
export type Group={label:string;icon?:LucideIcon;content:ReactNode;active?:boolean}
export function Sections({groups,initial=[],className}:{groups:Group[];initial?:string[];className?:string}){
 return <Accordion.Root multiple defaultValue={initial} className={clsx('sections',className)}>
 {groups.map(({label,content,icon:Icon,active})=><Accordion.Item key={label} value={label}>
 <Accordion.Header><Accordion.Trigger className={clsx('section-trigger',{active})}>{Icon&&<Icon/>}{label}<ChevronDown className="chev"/></Accordion.Trigger></Accordion.Header>
 <Accordion.Panel className="section-panel"><div>{content}</div></Accordion.Panel></Accordion.Item>)}</Accordion.Root>
}
type Option={label:string;icon?:LucideIcon;count?:number}
export function Choices({items,value,onChange,label,kind='segmented'}:{items:readonly (Option|string)[];value:string;onChange:(v:string)=>void;label:string;kind?:'segmented'|'tabs'|'chips'}){
 return <div className={kind} role="group" aria-label={label}>{items.map(item=>{
 const {label:name,icon:Icon,count}:Option=typeof item==='string'?{label:item}:item
 return <button type="button" key={name} ref={kind==='tabs'&&name===value?revealSelection:undefined} aria-pressed={name===value} aria-label={name} onClick={()=>onChange(name)}>{Icon&&<Icon/>}<span>{name}</span>{count!==undefined&&<span className="count">{count}</span>}</button>
 })}</div>
}
export function Empty({title,children}:{title:string;children?:ReactNode}){
 return <div className="empty"><Search/><h3>{title}</h3>{children}</div>
}

import {useEffect,useState,type ReactNode} from 'react'
import {Link,useLocation} from 'react-router'
import {ChevronRight,ArrowRight,type LucideIcon} from 'lucide-react'
import {Action,Empty} from '../ui/controls'
import {revealSelection} from '../ui/revealSelection'

export function NotFound({item='Page'}:{item?:string}){
 return <div className="wrap page"><Empty title={item+' not found'}><p>This page is unavailable in the local snapshot.</p><Action to="/models">Browse models <ArrowRight/></Action></Empty></div>
}
export function Breadcrumbs({items}:{items:[string,string?][]}){
 return <nav className="row crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link>{items.map(([label,href])=><span key={label} className="row"><ChevronRight/>{href?<Link to={href}>{label}</Link>:<span aria-current="page">{label}</span>}</span>)}</nav>
}
export function PageHeading({title,description,children}:{title:string;description?:ReactNode;children?:ReactNode}){
 return <div className="spread page-heading"><div className="stack g4"><h1>{title}</h1>{description&&<p className="muted">{description}</p>}</div>{children}</div>
}

export type Chapter=[string,LucideIcon]
export const anchor=(title:string)=>title.toLowerCase().replace(/[^a-z0-9]+/g,'-')
export function ChapterLayout({chapters,children}:{chapters:Chapter[];children:ReactNode}){
 const {search,hash}=useLocation()
 const [active,setActive]=useState('')
 useEffect(()=>{
 const sections=chapters.map(([label])=>document.getElementById(anchor(label))).filter(s=>s!==null)
 const target=sections.find(s=>s.id===hash.slice(1))
 function update(){
 const end=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-1
 // Short final sections can reach the end of the page before reaching the sticky header.
 const current=end
   ? target && target.getBoundingClientRect().top>=0 ? target : sections.at(-1)
   : sections.findLast(s=>s.getBoundingClientRect().top<225)
 setActive(current?.id??sections[0]?.id??'')
 }
 update()
 window.addEventListener('scroll',update,{passive:true})
 window.addEventListener('resize',update)
 return ()=>{
   window.removeEventListener('scroll',update)
   window.removeEventListener('resize',update)
 }
 },[chapters,hash])
 return <div className="chapters">
 <aside><nav aria-label="On this page">{chapters.map(([title,Icon])=>
 <Link key={title} className="row" ref={active===anchor(title)?revealSelection:undefined} aria-current={active===anchor(title)?'location':undefined} to={search+'#'+anchor(title)}><Icon/>{title}</Link>)}</nav></aside>
 <div className="chapter-content">{children}</div>
 </div>
}
export function ChapterTitle({chapter,description,children}:{chapter:Chapter;description?:ReactNode;children?:ReactNode}){
 const [label,Icon]=chapter
 return <div className="spread chapter-title"><div className="stack g4"><h2 className="row"><Icon/>{label}</h2>{description&&<p className="muted">{description}</p>}</div>{children}</div>
}

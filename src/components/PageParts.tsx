import clsx from 'clsx'
import layout from '../styles/layout.module.css'
import pages from '../styles/pages.module.css'
import {useEffect,useState,type ReactNode} from 'react'
import {Link,useLocation,useNavigate} from 'react-router'
import {ChevronRight,ArrowRight,type LucideIcon} from 'lucide-react'
import {Action,Dropdown,Empty} from '../ui'
import {revealSelection} from '../ui/revealSelection'

export function NotFound({item='Page'}:{item?:string}){
 return <div className={clsx(layout.wrap, layout.page)}><Empty title={item+' not found'}><p>This page is unavailable in the local snapshot.</p><Action as={Link} to="/models">Browse models <ArrowRight/></Action></Empty></div>
}
export function Breadcrumbs({items}:{items:[string,string?][]}){
 return <nav className={clsx(layout.row, pages.crumbs)} aria-label="Breadcrumb"><Link to="/">Home</Link>{items.map(([label,href])=><span key={label} className={layout.row}><ChevronRight/>{href?<Link to={href}>{label}</Link>:<span aria-current="page">{label}</span>}</span>)}</nav>
}
export function PageHeading({title,description,children}:{title:string;description?:ReactNode;children?:ReactNode}){
 return <div className={clsx(layout.spread, pages.pageHeading)}><div className={clsx(layout.stack, layout.g4)}><h1>{title}</h1>{description&&<p className={layout.muted}>{description}</p>}</div>{children}</div>
}

export type Chapter=[string,LucideIcon]
export const anchor=(title:string)=>title.toLowerCase().replace(/[^a-z0-9]+/g,'-')
export function ChapterLayout({chapters,children}:{chapters:Chapter[];children:ReactNode}){
 const {search,hash}=useLocation()
 const navigate=useNavigate()
 const items=chapters.map(([label,icon])=>({label,icon,value:anchor(label)}))
 const [active,setActive]=useState(items[0].value)
 useEffect(()=>{
 const sections=chapters.map(([label])=>document.getElementById(anchor(label))).filter(s=>s!==null)
 const target=sections.find(s=>s.id===hash.slice(1))
 function update(){
 const offset=sections.length ? parseFloat(getComputedStyle(sections[0]).scrollMarginTop) : 0
 const end=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-1
 // Short final sections can reach the end of the page before reaching the sticky header.
 const current=end
   ? target && target.getBoundingClientRect().top>=0 ? target : sections.at(-1)
   : sections.findLast(s=>s.getBoundingClientRect().top<=offset+1)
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
 return <div data-slot="chapters" className={pages.chapters}>
 <aside>
   <Dropdown className={clsx(layout.mobile,pages.chapterPicker)} label="On this page"
     items={items} value={active} icon={items.find(item=>item.value===active)?.icon}
     onChange={id=>navigate(search+'#'+id)}/>
   <nav className={layout.desktop} aria-label="On this page">
     {items.map(({label,icon:Icon,value})=>
       <Link key={value} className={layout.row} to={search+'#'+value}
         ref={active===value?revealSelection:undefined} aria-current={active===value?'location':undefined}>
         <Icon/>{label}
       </Link>)}
   </nav>
 </aside>
 <div data-slot="chapter-content" className={pages.chapterContent}>{children}</div>
 </div>
}
export function ChapterTitle({chapter,description,children}:{chapter:Chapter;description?:ReactNode;children?:ReactNode}){
 const [label,Icon]=chapter
 return <div data-slot="chapter-title" className={clsx(layout.spread, pages.chapterTitle)}><div className={clsx(layout.stack, layout.g4)}><h2 className={layout.row}><Icon/>{label}</h2>{description&&<p className={layout.muted}>{description}</p>}</div>{children}</div>
}

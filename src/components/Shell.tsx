import {useState,useEffect,type ReactNode} from 'react'
import {Link,NavLink,useLocation} from 'react-router'
import {Menu} from '@base-ui/react/menu'
import {ChevronDown,Search,ArrowRight,Menu as MenuIcon,X,ExternalLink,Sun,Moon,PanelTop,Layers,ChartColumn,BookOpen,Globe,Coins,MessageSquare,Palette,Users,Boxes,Compass,GitCompareArrows,Trophy,AppWindow, type LucideIcon} from 'lucide-react'
import {Toaster} from 'sonner'
import {Button,Modal} from '../ui/controls'
import {useAnnouncement,usePreferences} from './preferences'

type NavItem = [string,string,LucideIcon]
const modelPages:NavItem[]=[['Models','/models',Boxes],['Discover','/discover',Compass],['Compare','/compare',GitCompareArrows],['Providers','/providers',Layers],['Collections','/collections',BookOpen]]
const rankingPages:NavItem[]=[['Rankings','/rankings',ChartColumn],['Apps & agents','/apps',AppWindow],['Benchmarks','/benchmarks',Trophy]]
const extra:NavItem[]=[['Docs','/docs',BookOpen],['Chat','/chat',MessageSquare],['Pricing','/pricing',Coins],['About','/about',Globe],['Blog','/blog',BookOpen],['Components','/components',Palette]]
const official='https://openrouter.ai'
const ori:NavItem[]=[['Ori on OpenRouter',official+'/ori',ExternalLink],['Components','/components',PanelTop],['About','/about',Users]]
const menuGroups: [string, NavItem[]][] = [
  ['Models', modelPages],
  ['Rankings', rankingPages],
  ['Explore', extra],
  ['OpenRouter', [ori[0], ['Universe 2026', official+'/universe', ExternalLink]]],
]
function NavGroup({label,items}:{label:string;items:NavItem[]}){
 return <Menu.Root><div className="nav-group"><Link className="nav-link" to={items[0][1]}>{label}</Link>
 <Menu.Trigger openOnHover delay={95} className="nav-toggle" aria-label={label+' menu'}><ChevronDown/></Menu.Trigger></div>
 <Menu.Portal><Menu.Positioner align="start" alignOffset={-50} sideOffset={6} className="float"><Menu.Popup className="menu-popup nav-popup">
 {items.map(([name,path,Icon])=><Menu.Item key={name} className="menu-link" render={<Link to={path}/>}><Icon/>{name}</Menu.Item>)}
 </Menu.Popup></Menu.Positioner></Menu.Portal></Menu.Root>
}
export function Wordmark(){
 return <Link to="/" aria-label="OpenRouter home" className="wordmark"><span/></Link>
}
function Navigation(){
 const {search}=usePreferences()
 const [menu,setMenu]=useState(false)
 return <nav className="top-nav" aria-label="Main"><Wordmark/>
 <div className="nav-right">
 <Button className="nav-search" onClick={search} aria-label="Search"><Search/><span>Search</span><kbd>⌘ K</kbd></Button>
 <div className="full-nav row g4">
 <NavGroup label="Models" items={modelPages}/><NavGroup label="Rankings" items={rankingPages}/><NavGroup label="Ori" items={ori}/>
 <Link className="nav-link" to="/docs">Docs</Link><Link className="nav-link" to="/chat">Chat</Link>
 <a className="nav-link" href={official+'/universe'}>Universe 2026</a>
 <Link className="nav-link" to="/pricing">Pricing</Link>
 </div>
 <a className="btn outline md sales" href={official+'/enterprise'}>Talk to sales</a>
 <a className="btn ghost md signin" href={official+'/sign-in'}>Sign in</a>
 <a className="btn primary md signup" href={official+'/sign-up'}>Sign up</a>
 <Button size="icon" variant="ghost" className="compact-menu" aria-label="Menu" aria-haspopup="dialog" aria-expanded={menu} onClick={()=>setMenu(true)}><MenuIcon/></Button>
 </div>
 <Modal title="Menu" closeAt={1221} open={menu} onOpenChange={setMenu} className="drawer nav-drawer">
   <nav className="stack" aria-label="Site navigation">
     {menuGroups.map(([label, items]) => (
       <div key={label} role="group" aria-label={label}>
         {items.map(([name, path, Icon]) => (
           <NavLink key={path} className="menu-link" to={path} onClick={()=>setMenu(false)}>
             <Icon/>{name}
           </NavLink>
         ))}
       </div>
     ))}
     <ThemeButton/>
   </nav>
 </Modal>
 </nav>
}
export function ThemeButton(){
 const {dark,toggleMode}=usePreferences()
 return <Button onClick={toggleMode} aria-label="Toggle theme" aria-pressed={dark}>{dark?<Sun/>:<Moon/>}{dark?'Light':'Dark'} mode</Button>
}
function Footer(){
 const links=[['Product',...modelPages,extra[1],extra[2]],['Developers',...rankingPages,extra[0]],['Company',extra[3],['Blog','/blog'],['Careers',official+'/careers'],['Contact',official+'/support']],['Resources',extra[5],['Privacy',official+'/privacy'],['Terms',official+'/terms'],['Status','https://status.openrouter.ai']]] as [string,...[string,string,LucideIcon?][]][]
 return <footer><div className="wrap footer-content"><div className="stack g16"><Wordmark/><small>Local UI study · 2027</small><ThemeButton/></div>
 {links.map(([name,...items])=><div className="stack g12" key={name}><strong>{name}</strong>{items.map(([text,href])=><Link key={href} to={href}>{text}</Link>)}</div>)}</div></footer>
}
export function Shell({children}:{children:ReactNode}){
 const {visible:notice,dismiss}=useAnnouncement()
 const {pathname}=useLocation()
 const {search,dark}=usePreferences()
 useEffect(()=>{
 function hotkey(e:KeyboardEvent){
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
 e.preventDefault()
 if(!document.querySelector('[role="dialog"]'))search()
 }
 }
 window.addEventListener('keydown',hotkey)
 return ()=>window.removeEventListener('keydown',hotkey)
 },[search])
 return <div className={notice?'shell has-bar':'shell'}>
 <a className="skip" href="#main">Skip to content</a>
 <header className="site-header"><Navigation/>
 {notice&&<div className="notice"><span>OpenRouter Universe 2026<span className="desktop">: your year in tokens</span></span>
 <a href={official+'/universe'}>Enter <ArrowRight/></a><Button size="icon" variant="ghost" aria-label="Dismiss" onClick={dismiss}><X/></Button></div>}</header>
 <main id="main">{children}</main>
 {pathname!=='/chat'&&<Footer/>}
 <Toaster position="bottom-center" theme={dark?'dark':'light'}/>
 </div>
}

import clsx from 'clsx'
import styles from './content.module.css'
import layout from '../styles/layout.module.css'
import {useState} from 'react'
import {Link} from 'react-router'
import {ArrowRight,ArrowUpRight,Boxes,ChartSpline,Coins,FileText,Globe,Layers,MessagesSquare,Rss,ShieldCheck,Sparkles} from 'lucide-react'
import {Action,Choices,Sections,Button} from '../ui'
import {ChapterLayout,ChapterTitle,anchor,type Chapter} from '../components/PageParts'
import {RequestExample} from '../components/RequestExample'
import {flagship} from '../data/catalog'
import {option,useParamsState} from '../components/catalogState'
import posts from '../data/posts.json'
import press from '../data/press.json'

const goals=[
 {title:'Cost',icon:Coins,body:'Choose the most cost-effective model, provider, and tool for the task, or use a router to do it.'},
 {title:'Quality',icon:Sparkles,body:'Source from high-quality providers and orchestrate multiple models for the same request.'},
 {title:'Security',icon:ShieldCheck,body:'Use provider policies and observability to control how data moves between models.'},
]
export function About(){
 return <div className={clsx(layout.wrap, styles.aboutPage)}>
 <section className={clsx(styles.aboutIntro, layout.stack)}><img alt="" src="/favicon.svg" width="72" height="72"/>
 <h1>About OpenRouter</h1>
 <p>OpenRouter is a unified interface for AI models. Developers and teams use a single API to discover, compare, and run models from providers around the world.</p>
 <dl className={clsx(layout.grid, layout.four)}>{[['1100T+','Monthly tokens'],['15M+','Global users'],['100+','Providers'],['800+','Models']].map(([value,label])=><div key={label} className={clsx(layout.stack, layout.g4)}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>
 <section className={clsx(layout.stack, layout.g24)}><span className={layout.accent}>Mission</span><h2>Our mission is to increase AI neurodiversity</h2>
 <div className={layout.grid}>{goals.map(({title,icon:Icon,body})=><article key={title} className={clsx(layout.panel, layout.pad, layout.stack, layout.g12)}><Icon/><h3>{title}</h3><p className={layout.muted}>{body}</p></article>)}</div></section>
 <section className={clsx(layout.stack, layout.g24)}><h2>In the press</h2><div className={clsx(layout.grid, layout.two)}>{['A One-Stop Shop for A.I. Models Raises $113 Million','OpenRouter, a Marketplace for AI Models, Raises $40 Million'].map((headline,i)=>
 <a key={headline} href={press[i]} className={clsx(layout.panel, layout.panelLink, layout.pad, layout.stack, layout.g16)}><span className={layout.muted}>{i?'The Wall Street Journal':'The New York Times'}</span><h3>{headline}</h3><strong className={layout.row}>Read the full article <ArrowUpRight/></strong></a>)}</div></section>
 <section className={clsx(layout.stack, layout.g16)}><h2>Ready to get started?</h2><p>Join millions of developers building with OpenRouter.</p><div className={layout.line}><Action as={Link} to="/docs" variant="primary" size="lg">Get started <ArrowRight/></Action><Action as={Link} to="/chat" size="lg">Try chat</Action></div></section>
 </div>
}
const blogTopics=['All','Announcements','Tutorials','Insights','Case Studies']
export function Blog(){
 const {params,set}=useParamsState()
 const topic=option(params,'topic',blogTopics)
 const [more,setMore]=useState(false)
 const articles=posts.filter(post=>topic==='All'||post.href.includes('/'+topic.toLowerCase().replace(' ','-')+'/'))
 function post(item:typeof posts[number],featured=false){
 return <a key={item.href} className={clsx(styles.post,layout.stack,layout.g12,featured&&styles.featured)} href={'https://openrouter.ai'+item.href}>
 <img src={item.pic} alt="" loading={featured?'eager':'lazy'}/>
 <div className={layout.stack}><h2>{item.title}</h2>
 {featured&&topic==='All'&&<p>How the Batch API grew from beta to large-scale production workloads, with asynchronous processing and lower inference costs.</p>}
 <time className={layout.muted}>{item.date}</time></div></a>
 }
 return <div className={clsx(layout.wrap, styles.blogPage)}>
 <div className={layout.spread}><h1>OpenRouter Blog</h1><a href="https://openrouter.ai/blog/feed.xml" className={clsx(layout.row, layout.muted)}><Rss/>RSS</a></div>
 <Choices items={blogTopics} value={topic} label="Article type" kind="chips" onChange={v=>{set('topic',v==='All'?'':v);setMore(false)}}/>
 <section className={styles.blogFeed}>{post(articles[0],true)}
 <div className={clsx(layout.stack, layout.g24)}>{articles.slice(1,3).map(item=>post(item))}</div></section>
 {articles.length>3&&<><h2>Recent {topic==='All'?'posts':topic}</h2>
 <div className={clsx(layout.grid,styles.posts)}>{articles.slice(3,more?undefined:9).map(item=>post(item))}</div>
 {articles.length>9&&<Button onClick={()=>setMore(!more)}>{more?'Show fewer posts':'View all posts'}</Button>}</>}
 </div>
}

const guide:Chapter[]=[['Quickstart',FileText],['Find a model',Boxes],['Send a request',MessagesSquare],['Routing',Globe],['Providers',Layers],['Usage and costs',ChartSpline]]
export function Docs(){
 return <div className={clsx(layout.wrap, layout.page, layout.stack, layout.g32, styles.docsPage)}>
 <h1>Documentation</h1>
 <ChapterLayout chapters={guide}>
 <section className={clsx(layout.stack, layout.g16)} id={anchor(guide[0][0])}><h2>Quickstart</h2>
 <p>OpenRouter gives you a common interface for models from different labs. Use this local guide to explore model selection, request structure and pricing.</p>
 <div className={layout.line}><Action as={Link} variant="primary" to="/chat">Try chat <ArrowRight/></Action><Action href="https://openrouter.ai/docs">Full documentation <ArrowUpRight/></Action></div>
 </section>
 {[
 <p>Use the <Link className={layout.link} to="/models">model catalog</Link> to filter by input format, output modality and context length. Copy a model ID from its card or compare candidates in the <Link className={layout.link} to="/compare">comparison table</Link>.</p>,
 <RequestExample model={flagship[0]}/>,
 <p>Model routers select an appropriate model for each request. Explore the available <Link className={layout.link} to="/models?mode=Routers">routers</Link> and check their supported formats before choosing one.</p>,
 <p>Several providers may offer the same model. Visit <Link className={layout.link} to="/providers">Providers</Link> to explore the directory. Verify live terms on the official site before using any provider.</p>,
 <Sections initial={['Token pricing']} groups={[{label:'Token pricing',content:<p>Input and output rates apply separately. Use the <Link className={layout.link} to="/pricing">cost estimator</Link> to estimate text charges.</p>},{label:'Performance',content:<p>Visit the <Link className={layout.link} to="/rankings">ranking charts</Link> to compare example traffic across models and time ranges.</p>}]}/>
 ].map((body,i)=><section className={clsx(layout.stack, layout.g16)} id={anchor(guide[i+1][0])} key={i}><ChapterTitle chapter={guide[i+1]}/>{body}</section>)}
 </ChapterLayout>
 </div>
}

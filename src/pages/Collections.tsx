import {Link,useParams} from 'react-router'
import {ArrowRight,GitCompareArrows} from 'lucide-react'
import {Action} from '../ui/controls'
import {Breadcrumbs,NotFound} from '../components/PageParts'
import {ModelTable} from '../components/Models'
import {models,compareLink,shortName,tagsFor,type Model} from '../data/catalog'
import {byUsage} from '../data/examples'
const collections:[string,string,string,number,(m:Model)=>boolean][]=[
 ['image-generation','Image Generation Models','Browse image generation models on OpenRouter, ranked by weekly usage. Compare models for text rendering, editing and creative workflows.',12,m=>m.output.includes('image')],
 ['free','Free AI Models on OpenRouter','Experiment, learn, and build with free variants. Explore a range of model sizes, capabilities and context windows.',16,m=>m.id.includes(':free')],
 ['discounted','Discounted AI Model Prices and Batch Processing','Browse batch variants for asynchronous requests. Compare input fees, output rates and context lengths for larger workloads.',40,m=>m.id.endsWith(':batch')],
 ['tool-calling','Best AI Models for Tool Calling and Function Calling','Compare models that can call tools, select a function and return structured arguments for agent workflows.',20,m=>m.parameters.includes('tools')],
 ['open','Open-Weight AI Models','Discover models with openly available weights, from compact models for local workloads to larger reasoning systems.',25,m=>m.open],
 ['coding','Best AI Models for Coding, Ranked by Usage','Explore models for software development, debugging, code review, and working across a whole project.',10,m=>tagsFor(m).some(t=>t.label==='Programming')],
 ['reasoning','Reasoning Models','Explore language models with reasoning controls for complex, multi-step tasks.',16,m=>m.parameters.includes('reasoning')],
 ['long-context','Long Context Models','Work with long documents and large projects using models with a context window of at least one million tokens.',20,m=>m.context>=1e6],
 ['video','Video Generation Models','Generate video from text and image prompts and compare available tools for motion design.',12,m=>m.output.includes('video')],
 ['embeddings','Embedding Models','Compare models for semantic search, clustering and retrieval in knowledge bases.',12,m=>m.output.includes('embeddings')]
]
const groups=collections.map(([slug,title,body,size,test])=>({slug,title,body,items:models.filter(test).sort(byUsage).slice(0,size)}))
export default function Collections(){
 const {slug}=useParams()
 if(slug){
 const group=groups.find(g=>g.slug===slug)
 if(!group)return <NotFound item="Collection"/>
 return <div className="wrap page stack g24"><Breadcrumbs items={[[ 'Collections','/collections'],[group.title]]}/>
 <div className="spread"><h1>{group.title}</h1><Action to={compareLink(group.items.slice(0,3))}><GitCompareArrows/>Compare top three</Action></div>
 <p>{group.body}</p><ModelTable items={group.items}/><p className="demo">Weekly usage is illustrative.</p></div>
 }
 return <div className="wrap collections stack g32">
 <div className="stack g4"><h1>AI Model Collections</h1><p className="muted">Model rankings updated January 2027.</p>
 <p>Pick a collection to compare pricing, context length and throughput, then call any model through a single API. Rankings in this local catalog use sample usage data.</p></div>
 <div className="grid two">{groups.map(group=><Link key={group.slug} to={'/collections/'+group.slug} className="panel panel-link stack">
 <h2>{group.title}</h2><p className="muted">{group.body}</p>
 <p>{group.items.length} models, ranked by top weekly usage. Top models include {group.items.slice(0,2).map(shortName).join(' and ')}.</p>
 <strong className="row">View collection <ArrowRight/></strong></Link>)}</div>
 </div>
}

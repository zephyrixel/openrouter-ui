import {flagship,preset,models,owner,providers,sample,providerFacts,type Model,type Provider} from './catalog'

export const frontier=[flagship[0],preset('openai/gpt-6.3-astra'),flagship[1],preset('x-ai/grok-4.7')]
export const valueModels=['deepseek/deepseek-v4.1-flash-1214','openai/gpt-6-luna','tencent/hy4.1-flash'].map(preset)
export const visualModels=['google/gemini-3.1-flash-image','meta/muse-image','openai/gpt-image-2.5-sunburst'].map(preset)
export const comparisons=[
 {name:'Flagship models',description:'The latest top-tier models from major labs.',models:frontier.slice(0,3)},
 {name:'Best for code',description:'Compare high-end models for programming and agents.',models:flagship},
 {name:'Most affordable',description:'Popular low-cost models this week.',models:valueModels},
 {name:'Image generation',description:'Flagship image models from the most used labs.',models:visualModels},
]

const countries=new Intl.DisplayNames('en',{type:'region'})
export const country=(p:Provider)=> p.location==='—'?'Unknown':countries.of(p.location)!
const aliases:Record<string,string>={google:'google-vertex','x-ai':'xai','meta-llama':'meta',mistralai:'mistral',amazon:'amazon-bedrock',qwen:'alibaba',microsoft:'azure'}
const providerBySlug=new Map(providers.map(p=>[p.slug,p]))
const pools=['together','deepinfra','fireworks','tencent','baseten','azure','google-vertex','amazon-bedrock']
export function hosts(m:Model){
 const group=owner(m)
 const slugs=group==='openai'?['openai','azure']:group==='anthropic'?['anthropic','amazon-bedrock','google-vertex']:group==='google'?['google-ai-studio','google-vertex']:[aliases[group]??group,pools[sample(m.id)%pools.length]]
 return [...new Set(slugs)].flatMap(s=>providerBySlug.get(s)??[])
}
const inventory=new Map(providers.map(p=>[p.slug,[] as Model[]]))
for(const model of models){
 for(const p of hosts(model))inventory.get(p.slug)!.push(model)
}
export const directory=providers.map(p=>{
 const usage=sample(p.slug,41)
 const facts=providerFacts(p)
 const items=inventory.get(p.slug)!
 return {...p,...facts,country:country(p),items,provisional:!items.length,daily:usage*usage/3100,monthly:usage*0.53}
})

export function performanceFor(m:Model,percentile=50,provider='') {
 const base=sample(m.id+provider)
 const scale=1+(percentile-50)/70
 return {latency:(0.18+sample(m.id+provider,8)*0.018)*scale,throughput:Math.round((24+base*2.8)/scale),uptime:100-sample(m.id+provider,7)/150}
}
export const scoreFor=(m:Model)=>[65,61,59,34][frontier.indexOf(m)]??(24+sample(m.id,50)%35)

const leaders=[
 valueModels[0],preset('deepseek/deepseek-v4.1-flash-1017'),valueModels[2],
 preset('deepseek/deepseek-v4.1-flash'),valueModels[1],preset('z-ai/glm-5.3-flash'),
 preset('moonshotai/kimi-k3.1-pro'),preset('meta/muse-ember-1.1'),preset('minimax/minimax-m4'),preset('anthropic/claude-opus-5.5')
]
const weekly=[128,26.2,25.7,8.92,6.99,6.71,5.7,5.22,4.89,4.03]
const changes=[16,-22,999,-20,-8,-2,13,-17,130,-40]
export function traffic(m:Model){
 const index=leaders.indexOf(m)
 const usage=weekly[index]??(m===models[0]?3.3:(sample(m.id,3)+1)*0.032)
 return {usage,change:changes[index]??sample(m.id,20)-42}
}
export const byUsage=(a:Model,b:Model)=>traffic(b).usage-traffic(a).usage

import records from './models.json'
import providers from './providers.json'

export type Model = (typeof records)[number]
export type Provider = (typeof providers)[number]
export { records as models, providers }
export const byId = new Map(records.map(m => [m.id,m]))
export const owner = (m: Model) => m.id.split('/')[0].replace(/^~/, '')
export const shortName = (m: Model) => m.name.replace(/^[^:]+: /,'')
export const modelPath = (m: Model) => '/' + m.id
export const match = (text: string, query: string) => query.toLowerCase().trim().split(/\s+/).every(term=> text.toLowerCase().includes(term))
export function findModels(query: string) {
  const term = query.trim().toLowerCase()
  if (!term) return records
  const exact: Model[] = []
  const partial: Model[] = []
  for (const model of records) {
    if (!match(model.name + ' ' + model.id, term)) continue
    const names = [model.id, model.id.split('/')[1], model.name, shortName(model)]
    if (names.some((name) => name.toLowerCase() === term)) exact.push(model)
    else partial.push(model)
  }
  return [...exact, ...partial]
}
const compact = new Intl.NumberFormat('en-US',{notation:'compact',maximumSignificantDigits:3})
const date = new Intl.DateTimeFormat('en-US',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'})
export const lengthLabel = (value: number) => value ? compact.format(value) : '—'
export const price = (value: number) => value<0?'Variable':value===0?'Free':'$'+value.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:value<0.01?5:3})
export const released = (m: Model) => date.format(new Date(m.created))
export const pricePair = (m: Model) => m.prompt===0 && m.completion===0 ? m.output.includes('text')?'Free':'Per request':price(m.prompt)+' / '+price(m.completion)
export const preset = (id:string) => byId.get(id)!
export const flagship = ['anthropic/claude-opus-5.6','google/gemini-4-neon','openai/gpt-6.2-astra'].map(preset)
export const compareLink = (models:Model[]) => '/compare?models='+models.map(m=>m.id).join(',')
export const modalities = ['Text','Routers','Image','Video','Audio','Decisions','Retrieval'] as const
export type Modality = (typeof modalities)[number]
const outputs: Record<Modality,string[]> = {Text:['text'],Routers:[],Image:['image'],Video:['video'],Audio:['audio','speech','transcription'],Decisions:['decisions'],Retrieval:['rerank','embeddings']}
export function hasMode(m: Model, mode:string){
 if(!mode || mode==='All') return true
 if(mode==='Routers')return m.id.startsWith('openrouter/')||m.id.startsWith('~')
 return outputs[mode as Modality]?.some(t=>m.output.includes(t))
}
export const modeCounts = Object.fromEntries(modalities.map(mode=>[mode,records.filter(m=>hasMode(m,mode)).length]))

// Stable examples for visualizations. No sample value is used for catalog prices.
export function sample(id:string,seed=0){
 let hash=seed
 for(const c of id)hash=(Math.imul(hash,31)+c.charCodeAt(0))|0
 return Math.abs(hash)%100
}
export const categories = ['Academia','Finance','Health','Legal','Marketing','Programming','Science','Roleplay','Translation','Technology']
export function tagsFor(m:Model){
 if(m===records[0])return [36,27,44,37,33,12,9,35,11,17].map((rank,i)=>({label:categories[i],rank}))
 const seed=sample(m.id)
 if(seed%3!==0) return []
 return Array.from({length:seed%6+2},(_,i)=>({label:categories[(i+seed)%categories.length],rank:1+sample(m.id,i)%50}))
}
export function providerFacts(p:Provider){
 const value=sample(p.slug)
 return {training:value<5?'Trains on prompts':'Does not train',retention:['Zero retention','Limited retention','Retains prompts'][value%3],byok:value<74,moderation:value%17===0}
}

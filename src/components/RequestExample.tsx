import {ArrowUpRight} from 'lucide-react'
import {CopyButton} from '../ui/controls'
import type {Model} from '../data/catalog'
export function RequestExample({model}:{model:Model}){
 const data=JSON.stringify({model:model.id,messages:[{role:'user',content:'Explain how a rainbow forms.'}]},null,2)
 return <div className="stack g12">
 <div className="spread"><strong>Example request body</strong><CopyButton value={data}/></div>
 <pre className="code-block"><code>{data}</code></pre>
 <a className="row link" href="https://openrouter.ai/docs">Official documentation <ArrowUpRight/></a>
 </div>
}

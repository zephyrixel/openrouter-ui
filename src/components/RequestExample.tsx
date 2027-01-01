import clsx from 'clsx'
import layout from '../styles/layout.module.css'
import pages from '../styles/pages.module.css'
import { CopyButton } from './CopyButton'
import {ArrowUpRight} from 'lucide-react'
import type {Model} from '../data/catalog'
export function RequestExample({model}:{model:Model}){
 const data=JSON.stringify({model:model.id,messages:[{role:'user',content:'Explain how a rainbow forms.'}]},null,2)
 return <div className={clsx(layout.stack, layout.g12)}>
 <div className={layout.spread}><strong>Example request body</strong><CopyButton value={data}/></div>
 <pre className={pages.codeBlock}><code>{data}</code></pre>
 <a className={clsx(layout.row, layout.link)} href="https://openrouter.ai/docs">Official documentation <ArrowUpRight/></a>
 </div>
}

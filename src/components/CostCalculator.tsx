import clsx from 'clsx'
import layout from '../styles/layout.module.css'
import pages from '../styles/pages.module.css'
import {useState} from 'react'
import {Calculator,ChevronsUpDown} from 'lucide-react'
import {Button,NumberInput} from '../ui'
import {SearchDialog} from './Search'
import {ModelName} from './Brand'
import {pricePair,type Model} from '../data/catalog'

export function estimatedCost(m:Model,input:number,output:number) {
 if(m.prompt<0||m.completion<0||!m.output.includes('text'))return null
 return (m.prompt*input+m.completion*output)/1e6
}
const currency=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:6})
export function CostCalculator({model,choose}:{model:Model;choose?:(m:Model)=>void}){
 const [open,setOpen]=useState(false)
 const [input,setInput]=useState<number|null>(1000000)
 const [output,setOutput]=useState<number|null>(250000)
 const valid=[input,output].every(s=>s!==null&&Number.isSafeInteger(s)&&s>=0)
 const cost=estimatedCost(model,input??0,output??0)
 return <section className={clsx(layout.panel, layout.pad, layout.stack, layout.g16, pages.calculator)}>
 <div className={layout.spread}><h3 className={layout.row}><Calculator/>Cost estimator</h3><small className={layout.muted}>USD · per million tokens</small></div>
 {choose&&<><Button className={pages.pickerBtn} onClick={()=>setOpen(true)} aria-label="Choose model for estimate"><ModelName model={model}/><ChevronsUpDown/></Button>
 <SearchDialog open={open} onClose={()=>setOpen(false)} onPick={choose}/></>}
 <div className={clsx(layout.grid, layout.two)}>
 <NumberInput label="Input tokens" min={0} allowOutOfRange largeStep={1000} inputMode="numeric" value={input} onChange={setInput}/>
 <NumberInput label="Output tokens" min={0} allowOutOfRange largeStep={1000} inputMode="numeric" value={output} onChange={setOutput}/>
 </div>
 <div className={layout.spread}><p className={layout.muted}>Rates · {pricePair(model)}</p><output aria-label="Estimated cost">{!valid?'Enter whole, non-negative counts':cost===null?'No fixed text rate':currency.format(cost)}</output></div>
 <small className={layout.muted}>Estimated text usage only. Excludes caching, media, discounts and fees.</small>
 </section>
}

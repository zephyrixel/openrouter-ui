import {useEffect} from 'react'
import {useSearchParams} from 'react-router'

export function selected(params: URLSearchParams,key:string){
 return params.get(key)?.split(',').filter(Boolean)??[]
}

export function option(params:URLSearchParams,key:string,choices:readonly string[],fallback=choices[0]) {
 const value=params.get(key)
 return value && choices.includes(value)?value:fallback
}

export function useParamsState(){
 const [params,setParams]=useSearchParams()
 function set(key:string,value:string){
 const next=new URLSearchParams(params)
 if(value)next.set(key,value)
 else next.delete(key)
 if(key!=='page' && key!=='view')next.delete('page')
 setParams(next,{replace:key!=='page'})
 window.scrollTo(0,0)
 }
 function toggle(key:string,value:string){
 const list=selected(params,key)
 set(key,(list.includes(value)?list.filter(item=>item!==value):[...list,value]).join(','))
 }
 function clearFilters(groups: readonly { key: string }[]) {
   const next = new URLSearchParams(params)
   for (const {key} of groups) next.delete(key)
   next.delete('page')
   setParams(next, {replace: true})
   window.scrollTo(0, 0)
 }
 function reset(){setParams({},{replace:true});window.scrollTo(0,0)}
 return {params,set,toggle,reset,clearFilters}
}

export function usePagination<T>(items:T[],size=20) {
 const {params,set}=useParamsState()
 const [,setParams]=useSearchParams()
 const count=Math.ceil(items.length/size)
 const requested=Number(params.get('page'))
 const page=Number.isSafeInteger(requested)&&requested>0?Math.min(requested,count||1):1
 const canonical=page===1?'':String(page)
 useEffect(()=>{
  if(params.has('page')&&(!canonical||params.get('page')!==canonical)){
   const next=new URLSearchParams(params)
   if(canonical)next.set('page',canonical)
   else next.delete('page')
   setParams(next,{replace:true})
  }
 },[canonical,params,setParams])
 return {current:items.slice((page-1)*size,page*size),pagination:{page,count,onChange:(n:number)=>set('page',n===1?'':String(n))}}
}

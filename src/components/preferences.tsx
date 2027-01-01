import {useState,useContext,createContext,type ReactNode} from 'react'
import {toast} from 'sonner'

interface Preferences{
 pins: string[]
 togglePin:(id:string)=>void
 dark:boolean
 toggleMode:()=>void
 search:()=>void
}
const Context = createContext<Preferences | null>(null)
export function usePreferences(){return useContext(Context)!}
export function PreferencesProvider({children,search}:{children:ReactNode;search:()=>void}){
 const [pins,setPins]=useState<string[]>(()=>JSON.parse(localStorage.getItem('pinned')??'[]'))
 const [dark,setDark]=useState(()=>document.documentElement.dataset.theme==='dark')
 function togglePin(id:string){
 const remove=pins.includes(id)
 const next=remove?pins.filter(item=>item!==id):[...pins,id]
 localStorage.setItem('pinned',JSON.stringify(next));setPins(next);toast.success(remove?'Model unpinned':'Model pinned')
 }
 function toggleMode(){
 const mode=dark?'light':'dark'
 document.documentElement.dataset.theme=mode
 localStorage.setItem('theme',mode)
 setDark(!dark)
 }
 return <Context.Provider value={{pins,togglePin,dark,toggleMode,search}}>{children}</Context.Provider>
}

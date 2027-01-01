import styles from '../pages/home.module.css'
import {useEffect,useRef} from 'react'
import {usePreferences} from './preferences'

// A fixed seed keeps the cloud texture stable across resizing and motion preferences.
function createCloud(dark:boolean){
 const layer=document.createElement('canvas')
 layer.width=1600
 layer.height=700
 const c=layer.getContext('2d')!
 let state=41
 function random(){
 state=(state*16807)%2147483647
 return state/2147483647
 }
 for(let i=0;i<440;i++){
 const x=random()*1600
 const y=(i%2===0?165:500)+Math.sin(x/240)*58+(random()-.5)*145
 const radius=random()*105+18
 const gradient=c.createRadialGradient(x,y,0,x,y,radius)
 gradient.addColorStop(0,dark?'#a8bbec08':'#8798b00c')
 gradient.addColorStop(1,'transparent')
 c.fillStyle=gradient
 c.fillRect(x-radius,y-radius,radius*2,radius*2)
 }
 c.fillStyle=dark?'#c1c9ee':'#63748b'
 for(let i=0;i<37000;i++){
 const x=random()*1600
 const y=(i%2===0?164:485)+Math.sin(x/241)*59+(random()+random()+random()-1.5)*115
 c.globalAlpha=random()*.32
 c.fillRect(x,y,.9,.9)
 }
 return layer
}

export function HeroCanvas(){
 const canvas=useRef<HTMLCanvasElement>(null)
 const {dark}=usePreferences()
 useEffect(()=>{
 const el=canvas.current!
 const c=el.getContext('2d')!
 const layer=createCloud(dark)
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
 let running=false,frame=0,previous=0
 function draw(t:number){
 const w=el.clientWidth,h=el.clientHeight
 const shift=Math.sin(t/12000)*32
 c.clearRect(0,0,w,h)
 c.drawImage(layer,-60+shift,-20,w+120,h+40)
 c.fillStyle=dark?'#d2d9ff':'#646f86'
 for(let i=0;i<460;i++){
 const x=((i*293+t*(.004+i%5*.001))%(w+20))-10
 const y=h*(.42+.33*Math.sin(i*34+x/510)+.085*Math.cos(i*72+t/4500))
 const size=i%29===0?2.4:.95
 c.globalAlpha=.15+.11*Math.sin(i+t/1200)
 c.fillRect(x,y,size,size)
 if(size>2){c.fillRect(x-4,y+1,10,.65);c.fillRect(x+1,y-4,.65,10)}
 }
 c.globalAlpha=1
 }
 function tick(t:number){
 if(t-previous>40){draw(t);previous=t}
 frame=requestAnimationFrame(tick)
 }
 function sync(){
 cancelAnimationFrame(frame)
 draw(0)
 if(running&&!motion.matches)frame=requestAnimationFrame(tick)
 }
 const visibility=new IntersectionObserver(([entry])=>{running=entry.isIntersecting;sync()})
 const resize=new ResizeObserver(()=>{
 const scale=Math.min(window.devicePixelRatio,2)
 el.width=el.clientWidth*scale
 el.height=el.clientHeight*scale
 c.setTransform(scale,0,0,scale,0,0)
 draw(0)
 })
 motion.addEventListener('change',sync)
 resize.observe(el);visibility.observe(el)
 return ()=>{motion.removeEventListener('change',sync);resize.disconnect();visibility.disconnect();cancelAnimationFrame(frame)}
 },[dark])
 return <div aria-hidden="true" className={styles.heroArt}><canvas ref={canvas}/><div className={styles.heroGlyph}/></div>
}

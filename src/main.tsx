import layout from './styles/layout.module.css'
import {StrictMode,Suspense,lazy,useLayoutEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Routes,Route,useLocation} from 'react-router'
import {Tooltip} from '@base-ui/react/tooltip'
import {Shell} from './components/Shell'
import {PreferencesProvider} from './components/preferences'
import {Loading} from './components/Loading'
import {SearchDialog} from './components/Search'
import {NotFound} from './components/PageParts'

const Benchmarks=lazy(()=>import('./pages/Benchmarks'))
const Collections=lazy(()=>import('./pages/Collections'))
const Chat=lazy(()=>import('./pages/Chat'))
const Pricing=lazy(()=>import('./pages/Pricing'))
const Blog=lazy(()=>import('./pages/Content').then(m=>({default:m.Blog})))
const About=lazy(()=>import('./pages/Content').then(m=>({default:m.About})))
const Docs=lazy(()=>import('./pages/Content').then(m=>({default:m.Docs})))
const Components=lazy(()=>import('./pages/Components'))
const AppDetails=lazy(()=>import('./pages/apps/AppDetails'))
const AppCategory=lazy(()=>import('./pages/apps/AppDetails').then(m=>({default:m.AppCategory})))
const Apps=lazy(()=>import('./pages/Apps'))
const Rankings=lazy(()=>import('./pages/Rankings'))
const Home=lazy(()=>import('./pages/Home'))
const Catalog=lazy(()=>import('./pages/Catalog'))
const Providers=lazy(()=>import('./pages/Providers'))
const ProviderDetail=lazy(()=>import('./pages/Providers').then(m=>({default:m.ProviderDetail})))
const Compare=lazy(()=>import('./pages/Compare'))
const Discover=lazy(()=>import('./pages/Discover'))
const ModelOwner=lazy(()=>import('./pages/ModelOwner'))
const ModelDetail=lazy(()=>import('./pages/ModelDetail'))

// Mount inside Suspense so the destination exists before following a fragment.
function RouteScroll() {
  const { pathname, hash, key } = useLocation()
  const destination = hash ? key : pathname
  useLayoutEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [destination, hash])
  return null
}

function App(){
 const {pathname}=useLocation()
 const [search,setSearch]=useState(false)
 return <PreferencesProvider search={()=>setSearch(true)}>
 <Tooltip.Provider delay={350}>
 <Shell>
 <Suspense fallback={<Loading/>}>
 <Routes key={pathname}>
 <Route path="/components" element={<Components/>}/>
 <Route path="/pricing" element={<Pricing/>}/>
 <Route path="/blog" element={<Blog/>}/>
 <Route path="/about" element={<About/>}/>
 <Route path="/docs/*" element={<Docs/>}/>
 <Route path="/chat" element={<Chat/>}/>
 <Route path="/benchmarks" element={<Benchmarks/>}/>
 <Route path="/collections/:slug?" element={<Collections/>}/>
 <Route path="/rankings" element={<Rankings/>}/>
 <Route path="/apps" element={<Apps/>}/>
 <Route path="/apps/category/:category" element={<AppCategory/>}/>
 <Route path="/apps/:slug" element={<AppDetails/>}/>
 <Route path="/" element={<Home/>}/>
 <Route path="/models" element={<Catalog/>}/>
 <Route path="/providers" element={<Providers/>}/>
 <Route path="/providers/:slug" element={<ProviderDetail/>}/>
 <Route path="/compare" element={<Compare/>}/>
 <Route path="/discover" element={<Discover/>}/>
 <Route path="/:owner" element={<ModelOwner/>}/>
 <Route path="/:owner/:slug" element={<ModelDetail/>}/>
 <Route path="*" element={<NotFound/>}/>
 </Routes>
 <RouteScroll/>
 </Suspense>
 </Shell>
 <SearchDialog open={search} onClose={()=>setSearch(false)}/>
 </Tooltip.Provider>
 </PreferencesProvider>
}
document.documentElement.classList.add(layout.app)
createRoot(document.getElementById('root')!).render(<StrictMode><BrowserRouter><App/></BrowserRouter></StrictMode>)

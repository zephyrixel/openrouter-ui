import {expect,test,type Page} from '@playwright/test'

async function visit(page:Page,path:string){
 await page.goto(path)
 await expect(page.locator('main h1').first(),path).toBeVisible({timeout:15000})
 await page.evaluate(()=>document.fonts.ready)
}

async function box(page:Page,selector:string,dimensions:Partial<Record<'x'|'y'|'width'|'height',number>>,tolerance=1){
 const target=page.locator(selector).first()
 await expect(target,selector).toBeVisible()
 const actual=await target.boundingBox()
 for(const [name,value] of Object.entries(dimensions)){
 const key=name as keyof NonNullable<typeof actual>
 expect(Math.abs(actual![key]-value),selector+' '+key+' = '+actual![key]).toBeLessThanOrEqual(tolerance)
 }
}

test('desktop reference sizes for home, catalog and search at 1440 × 960, DPR 1',async({page})=>{
 await visit(page,'/')
 await box(page,'.oru-shell__top-nav',{height:56})
 await box(page,'.oru-shell__wordmark span',{width:131,height:24})
 await box(page,'.oru-shell__nav-search',{width:192,height:32})
 await box(page,'.oru-shell__notice',{height:45})
 await box(page,'.oru-home__hero',{y:101,height:700})
 await box(page,'.oru-home__hero h1',{x:97,height:158})
 await expect(page.locator('.oru-home__hero h1')).toHaveCSS('font-size','72px')
 await box(page,'.oru-home__hero .oru-controls__btn',{height:44})
 await visit(page,'/models')
 await box(page,'.oru-catalog__filter-sidebar',{width:264})
 await box(page,'.oru-catalog__catalog-title',{x:288,y:113})
 await box(page,'.oru-catalog__tools .oru-controls__field',{y:161,height:32})
 await box(page,'.oru-catalog__catalog-tabs .oru-controls__tabs',{y:209,height:43})
 await box(page,'.oru-catalog__model-card',{x:290,y:272,width:1109,height:178})
 await box(page,'.oru-catalog__model-card + .oru-catalog__model-card',{y:458,height:144})
 await page.locator('.oru-shell__nav-search').click()
 await expect(page.getByRole('combobox',{name:'Global search'})).toBeFocused()
 await box(page,'.oru-shell__palette',{width:672,height:595})
 await page.keyboard.press('Escape')
})

test('desktop reference sizes for providers, models and collections',async({page})=>{
 await visit(page,'/providers')
 await box(page,'.oru-catalog__tools .oru-controls__field',{width:320,height:40})
 await box(page,'.oru-pages__providers-table',{y:230})
 await visit(page,'/openai/gpt-4o')
 await box(page,'.oru-pages__chapters nav',{width:200})
 await box(page,'.oru-pages__chapter-content',{x:313})
 await visit(page,'/openai')
 await box(page,'.oru-owner__owner-page h1',{x:353,y:181,width:720,height:24})
 await box(page,'.oru-owner__owner-page .oru-pages__trend',{y:352,height:320})
 await box(page,'.oru-owner__owner-models li',{y:696,height:177})
 await visit(page,'/collections')
 await box(page,'.oru-collections__collections .oru-layout__panel',{x:167,y:298,width:534,height:228})
 await visit(page,'/collections/image-models')
 await box(page,'.oru-collections__collection-detail h1',{x:281,y:184,width:864,height:43})
 await box(page,'.oru-collections__collection-list .oru-catalog__model-summary',{width:864,height:151})
})

test('desktop reference sizes for comparison, analytics and chat',async({page})=>{
 await visit(page,'/compare')
 await box(page,'.oru-pages__compare-slot',{width:602,height:60})
 await expect(page.locator('.oru-pages__presets a')).toHaveCount(4)
 await visit(page,'/discover')
 await box(page,'.oru-pages__frontier',{width:1248})
 await visit(page,'/rankings')
 await box(page,'.oru-analytics__rank-tabs',{x:97,y:125})
 await box(page,'.oru-pages__chapter-content',{x:321,y:201})
 await visit(page,'/apps')
 await box(page,'.oru-apps__app-card',{x:97,y:248,width:296,height:160})
 await box(page,'.oru-apps__app-trends a',{x:97,y:500,width:192,height:146})
 await box(page,'.oru-apps__app-categories>section',{x:97,y:709,width:395,height:432})
 await visit(page,'/apps/claude-code')
 await box(page,'.oru-apps__app-summary dl',{x:289,y:257,width:848,height:71})
 await box(page,'.oru-apps__app-detail>section',{y:406,height:425})
 await box(page,'.oru-apps__app-detail .oru-pages__chart',{x:310,width:806,height:320})
 await visit(page,'/benchmarks')
 await box(page,'.oru-controls__chips button',{height:32})
 await expect(page.locator('button.oru-benchmarks__benchmark-row').first()).toHaveCSS('display','grid')
 await visit(page,'/chat')
 await box(page,'.oru-chat__chat-page>aside',{width:260})
 await box(page,'.oru-chat__chat-input',{width:896,height:90})
})

const pages=['/','/models','/models?view=Table','/providers','/providers/openai','/openai','/openai/gpt-4o','/compare','/compare?models=openai/gpt-4o,anthropic/claude-opus-5.6,google/gemini-4-neon,openai/gpt-6.2-astra','/discover','/rankings','/apps','/apps/claude-code','/apps/category/coding','/benchmarks','/collections','/collections/free','/collections/image-models','/chat','/pricing','/docs','/about','/blog','/components']
for(const width of [1920,1440,1280,1024,768,390,320]){
 test('all public views load locally and contain horizontal scrolling at '+width+'px',async({page})=>{
 test.setTimeout(150000)
 const errors:string[]=[]
 page.on('pageerror',e=>errors.push('page error on '+new URL(page.url()).pathname+': '+e.name))
 page.on('console',msg=>{if(['error','warning'].includes(msg.type()))errors.push('browser '+msg.type()+' on '+new URL(page.url()).pathname)})
 await page.route('**/*',route=>{
 if(new URL(route.request().url()).hostname==='127.0.0.1')return route.continue()
 errors.push('remote dependency')
 return route.abort()
 })
 await page.setViewportSize({width,height:width===320?640:width===390?844:960})
 for(const path of pages){
 await visit(page,path)
 await page.evaluate(async()=>{
 const images=Array.from(document.images)
 await Promise.all(images.map(image=>{image.loading='eager';return image.decode()}))
 })
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)
 expect.soft(overflow,path).toBeLessThanOrEqual(0)
 await expect.soft(page.getByRole('heading',{name:/not found/i}),path).toHaveCount(0)
 }
 expect(errors).toEqual([])
 })
}

import clsx from 'clsx'
import styles from './content.module.css'
import layout from '../styles/layout.module.css'
import pages from '../styles/pages.module.css'
import {useState} from 'react'
import {Link} from 'react-router'
import {ArrowRight,Check,Minus} from 'lucide-react'
import {Action,Choices,Sections} from '../ui'
import {CostCalculator} from '../components/CostCalculator'
import {preset} from '../data/catalog'

const tiers=['Free','Standard','Business','Enterprise']
type Feature=[string,number|string[],string?]
const features:Feature[]=[
 ['Platform fees',['N/A','5.5%','8%','Fee discounts available']],
 ['Models',['25+ free models','800+ models','800+ models','800+ models'],'/models'],
 ['Providers',['4 free providers','100+ providers','100+ providers','100+ providers'],'/providers'],
 ['Chat and API Access',0,'/chat'],
 ['Activity logs & export',0],
 ['Auto-routing, preferred vendor selections',1,'/models?mode=Routers'],
 ['Budgets & Spend Controls',1],
 ['Advanced notifications',2],
 ['Prompt Caching',1],
 ['Admin Controls',1],
 ['Data Policy-Based Routing',1,'/providers'],
 ['EU in-region routing',2],
 ['US in-region routing',2],
 ['Workload Identity Federation',2],
 ['Private Endpoints',['—','—','—','Add on']],
 ['Workspace limit',['5','5','1,000','Custom']],
 ['DPA',['Via Terms of Service','Via Terms of Service','Signed on request','Custom']],
 ['Managed Policy Enforcement',3],
 ['SSO/SAML',3],
 ['Contractual SLAs',3],
 ['Payment options',['—','Credit card, crypto & more','Credit card, crypto & more','Custom']],
 ['Rate limits',['50 requests/day','Provider limits','Provider limits','Custom']],
 ['Support',['Community support','Email support','Email support','Dedicated support']]
]
const questions=[
 ['How are tokens billed?','Input and output tokens are priced separately at the selected model’s rates. Multiply each token count by the corresponding per-million price and divide by one million.'],
 ['Do you mark up provider pricing?','Published model rates and platform fees are listed separately. See the official pricing page for current terms.'],
 ['How can I compare costs?','Use the calculator above for a single text request or open Compare to see multiple models side by side.'],
 ['Where can I try free models?','Choose Free in the model variants menu, or open the free collection.']
]
export default function Pricing(){
 const [tier,setTier]=useState(tiers[0])
 const [model,setModel]=useState(preset('openai/gpt-4o'))
 return <div className={clsx(layout.wrap, styles.pricingPage)}>
 <header className={clsx(layout.stack, layout.g16)}>
 <span className={styles.pricingLabel}>OpenRouter pricing</span>
 <h1>Pricing</h1>
 <p>Plans for indie hackers, AI native startups, growing teams, and enterprises</p>
 <div className={clsx(layout.row, layout.g12,styles.planActions)}><Action as={Link} to="/docs" variant="primary" size="lg">Get started <ArrowRight/></Action><Action href="https://openrouter.ai/enterprise"  size="lg">Talk to sales</Action></div>
 </header>
 <div className={styles.planPicker}><Choices label="Pricing plan" items={tiers} value={tier} onChange={setTier}/></div>
 <div className={clsx(layout.tableWrap, styles.priceTable)}>
 <table><thead><tr><th scope="col">Feature</th>{tiers.map(name=><th key={name} data-current={tier===name} scope="col">{name}</th>)}</tr></thead>
 <tbody>{features.map(([name,values,link])=><tr key={name}>
 <th scope="row">{link?<Link to={link} className={layout.row}>{name}<ArrowRight/></Link>:name}</th>
 {tiers.map((t,i)=><td key={t} data-current={tier===t}>{typeof values==='number'?i>=values?<Check aria-label="Yes" className={pages.positive}/>:<Minus aria-label="No" className={layout.quiet}/>:values[i]}</td>)}
 </tr>)}</tbody></table>
 </div>
 <p className={layout.demo}>Local snapshot from January 2027. See <a href="https://openrouter.ai/pricing" className={layout.link}>official pricing</a> for current plans and terms.</p>
 <div className={clsx(layout.stack, layout.g24, styles.planDetails)}>
 <CostCalculator model={model} choose={setModel}/>
 <h2>Frequently Asked Questions</h2>
 <Sections groups={questions.map(([label,text])=>({label,content:<p>{text}</p>}))}/>
 <div className={layout.line}><Action as={Link} to="/collections/free">Free models</Action><Action as={Link} to="/compare">Compare prices</Action></div>
 </div>
 </div>
}

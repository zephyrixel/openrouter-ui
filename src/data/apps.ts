import { sample, type Model } from './catalog'
import { frontier, valueModels, visualModels } from './examples'

export const categories = {
  coding: 'Coding Agents',
  productivity: 'Productivity',
  business: 'Business',
  'developer-tools': 'Developer Tools',
  creative: 'Creative',
  entertainment: 'Entertainment',
}

export type Category = keyof typeof categories
export const categoryIds = Object.keys(categories) as Category[]

interface Listing {
  slug: string
  name: string
  description: string
  categories: Category[]
  model: Model
  weekly: number
  growth: number
}

const [opus, astra, neon] = frontier
const [flash, luna, hy] = valueModels
const [image, muse, sunburst] = visualModels

// Local examples. Usage is in billions per week, growth is relative to the previous week.
const listings: Listing[] = [
  {
    slug: 'claude-code',
    name: 'Claude Code',
    description:
      'An agentic coding tool from Anthropic that reads your codebase, plans and executes changes across files, and runs tests in your terminal.',
    weekly: 64900,
    growth: 31,
    categories: ['coding'],
    model: opus,
  },
  {
    slug: 'hermes-agent',
    name: 'Hermes Agent',
    description:
      'An open-source personal agent from Nous Research. It runs persistently with memory across sessions and learns reusable skills from experience.',
    weekly: 58100,
    growth: 28,
    categories: ['productivity', 'coding'],
    model: flash,
  },
  {
    slug: 'pi',
    name: 'pi',
    description: 'There are many coding agents, but this one is yours.',
    weekly: 48600,
    growth: 37,
    categories: ['coding'],
    model: astra,
  },
  {
    slug: 'kilo-code',
    name: 'Kilo Code',
    description: 'An open-source AI coding agent for VS Code, JetBrains and the command line.',
    weekly: 28600,
    growth: 29,
    categories: ['coding'],
    model: neon,
  },
  {
    slug: 'perplexity',
    name: 'Perplexity AI',
    description: 'Find sources, ask follow-up questions and gather research in one place.',
    weekly: 655,
    growth: 598,
    categories: ['productivity', 'business'],
    model: neon,
  },
  {
    slug: 'open-design',
    name: 'Open Design',
    description: 'Generate and refine design mockups from prompts.',
    weekly: 420,
    growth: 960,
    categories: ['creative'],
    model: image,
  },
  {
    slug: 'vector-image-analyzer',
    name: 'Vector Image Analyzer',
    description: 'Explore images and extract structured details for design projects.',
    weekly: 299,
    growth: 972,
    categories: ['creative', 'developer-tools'],
    model: neon,
  },
  {
    slug: 'sekai-agent',
    name: 'Sekai Agent',
    description: 'Turn ideas into interactive characters and stories.',
    weekly: 577,
    growth: 82,
    categories: ['entertainment', 'creative'],
    model: astra,
  },
  {
    slug: 'prime-intellect',
    name: 'Prime Intellect',
    description: 'Research and evaluate models collaboratively.',
    weekly: 481,
    growth: 117,
    categories: ['developer-tools'],
    model: luna,
  },
  {
    slug: 'vecna-sidequery',
    name: 'Vecna Sidequery',
    description: 'A companion for searching long documents.',
    weekly: 236,
    growth: 999,
    categories: ['productivity', 'business'],
    model: hy,
  },
  {
    slug: 'orbio',
    name: 'Orbio',
    description: 'A creative workspace for iterating on visual ideas.',
    weekly: 611,
    growth: 57,
    categories: ['creative'],
    model: sunburst,
  },
  {
    slug: 'highlevel',
    name: 'HighLevel',
    description: 'Manage customer support and conversation workflows.',
    weekly: 1050,
    growth: 22,
    categories: ['business', 'productivity'],
    model: flash,
  },
  {
    slug: 'codex',
    name: 'Codex',
    description: 'Work with an agent on development tasks in your editor or terminal.',
    weekly: 18300,
    growth: 15,
    categories: ['coding'],
    model: astra,
  },
  {
    slug: 'openclaw',
    name: 'OpenClaw',
    description: 'Organize your calendar and manage everyday tasks with a personal assistant.',
    weekly: 15200,
    growth: 12,
    categories: ['productivity'],
    model: opus,
  },
  {
    slug: 'openhands',
    name: 'OpenHands',
    description: 'An open platform for building software agents.',
    weekly: 2460,
    growth: 44,
    categories: ['coding', 'developer-tools'],
    model: flash,
  },
  {
    slug: 'mira',
    name: 'Mira',
    description: 'An AI assistant for conversations and day-to-day work in Telegram.',
    weekly: 25.2,
    growth: 18,
    categories: ['business', 'creative'],
    model: luna,
  },
  {
    slug: 'descript',
    name: 'Descript',
    description: 'An editor for audio and video that lets you edit a recording like a document.',
    weekly: 47.9,
    growth: 23,
    categories: ['creative', 'productivity'],
    model: neon,
  },
  {
    slug: 'isekai-zero',
    name: 'ISEKAI ZERO',
    description: 'Explore interactive adventures through collaborative storytelling.',
    weekly: 146,
    growth: 14,
    categories: ['entertainment'],
    model: luna,
  },
  {
    slug: 'hello-minds',
    name: 'Hello Minds',
    description: 'A shared space for building characters and interactive worlds.',
    weekly: 82.7,
    growth: 19,
    categories: ['entertainment', 'creative'],
    model: muse,
  },
  {
    slug: 'janitor-ai',
    name: 'Janitor AI',
    description: 'Create and chat with custom characters.',
    weekly: 49.5,
    growth: 27,
    categories: ['entertainment'],
    model: hy,
  },
  {
    slug: 'novelcrafter',
    name: 'Novelcrafter',
    description: 'Plan, draft and revise long-form fiction with an AI writing partner.',
    weekly: 31.2,
    growth: 11,
    categories: ['creative', 'entertainment'],
    model: opus,
  },
  {
    slug: 'langchain',
    name: 'LangChain',
    description: 'Build and evaluate applications powered by language models.',
    weekly: 215,
    growth: 31,
    categories: ['developer-tools'],
    model: astra,
  },
  {
    slug: 'cline',
    name: 'Cline',
    description: 'An open-source coding assistant for working across files in your IDE.',
    weekly: 1430,
    growth: 13,
    categories: ['coding', 'developer-tools'],
    model: opus,
  },
  {
    slug: 'clinicly',
    name: 'Clinicly',
    description: 'Organize clinic schedules, reminders and administrative notes.',
    weekly: 0.814,
    growth: 9,
    categories: ['business'],
    model: flash,
  },
  {
    slug: 'cazurite',
    name: 'Cazurite',
    description: 'Explore business scenarios with a forecasting assistant.',
    weekly: 0.726,
    growth: 21,
    categories: ['business'],
    model: astra,
  },
  {
    slug: 'sillytavern',
    name: 'SillyTavern',
    description: 'A customizable interface for storytelling and roleplay.',
    weekly: 44,
    growth: 8,
    categories: ['entertainment'],
    model: hy,
  },
]

export const periods = ['Today', 'This Week', 'This Month']
export const appPath = (app: App) => '/apps/' + app.slug
export const categoryPath = (category: Category) => '/apps/category/' + category
export const inCategory = (category: Category) => apps.filter((app) => app.categories.includes(category))

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumSignificantDigits: 3 })
export const formatUsage = (billions: number) => compact.format(billions * 1e9)

// Normalize each seven-day block so the chart and rankings share the same totals.
function dailyUsage(app: Listing) {
  const previous = app.weekly / (1 + app.growth / 100)
  return [previous * 0.85, previous * 0.92, previous, app.weekly].flatMap((volume, week) => {
    const weights = Array.from({ length: 7 }, (_, day) => 50 + sample(app.slug, week * 7 + day))
    const total = weights.reduce((sum, value) => sum + value)
    return weights.map((weight) => (volume * weight) / total)
  })
}

export const apps = listings.map((app) => ({ ...app, daily: dailyUsage(app) }))
export type App = (typeof apps)[number]

export function rankApps(items: App[], period: string) {
  const days = period === 'Today' ? 1 : period === 'This Week' ? 7 : 28
  return items
    .map((app) => ({
      app,
      volume: app.daily.slice(-days).reduce((sum, value) => sum + value),
    }))
    .sort((a, b) => b.volume - a.volume)
}

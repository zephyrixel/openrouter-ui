import { models, tagsFor, type Model } from './catalog'
import { byUsage } from './examples'

interface Collection {
  slug: string
  alias?: string
  name: string
  title: string
  description: string
  guide: string
  limit: number
  includes: (model: Model) => boolean
}

const output = (type: string) => (model: Model) => model.output.includes(type)
const task = (name: string) => (model: Model) => tagsFor(model).some((tag) => tag.label === name)

const groups: Collection[] = [
  {
    slug: 'image-models',
    alias: 'image-generation',
    name: 'Image Models',
    title: 'Image Generation Models',
    description:
      'Explore image generation models ranked by weekly usage. Compare options for illustrations, text rendering, editing and creative work.',
    guide:
      'Start with the output format. Models with image output can generate pictures, while models with image input can also work from a reference. For edits, look for both directions in the format icons. Check the model description for supported sizes and aspect ratios before choosing a provider. For text in a picture, test the actual words you need at the intended display size.',
    limit: 12,
    includes: output('image'),
  },
  {
    slug: 'free-models',
    alias: 'free',
    name: 'Free Models',
    title: 'Free AI Models on OpenRouter',
    description:
      'Explore free variants for experiments and prototypes. Compare model sizes, capabilities and context windows.',
    guide:
      'The :free suffix identifies the variants in this selection. A paid variant of the same model can have different availability or limits. Check the context window against the size of your prompt, then compare the supported input and output formats.',
    limit: 16,
    includes: (m) => m.id.endsWith(':free'),
  },
  {
    slug: 'discounted-models',
    alias: 'discounted',
    name: 'Discounted Models',
    title: 'Discounted AI Model Prices and Batch Processing',
    description:
      'Browse batch variants for asynchronous requests. Compare input fees, output rates and context lengths for large runs.',
    guide:
      'Batch variants fit work that can wait, such as classifying a document archive. Compare the batch rate with the regular variant for your expected input and output lengths. The local catalog does not include temporary provider promotions.',
    limit: 40,
    includes: (m) => m.id.endsWith(':batch'),
  },
  {
    slug: 'tool-calling-models',
    alias: 'tool-calling',
    name: 'Tool Calling',
    title: 'Best AI Models for Tool Calling and Function Calling',
    description:
      'Compare models that can select a function and return structured arguments for agent workflows.',
    guide:
      'A model can suggest a tool and its arguments. The application decides whether to run that tool and returns the result for another turn. Check the supported parameters on each model before planning a workflow that relies on tool selection.',
    limit: 20,
    includes: (m) => m.parameters.includes('tools'),
  },
  {
    slug: 'programming',
    alias: 'coding',
    name: 'Coding',
    title: 'Best AI Models for Coding, Ranked by Usage',
    description:
      'Explore models for software development, debugging, code review and working across a whole project.',
    guide:
      'For repository work, compare how much source text fits in one request and whether a model can work with tools. For short edits, price and response time may matter more. Try the same task with several candidates to compare their output.',
    limit: 10,
    includes: task('Programming'),
  },
  {
    slug: 'roleplay',
    name: 'Roleplay',
    title: 'Roleplay and Storytelling Models',
    description:
      'Discover models for interactive fiction, character dialogue and collaborative writing.',
    guide:
      'Long stories need room for character notes and prior turns. Check the context window and compare each model on a short scene before expanding the conversation.',
    limit: 16,
    includes: task('Roleplay'),
  },
  {
    slug: 'vision-models',
    name: 'Vision Models',
    title: 'AI Models with Image Input',
    description:
      'Find models that can read screenshots, understand diagrams and answer questions about an image.',
    guide:
      'Image input lets a model use visual evidence in a response. Choose text output for explanations, summaries or captions. Image generation and editing options are listed separately.',
    limit: 16,
    includes: (m) => m.input.includes('image') && m.output.includes('text'),
  },
  {
    slug: 'openclaw',
    name: 'OpenClaw',
    title: 'Models for OpenClaw',
    description:
      'Explore candidates for personal agents that use tools and work with long conversations.',
    guide:
      'This selection uses a context window of at least 128K and support for tools as a starting point. Check each candidate against the tools your agent actually uses. The examples here do not certify compatibility.',
    limit: 12,
    includes: (m) => m.context >= 128000 && m.parameters.includes('tools') && m.output.includes('text'),
  },
  {
    slug: 'embedding-models',
    alias: 'embeddings',
    name: 'Embedding Models',
    title: 'Embedding Models',
    description: 'Compare models for semantic search, clustering and retrieval in knowledge bases.',
    guide:
      'Embeddings represent inputs as vectors. Use the same model for indexing and queries so that both sets of vectors are comparable. Check the accepted formats and input lengths before building a collection.',
    limit: 12,
    includes: output('embeddings'),
  },
  {
    slug: 'video-models',
    alias: 'video',
    name: 'Video Models',
    title: 'Video Generation Models',
    description:
      'Find models for generating video from text and images. Compare options for motion design.',
    guide:
      'For a still image as your starting frame, look for image input. For a text description alone, choose text input. Duration, resolution and frame rate depend on the model and provider.',
    limit: 12,
    includes: output('video'),
  },
  {
    slug: 'audio-models',
    name: 'Audio Models',
    title: 'Audio Understanding and Generation Models',
    description: 'Explore models that accept audio recordings or produce audio responses.',
    guide:
      'Audio input works for questions about a recording. Audio output can return a spoken reply. For a written record of speech or narration of a script, explore the dedicated speech collections.',
    limit: 16,
    includes: (m) => m.input.includes('audio') || m.output.includes('audio'),
  },
  {
    slug: 'text-to-speech-models',
    name: 'Text to Speech',
    title: 'Text to Speech Models',
    description: 'Compare options for narration, spoken replies and reading text aloud.',
    guide:
      'Speech output turns written content into a voice recording. Compare the supported languages and voice options in the model descriptions. Voice selection and length limits vary across providers.',
    limit: 12,
    includes: output('speech'),
  },
  {
    slug: 'speech-to-text-models',
    name: 'Speech to Text',
    title: 'Speech to Text Models',
    description: 'Find transcription models for interviews, captions and meeting notes.',
    guide:
      'Transcription converts spoken words to text. Check the supported languages and recording limits. For captions or multi-speaker interviews, check whether the model can identify time ranges or speakers.',
    limit: 12,
    includes: output('transcription'),
  },
  {
    slug: 'rerank-models',
    name: 'Rerank Models',
    title: 'Rerank Models for Search',
    description: 'Choose a model to reorder search results by relevance to a query.',
    guide:
      'A reranker scores a shortlist of documents against the query. Start by retrieving candidates with a search index, then send a smaller set for scoring. Compare the context length with the size of each candidate passage.',
    limit: 12,
    includes: output('rerank'),
  },
  {
    slug: 'open',
    name: 'Open Weights',
    title: 'Open-Weight AI Models',
    description:
      'Discover models with publicly available weights, from compact variants to large reasoning systems.',
    guide:
      'Check each model’s license for the permitted uses of the weights and outputs. Availability of weights alone does not establish permission for training, redistribution or commercial use.',
    limit: 25,
    includes: (m) => m.open,
  },
  {
    slug: 'reasoning',
    name: 'Reasoning Models',
    title: 'Reasoning Models',
    description: 'Explore language models with reasoning controls for multi-step tasks.',
    guide:
      'Reasoning settings can affect response time and cost. Compare the supported parameters on each model and evaluate the results on tasks similar to your own.',
    limit: 16,
    includes: (m) => m.parameters.includes('reasoning'),
  },
  {
    slug: 'long-context',
    name: 'Long Context',
    title: 'Long Context Models',
    description:
      'Work with long documents and projects using models with a context window of at least one million tokens.',
    guide:
      'The context window must hold your instructions, input and generated answer. Reserve room for the response when estimating how much source material a request can include.',
    limit: 20,
    includes: (m) => m.context >= 1e6,
  },
]

export const collections = groups.map(({ includes, limit, ...group }) => ({
  ...group,
  items: models.filter(includes).sort(byUsage).slice(0, limit),
}))

export const collectionPath = (slug: string) => '/collections/' + slug

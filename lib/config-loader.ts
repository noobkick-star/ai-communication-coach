import fs from 'fs'
import path from 'path'
import type { LLMContextConfig, ResponseFormatConfig } from './types'

const CONFIG_DIR = path.join(process.cwd(), 'config')

// Hardcoded fallbacks — used when config file is missing or invalid
const DEFAULT_LLM_CONTEXT: LLMContextConfig = {
  version: '1.0',
  additional_context: {
    enabled: true,
    content:
      'This tool helps individuals reflect on personal conversations. Always ground analysis in specific moments from the chat. Prioritise empathy alongside honesty.',
  },
  metrics: [
    {
      key: 'blame_language',
      description:
        "Detect blame-oriented language: 'you always', 'you never', 'you made me'. Note who used it and in what context.",
      internal_only: false,
      expose_in_section: 'doing_wrong',
    },
    {
      key: 'resolution_attempt',
      description:
        'Did either party attempt to de-escalate or offer compromise? Note whether it was accepted.',
      internal_only: false,
      expose_in_section: 'went_well',
    },
  ],
  prompt_directives: [
    'Never speculate about mental health conditions.',
    'Always reference specific messages or patterns — avoid generalisations.',
    'Be honest even when findings reflect poorly on the user.',
  ],
}

const DEFAULT_RESPONSE_FORMAT: ResponseFormatConfig = {
  version: '1.0',
  report_title: 'Your Communication Report',
  response_language: 'en',
  sections: [
    {
      key: 'went_well',
      label: 'What Went Well',
      description: 'Positive communication patterns observed in this conversation.',
      format: 'bullet_list',
      max_points: 3,
    },
    {
      key: 'doing_wrong',
      label: 'What You Could Improve',
      description: 'Communication patterns that created friction or confusion.',
      format: 'bullet_list',
      max_points: 3,
    },
    {
      key: 'final_suggestion',
      label: 'Final Suggestion',
      description: "One concrete, actionable next step tailored to the user's goal.",
      format: 'paragraph',
      max_points: 1,
    },
  ],
  global: {
    max_sentences_per_point: 2,
    tone: 'direct_and_empathetic',
    cite_chat_evidence: true,
  },
}

function readConfig<T>(filename: string, fallback: T): T {
  const filePath = path.join(CONFIG_DIR, filename)
  try {
    const raw = fs.readFileSync(filePath, 'utf-8')
    return JSON.parse(raw) as T
  } catch (err) {
    console.warn(`[config-loader] Failed to load ${filename}, using fallback. Error:`, err)
    return fallback
  }
}

// Both loaders read fresh from disk on every call — no module-level caching.
// This gives the admin hot-reload: change the file, next request picks it up.
export function loadLLMContextConfig(): LLMContextConfig {
  return readConfig<LLMContextConfig>('llm.context.config.json', DEFAULT_LLM_CONTEXT)
}

export function loadResponseFormatConfig(): ResponseFormatConfig {
  return readConfig<ResponseFormatConfig>('response.format.config.json', DEFAULT_RESPONSE_FORMAT)
}

// ─── Config types ────────────────────────────────────────────────────────────

export interface AdditionalContext {
  enabled: boolean
  content: string
}

export interface Metric {
  key: string
  description: string
  internal_only: boolean
  expose_in_section?: string
}

export interface LLMContextConfig {
  version: string
  additional_context: AdditionalContext
  metrics: Metric[]
  prompt_directives: string[]
}

export interface ReportSection {
  key: string
  label: string
  description: string
  format: 'bullet_list' | 'paragraph'
  max_points: number
}

export interface GlobalFormat {
  max_sentences_per_point: number
  tone: string
  cite_chat_evidence: boolean
}

export interface ResponseFormatConfig {
  version: string
  report_title: string
  response_language: string
  sections: ReportSection[]
  global: GlobalFormat
}

// ─── Runtime types ───────────────────────────────────────────────────────────

export interface ParsedMessage {
  sender: string
  timestamp: string
  text: string
}

export interface ChatSummary {
  tone: string
  friction_points: string[]
  key_moments: string[]
  relationship_dynamic: string
  unresolved_threads: string[]
  participants: string[]
}

export interface MCQOption {
  value: string
  label: string
}

export interface MCQQuestion {
  id: string
  question: string
  options: MCQOption[]
  context_reason: string // internal — why this question was generated
}

export interface MCQAnswer {
  question_id: string
  question: string
  answer: string
}

// ─── API payloads ────────────────────────────────────────────────────────────

export interface ParseResponse {
  messages: ParsedMessage[]
  raw_text: string
  participant_count: number
}

export interface QuestionsResponse {
  summary: ChatSummary
  questions: MCQQuestion[]
}

export interface AnalyzeRequest {
  raw_text: string
  summary: ChatSummary
  answers: MCQAnswer[]
}

// Report result — keys are dynamic, driven by response.format.config.json section keys
export type ReportResult = Record<string, string | string[]>

export interface AnalyzeResponse {
  report_title: string
  sections: ReportSection[]
  result: ReportResult
}

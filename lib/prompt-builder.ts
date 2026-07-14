import type {
  LLMContextConfig,
  ResponseFormatConfig,
  ChatSummary,
  MCQAnswer,
} from './types'

// Truncate chat to keep prompts lean for local models — 3000 chars covers ~40-60 messages
export function truncateChat(text: string, maxChars = 3000): string {
  if (text.length <= maxChars) return text
  const half = Math.floor(maxChars / 2)
  // Keep start and end of conversation — most context-rich parts
  return (
    text.slice(0, half) +
    '\n\n[... middle of conversation omitted for brevity ...]\n\n' +
    text.slice(-half)
  )
}

// ─── Combined Stage 1+2: comprehension + MCQ in one call ─────────────────────
// Merges both stages into a single prompt to halve latency on local models

export function buildComprehensionAndMCQPrompt(chatText: string): { system: string; user: string } {
  const system = `You are a communication coach. Read a chat conversation and return a JSON object. Return ONLY valid JSON — no markdown fences, no explanation.`

  const user = `Read this conversation and return exactly this JSON structure:

{
  "summary": {
    "tone": "one sentence on overall emotional tone",
    "friction_points": ["2-3 specific tension moments from the actual chat"],
    "key_moments": ["2-3 turning points or notable exchanges"],
    "relationship_dynamic": "one sentence on the dynamic between participants",
    "unresolved_threads": ["1-2 topics dropped or unresolved"],
    "participants": ["list of participant names/identifiers"]
  },
  "questions": [
    {
      "id": "q1",
      "question": "a specific question about THIS conversation (not generic)",
      "options": [
        { "value": "a", "label": "option" },
        { "value": "b", "label": "option" },
        { "value": "c", "label": "option" }
      ],
      "context_reason": "why this question matters for this chat"
    }
  ]
}

Rules:
- Generate exactly 3 questions
- Questions must be specific to what you found in this exact chat
- Each question should clarify something you cannot determine from text alone

CONVERSATION:
${chatText}`

  return { system, user }
}

// Keep these exports so buildAnalysisPrompt still compiles — not used in questions route anymore
export function buildComprehensionPrompt(chatText: string): { system: string; user: string } {
  return buildComprehensionAndMCQPrompt(chatText)
}

export function buildMCQPrompt(summary: ChatSummary): { system: string; user: string } {
  const system = `You are a communication coach. Return ONLY valid JSON, no markdown.`

  const user = `Based on this conversation analysis, generate targeted MCQ questions.

CONVERSATION ANALYSIS:
${JSON.stringify(summary, null, 2)}

Return a JSON array with this shape:
[
  {
    "id": "q1",
    "question": "specific question tied to what you found",
    "options": [
      { "value": "a", "label": "option text" },
      { "value": "b", "label": "option text" },
      { "value": "c", "label": "option text" }
    ],
    "context_reason": "internal note: why this question matters given what you found"
  }
]

Generate 3-5 questions. Each must be directly tied to a specific finding in the analysis above.`

  return { system, user }
}

// ─── Stage 3: Final analysis prompt ──────────────────────────────────────────
// Merges both configs + all context into one Claude call

export function buildAnalysisPrompt(
  chatText: string,
  summary: ChatSummary,
  answers: MCQAnswer[],
  llmConfig: LLMContextConfig,
  formatConfig: ResponseFormatConfig
): { system: string; user: string } {

  // Keep system prompt lean for local models — only essentials
  const systemParts: string[] = [
    `You are a communication coach. Give honest, specific feedback. Return ONLY valid JSON — no markdown, no explanation.`,
  ]

  if (llmConfig.additional_context.enabled && llmConfig.additional_context.content) {
    systemParts.push(llmConfig.additional_context.content)
  }

  // Only include directives — skip verbose metric descriptions to reduce token load
  if (llmConfig.prompt_directives.length > 0) {
    systemParts.push(llmConfig.prompt_directives.map((d) => `- ${d}`).join('\n'))
  }

  const system = systemParts.join('\n')

  // Build user prompt — keep it tight for local model performance
  const sectionKeys = formatConfig.sections.map((s) => s.key)

  const sectionInstructions = formatConfig.sections
    .map((s) =>
      s.format === 'bullet_list'
        ? `"${s.key}": JSON array of max ${s.max_points} short strings`
        : `"${s.key}": a single string paragraph`
    )
    .join(', ')

  const mcqContext = answers
    .map((a) => `${a.question} → ${a.answer}`)
    .join('\n')

  const user = `Give communication feedback on this conversation.

CONVERSATION:
${truncateChat(chatText)}

KEY FINDINGS:
- Tone: ${summary.tone}
- Friction: ${summary.friction_points.slice(0, 2).join('; ')}
- Dynamic: ${summary.relationship_dynamic}

USER CONTEXT:
${mcqContext}

Return ONLY this JSON (no extra text):
{
${formatConfig.sections
  .map((s) =>
    s.format === 'bullet_list'
      ? `  "${s.key}": ["specific point referencing the actual chat", "another point"]`
      : `  "${s.key}": "paragraph with a concrete suggestion"`
  )
  .join(',\n')}
}

Rules: ${sectionInstructions}. Be specific — reference actual messages, not generic advice.`

  return { system, user }
}

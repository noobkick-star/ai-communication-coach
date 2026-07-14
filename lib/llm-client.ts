import OpenAI from 'openai'

// Ollama exposes an OpenAI-compatible API at port 11434
export const llm = new OpenAI({
  baseURL: process.env.OLLAMA_BASE_URL || 'http://localhost:11434/v1',
  apiKey: 'ollama', // Ollama doesn't need a real key — any string works
})

export const MODEL = process.env.OLLAMA_MODEL || 'llama3'

export async function chat(system: string, user: string): Promise<string> {
  const res = await llm.chat.completions.create({
    model: MODEL,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    temperature: 0.3, // lower = more deterministic, better for structured JSON output
  })
  return res.choices[0]?.message?.content ?? ''
}

// Ollama llama3 sometimes wraps JSON in markdown fences — strip them
export function extractJSON(raw: string): string {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/)
  return fenced ? fenced[1].trim() : raw.trim()
}

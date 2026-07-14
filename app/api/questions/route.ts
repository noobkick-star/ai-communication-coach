import { NextRequest, NextResponse } from 'next/server'
import { chat, extractJSON } from '@/lib/llm-client'
import { buildComprehensionAndMCQPrompt, truncateChat } from '@/lib/prompt-builder'
import type { ChatSummary, MCQQuestion, QuestionsResponse } from '@/lib/types'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { raw_text } = body as { raw_text: string }

  if (!raw_text || raw_text.trim().length < 50) {
    return NextResponse.json({ error: 'Chat text too short to analyse.' }, { status: 400 })
  }

  try {
    // Single call — comprehension + MCQ generation together to halve latency
    const truncated = truncateChat(raw_text)
    const prompt = buildComprehensionAndMCQPrompt(truncated)
    const raw = await chat(prompt.system, prompt.user)

    let parsed: { summary: ChatSummary; questions: MCQQuestion[] }
    try {
      parsed = JSON.parse(extractJSON(raw))
    } catch {
      console.error('[/api/questions] JSON parse failed:', raw)
      return NextResponse.json({ error: 'Failed to analyse chat. Model returned unexpected output.' }, { status: 500 })
    }

    if (!parsed.summary || !parsed.questions) {
      return NextResponse.json({ error: 'Incomplete response from model.' }, { status: 500 })
    }

    return NextResponse.json<QuestionsResponse>({
      summary: parsed.summary,
      questions: parsed.questions,
    })
  } catch (err) {
    console.error('[/api/questions]', err)
    return NextResponse.json({ error: 'Analysis failed.' }, { status: 500 })
  }
}
